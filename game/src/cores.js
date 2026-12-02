// Tide-cores: gold diamonds that bob on the water. They spawn in small
// clusters near live embers on purpose — the richest grab is the riskiest
// one. The Core Magnet upgrade pulls nearby cores toward the skiff.

import { CONFIG } from './config.js';
import { distance, pick, range } from './random.js';

export function createCores() {
  return [];
}

export function spawnWaveCores(cores, wave, rng, hazards) {
  const cfg = CONFIG;
  const count = cfg.coresPerWave(wave);
  for (let i = 0; i < count; i++) {
    // Half the cores spawn near a random ember (the risk spot); the rest
    // spread across open water.
    let x, y;
    if (hazards.length > 0 && rng() < 0.55) {
      const anchor = pick(rng, hazards);
      const a = range(rng, 0, Math.PI * 2);
      const d = range(rng, 55, 100);
      x = anchor.x + Math.cos(a) * d;
      y = anchor.y + Math.sin(a) * d;
    } else {
      x = range(rng, 80, cfg.width - 80);
      y = range(rng, cfg.hudTop + 60, cfg.height - 80);
    }
    cores.push({
      x: Math.max(50, Math.min(cfg.width - 50, x)),
      y: Math.max(cfg.hudTop + 40, Math.min(cfg.height - 50, y)),
      baseY: 0,
      phase: range(rng, 0, Math.PI * 2),
      pulse: range(rng, 0.8, 1.2),
    });
  }
  for (const c of cores) c.baseY = c.y;
}

export function updateCores(cores, player, dt, time, magnet) {
  const cfg = CONFIG;
  for (const c of cores) {
    c.y = c.baseY + Math.sin(time * 2 + c.phase) * 5;
    if (magnet) {
      const d = distance(c.x, c.y, player.x, player.y);
      if (d < cfg.magnetRadius && d > 4) {
        const pull = cfg.magnetPull * (1 - d / cfg.magnetRadius);
        c.x += ((player.x - c.x) / d) * pull * dt;
        c.y += ((player.y - c.y) / d) * pull * dt;
        c.baseY = c.y;
      }
    }
  }
}

export function nearestEmberDistance(core, hazards) {
  let best = Infinity;
  for (const h of hazards) {
    const d = distance(core.x, core.y, h.x, h.y);
    if (d < best) best = d;
  }
  return best;
}

export function drawCores(ctx, cores, time) {
  const cfg = CONFIG;
  for (const c of cores) {
    const pulse = 1 + Math.sin(time * 3 + c.phase) * 0.12;
    const r = cfg.coreRadius * pulse * c.pulse;
    ctx.save();
    ctx.translate(c.x, c.y);
    ctx.rotate(Math.PI / 4 + Math.sin(time + c.phase) * 0.15);
    ctx.shadowColor = cfg.colors.core;
    ctx.shadowBlur = 20;
    ctx.fillStyle = cfg.colors.core;
    ctx.fillRect(-r * 0.7, -r * 0.7, r * 1.4, r * 1.4);
    ctx.shadowBlur = 0;
    ctx.fillStyle = cfg.colors.coreGlow;
    ctx.fillRect(-r * 0.32, -r * 0.32, r * 0.64, r * 0.64);
    ctx.restore();
  }
}
