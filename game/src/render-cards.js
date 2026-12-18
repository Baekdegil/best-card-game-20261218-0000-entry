// Card rendering: huge cost gem, element shape, creature art, attack/health.
// Readable at thumbnail size is the whole point — numbers first, words second.
import { ELEMENTS, FONT } from './config.js';

export function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

export function drawElementShape(ctx, el, x, y, s, colour) {
  const shape = ELEMENTS[el].shape;
  ctx.save();
  ctx.translate(x, y);
  ctx.fillStyle = colour;
  ctx.beginPath();
  if (shape === 'flame') {
    // Leaning, notched flame — never mistaken for the Tide drop.
    ctx.moveTo(s * 0.28, -s);
    ctx.bezierCurveTo(s * 0.1, -s * 0.45, s * 0.85, -s * 0.35, s * 0.72, s * 0.25);
    ctx.bezierCurveTo(s * 0.62, s * 0.72, s * 0.3, s * 0.9, -s * 0.05, s * 0.88);
    ctx.bezierCurveTo(-s * 0.62, s * 0.85, -s * 0.82, s * 0.3, -s * 0.5, -s * 0.12);
    ctx.bezierCurveTo(-s * 0.34, -s * 0.34, -s * 0.42, -s * 0.62, -s * 0.18, -s * 0.78);
    ctx.bezierCurveTo(-s * 0.05, -s * 0.6, s * 0.08, -s * 0.62, s * 0.28, -s);
  } else if (shape === 'drop') {
    ctx.moveTo(0, -s);
    ctx.bezierCurveTo(s * 0.7, -s * 0.1, s * 0.72, s * 0.45, 0, s * 0.85);
    ctx.bezierCurveTo(-s * 0.72, s * 0.45, -s * 0.7, -s * 0.1, 0, -s);
  } else if (shape === 'leaf') {
    // Tilted leaf with a stem, distinct from both flame and drop.
    ctx.rotate(0.6);
    ctx.moveTo(0, -s);
    ctx.quadraticCurveTo(s * 0.95, -s * 0.2, 0, s * 0.9);
    ctx.quadraticCurveTo(-s * 0.95, -s * 0.2, 0, -s);
  } else { // star
    for (let i = 0; i < 10; i++) {
      const r = i % 2 === 0 ? s : s * 0.45;
      const a = -Math.PI / 2 + (i * Math.PI) / 5;
      const px = Math.cos(a) * r, py = Math.sin(a) * r;
      if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
    }
    ctx.closePath();
  }
  ctx.fill();
  ctx.restore();
}

// A simple geometric critter, varied by card name so each card feels distinct.
function drawCreature(ctx, card, cx, cy, s) {
  const el = ELEMENTS[card.el];
  let hash = 0;
  for (const ch of card.name) hash = (hash * 31 + ch.charCodeAt(0)) >>> 0;
  const horns = hash % 3;          // 0 none, 1 two horns, 2 crest
  const eyes = 1 + (hash % 2);     // one big eye or two
  ctx.save();
  ctx.translate(cx, cy);
  // Element features behind the body, so each suit has its own silhouette:
  // Ember flame mane, Tide fins, Thorn antlers, Star wings and halo.
  ctx.fillStyle = el.soft;
  if (card.el === 'ember') {
    for (let i = 0; i < 7; i++) {
      const a = Math.PI * (0.95 + i * 0.18);
      ctx.save();
      ctx.rotate(a + Math.PI / 2);
      ctx.beginPath();
      ctx.moveTo(-s * 0.16, -s * 0.55);
      ctx.quadraticCurveTo(0, -s * 1.18, s * 0.16, -s * 0.55);
      ctx.closePath(); ctx.fill();
      ctx.restore();
    }
  } else if (card.el === 'tide') {
    for (const dir of [-1, 1]) {
      ctx.beginPath();
      ctx.moveTo(dir * s * 0.55, -s * 0.1);
      ctx.quadraticCurveTo(dir * s * 1.25, -s * 0.55, dir * s * 1.15, s * 0.35);
      ctx.quadraticCurveTo(dir * s * 0.8, s * 0.15, dir * s * 0.6, s * 0.45);
      ctx.closePath(); ctx.fill();
    }
  } else if (card.el === 'thorn') {
    ctx.strokeStyle = el.soft;
    ctx.lineWidth = s * 0.13;
    ctx.lineCap = 'round';
    for (const dir of [-1, 1]) {
      ctx.beginPath();
      ctx.moveTo(dir * s * 0.35, -s * 0.55);
      ctx.quadraticCurveTo(dir * s * 0.75, -s * 0.95, dir * s * 0.95, -s * 1.15);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(dir * s * 0.62, -s * 0.82);
      ctx.lineTo(dir * s * 0.98, -s * 0.78);
      ctx.stroke();
    }
  } else { // star wings + halo
    for (const dir of [-1, 1]) {
      ctx.beginPath();
      ctx.moveTo(dir * s * 0.5, -s * 0.25);
      ctx.quadraticCurveTo(dir * s * 1.3, -s * 0.85, dir * s * 1.22, -s * 0.05);
      ctx.quadraticCurveTo(dir * s * 0.95, -s * 0.18, dir * s * 1.05, s * 0.3);
      ctx.quadraticCurveTo(dir * s * 0.72, s * 0.18, dir * s * 0.55, s * 0.4);
      ctx.closePath(); ctx.fill();
    }
    ctx.strokeStyle = '#ffd94d';
    ctx.lineWidth = s * 0.09;
    ctx.beginPath();
    ctx.ellipse(0, -s * 0.92, s * 0.42, s * 0.14, 0, 0, Math.PI * 2);
    ctx.stroke();
  }
  // body
  const grad = ctx.createLinearGradient(0, -s, 0, s);
  grad.addColorStop(0, el.main);
  grad.addColorStop(1, el.deep);
  ctx.fillStyle = grad;
  ctx.beginPath();
  ctx.ellipse(0, s * 0.12, s * 0.78, s * 0.72, 0, 0, Math.PI * 2);
  ctx.fill();
  // belly
  ctx.fillStyle = el.soft;
  ctx.beginPath();
  ctx.ellipse(0, s * 0.5, s * 0.34, s * 0.26, 0, 0, Math.PI * 2);
  ctx.fill();
  // horns / crest
  ctx.fillStyle = el.deep;
  if (horns === 1) {
    for (const dir of [-1, 1]) {
      ctx.beginPath();
      ctx.moveTo(dir * s * 0.45, -s * 0.45);
      ctx.lineTo(dir * s * 0.85, -s * 0.95);
      ctx.lineTo(dir * s * 0.2, -s * 0.68);
      ctx.closePath(); ctx.fill();
    }
  } else if (horns === 2) {
    for (let i = -1; i <= 1; i++) {
      ctx.beginPath();
      ctx.moveTo(i * s * 0.34 - s * 0.14, -s * 0.55);
      ctx.lineTo(i * s * 0.34, -s * 1.0);
      ctx.lineTo(i * s * 0.34 + s * 0.14, -s * 0.55);
      ctx.closePath(); ctx.fill();
    }
  }
  // eyes
  ctx.fillStyle = '#ffffff';
  const eyeY = -s * 0.18, eyeR = eyes === 1 ? s * 0.3 : s * 0.2;
  const eyeXs = eyes === 1 ? [0] : [-s * 0.3, s * 0.3];
  for (const ex of eyeXs) {
    ctx.beginPath(); ctx.arc(ex, eyeY, eyeR, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#14101f';
    ctx.beginPath(); ctx.arc(ex, eyeY, eyeR * 0.48, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#ffffff';
    ctx.beginPath(); ctx.arc(ex + eyeR * 0.18, eyeY - eyeR * 0.18, eyeR * 0.16, 0, Math.PI * 2); ctx.fill();
  }
  // mouth — a grin, or fangs on the big hitters
  ctx.strokeStyle = '#14101f';
  ctx.lineWidth = Math.max(2, s * 0.055);
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.arc(0, s * 0.16, s * 0.24, Math.PI * 0.15, Math.PI * 0.85);
  ctx.stroke();
  if (card.atk >= 5) {
    ctx.fillStyle = '#ffffff';
    for (const dir of [-1, 1]) {
      ctx.beginPath();
      ctx.moveTo(dir * s * 0.2 - s * 0.07, s * 0.3);
      ctx.lineTo(dir * s * 0.2 + s * 0.07, s * 0.3);
      ctx.lineTo(dir * s * 0.2, s * 0.48);
      ctx.closePath(); ctx.fill();
    }
  }
  // element emblem on belly
  drawElementShape(ctx, card.el, 0, s * 0.58, s * 0.17, el.deep);
  ctx.restore();
}

export function drawCard(ctx, card, x, y, w, h, opts = {}) {
  const el = ELEMENTS[card.el];
  const u = w / 158; // scale unit vs the big player-hand card
  ctx.save();
  if (opts.lift) y -= opts.lift;
  // shadow + selection glow
  ctx.fillStyle = 'rgba(0,0,0,0.45)';
  roundRect(ctx, x + 4, y + 7, w, h, 14 * u); ctx.fill();
  if (opts.selected) {
    ctx.strokeStyle = '#ffd94d'; ctx.lineWidth = 6;
    roundRect(ctx, x - 4, y - 4, w + 8, h + 8, 18 * u); ctx.stroke();
  } else if (opts.hover) {
    ctx.strokeStyle = 'rgba(255,255,255,0.75)'; ctx.lineWidth = 3;
    roundRect(ctx, x - 2, y - 2, w + 4, h + 4, 16 * u); ctx.stroke();
  }
  // body
  const grad = ctx.createLinearGradient(x, y, x, y + h);
  grad.addColorStop(0, el.soft);
  grad.addColorStop(0.55, '#fff8ec');
  grad.addColorStop(1, el.soft);
  ctx.fillStyle = grad;
  roundRect(ctx, x, y, w, h, 14 * u); ctx.fill();
  ctx.strokeStyle = el.deep; ctx.lineWidth = Math.max(3, 6 * u);
  roundRect(ctx, x, y, w, h, 14 * u); ctx.stroke();
  // Rarity: 5+ cost cards carry a gold inner frame, readable at thumbnail.
  if (card.cost >= 5) {
    ctx.strokeStyle = '#ffb02e'; ctx.lineWidth = Math.max(2, 3.5 * u);
    roundRect(ctx, x + 5 * u, y + 5 * u, w - 10 * u, h - 10 * u, 11 * u); ctx.stroke();
  }
  // element banner behind name
  ctx.fillStyle = el.main;
  roundRect(ctx, x + 6 * u, y + 6 * u, w - 12 * u, 34 * u, 9 * u); ctx.fill();
  // art window
  const artY = y + 46 * u, artH = Math.min(h * 0.46, h - 118 * u);
  const sky = ctx.createLinearGradient(x, artY, x, artY + artH);
  sky.addColorStop(0, el.deep);
  sky.addColorStop(1, el.main);
  ctx.fillStyle = sky;
  roundRect(ctx, x + 8 * u, artY, w - 16 * u, artH, 10 * u); ctx.fill();
  // ground sparkles in art
  ctx.fillStyle = 'rgba(255,255,255,0.5)';
  for (let i = 0; i < 5; i++) {
    const sx = x + w * (0.16 + i * 0.17);
    const sy = artY + artH * (0.18 + ((i * 37) % 10) / 22);
    ctx.beginPath(); ctx.arc(sx, sy, 2.4 * u, 0, Math.PI * 2); ctx.fill();
  }
  drawCreature(ctx, card, x + w / 2, artY + artH * 0.58, Math.min(w, artH) * 0.5);
  // name
  ctx.fillStyle = '#ffffff';
  ctx.font = `900 ${Math.max(11, 17.5 * u)}px ${FONT}`;
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.lineWidth = 4; ctx.strokeStyle = 'rgba(0,0,0,0.35)';
  const nameX = x + w / 2 + 13 * u;
  ctx.strokeText(card.name, nameX, y + 24 * u, w - 86 * u);
  ctx.fillText(card.name, nameX, y + 24 * u, w - 86 * u);
  // cost gem, top-left, huge
  const gemR = 24 * u;
  ctx.fillStyle = '#1b6fd1';
  ctx.beginPath(); ctx.arc(x + gemR * 0.72, y + gemR * 0.72, gemR, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = '#cfe9ff'; ctx.lineWidth = 3.5 * u;
  ctx.beginPath(); ctx.arc(x + gemR * 0.72, y + gemR * 0.72, gemR, 0, Math.PI * 2); ctx.stroke();
  ctx.fillStyle = '#ffffff';
  ctx.font = `900 ${34 * u}px ${FONT}`;
  ctx.fillText(String(card.cost), x + gemR * 0.72, y + gemR * 0.76);
  // element shape, top-right
  drawElementShape(ctx, card.el, x + w - 20 * u, y + 23 * u, 16 * u, '#ffffff');
  // ability text
  ctx.fillStyle = el.ink;
  ctx.font = `800 ${Math.max(10.5, 16.5 * u)}px ${FONT}`;
  ctx.fillText(card.text, x + w / 2, artY + artH + 17 * u, w - 14 * u);
  // attack (bottom-left, red sword) and health (bottom-right, green heart)
  const statY = y + h - 27 * u;
  ctx.font = `900 ${40 * u}px ${FONT}`;
  ctx.textAlign = 'left';
  ctx.fillStyle = '#d92b2b';
  ctx.fillText(`⚔${card.atk}`, x + 10 * u, statY);
  ctx.textAlign = 'right';
  ctx.fillStyle = card.hp < card.maxHp ? '#e07b00' : '#1d9e4b';
  ctx.fillText(`${card.hp}♥`, x + w - 10 * u, statY);
  // shield badge
  if (card.shield > 0) {
    ctx.fillStyle = '#1b6fd1';
    ctx.beginPath(); ctx.arc(x + w - 4 * u, y + h * 0.52, 21 * u, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#cfe9ff'; ctx.lineWidth = 3 * u;
    ctx.beginPath(); ctx.arc(x + w - 4 * u, y + h * 0.52, 21 * u, 0, Math.PI * 2); ctx.stroke();
    // Drawn shield glyph (emoji shields render as boxes in some fonts).
    ctx.save();
    ctx.translate(x + w - 13 * u, y + h * 0.52);
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.moveTo(0, -11 * u);
    ctx.lineTo(8 * u, -7 * u);
    ctx.bezierCurveTo(8 * u, 2 * u, 5 * u, 8 * u, 0, 11 * u);
    ctx.bezierCurveTo(-5 * u, 8 * u, -8 * u, 2 * u, -8 * u, -7 * u);
    ctx.closePath(); ctx.fill();
    ctx.restore();
    ctx.textAlign = 'center';
    ctx.fillStyle = '#ffffff';
    ctx.font = `900 ${21 * u}px ${FONT}`;
    ctx.fillText(String(card.shield), x + w + 7 * u, y + h * 0.52 + 1);
  }
  if (opts.dim) {
    ctx.fillStyle = 'rgba(16,10,28,0.55)';
    roundRect(ctx, x, y, w, h, 14 * u); ctx.fill();
  }
  ctx.restore();
}
