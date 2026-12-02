// Wave-clear upgrade choice: after every cleared wave the player picks one
// of three cards (keys 1/2/3 or click). Spread Shot adds a barrel (max 3),
// Aegis Shield absorbs one hit (picking it again while it holds grants a
// life, up to 5), Core Magnet pulls cores toward the skiff. The choice is
// the game's depth system — it is a real decision, not a label.

import { CONFIG } from './config.js';

export const UPGRADES = [
  {
    id: 'spread',
    key: '1',
    name: 'SPREAD SHOT',
    line: '+1 barrel — fire a wider fan of bolts',
    detail: 'More bolts per shot. Stacks to 3 barrels.',
  },
  {
    id: 'aegis',
    key: '2',
    name: 'AEGIS SHIELD',
    line: 'Absorb one hit — shield breaks first',
    detail: 'A green ring guards the skiff. Pick again for +1 life.',
  },
  {
    id: 'magnet',
    key: '3',
    name: 'CORE MAGNET',
    line: 'Tide-cores drift toward the skiff',
    detail: 'Grab cores from farther away — safer risk bonuses.',
  },
];

export function createUpgrades() {
  return { spread: 1, aegis: false, magnet: false };
}

export function applyUpgrade(game, id) {
  const cfg = CONFIG;
  if (id === 'spread') game.upgrades.spread = Math.min(game.upgrades.spread + 1, cfg.maxSpread);
  else if (id === 'aegis') {
    if (game.upgrades.aegis) game.lives = Math.min(game.lives + 1, cfg.maxLives);
    else game.upgrades.aegis = true;
  } else if (id === 'magnet') game.upgrades.magnet = true;
  if (game.upgrades.aegis) game.player.shield = true;
}

export function upgradeLevel(game, id) {
  if (id === 'spread') return `${game.upgrades.spread}/${CONFIG.maxSpread}`;
  if (id === 'aegis') return game.upgrades.aegis ? 'HELD' : '—';
  return game.upgrades.magnet ? 'HELD' : '—';
}

export function upgradeCardRects() {
  const cardW = 300;
  const cardH = 210;
  const gap = 36;
  const total = cardW * 3 + gap * 2;
  const x0 = (CONFIG.width - total) / 2;
  const y0 = 268;
  return UPGRADES.map((card, i) => ({
    id: card.id,
    x: x0 + i * (cardW + gap),
    y: y0,
    w: cardW,
    h: cardH,
  }));
}

export function drawUpgradeCards(ctx, game, time) {
  const cfg = CONFIG;
  const rects = upgradeCardRects();
  const cardW = 300;
  const cardH = 210;
  UPGRADES.forEach((card, i) => {
    const { x, y } = rects[i];
    const pulse = 1 + Math.sin(time * 3 + i) * 0.015;
    ctx.save();
    ctx.translate(x + cardW / 2, y + cardH / 2);
    ctx.scale(pulse, pulse);
    ctx.translate(-cardW / 2, -cardH / 2);
    ctx.fillStyle = '#0a3a4f';
    ctx.strokeStyle = cfg.colors.player;
    ctx.lineWidth = 2;
    ctx.shadowColor = cfg.colors.player;
    ctx.shadowBlur = 16;
    ctx.beginPath();
    ctx.roundRect(0, 0, cardW, cardH, 12);
    ctx.fill();
    ctx.stroke();
    ctx.shadowBlur = 0;

    // Key hint.
    ctx.fillStyle = cfg.colors.gold;
    ctx.font = '900 22px Arial, sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText(`[${card.key}]`, 18, 36);

    // Icon: spread = three bolts, aegis = ring, magnet = diamond.
    ctx.save();
    ctx.translate(150, 88);
    if (card.id === 'spread') {
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 5;
      ctx.lineCap = 'round';
      ctx.shadowColor = cfg.colors.bulletGlow;
      ctx.shadowBlur = 12;
      for (const a of [-0.35, 0, 0.35]) {
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.lineTo(Math.sin(a) * 44, -Math.cos(a) * 44);
        ctx.stroke();
      }
    } else if (card.id === 'aegis') {
      ctx.strokeStyle = '#7dff5e';
      ctx.lineWidth = 5;
      ctx.shadowColor = '#7dff5e';
      ctx.shadowBlur = 12;
      ctx.beginPath();
      ctx.arc(0, 0, 34, 0, Math.PI * 2);
      ctx.stroke();
      ctx.fillStyle = '#7dff5e';
      ctx.beginPath();
      ctx.arc(0, 0, 10, 0, Math.PI * 2);
      ctx.fill();
    } else {
      ctx.fillStyle = cfg.colors.core;
      ctx.shadowColor = cfg.colors.core;
      ctx.shadowBlur = 14;
      ctx.rotate(Math.PI / 4);
      ctx.fillRect(-22, -22, 44, 44);
    }
    ctx.restore();

    ctx.fillStyle = cfg.colors.text;
    ctx.font = '900 24px Arial, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(card.name, cardW / 2, 148);
    ctx.fillStyle = cfg.colors.dim;
    ctx.font = '15px Arial, sans-serif';
    ctx.fillText(card.line, cardW / 2, 174);
    ctx.fillStyle = cfg.colors.gold;
    ctx.font = '700 14px Arial, sans-serif';
    ctx.fillText(`NOW: ${upgradeLevel(game, card.id)}`, cardW / 2, 196);
    ctx.restore();
  });
}
