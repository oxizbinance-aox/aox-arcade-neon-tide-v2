// Particles and floating score text: explosion bursts, sparks that fly out
// and fade, and the "+300" numbers that rise off a pop or a risky grab. They
// are the game's juice — a pop without a burst reads as nothing happening.

import { range } from './random.js';

export function createParticles() {
  return { sparks: [], texts: [] };
}

export function burst(particles, x, y, color, count, speed) {
  for (let i = 0; i < count; i++) {
    const a = Math.random() * Math.PI * 2;
    const v = range(Math.random, speed * 0.3, speed);
    particles.sparks.push({
      x, y,
      vx: Math.cos(a) * v,
      vy: Math.sin(a) * v,
      life: range(Math.random, 0.3, 0.7),
      maxLife: 0.7,
      size: range(Math.random, 2, 5),
      color,
    });
  }
}

export function explosion(particles, x, y, color) {
  burst(particles, x, y, color, 16, 260);
  burst(particles, x, y, '#ffffff', 6, 180);
  particles.texts.push({ x, y: y - 10, text: '', life: 0.45, maxLife: 0.45, kind: 'ring', color });
}

export function floatText(particles, x, y, text, color) {
  particles.texts.push({ x, y, text, life: 1.1, kind: 'text', color });
}

export function updateParticles(particles, dt) {
  for (const s of particles.sparks) {
    s.x += s.vx * dt;
    s.y += s.vy * dt;
    s.vx *= 1 - 2.2 * dt;
    s.vy *= 1 - 2.2 * dt;
    s.life -= dt;
  }
  particles.sparks = particles.sparks.filter((s) => s.life > 0);
  for (const t of particles.texts) {
    t.y -= 42 * dt;
    t.life -= dt;
  }
  particles.texts = particles.texts.filter((t) => t.life > 0);
}

export function drawParticles(ctx, particles) {
  ctx.save();
  for (const s of particles.sparks) {
    ctx.globalAlpha = Math.max(0, s.life / s.maxLife);
    ctx.fillStyle = s.color;
    ctx.beginPath();
    ctx.arc(s.x, s.y, s.size, 0, Math.PI * 2);
    ctx.fill();
  }
  for (const t of particles.texts) {
    if (t.kind === 'ring') {
      const progress = 1 - Math.max(0, t.life) / (t.maxLife || 0.45);
      ctx.globalAlpha = Math.max(0, t.life / (t.maxLife || 0.45)) * 0.9;
      ctx.strokeStyle = t.color;
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(t.x, t.y + 10, 8 + progress * 46, 0, Math.PI * 2);
      ctx.stroke();
    } else {
      ctx.globalAlpha = Math.min(1, t.life);
      ctx.fillStyle = t.color;
      ctx.font = '900 22px Arial, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(t.text, t.x, t.y);
    }
  }
  ctx.restore();
}
