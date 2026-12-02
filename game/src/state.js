// The whole game state in one factory, so the live game and the staged
// screenshot states are built the same way and cannot drift apart.

import { CONFIG } from './config.js';
import { makeRng } from './random.js';
import { createPlayer } from './player.js';
import { createBullets } from './bullets.js';
import { createHazards } from './hazards.js';
import { createCores } from './cores.js';
import { createScoring } from './comboRisk.js';
import { createUpgrades } from './upgrades.js';
import { createParticles } from './particles.js';

export function createGameState(seed) {
  return {
    mode: 'title',
    time: 0,
    score: 0,
    best: 0,
    lives: CONFIG.startLives,
    wave: 0,
    storm: false,
    deathReason: '',
    lastWaveBonus: 0,
    shake: 0,
    waveBanner: null,
    rng: makeRng((seed >>> 0) || 1),
    player: createPlayer(),
    bullets: createBullets(),
    hazards: createHazards(),
    cores: createCores(),
    particles: createParticles(),
    scoring: createScoring(),
    upgrades: createUpgrades(),
    sfx: null,
    input: null,
    stats: { popped: 0, grabbed: 0, shots: 0 },
  };
}
