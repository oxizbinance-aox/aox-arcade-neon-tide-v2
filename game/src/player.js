// The tide-skiff: thrust steering with drag, mouse steering toward the
// pointer, a short engine trail, and the Aegis shield ring. The skiff always
// points where it moves; the nose is where bullets leave.

import { CONFIG } from './config.js';
import { clamp, distance } from './random.js';
import { steerAxis, wantsFire } from './input.js';

export function createPlayer() {
  return {
    x: CONFIG.width / 2,
    y: CONFIG.height / 2 + 60,
    vx: 0,
    vy: 0,
    angle: -Math.PI / 2,
    fireTimer: 0,
    invulnerable: 0,
    shield: false,
    trail: [],
    flame: 0,
  };
}

export function updatePlayer(player, input, dt, onFire) {
  const cfg = CONFIG;
  const axis = steerAxis(input);
  let ax = axis.x * cfg.playerThrust;
  let ay = axis.y * cfg.playerThrust;

  // Mouse held: steer toward the pointer instead of the keys.
  if (input.mouse.down && input.mouse.inside) {
    const d = distance(player.x, player.y, input.mouse.x, input.mouse.y);
    if (d > 12) {
      ax = ((input.mouse.x - player.x) / d) * cfg.playerThrust;
      ay = ((input.mouse.y - player.y) / d) * cfg.playerThrust;
    }
  }

  player.vx += ax * dt;
  player.vy += ay * dt;
  const drag = Math.max(0, 1 - cfg.playerDrag * dt);
  player.vx *= drag;
  player.vy *= drag;
  const speed = Math.hypot(player.vx, player.vy);
  if (speed > cfg.playerMaxSpeed) {
    player.vx = (player.vx / speed) * cfg.playerMaxSpeed;
    player.vy = (player.vy / speed) * cfg.playerMaxSpeed;
  }
  player.x = clamp(player.x + player.vx * dt, 30, cfg.width - 30);
  player.y = clamp(player.y + player.vy * dt, cfg.hudTop + 20, cfg.height - 30);
  if (speed > 40) player.angle = Math.atan2(player.vy, player.vx);

  player.flame = speed / cfg.playerMaxSpeed;
  player.trail.push({ x: player.x, y: player.y, life: 0.35 });
  if (player.trail.length > 18) player.trail.shift();
  for (const dot of player.trail) dot.life -= dt;
  player.trail = player.trail.filter((dot) => dot.life > 0);

  if (player.invulnerable > 0) player.invulnerable -= dt;

  // Fire while Space or the mouse is held, on a fixed timer.
  player.fireTimer -= dt;
  if (wantsFire(input) && player.fireTimer <= 0) {
    player.fireTimer = cfg.fireInterval;
    onFire(player);
  }
}

export function drawPlayer(ctx, player, time) {
  const cfg = CONFIG;
  const blink = player.invulnerable > 0 && Math.floor(time * 14) % 2 === 0;
  if (blink) return;

  // Engine trail, fading behind the skiff.
  for (const dot of player.trail) {
    ctx.globalAlpha = (dot.life / 0.35) * 0.5;
    ctx.fillStyle = cfg.colors.player;
    ctx.beginPath();
    ctx.arc(dot.x, dot.y, 5, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;

  ctx.save();
  ctx.translate(player.x, player.y);
  ctx.rotate(player.angle);

  // Glow.
  ctx.shadowColor = cfg.colors.player;
  ctx.shadowBlur = 26;

  // Hull: a broad arrowhead with a cockpit and side fins, drawn big so it
  // reads at contact-sheet size.
  ctx.fillStyle = cfg.colors.player;
  ctx.beginPath();
  ctx.moveTo(30, 0);
  ctx.lineTo(-16, -20);
  ctx.lineTo(-8, 0);
  ctx.lineTo(-16, 20);
  ctx.closePath();
  ctx.fill();
  ctx.shadowBlur = 0;
  ctx.fillStyle = cfg.colors.playerCore;
  ctx.beginPath();
  ctx.arc(8, 0, 7, 0, Math.PI * 2);
  ctx.fill();

  // Engine flame, longer the faster the skiff moves.
  const flameLen = 10 + player.flame * 22;
  ctx.fillStyle = '#ffb347';
  ctx.beginPath();
  ctx.moveTo(-16, -6);
  ctx.lineTo(-16 - flameLen, 0);
  ctx.lineTo(-16, 6);
  ctx.closePath();
  ctx.fill();
  ctx.restore();

  // Aegis shield: a bright ring that says "one hit is free" at a glance.
  if (player.shield) {
    ctx.save();
    ctx.strokeStyle = '#7dff5e';
    ctx.lineWidth = 3;
    ctx.shadowColor = '#7dff5e';
    ctx.shadowBlur = 18;
    ctx.beginPath();
    ctx.arc(player.x, player.y, 40 + Math.sin(time * 5) * 2, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
  }
}

export function playerHit(player) {
  // Returns true when the hit costs a life; false when the shield eats it.
  if (player.shield) {
    player.shield = false;
    player.invulnerable = CONFIG.invulnerableSeconds;
    return false;
  }
  player.invulnerable = CONFIG.invulnerableSeconds;
  return true;
}
