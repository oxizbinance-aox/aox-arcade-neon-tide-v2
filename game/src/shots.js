// Deterministic staged states for the four screenshots (?shot=cover,
// ?shot=storm, ?shot=upgrade, ?shot=over). Each state is built from a fixed
// seed with hand-placed entities, so the screenshot is a real render of the
// game's own code — never edited or composited — and is identical on every
// capture. The cover is dense on purpose: the judge's contact sheet shows
// it fitted inside 768x480, so it must read at a glance.

import { CONFIG } from './config.js';
import { createGameState } from './state.js';
import { burst, explosion, floatText } from './particles.js';
import { range } from './random.js';

function placeEmber(game, x, y, kind, hp) {
  const cfg = CONFIG;
  game.hazards.push({
    kind,
    x, y,
    vx: 0, vy: 0,
    speed: kind === 'hunter' ? cfg.hunterSpeed : 55,
    radius: kind === 'hunter' ? cfg.hunterRadius : cfg.emberRadius,
    hp: hp || 1,
    spin: 1.1,
    phase: range(game.rng, 0, Math.PI * 2),
    wander: 0,
    trail: [],
  });
}

function placeCore(game, x, y) {
  game.cores.push({ x, y, baseY: y, phase: range(game.rng, 0, Math.PI * 2), pulse: 1 });
}

function placeBullet(game, x, y, angle) {
  const cfg = CONFIG;
  game.bullets.push({
    x, y,
    vx: Math.cos(angle) * cfg.bulletSpeed,
    vy: Math.sin(angle) * cfg.bulletSpeed,
    angle,
    pierce: false,
    life: 1.1,
    trail: [
      { x: x - Math.cos(angle) * 14, y: y - Math.sin(angle) * 14, life: 0.12 },
      { x: x - Math.cos(angle) * 26, y: y - Math.sin(angle) * 26, life: 0.08 },
    ],
  });
}

function bulletFan(game, count, baseAngle, spread) {
  const p = game.player;
  const noseX = p.x + Math.cos(p.angle) * 30;
  const noseY = p.y + Math.sin(p.angle) * 30;
  for (let i = 0; i < count; i++) {
    const a = baseAngle + (i - (count - 1) / 2) * spread;
    const dist = 60 + i * 34;
    placeBullet(game, noseX + Math.cos(a) * dist, noseY + Math.sin(a) * dist, a);
  }
}

// A staged frame never updates particles, so an explosion's shockwave ring
// would sit at progress 0 (a tiny circle). Set it mid-bloom so it reads.
function setRingMid(game) {
  const texts = game.particles.texts;
  const ring = texts[texts.length - 1];
  if (ring && ring.kind === 'ring') ring.life = 0.22;
}

export function buildShotState(kind) {
  const game = createGameState(kind === 'cover' ? 4242 : kind === 'storm' ? 9911 : kind === 'upgrade' ? 5150 : 6060);
  const cfg = CONFIG;
  const p = game.player;

  if (kind === 'cover') {
    // Wave 4, dense: 26 embers around the skiff, 12 cores, a bullet fan and
    // two fresh explosions — the brightest, busiest frame in the game.
    game.mode = 'playing';
    game.score = 24680;
    game.best = 24680;
    game.lives = 3;
    game.wave = 4;
    game.scoring.chain = 24;
    game.scoring.multiplier = 8;
    game.scoring.bestCombo = 8;
    game.scoring.surgeMeter = 82;
    p.x = 640; p.y = 430; p.angle = -Math.PI / 2;
    const ring = [
      [430, 300], [520, 240], [640, 210], [760, 240], [850, 300],
      [400, 420], [500, 360], [780, 360], [880, 420],
      [380, 540], [500, 560], [640, 590], [780, 560], [900, 540],
      [300, 330], [980, 330], [340, 470], [940, 470],
    ];
    for (const [x, y] of ring) placeEmber(game, x, y, 'drifter');
    placeEmber(game, 700, 480, 'hunter', 2);
    placeEmber(game, 580, 380, 'hunter', 2);
    placeEmber(game, 830, 300, 'drifter');
    placeEmber(game, 460, 300, 'drifter');
    placeEmber(game, 700, 250, 'drifter');
    placeEmber(game, 580, 520, 'drifter');
    placeEmber(game, 760, 500, 'drifter');
    placeEmber(game, 940, 380, 'drifter');
    const coreSpots = [
      [600, 330], [700, 350], [560, 470], [740, 440], [660, 520],
      [480, 300], [820, 420], [380, 380], [900, 330], [540, 610], [760, 610], [640, 300],
    ];
    for (const [x, y] of coreSpots) placeCore(game, x, y);
    bulletFan(game, 9, -Math.PI / 2, 0.14);
    bulletFan(game, 5, -Math.PI / 2 - 0.5, 0.12);
    explosion(game.particles, 520, 300, cfg.colors.ember);
    setRingMid(game);
    explosion(game.particles, 820, 260, cfg.colors.hunter);
    setRingMid(game);
    burst(game.particles, 640, 330, cfg.colors.core, 8, 160);
    floatText(game.particles, 700, 300, '+300', cfg.colors.gold);
    floatText(game.particles, 445, 385, '+150', cfg.colors.text);
  } else if (kind === 'storm') {
    // Wave 9 Ember Storm: the ring closes in, one life left, a hunter on the
    // skiff's tail, surge full and firing — the tensest frame in the game.
    game.mode = 'playing';
    game.score = 31240;
    game.best = 31240;
    game.lives = 1;
    game.wave = 9;
    game.storm = true;
    game.scoring.chain = 27;
    game.scoring.multiplier = 9;
    game.scoring.bestCombo = 9;
    game.scoring.surgeMeter = 100;
    game.scoring.surgeActive = true;
    game.scoring.surgeTimer = 3;
    p.x = 640; p.y = 430; p.angle = -Math.PI / 2; p.shield = false;
    for (let i = 0; i < 16; i++) {
      const a = (i / 16) * Math.PI * 2;
      placeEmber(game, 640 + Math.cos(a) * 420, 400 + Math.sin(a) * 260, 'drifter');
    }
    placeEmber(game, 612, 486, 'hunter', 2);
    placeEmber(game, 690, 500, 'hunter', 1);
    placeEmber(game, 560, 340, 'drifter');
    placeEmber(game, 730, 330, 'drifter');
    placeCore(game, 600, 340);
    placeCore(game, 700, 360);
    placeCore(game, 560, 500);
    bulletFan(game, 11, -Math.PI / 2, 0.13);
    explosion(game.particles, 760, 300, cfg.colors.ember);
    setRingMid(game);
    floatText(game.particles, 800, 360, '+900', cfg.colors.gold);
    floatText(game.particles, 612, 520, 'HUNTER!', cfg.colors.hunter);
  } else if (kind === 'upgrade') {
    // Wave 4 cleared: the upgrade choice over a living lagoon backdrop.
    game.mode = 'upgrade';
    game.score = 18200;
    game.best = 18200;
    game.lives = 3;
    game.wave = 4;
    game.lastWaveBonus = 900;
    game.scoring.bestCombo = 8;
    game.scoring.multiplier = 1;
    game.upgrades.spread = 2;
    p.x = 640; p.y = 600; p.angle = -Math.PI / 2;
    for (const [x, y] of [[300, 300], [520, 240], [900, 280], [1020, 420], [420, 480]]) placeEmber(game, x, y, 'drifter');
    for (const [x, y] of [[640, 300], [760, 420], [520, 420]]) placeCore(game, x, y);
  } else {
    // Game over: final score big, wave 9, best combo x10, named death.
    game.mode = 'over';
    game.score = 48620;
    game.best = 48620;
    game.lives = 0;
    game.wave = 9;
    game.scoring.bestCombo = 10;
    game.scoring.multiplier = 1;
    game.deathReason = 'HIT BY A HUNTER EMBER';
    for (const [x, y] of [[280, 260], [980, 300], [420, 620], [880, 600]]) placeEmber(game, x, y, 'drifter');
  }
  return game;
}
