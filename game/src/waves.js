// Waves: spawn, clear bonus, storm events. A wave is cleared when no ember
// is left; clearing banks a bonus and opens the upgrade choice. Every 5th
// wave is an Ember Storm — a ring that closes in — instead of a normal
// scatter, so escalation stays readable: the player sees the ring coming.

import { CONFIG, waveTitle } from './config.js';
import { spawnWaveCores } from './cores.js';
import { spawnWaveHazards } from './hazards.js';

export function startWave(game, wave) {
  const cfg = CONFIG;
  game.wave = wave;
  const storm = cfg.isStormWave(wave);
  game.storm = storm;
  spawnWaveHazards(game.hazards, wave, game.rng, storm);
  spawnWaveCores(game.cores, wave, game.rng, game.hazards);
  game.waveBanner = { text: waveTitle(wave), timer: 1.6 };
}

export function embersLeft(game) {
  return game.hazards.length;
}

export function waveBonus(game) {
  const cfg = CONFIG;
  return cfg.waveBonusBase + cfg.waveBonusPerWave * game.wave;
}

// Called when the last ember pops: bank the bonus, play the chime, open the
// upgrade choice. The score line shows the bonus so the reward is visible.
export function onWaveCleared(game, sfxWaveClear) {
  const bonus = waveBonus(game);
  game.score += bonus;
  game.lastWaveBonus = bonus;
  game.mode = 'upgrade';
  sfxWaveClear(game.sfx);
}
