// Neon Tide: Riptide — entry point. Owns the loop, the state machine and
// every collision; the systems themselves live in one-job modules.
//
// Modes: title → playing → upgrade (wave cleared, pick a card) → playing …
// → over. P pauses, M mutes, R restarts instantly from anywhere, Shift fires
// the Riptide Surge when its meter is full. ?shot=cover|storm|upgrade|over
// renders one deterministic staged frame for screenshots and stops — no
// loop, no audio, no input — so the shot is a real render of this code.

import { CONFIG } from './config.js';
import { createGameState } from './state.js';
import { createInput, endFrame, keyPressed } from './input.js';
import {
  createSfx, sfxGameOver, sfxGrab, sfxHit, sfxPop, sfxShield, sfxShoot,
  sfxSurge, sfxUpgrade, sfxWaveClear, toggleMute, unlockAudio,
} from './audio.js';
import { playerHit, updatePlayer } from './player.js';
import { fireSpread, updateBullets } from './bullets.js';
import { spawnWaveHazards, updateHazards } from './hazards.js';
import { nearestEmberDistance, spawnWaveCores, updateCores } from './cores.js';
import { coreGain, resetCombo, scoringGain, trySurge, updateScoring } from './comboRisk.js';
import { applyUpgrade, upgradeCardRects, UPGRADES } from './upgrades.js';
import { onWaveCleared, startWave } from './waves.js';
import { explosion, floatText, updateParticles } from './particles.js';
import { renderFrame } from './render.js';
import { buildShotState } from './shots.js';
import { distance } from './random.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');

function loadBest() {
  try {
    return Number(window.localStorage.getItem('neon-tide-riptide-best') || 0) || 0;
  } catch {
    return 0;
  }
}

function saveBest(value) {
  try {
    window.localStorage.setItem('neon-tide-riptide-best', String(value));
  } catch {
    // Private mode or no storage: the run still counts, the best just
    // does not persist.
  }
}

let game = createGameState(Date.now() % 2147483647);
game.best = loadBest();
// Input and audio are created once and kept across resets: recreating them
// would stack duplicate window listeners on every restart.
const input = createInput(canvas);
const sfx = createSfx();
game.input = input;
game.sfx = sfx;

function resetRun() {
  const best = game.best;
  game = createGameState(Date.now() % 2147483647);
  game.best = best;
  game.input = input;
  game.sfx = sfx;
  startWave(game, 1);
  game.mode = 'playing';
}

function startTitle() {
  const best = game.best;
  game = createGameState(Date.now() % 2147483647);
  game.best = best;
  game.input = input;
  game.sfx = sfx;
  // Ambient lagoon behind the title: slow embers and cores, no collisions.
  spawnWaveHazards(game.hazards, 1, game.rng, false);
  game.hazards = game.hazards.slice(0, 8);
  spawnWaveCores(game.cores, 1, game.rng, game.hazards);
  game.mode = 'title';
}

function gameOver(reason) {
  game.deathReason = reason;
  game.mode = 'over';
  if (game.score > game.best) {
    game.best = game.score;
    saveBest(game.best);
  }
  sfxGameOver(game.sfx);
}

function fireFrom(player) {
  fireSpread(game.bullets, player, game.upgrades.spread, game.scoring.surgeActive);
  game.stats.shots += 1;
  // Surge fires twice as fast: the timer is halved here, after updatePlayer
  // set it to the plain interval.
  if (game.scoring.surgeActive) player.fireTimer = CONFIG.fireInterval / 2;
  sfxShoot(game.sfx);
}

function popEmber(index, bullet) {
  const h = game.hazards[index];
  const value = h.kind === 'hunter' ? CONFIG.hunterValue : CONFIG.emberValue;
  const result = scoringGain(game.scoring, value, undefined);
  game.score += result.points;
  game.stats.popped += 1;
  explosion(game.particles, h.x, h.y, h.kind === 'hunter' ? CONFIG.colors.hunter : CONFIG.colors.ember);
  floatText(game.particles, h.x, h.y - 24, `+${result.points}`, CONFIG.colors.gold);
  sfxPop(game.sfx);
  game.hazards.splice(index, 1);
}

function collideBullets() {
  const cfg = CONFIG;
  for (let bi = game.bullets.length - 1; bi >= 0; bi--) {
    const b = game.bullets[bi];
    let consumed = false;
    for (let hi = game.hazards.length - 1; hi >= 0; hi--) {
      const h = game.hazards[hi];
      if (distance(b.x, b.y, h.x, h.y) < h.radius + cfg.bulletRadius + 2) {
        h.hp -= 1;
        if (h.hp <= 0) popEmber(hi, b);
        else {
          explosion(game.particles, b.x, b.y, '#ffffff');
          sfxPop(game.sfx);
        }
        if (!b.pierce) {
          consumed = true;
          break;
        }
      }
    }
    if (consumed) game.bullets.splice(bi, 1);
  }
}

function collidePlayer() {
  const cfg = CONFIG;
  const p = game.player;
  if (p.invulnerable > 0) return;
  for (let hi = game.hazards.length - 1; hi >= 0; hi--) {
    const h = game.hazards[hi];
    if (distance(p.x, p.y, h.x, h.y) < h.radius + cfg.playerHitRadius) {
      const reason = h.storm
        ? 'CAUGHT IN THE EMBER STORM'
        : h.kind === 'hunter'
          ? 'HIT BY A HUNTER EMBER'
          : 'HIT BY AN EMBER';
      explosion(game.particles, p.x, p.y, cfg.colors.player);
      game.hazards.splice(hi, 1);
      const lostLife = playerHit(p);
      if (!lostLife) {
        sfxShield(game.sfx);
        floatText(game.particles, p.x, p.y - 40, 'SHIELD SAVED YOU', '#7dff5e');
        return;
      }
      game.lives -= 1;
      game.shake = 14;
      resetCombo(game.scoring);
      sfxHit(game.sfx);
      if (game.lives <= 0) gameOver(reason);
      return;
    }
  }
}

function collideCores() {
  const cfg = CONFIG;
  const p = game.player;
  for (let ci = game.cores.length - 1; ci >= 0; ci--) {
    const c = game.cores[ci];
    if (distance(p.x, p.y, c.x, c.y) < cfg.coreGrabRadius + cfg.coreRadius) {
      const risk = nearestEmberDistance(c, game.hazards);
      const result = coreGain(game.scoring, risk);
      game.score += result.points;
      game.stats.grabbed += 1;
      const label = result.risky ? `+${result.points} RISK!` : `+${result.points}`;
      floatText(game.particles, c.x, c.y - 20, label, result.risky ? cfg.colors.gold : cfg.colors.text);
      sfxGrab(game.sfx);
      game.cores.splice(ci, 1);
    }
  }
}

function pickUpgrade(id) {
  applyUpgrade(game, id);
  sfxUpgrade(game.sfx);
  startWave(game, game.wave + 1);
  game.mode = 'playing';
}

function update(dt) {
  const input = game.input;
  if (game.mode === 'title') {
    game.time += dt;
    updateHazards(game.hazards, game.player, dt, game.time);
    updateCores(game.cores, game.player, dt, game.time, false);
    if (keyPressed(input, 'Space', 'Enter') || keyPressed(input, 'Mouse')) {
      unlockAudio(game.sfx);
      resetRun();
    }
    return;
  }
  if (game.mode === 'over') {
    game.time += dt;
    updateParticles(game.particles, dt);
    if (keyPressed(input, 'KeyR', 'Space', 'Enter') || keyPressed(input, 'Mouse')) {
      unlockAudio(game.sfx);
      resetRun();
    }
    return;
  }
  if (game.mode === 'upgrade') {
    game.time += dt;
    updateParticles(game.particles, dt);
    for (const card of UPGRADES) {
      if (keyPressed(input, `Digit${card.key}`)) pickUpgrade(card.id);
    }
    if (keyPressed(input, 'Mouse')) {
      const m = input.mouse;
      for (const rect of upgradeCardRects()) {
        if (m.x >= rect.x && m.x <= rect.x + rect.w && m.y >= rect.y && m.y <= rect.y + rect.h) {
          unlockAudio(game.sfx);
          pickUpgrade(rect.id);
        }
      }
    }
    return;
  }
  if (game.mode === 'paused') {
    if (keyPressed(input, 'KeyP')) game.mode = 'playing';
    return;
  }

  // Playing.
  game.time += dt;
  if (keyPressed(input, 'KeyM')) toggleMute(game.sfx);
  if (keyPressed(input, 'KeyP')) {
    game.mode = 'paused';
    return;
  }
  if (keyPressed(input, 'ShiftLeft', 'ShiftRight')) {
    if (trySurge(game.scoring)) sfxSurge(game.sfx);
  }
  if (keyPressed(input, 'KeyR')) {
    resetRun();
    return;
  }
  if (game.waveBanner) game.waveBanner.timer -= dt;
  if (game.shake > 0) game.shake = Math.max(0, game.shake - 30 * dt);

  updatePlayer(game.player, input, dt, fireFrom);
  game.bullets = updateBullets(game.bullets, dt);
  updateHazards(game.hazards, game.player, dt, game.time);
  updateCores(game.cores, game.player, dt, game.time, game.upgrades.magnet);
  updateParticles(game.particles, dt);
  updateScoring(game.scoring, dt);
  collideBullets();
  collidePlayer();
  collideCores();

  // Wave cleared: bank the bonus and open the upgrade choice.
  if (game.hazards.length === 0 && game.mode === 'playing') {
    onWaveCleared(game, sfxWaveClear);
  }
}

// Staged screenshot: one deterministic frame, no loop, no audio.
const shot = new URLSearchParams(window.location.search).get('shot');
if (shot && ['cover', 'storm', 'upgrade', 'over'].includes(shot)) {
  document.body.classList.add('shot');
  const staged = buildShotState(shot);
  staged.time = 1.6;
  staged.best = Math.max(staged.best, staged.score);
  renderFrame(ctx, staged);
} else {
  startTitle();
  let last = performance.now();
  function frame(now) {
    const dt = Math.min((now - last) / 1000, 0.033);
    last = now;
    update(dt);
    renderFrame(ctx, game);
    endFrame(game.input);
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
}

// Keep the game honest about what it does: the loop above is the whole
// game — no hidden state, no network, no storage beyond the best score.
export { game };
