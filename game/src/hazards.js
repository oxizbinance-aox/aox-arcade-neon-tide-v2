// Embers: the hazards. Drifters wander and drift inward; hunters (magenta)
// steer toward the skiff when it comes within sense range, with a visible
// trail so the chase reads. Storm waves spawn a ring that closes in.
// Every ember has hit points: drifters pop in one shot, hunters take two.

import { CONFIG } from './config.js';
import { angleTo, clamp, distance, range } from './random.js';

export function createHazards() {
  return [];
}

function spawnDrifter(hazards, rng, wave, edge) {
  const cfg = CONFIG;
  const margin = 60;
  let x, y;
  if (edge === 0) { x = range(rng, 0, cfg.width); y = cfg.hudTop + 20; }
  else if (edge === 1) { x = range(rng, 0, cfg.width); y = cfg.height - 20; }
  else if (edge === 2) { x = 20; y = range(rng, cfg.hudTop + 40, cfg.height - 20); }
  else { x = cfg.width - 20; y = range(rng, cfg.hudTop + 40, cfg.height - 20); }
  hazards.push({
    kind: 'drifter',
    x, y,
    vx: range(rng, -1, 1),
    vy: range(rng, -1, 1),
    speed: range(rng, cfg.emberDriftMin, cfg.emberDriftMax) * (1 + wave * 0.04),
    radius: cfg.emberRadius + range(rng, -3, 4),
    hp: 1,
    spin: range(rng, 0.4, 1.4),
    phase: range(rng, 0, Math.PI * 2),
    wander: range(rng, 0, Math.PI * 2),
    trail: [],
  });
}

function spawnHunter(hazards, rng, wave) {
  const cfg = CONFIG;
  const edge = Math.floor(rng() * 4);
  let x, y;
  if (edge === 0) { x = range(rng, 100, cfg.width - 100); y = cfg.hudTop + 30; }
  else if (edge === 1) { x = range(rng, 100, cfg.width - 100); y = cfg.height - 30; }
  else if (edge === 2) { x = 30; y = range(rng, cfg.hudTop + 60, cfg.height - 30); }
  else { x = cfg.width - 30; y = range(rng, cfg.hudTop + 60, cfg.height - 30); }
  hazards.push({
    kind: 'hunter',
    x, y,
    vx: 0, vy: 0,
    speed: cfg.hunterSpeed * (1 + wave * 0.03),
    radius: cfg.hunterRadius,
    hp: cfg.hunterHp,
    spin: range(rng, 1.5, 2.4),
    phase: range(rng, 0, Math.PI * 2),
    wander: 0,
    trail: [],
  });
}

export function spawnWaveHazards(hazards, wave, rng, storm) {
  const cfg = CONFIG;
  const total = cfg.embersPerWave(wave);
  const hunters = cfg.huntersPerWave(wave);
  if (storm) {
    // Ember storm: a ring of embers closes in from all sides.
    for (let i = 0; i < cfg.stormRingCount; i++) {
      const a = (i / cfg.stormRingCount) * Math.PI * 2;
      const cx = cfg.width / 2;
      const cy = cfg.height / 2 + 40;
      const r = 430;
      hazards.push({
        kind: 'drifter', storm: true,
        x: cx + Math.cos(a) * r, y: cy + Math.sin(a) * r * 0.62,
        vx: 0, vy: 0, speed: cfg.stormCloseSpeed,
        radius: cfg.emberRadius, hp: 1,
        spin: 1.2, phase: range(rng, 0, Math.PI * 2), wander: 0, trail: [],
      });
    }
    return;
  }
  for (let i = 0; i < total; i++) spawnDrifter(hazards, rng, wave, i % 4);
  for (let i = 0; i < hunters; i++) spawnHunter(hazards, rng, wave);
}

export function updateHazards(hazards, player, dt, time) {
  const cfg = CONFIG;
  for (const h of hazards) {
    h.phase += h.spin * dt;
    if (h.storm) {
      // Storm embers close straight in on the lagoon's centre.
      const a = angleTo(h.x, h.y, cfg.width / 2, cfg.height / 2 + 40);
      h.x += Math.cos(a) * h.speed * dt;
      h.y += Math.sin(a) * h.speed * dt;
    } else if (h.kind === 'hunter') {
      const d = distance(h.x, h.y, player.x, player.y);
      const a = d < cfg.hunterSense ? angleTo(h.x, h.y, player.x, player.y) : h.wander;
      if (d >= cfg.hunterSense) h.wander += (Math.random() - 0.5) * 2.4 * dt;
      h.vx = Math.cos(a) * h.speed;
      h.vy = Math.sin(a) * h.speed;
      h.x += h.vx * dt;
      h.y += h.vy * dt;
      h.trail.push({ x: h.x, y: h.y, life: 0.3 });
      if (h.trail.length > 10) h.trail.shift();
    } else {
      h.wander += (Math.random() - 0.5) * 3 * dt;
      h.vx = Math.cos(h.wander) * h.speed;
      h.vy = Math.sin(h.wander) * h.speed + 12;
      h.x += h.vx * dt;
      h.y += h.vy * dt;
    }
    // Drifters bounce off the walls; hunters wrap around the edges.
    if (h.kind === 'drifter' && !h.storm) {
      if (h.x < 24 || h.x > cfg.width - 24) { h.wander = Math.PI - h.wander; h.x = clamp(h.x, 24, cfg.width - 24); }
      if (h.y < cfg.hudTop + 16 || h.y > cfg.height - 24) { h.wander = -h.wander; h.y = clamp(h.y, cfg.hudTop + 16, cfg.height - 24); }
    }
    if (h.kind === 'hunter') {
      if (h.x < -30) h.x = cfg.width + 30;
      if (h.x > cfg.width + 30) h.x = -30;
      if (h.y < cfg.hudTop) h.y = cfg.height + 30;
      if (h.y > cfg.height + 30) h.y = cfg.hudTop;
    }
    for (const dot of h.trail) dot.life -= dt;
    h.trail = h.trail.filter((dot) => dot.life > 0);
  }
}

function drawEmberShape(ctx, h, color, coreColor) {
  const spikes = h.kind === 'hunter' ? 6 : 8;
  ctx.save();
  ctx.translate(h.x, h.y);
  ctx.rotate(h.phase);
  ctx.shadowColor = color;
  ctx.shadowBlur = 24;
  ctx.fillStyle = color;
  ctx.beginPath();
  for (let i = 0; i < spikes * 2; i++) {
    const r = i % 2 === 0 ? h.radius : h.radius * 0.55;
    const a = (i / (spikes * 2)) * Math.PI * 2;
    if (i === 0) ctx.moveTo(Math.cos(a) * r, Math.sin(a) * r);
    else ctx.lineTo(Math.cos(a) * r, Math.sin(a) * r);
  }
  ctx.closePath();
  ctx.fill();
  ctx.shadowBlur = 0;
  ctx.fillStyle = coreColor;
  ctx.beginPath();
  ctx.arc(0, 0, h.radius * 0.42, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

export function drawHazards(ctx, hazards) {
  const cfg = CONFIG;
  for (const h of hazards) {
    if (h.kind === 'hunter') {
      for (const dot of h.trail) {
        ctx.globalAlpha = (dot.life / 0.3) * 0.5;
        ctx.fillStyle = cfg.colors.hunter;
        ctx.beginPath();
        ctx.arc(dot.x, dot.y, 6, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalAlpha = 1;
    }
    if (h.kind === 'hunter') drawEmberShape(ctx, h, cfg.colors.hunter, cfg.colors.hunterCore);
    else drawEmberShape(ctx, h, cfg.colors.ember, cfg.colors.emberCore);
    // Hunters show their remaining hit points as a small white ring.
    if (h.kind === 'hunter' && h.hp > 1) {
      ctx.save();
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 2;
      ctx.globalAlpha = 0.85;
      ctx.beginPath();
      ctx.arc(h.x, h.y, h.radius + 7, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }
  }
}
