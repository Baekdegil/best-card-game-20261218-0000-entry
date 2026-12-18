// Title, draft, win, loss, help and pause screens — huge words, few of them.
import { W, H, FONT, TITLE_FONT, ELEMENTS, ELEMENT_KEYS, PLAY_BTN, AGAIN_BTN } from './config.js';
import { CARD_BY_ID, RIVALS } from './cards-data.js';
import { draftSynergy } from './draft.js';
import { makeCard } from './state.js';
import { drawCard, drawElementShape, roundRect } from './render-cards.js';
import { drawBackground } from './render-table.js';

export function draftRects() {
  return [0, 1, 2].map((i) => ({ x: 290 + i * 250, y: 300, w: 200, h: 268 }));
}

function bigButton(ctx, b, label, sub) {
  const grad = ctx.createLinearGradient(b.x, b.y, b.x, b.y + b.h);
  grad.addColorStop(0, '#ffb02e'); grad.addColorStop(1, '#e07b00');
  ctx.fillStyle = grad;
  roundRect(ctx, b.x, b.y, b.w, b.h, 20); ctx.fill();
  ctx.strokeStyle = '#ffe9b0'; ctx.lineWidth = 4;
  roundRect(ctx, b.x, b.y, b.w, b.h, 20); ctx.stroke();
  ctx.fillStyle = '#2a1500';
  ctx.font = `900 42px ${FONT}`;
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillText(label, b.x + b.w / 2, b.y + b.h / 2 - (sub ? 12 : 0), b.w - 28);
  if (sub) {
    ctx.font = `800 19px ${FONT}`;
    ctx.fillText(sub, b.x + b.w / 2, b.y + b.h / 2 + 26);
  }
}

function fanCards(ctx, y) {
  const ids = ['magma-brute', 'abyss-serpent', 'grove-guardian', 'nova-duellist'];
  ids.forEach((id, i) => {
    ctx.save();
    ctx.translate(640 + (i - 1.5) * 196, y);
    ctx.rotate((i - 1.5) * 0.07);
    drawCard(ctx, makeCard(id), -88, -118, 176, 236, {});
    ctx.restore();
  });
}

export function drawTitle(ctx, G) {
  drawBackground(ctx, G);
  ctx.save();
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  // element shapes row
  ELEMENT_KEYS.forEach((el, i) => {
    drawElementShape(ctx, el, 640 + (i - 1.5) * 92, 66, 30, ELEMENTS[el].main);
  });
  ctx.font = `900 104px ${TITLE_FONT}`;
  ctx.lineWidth = 12; ctx.strokeStyle = 'rgba(20,8,40,0.9)';
  ctx.strokeText('EMBERFALL', 640, 158);
  const grad = ctx.createLinearGradient(0, 110, 0, 210);
  grad.addColorStop(0, '#ffe9b0'); grad.addColorStop(0.6, '#ffb02e'); grad.addColorStop(1, '#ff7a26');
  ctx.fillStyle = grad;
  ctx.fillText('EMBERFALL', 640, 158);
  ctx.font = `900 62px ${TITLE_FONT}`;
  ctx.lineWidth = 9; ctx.strokeStyle = 'rgba(20,8,40,0.9)';
  ctx.strokeText('— D U E L S —', 640, 238);
  ctx.fillStyle = '#ffffff';
  ctx.fillText('— D U E L S —', 640, 238);
  ctx.font = `800 27px ${FONT}`;
  ctx.fillStyle = '#e7d4ff';
  ctx.fillText('Read the intent · forecast every strike · chain the combo', 640, 292);
  ctx.restore();
  fanCards(ctx, 452);
  bigButton(ctx, PLAY_BTN, '▶ PLAY', 'click or press Enter');
  ctx.save();
  ctx.fillStyle = '#ffd94d';
  ctx.font = `900 21px ${FONT}`;
  ctx.textAlign = 'center';
  ctx.fillText('5 rivals · 4 elements · omens · draft synergy · exact forecast', 640, 712);
  ctx.fillStyle = 'rgba(255,255,255,0.7)';
  ctx.font = `700 19px ${FONT}`;
  ctx.fillText('Mouse + keyboard · H help · M mute', 640, 742);
  ctx.restore();
}

export function drawDraft(ctx, G) {
  drawBackground(ctx, G);
  ctx.save();
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.font = `900 64px ${TITLE_FONT}`;
  ctx.lineWidth = 9; ctx.strokeStyle = 'rgba(20,8,40,0.9)';
  ctx.strokeText('ROUND WON!', 640, 96);
  ctx.fillStyle = '#ffd94d';
  ctx.fillText('ROUND WON!', 640, 96);
  ctx.font = `800 30px ${FONT}`;
  ctx.fillStyle = '#ffffff';
  ctx.fillText(`Draft 1 card — it joins your deck twice · heal 6♥`, 640, 162);
  ctx.font = `800 24px ${FONT}`;
  ctx.fillStyle = '#e7d4ff';
  const next = RIVALS[Math.min(G.round, RIVALS.length - 1)];
  ctx.fillText(`Next: ${next.name}, ${next.title} — ${next.life}♥`, 640, 206);
  ctx.restore();
  const rects = draftRects();
  G.draftChoices.forEach((id, i) => {
    const r = rects[i];
    const lift = G.hover === i ? 16 : 0;
    const syn = draftSynergy(G, id);
    drawCard(ctx, makeCard(id), r.x, r.y - lift, r.w, r.h, { hover: G.hover === i });
    ctx.save();
    ctx.textAlign = 'center';
    ctx.fillStyle = '#ffd94d';
    ctx.font = `900 30px ${FONT}`;
    ctx.fillText(`[${i + 1}]`, r.x + r.w / 2, r.y + r.h + 32);
    // Synergy readout: combo depth, copies held, next duel's omen fit.
    ctx.fillStyle = '#ffffff';
    ctx.font = `800 19px ${FONT}`;
    ctx.fillText(syn.line, r.x + r.w / 2, r.y + r.h + 64, r.w + 36);
    ctx.fillStyle = syn.omenFit ? '#5aff8a' : 'rgba(255,255,255,0.65)';
    ctx.font = `900 19px ${FONT}`;
    ctx.fillText(syn.omenLine, r.x + r.w / 2, r.y + r.h + 90, r.w + 36);
    ctx.restore();
    void CARD_BY_ID;
  });
  ctx.save();
  ctx.fillStyle = 'rgba(255,255,255,0.75)';
  ctx.font = `700 20px ${FONT}`;
  ctx.textAlign = 'center';
  ctx.fillText(`Your life ${G.playerLife}♥ · Score ${G.score} · Deck ${G.collection.length} cards`, 640, 716);
  ctx.restore();
}

function endStats(ctx, G, y) {
  ctx.save();
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.font = `900 40px ${FONT}`;
  ctx.fillStyle = '#ffffff';
  ctx.fillText(`Score ${G.score}`, 640, y);
  ctx.font = `800 26px ${FONT}`;
  ctx.fillStyle = '#e7d4ff';
  ctx.fillText(`Rounds won ${G.screen === 'win' ? 5 : G.round - 1}/5 · Combos ${G.combos} · Damage dealt ${G.damageDealt}`, 640, y + 52);
  ctx.restore();
}

function drawTrophy(ctx, cx, cy) {
  ctx.save();
  ctx.translate(cx, cy);
  const gold = ctx.createLinearGradient(0, -78, 0, 78);
  gold.addColorStop(0, '#ffe9b0'); gold.addColorStop(0.55, '#ffb02e'); gold.addColorStop(1, '#c96a00');
  ctx.fillStyle = gold;
  ctx.strokeStyle = '#8a4d00'; ctx.lineWidth = 4;
  // handles
  for (const dir of [-1, 1]) {
    ctx.beginPath();
    ctx.arc(dir * 62, -34, 30, dir > 0 ? -1.2 : Math.PI - 1.9, dir > 0 ? 1.9 : Math.PI + 1.2, dir < 0);
    ctx.lineWidth = 13; ctx.strokeStyle = '#e8930c'; ctx.stroke();
  }
  // cup
  ctx.fillStyle = gold; ctx.strokeStyle = '#8a4d00'; ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(-58, -78); ctx.lineTo(58, -78);
  ctx.bezierCurveTo(58, -6, 34, 26, 12, 36);
  ctx.lineTo(12, 58); ctx.lineTo(-12, 58); ctx.lineTo(-12, 36);
  ctx.bezierCurveTo(-34, 26, -58, -6, -58, -78);
  ctx.closePath(); ctx.fill(); ctx.stroke();
  // base
  roundRect(ctx, -42, 58, 84, 18, 6); ctx.fill(); ctx.stroke();
  drawElementShape(ctx, 'star', 0, -34, 30, '#fff3c4');
  ctx.restore();
}

export function drawWin(ctx, G) {
  drawBackground(ctx, G);
  // rays
  ctx.save();
  ctx.translate(640, 330);
  for (let i = 0; i < 12; i++) {
    ctx.rotate(Math.PI / 6);
    ctx.fillStyle = i % 2 ? 'rgba(255,217,77,0.10)' : 'rgba(255,217,77,0.04)';
    ctx.beginPath();
    ctx.moveTo(0, 0); ctx.lineTo(760, -90); ctx.lineTo(760, 90);
    ctx.closePath(); ctx.fill();
  }
  ctx.restore();
  ctx.save();
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  drawTrophy(ctx, 640, 186);
  ctx.font = `900 118px ${TITLE_FONT}`;
  ctx.lineWidth = 13; ctx.strokeStyle = 'rgba(20,8,40,0.9)';
  ctx.strokeText('CHAMPION!', 640, 330);
  const grad = ctx.createLinearGradient(0, 280, 0, 390);
  grad.addColorStop(0, '#fff3c4'); grad.addColorStop(1, '#ffb02e');
  ctx.fillStyle = grad;
  ctx.fillText('CHAMPION!', 640, 330);
  ctx.font = `800 30px ${FONT}`;
  ctx.fillStyle = '#ffffff';
  ctx.fillText('All five rivals fall. The Emberfall is yours.', 640, 424);
  ctx.restore();
  endStats(ctx, G, 496);
  bigButton(ctx, AGAIN_BTN, '↻ PLAY AGAIN', 'click or press Enter');
}

export function drawLoss(ctx, G) {
  drawBackground(ctx, G);
  ctx.save();
  ctx.fillStyle = 'rgba(8,4,18,0.55)';
  ctx.fillRect(0, 0, W, H);
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.font = '104px sans-serif';
  ctx.fillText('💀', 640, 186);
  ctx.font = `900 118px ${TITLE_FONT}`;
  ctx.lineWidth = 13; ctx.strokeStyle = 'rgba(0,0,0,0.9)';
  ctx.strokeText('DEFEATED', 640, 326);
  ctx.fillStyle = '#ff5a5a';
  ctx.fillText('DEFEATED', 640, 326);
  ctx.font = `800 30px ${FONT}`;
  ctx.fillStyle = '#ffffff';
  ctx.fillText(`${G.lastRivalName || 'The rival'} wins this duel.`, 640, 420);
  ctx.restore();
  endStats(ctx, G, 492);
  bigButton(ctx, AGAIN_BTN, '↻ TRY AGAIN', 'click or press Enter');
}

export function drawHelp(ctx, G) {
  ctx.save();
  ctx.fillStyle = 'rgba(8,4,18,0.82)';
  ctx.fillRect(0, 0, W, H);
  ctx.fillStyle = '#1d1238';
  roundRect(ctx, 290, 90, 700, 620, 24); ctx.fill();
  ctx.strokeStyle = '#ffd94d'; ctx.lineWidth = 3;
  roundRect(ctx, 290, 90, 700, 620, 24); ctx.stroke();
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillStyle = '#ffd94d';
  ctx.font = `900 46px ${TITLE_FONT}`;
  ctx.fillText('HOW TO DUEL', 640, 146);
  const lines = [
    ['🃏', 'Click a card, then a lane. Cost ◆ = energy.'],
    ['⚔', 'End turn: your lane cards strike opposite,'],
    ['', 'or the rival’s life if the lane is open.'],
    ['★', 'COMBO: 2nd of an element +2⚔, 3rd chains +4⚔'],
    ['◎', 'OMEN: one element enters at +1⚔ each duel'],
    ['⚠', 'Banner = rival’s exact plan. Pills forecast lanes.'],
    ['🛡', 'Shield absorbs · Pierce spills to life'],
    ['🌊', 'Surge draws · Drain heals · Bloom grows · Blast hits'],
    ['🏆', 'Beat 5 rivals. Draft a card after each win.'],
    ['⌨', '1–7 select · ←→ lane · Enter play · Space end'],
    ['', 'P pause · M mute · R restart · H close help'],
  ];
  ctx.font = `700 25px ${FONT}`;
  lines.forEach(([icon, text], i) => {
    ctx.textAlign = 'left';
    ctx.fillStyle = '#ffffff';
    ctx.fillText(icon, 350, 204 + i * 40);
    ctx.fillText(text, 404, 204 + i * 40);
  });
  ctx.textAlign = 'center';
  ctx.fillStyle = 'rgba(255,255,255,0.7)';
  ctx.font = `700 20px ${FONT}`;
  ctx.fillText('Press H or click to close', 640, 672);
  ctx.restore();
  void G;
}

export function drawPaused(ctx) {
  ctx.save();
  ctx.fillStyle = 'rgba(8,4,18,0.7)';
  ctx.fillRect(0, 0, W, H);
  ctx.fillStyle = '#ffffff';
  ctx.font = `900 84px ${TITLE_FONT}`;
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillText('⏸ PAUSED', 640, 380);
  ctx.font = `800 26px ${FONT}`;
  ctx.fillText('Press P to resume', 640, 452);
  ctx.restore();
}
