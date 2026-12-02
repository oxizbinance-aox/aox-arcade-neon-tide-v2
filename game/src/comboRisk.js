// Combo, risk bonus and the Riptide Surge meter — the scoring heart.
// Every third scoring action raises the multiplier (up to x12); the combo
// decays after 4 seconds without a score and one hit wipes it to x1. A core
// grabbed close to a live ember pays a risk bonus on top. Scoring also fills
// the surge meter; at full, Shift fires a 4-second surge: double fire rate,
// piercing bolts, double score.

import { CONFIG } from './config.js';

export function createScoring() {
  return {
    chain: 0,
    multiplier: 1,
    decay: 0,
    bestCombo: 1,
    surgeMeter: 0,
    surgeActive: false,
    surgeTimer: 0,
  };
}

export function scoringGain(scoring, baseValue, riskDistance) {
  const cfg = CONFIG;
  scoring.chain += 1;
  scoring.decay = cfg.comboDecaySeconds;
  scoring.multiplier = Math.min(
    1 + Math.floor(scoring.chain / cfg.comboStepsPerMultiplier),
    cfg.comboMaxMultiplier,
  );
  if (scoring.multiplier > scoring.bestCombo) scoring.bestCombo = scoring.multiplier;
  const risky = riskDistance !== undefined && riskDistance < cfg.riskRadius;
  const riskBonus = risky ? cfg.riskBonusPerStep * scoring.multiplier : 0;
  const surgeTimes = scoring.surgeActive ? 2 : 1;
  const points = (baseValue + riskBonus) * scoring.multiplier * surgeTimes;
  scoring.surgeMeter = Math.min(
    cfg.surgeMax,
    scoring.surgeMeter + (risky ? cfg.surgeEmberGain + 2 : cfg.surgeEmberGain),
  );
  return { points, riskBonus, risky, multiplier: scoring.multiplier };
}

export function coreGain(scoring, riskDistance) {
  const cfg = CONFIG;
  const result = scoringGain(scoring, cfg.coreValue, riskDistance);
  scoring.surgeMeter = Math.min(cfg.surgeMax, scoring.surgeMeter + cfg.surgeCoreGain);
  return result;
}

export function updateScoring(scoring, dt) {
  const cfg = CONFIG;
  if (scoring.decay > 0) {
    scoring.decay -= dt;
    if (scoring.decay <= 0) {
      scoring.chain = 0;
      scoring.multiplier = 1;
    }
  }
  if (scoring.surgeActive) {
    scoring.surgeTimer -= dt;
    if (scoring.surgeTimer <= 0) scoring.surgeActive = false;
  }
}

export function trySurge(scoring) {
  const cfg = CONFIG;
  if (scoring.surgeMeter < cfg.surgeMax || scoring.surgeActive) return false;
  scoring.surgeActive = true;
  scoring.surgeTimer = cfg.surgeSeconds;
  scoring.surgeMeter = 0;
  return true;
}

export function resetCombo(scoring) {
  scoring.chain = 0;
  scoring.multiplier = 1;
  scoring.decay = 0;
}

export function drawSurgeMeter(ctx, scoring, x, y, width) {
  const cfg = CONFIG;
  const full = scoring.surgeMeter >= cfg.surgeMax;
  ctx.save();
  ctx.fillStyle = 'rgba(0, 0, 0, 0.45)';
  ctx.fillRect(x - width / 2, y, width, 10);
  const fill = scoring.surgeActive ? 1 : scoring.surgeMeter / cfg.surgeMax;
  ctx.fillStyle = scoring.surgeActive ? cfg.colors.surge : full ? cfg.colors.gold : cfg.colors.player;
  ctx.shadowColor = ctx.fillStyle;
  ctx.shadowBlur = full || scoring.surgeActive ? 12 : 0;
  ctx.fillRect(x - width / 2, y, width * fill, 10);
  ctx.shadowBlur = 0;
  ctx.strokeStyle = 'rgba(234, 252, 255, 0.6)';
  ctx.lineWidth = 1;
  ctx.strokeRect(x - width / 2, y, width, 10);
  ctx.fillStyle = full || scoring.surgeActive ? cfg.colors.surge : cfg.colors.dim;
  ctx.font = '700 13px Arial, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(
    scoring.surgeActive ? 'RIPTIDE SURGE!' : full ? 'SURGE READY — PRESS SHIFT' : 'RIPTIDE SURGE',
    x,
    y + 26,
  );
  ctx.restore();
}
