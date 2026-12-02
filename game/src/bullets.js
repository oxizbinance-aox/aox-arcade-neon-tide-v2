// Shots: glowing bolts with a short trail. Spread upgrades add barrels;
// during Riptide Surge the bolts pierce (they keep flying after a hit) and
// fire twice as fast (the fire timer is halved in main.js).

import { CONFIG } from './config.js';

export function createBullets() {
  return [];
}

export function fireSpread(bullets, player, barrels, piercing) {
  const cfg = CONFIG;
  const spreadStep = 0.16;
  const start = -((barrels - 1) * spreadStep) / 2;
  for (let i = 0; i < barrels; i++) {
    const angle = player.angle + start + i * spreadStep;
    const noseX = player.x + Math.cos(player.angle) * 30;
    const noseY = player.y + Math.sin(player.angle) * 30;
    bullets.push({
      x: noseX,
      y: noseY,
      vx: Math.cos(angle) * cfg.bulletSpeed,
      vy: Math.sin(angle) * cfg.bulletSpeed,
      angle,
      pierce: piercing,
      life: 1.1,
      trail: [],
    });
  }
}

export function updateBullets(bullets, dt) {
  const cfg = CONFIG;
  for (const b of bullets) {
    b.trail.push({ x: b.x, y: b.y, life: 0.16 });
    if (b.trail.length > 6) b.trail.shift();
    b.x += b.vx * dt;
    b.y += b.vy * dt;
    b.life -= dt;
    for (const dot of b.trail) dot.life -= dt;
    b.trail = b.trail.filter((dot) => dot.life > 0);
  }
  return bullets.filter(
    (b) => b.life > 0 && b.x > -20 && b.x < cfg.width + 20 && b.y > -20 && b.y < cfg.height + 20,
  );
}

export function drawBullets(ctx, bullets) {
  const cfg = CONFIG;
  ctx.save();
  ctx.lineCap = 'round';
  for (const b of bullets) {
    for (const dot of b.trail) {
      ctx.globalAlpha = (dot.life / 0.16) * 0.45;
      ctx.strokeStyle = cfg.colors.bulletGlow;
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(dot.x, dot.y);
      ctx.lineTo(dot.x - b.vx * 0.012, dot.y - b.vy * 0.012);
      ctx.stroke();
    }
    ctx.globalAlpha = 1;
    ctx.shadowColor = cfg.colors.bulletGlow;
    ctx.shadowBlur = 14;
    ctx.strokeStyle = cfg.colors.bullet;
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(b.x, b.y);
    ctx.lineTo(b.x - b.vx * 0.03, b.y - b.vy * 0.03);
    ctx.stroke();
  }
  ctx.restore();
}
