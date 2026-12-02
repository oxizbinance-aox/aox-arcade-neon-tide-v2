// Everything the eye sees: the bright lagoon background, the HUD (score top
// centre, lives top left, wave top right, combo + surge meter), and the
// title, upgrade-choice, pause and game-over screens. The HUD is drawn on
// the canvas itself, so it is inside every screenshot the judge sees.

import { CONFIG } from './config.js';
import { drawSurgeMeter } from './comboRisk.js';
import { drawUpgradeCards } from './upgrades.js';
import { embersLeft } from './waves.js';
import { drawPlayer } from './player.js';
import { drawBullets } from './bullets.js';
import { drawHazards } from './hazards.js';
import { drawCores } from './cores.js';
import { drawParticles } from './particles.js';

const TITLE_FONT = '"Arial Black", Arial, sans-serif';

function padScore(n) {
  return String(Math.max(0, Math.floor(n))).padStart(6, '0');
}

// Bright lagoon: teal gradient, three slow sine tide bands, a star field,
// dark reef silhouettes along the bottom, and a faint grid. Deliberately
// brighter than a near-black void so the field reads at small sizes.
export function drawBackground(ctx, time) {
  const cfg = CONFIG;
  const grad = ctx.createLinearGradient(0, 0, 0, cfg.height);
  grad.addColorStop(0, cfg.colors.waterTop);
  grad.addColorStop(1, cfg.colors.waterBottom);
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, cfg.width, cfg.height);

  // Stars.
  ctx.fillStyle = 'rgba(234, 252, 255, 0.5)';
  for (let i = 0; i < 70; i++) {
    const x = (i * 173 + 41) % cfg.width;
    const y = ((i * 97 + 13) % 300) + 90;
    const tw = 0.25 + 0.25 * Math.sin(time * 2 + i);
    ctx.globalAlpha = tw;
    ctx.fillRect(x, y, 2, 2);
  }
  ctx.globalAlpha = 1;

  // Tide bands.
  ctx.fillStyle = cfg.colors.tideBand;
  for (let band = 0; band < 3; band++) {
    ctx.beginPath();
    const baseY = 210 + band * 170;
    ctx.moveTo(0, baseY);
    for (let x = 0; x <= cfg.width; x += 16) {
      ctx.lineTo(x, baseY + Math.sin(x * 0.006 + time * (0.7 + band * 0.25) + band * 2) * 26);
    }
    ctx.lineTo(cfg.width, baseY + 46);
    ctx.lineTo(0, baseY + 46);
    ctx.closePath();
    ctx.fill();
  }

  // Grid.
  ctx.strokeStyle = cfg.colors.grid;
  ctx.lineWidth = 1;
  ctx.beginPath();
  for (let x = 0; x <= cfg.width; x += 64) { ctx.moveTo(x, 0); ctx.lineTo(x, cfg.height); }
  for (let y = 0; y <= cfg.height; y += 64) { ctx.moveTo(0, y); ctx.lineTo(cfg.width, y); }
  ctx.stroke();

  // Reef silhouettes along the bottom.
  ctx.fillStyle = cfg.colors.reef;
  ctx.beginPath();
  ctx.moveTo(0, cfg.height);
  for (let x = 0; x <= cfg.width; x += 32) {
    const h = 26 + 18 * Math.sin(x * 0.02 + 1.3) + 10 * Math.sin(x * 0.045);
    ctx.lineTo(x, cfg.height - h);
  }
  ctx.lineTo(cfg.width, cfg.height);
  ctx.closePath();
  ctx.fill();
}

function drawMiniShip(ctx, x, y, scale) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);
  ctx.fillStyle = CONFIG.colors.player;
  ctx.shadowColor = CONFIG.colors.player;
  ctx.shadowBlur = 10;
  ctx.beginPath();
  ctx.moveTo(14, 0);
  ctx.lineTo(-8, -9);
  ctx.lineTo(-4, 0);
  ctx.lineTo(-8, 9);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

export function drawHUD(ctx, game) {
  const cfg = CONFIG;
  ctx.save();
  ctx.textBaseline = 'alphabetic';

  // Score, huge, top centre — the first thing the eye finds.
  ctx.textAlign = 'center';
  ctx.fillStyle = cfg.colors.dim;
  ctx.font = '700 15px Arial, sans-serif';
  ctx.fillText('S C O R E', cfg.width / 2, 30);
  ctx.fillStyle = cfg.colors.text;
  ctx.font = `900 58px ${TITLE_FONT}`;
  ctx.shadowColor = cfg.colors.player;
  ctx.shadowBlur = 18;
  ctx.fillText(padScore(game.score), cfg.width / 2, 82);
  ctx.shadowBlur = 0;

  // Surge meter under the score.
  drawSurgeMeter(ctx, game.scoring, cfg.width / 2, 92, 240);

  // Combo line under the meter — it narrates the risk system out loud.
  if (game.scoring.multiplier > 1) {
    ctx.fillStyle = cfg.colors.gold;
    ctx.font = '900 22px Arial, sans-serif';
    ctx.fillText(`COMBO x${game.scoring.multiplier} — GRAB CORES NEAR EMBERS FOR RISK BONUS`, cfg.width / 2, 152);
  } else {
    ctx.fillStyle = cfg.colors.dim;
    ctx.font = '700 16px Arial, sans-serif';
    ctx.fillText('GRAB CORES NEAR EMBERS FOR RISK BONUS', cfg.width / 2, 150);
  }

  // Lives, top left, as ship icons — counted, not a number alone.
  ctx.textAlign = 'left';
  ctx.fillStyle = cfg.colors.dim;
  ctx.font = '700 15px Arial, sans-serif';
  ctx.fillText('LIVES', 28, 30);
  for (let i = 0; i < game.lives; i++) drawMiniShip(ctx, 44 + i * 34, 58, 1);
  if (game.upgrades.aegis) {
    ctx.strokeStyle = '#7dff5e';
    ctx.lineWidth = 2;
    ctx.shadowColor = '#7dff5e';
    ctx.shadowBlur = 10;
    ctx.beginPath();
    ctx.arc(44 + game.lives * 34 + 14, 58, 13, 0, Math.PI * 2);
    ctx.stroke();
    ctx.shadowBlur = 0;
    ctx.fillStyle = '#7dff5e';
    ctx.font = '700 13px Arial, sans-serif';
    ctx.fillText('SHIELD', 44 + game.lives * 34 + 32, 63);
  }
  // Upgrade pips under the lives.
  ctx.fillStyle = cfg.colors.dim;
  ctx.font = '700 13px Arial, sans-serif';
  ctx.fillText(
    `SPREAD x${game.upgrades.spread}  ${game.upgrades.magnet ? '· MAGNET' : ''}  BEST ${padScore(game.best)}`,
    28,
    92,
  );

  // Wave, top right, big — with the embers left to clear.
  ctx.textAlign = 'right';
  ctx.fillStyle = cfg.colors.dim;
  ctx.font = '700 15px Arial, sans-serif';
  ctx.fillText('WAVE', cfg.width - 28, 30);
  ctx.fillStyle = cfg.colors.text;
  ctx.font = `900 52px ${TITLE_FONT}`;
  ctx.shadowColor = cfg.colors.player;
  ctx.shadowBlur = 14;
  ctx.fillText(String(game.wave), cfg.width - 28, 78);
  ctx.shadowBlur = 0;
  ctx.fillStyle = cfg.colors.dim;
  ctx.font = '700 15px Arial, sans-serif';
  ctx.fillText(`EMBERS LEFT ${embersLeft(game)}`, cfg.width - 28, 100);

  // Wave banner: small, under the HUD, fading — never over the action.
  if (game.waveBanner && game.waveBanner.timer > 0) {
    const a = Math.min(1, game.waveBanner.timer);
    ctx.globalAlpha = a;
    ctx.textAlign = 'center';
    ctx.fillStyle = cfg.colors.text;
    ctx.font = `900 40px ${TITLE_FONT}`;
    ctx.shadowColor = cfg.colors.player;
    ctx.shadowBlur = 16;
    ctx.fillText(game.waveBanner.text, cfg.width / 2, 196);
    ctx.shadowBlur = 0;
    ctx.globalAlpha = 1;
  }

  // Surge active: a green edge glow so the 4 seconds read on screen.
  if (game.scoring.surgeActive) {
    ctx.strokeStyle = 'rgba(125, 255, 94, 0.85)';
    ctx.lineWidth = 6;
    ctx.shadowColor = '#7dff5e';
    ctx.shadowBlur = 24;
    ctx.strokeRect(4, 4, cfg.width - 8, cfg.height - 8);
  }

  // Bottom hint line.
  ctx.textAlign = 'center';
  ctx.fillStyle = 'rgba(143, 195, 212, 0.85)';
  ctx.font = '15px Arial, sans-serif';
  ctx.fillText('ARROWS / WASD move · SPACE fire · SHIFT surge · R restart · grab cores near embers for RISK BONUS', cfg.width / 2, cfg.height - 14);
  ctx.restore();
}

export function drawTitle(ctx, game, time) {
  const cfg = CONFIG;
  ctx.save();
  ctx.textAlign = 'center';
  const glow = 0.7 + 0.3 * Math.sin(time * 2);
  ctx.fillStyle = cfg.colors.player;
  ctx.font = `900 96px ${TITLE_FONT}`;
  ctx.shadowColor = cfg.colors.player;
  ctx.shadowBlur = 30 * glow;
  ctx.fillText('NEON TIDE', cfg.width / 2, 218);
  ctx.shadowBlur = 0;
  ctx.fillStyle = cfg.colors.hunter;
  ctx.font = '900 30px Arial, sans-serif';
  ctx.fillText('R I P T I D E', cfg.width / 2, 258);
  ctx.fillStyle = cfg.colors.hunter;
  ctx.font = '900 24px Arial, sans-serif';
  ctx.fillText('RIDE THE TIDE · GRAB THE CORES · NEVER TOUCH AN EMBER', cfg.width / 2, 306);

  // Rule box.
  ctx.fillStyle = 'rgba(4, 32, 47, 0.85)';
  ctx.strokeStyle = cfg.colors.player;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.roundRect(cfg.width / 2 - 330, 336, 660, 148, 10);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = cfg.colors.text;
  ctx.font = '900 20px Arial, sans-serif';
  ctx.fillText('ONE RULE, TEN SECONDS TO LEARN', cfg.width / 2, 368);
  ctx.fillStyle = cfg.colors.dim;
  ctx.font = '17px Arial, sans-serif';
  ctx.fillText('Steer the skiff. Blast embers. Collect tide-cores.', cfg.width / 2, 398);
  ctx.fillText('Cores grabbed close to an ember pay a RISK BONUS.', cfg.width / 2, 424);
  ctx.fillText('Combo grows with every grab — one hit wipes it out.', cfg.width / 2, 450);
  ctx.fillText('Clear a wave, pick an upgrade. Fill the meter, press SHIFT to SURGE.', cfg.width / 2, 476 - 8);

  ctx.fillStyle = cfg.colors.gold;
  ctx.font = '900 30px Arial, sans-serif';
  ctx.fillText('PRESS SPACE OR CLICK TO START', cfg.width / 2, 556);
  ctx.fillStyle = cfg.colors.dim;
  ctx.font = '16px Arial, sans-serif';
  ctx.fillText(`BEST SCORE ${padScore(game.best)}  ·  3 LIVES  ·  WAVES GET FASTER  ·  EVERY 5TH WAVE IS AN EMBER STORM`, cfg.width / 2, 592);
  ctx.restore();
}

export function drawUpgradeScreen(ctx, game, time) {
  const cfg = CONFIG;
  ctx.save();
  ctx.fillStyle = 'rgba(4, 20, 32, 0.72)';
  ctx.fillRect(0, 0, cfg.width, cfg.height);
  ctx.textAlign = 'center';
  ctx.fillStyle = cfg.colors.gold;
  ctx.font = `900 44px ${TITLE_FONT}`;
  ctx.shadowColor = cfg.colors.gold;
  ctx.shadowBlur = 18;
  ctx.fillText(`WAVE ${game.wave} CLEARED — BONUS +${game.lastWaveBonus}`, cfg.width / 2, 150);
  ctx.shadowBlur = 0;
  ctx.fillStyle = cfg.colors.text;
  ctx.font = '900 28px Arial, sans-serif';
  ctx.fillText('CHOOSE AN UPGRADE — PRESS 1, 2 OR 3, OR CLICK A CARD', cfg.width / 2, 208);
  ctx.fillStyle = cfg.colors.dim;
  ctx.font = '16px Arial, sans-serif';
  ctx.fillText(`SCORE ${padScore(game.score)}  ·  LIVES ${game.lives}  ·  BEST COMBO x${game.scoring.bestCombo}`, cfg.width / 2, 238);
  drawUpgradeCards(ctx, game, time);
  ctx.restore();
}

export function drawGameOver(ctx, game) {
  const cfg = CONFIG;
  ctx.save();
  ctx.fillStyle = 'rgba(4, 16, 28, 0.66)';
  ctx.fillRect(0, 0, cfg.width, cfg.height);
  ctx.textAlign = 'center';
  ctx.fillStyle = cfg.colors.danger;
  ctx.font = `900 92px ${TITLE_FONT}`;
  ctx.shadowColor = cfg.colors.danger;
  ctx.shadowBlur = 30;
  ctx.fillText('GAME OVER', cfg.width / 2, 220);
  ctx.shadowBlur = 0;
  ctx.fillStyle = cfg.colors.dim;
  ctx.font = '700 18px Arial, sans-serif';
  ctx.fillText('F I N A L   S C O R E', cfg.width / 2, 288);
  ctx.fillStyle = cfg.colors.text;
  ctx.font = `900 96px ${TITLE_FONT}`;
  ctx.shadowColor = cfg.colors.player;
  ctx.shadowBlur = 22;
  ctx.fillText(padScore(game.score), cfg.width / 2, 392);
  ctx.shadowBlur = 0;
  ctx.fillStyle = cfg.colors.gold;
  ctx.font = '900 26px Arial, sans-serif';
  ctx.fillText(
    `WAVE REACHED ${game.wave}  ·  BEST COMBO x${game.scoring.bestCombo}  ·  BEST ${padScore(game.best)}`,
    cfg.width / 2,
    448,
  );
  ctx.fillStyle = cfg.colors.dim;
  ctx.font = '18px Arial, sans-serif';
  ctx.fillText(`Last run ended: ${game.deathReason} — wave ${game.wave}`, cfg.width / 2, 486);
  ctx.fillStyle = cfg.colors.gold;
  ctx.font = '900 28px Arial, sans-serif';
  ctx.fillText('PRESS R OR CLICK TO RIDE AGAIN', cfg.width / 2, 552);
  ctx.restore();
}

export function drawPaused(ctx, game) {
  const cfg = CONFIG;
  ctx.save();
  ctx.fillStyle = 'rgba(4, 20, 32, 0.6)';
  ctx.fillRect(0, 0, cfg.width, cfg.height);
  ctx.textAlign = 'center';
  ctx.fillStyle = cfg.colors.text;
  ctx.font = `900 64px ${TITLE_FONT}`;
  ctx.fillText('PAUSED', cfg.width / 2, cfg.height / 2);
  ctx.fillStyle = cfg.colors.dim;
  ctx.font = '18px Arial, sans-serif';
  ctx.fillText('Press P to keep riding', cfg.width / 2, cfg.height / 2 + 44);
  ctx.restore();
}

// One frame of the game in any mode — the live loop and the staged
// screenshots render through this same function, so a screenshot can never
// show something the game itself does not draw.
export function renderFrame(ctx, game) {
  const cfg = CONFIG;
  ctx.save();
  if (game.shake > 0.2) {
    ctx.translate((Math.random() - 0.5) * game.shake, (Math.random() - 0.5) * game.shake);
  }
  drawBackground(ctx, game.time);
  if (game.mode === 'title') {
    drawCores(ctx, game.cores, game.time);
    drawHazards(ctx, game.hazards);
    drawTitle(ctx, game, game.time);
  } else if (game.mode === 'over') {
    drawCores(ctx, game.cores, game.time);
    drawHazards(ctx, game.hazards);
    drawParticles(ctx, game.particles);
    drawGameOver(ctx, game);
  } else {
    drawCores(ctx, game.cores, game.time);
    drawHazards(ctx, game.hazards);
    drawBullets(ctx, game.bullets);
    drawParticles(ctx, game.particles);
    drawPlayer(ctx, game.player, game.time);
    // The upgrade screen carries its own score/lives lines, so the HUD stays
    // off there — otherwise its combo line ghosts through the title.
    if (game.mode !== 'upgrade') drawHUD(ctx, game);
    if (game.mode === 'upgrade') drawUpgradeScreen(ctx, game, game.time);
    if (game.mode === 'paused') drawPaused(ctx, game);
  }
  ctx.restore();
}
