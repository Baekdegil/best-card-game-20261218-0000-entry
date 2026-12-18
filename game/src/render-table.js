// The duel table: rival hand (face-up, readable), three lanes, your big hand,
// huge life totals, energy gems, the rival's telegraphed intent and combo banner.
import {
  W, H, FONT, TITLE_FONT, ELEMENTS, LANE_X, RIVAL_LANE_Y, PLAYER_LANE_Y,
  LANE_CARD_W, LANE_CARD_H, RIVAL_HAND_Y, RIVAL_CARD_W, RIVAL_CARD_H,
  PLAYER_HAND_Y, PLAYER_CARD_W, PLAYER_CARD_H, END_TURN_BTN, omenElForRound,
} from './config.js';
import { rivalDef } from './state.js';
import { RIVALS } from './cards-data.js';
import { forecastStrikes } from './combat.js';
import { drawCard, drawElementShape, roundRect } from './render-cards.js';

export function playerHandRects(G) {
  const n = G.hand.length;
  const gap = n > 5 ? Math.min(PLAYER_CARD_W + 10, (820 - PLAYER_CARD_W) / (n - 1)) : PLAYER_CARD_W + 12;
  const total = gap * (n - 1) + PLAYER_CARD_W;
  const x0 = 640 - total / 2;
  return G.hand.map((_, i) => ({ x: x0 + i * gap, y: PLAYER_HAND_Y, w: PLAYER_CARD_W, h: PLAYER_CARD_H }));
}

export function rivalHandRects(G) {
  const n = G.rivalHand.length;
  const gap = RIVAL_CARD_W + 10;
  const total = gap * (n - 1) + RIVAL_CARD_W;
  const x0 = 640 - total / 2;
  return G.rivalHand.map((_, i) => ({ x: x0 + i * gap, y: RIVAL_HAND_Y, w: RIVAL_CARD_W, h: RIVAL_CARD_H }));
}

export function laneRect(lane, who) {
  return {
    x: LANE_X[lane] - LANE_CARD_W / 2,
    y: who === 'player' ? PLAYER_LANE_Y : RIVAL_LANE_Y,
    w: LANE_CARD_W, h: LANE_CARD_H,
  };
}

export function drawBackground(ctx, G) {
  const grad = ctx.createRadialGradient(640, 380, 120, 640, 400, 900);
  grad.addColorStop(0, '#3d2a63');
  grad.addColorStop(0.55, '#241743');
  grad.addColorStop(1, '#120b26');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, W, H);
  // drifting embers
  ctx.fillStyle = 'rgba(255,170,80,0.55)';
  for (let i = 0; i < 46; i++) {
    const px = (i * 173.3 + Math.sin(G.time * 0.4 + i) * 14) % W;
    const py = H - ((i * 97.7 + G.time * (14 + (i % 5) * 6)) % (H + 30));
    ctx.globalAlpha = 0.25 + ((i * 13) % 10) / 18;
    ctx.beginPath(); ctx.arc(px, py, 1.6 + (i % 3), 0, Math.PI * 2); ctx.fill();
  }
  ctx.globalAlpha = 1;
}

function drawLifePanel(ctx, x, y, label, life, el, alignLeft) {
  const e = ELEMENTS[el];
  ctx.save();
  ctx.fillStyle = 'rgba(10,6,24,0.72)';
  roundRect(ctx, x, y, 188, 128, 18); ctx.fill();
  ctx.strokeStyle = e.main; ctx.lineWidth = 3;
  roundRect(ctx, x, y, 188, 128, 18); ctx.stroke();
  drawElementShape(ctx, el, x + (alignLeft ? 30 : 158), y + 30, 17, e.main);
  ctx.fillStyle = '#ffffff';
  ctx.font = `900 25px ${FONT}`;
  ctx.textAlign = alignLeft ? 'left' : 'right';
  ctx.textBaseline = 'middle';
  ctx.fillText(label, x + (alignLeft ? 56 : 132), y + 31, 128);
  ctx.font = `900 64px ${FONT}`;
  ctx.fillStyle = life <= 6 ? '#ff5a5a' : '#ffffff';
  ctx.textAlign = 'center';
  ctx.fillText(`${life}♥`, x + 94, y + 88);
  ctx.restore();
}

function drawLaneSlot(ctx, G, lane, who) {
  const r = laneRect(lane, who);
  const card = who === 'player' ? G.lanes[lane] : G.rivalLanes[lane];
  const targetable = who === 'player' && G.selected >= 0 && !card && !G.busy;
  ctx.save();
  ctx.fillStyle = targetable ? 'rgba(255,217,77,0.16)' : 'rgba(0,0,0,0.28)';
  roundRect(ctx, r.x - 8, r.y - 6, r.w + 16, r.h + 12, 18); ctx.fill();
  ctx.strokeStyle = targetable ? '#ffd94d' : 'rgba(255,255,255,0.22)';
  ctx.lineWidth = targetable ? 4 : 2;
  ctx.setLineDash(targetable ? [] : [7, 7]);
  roundRect(ctx, r.x - 8, r.y - 6, r.w + 16, r.h + 12, 18); ctx.stroke();
  ctx.setLineDash([]);
  if (!card) {
    ctx.fillStyle = 'rgba(255,255,255,0.4)';
    ctx.font = `900 22px ${FONT}`;
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText(`LANE ${lane + 1}`, r.x + r.w / 2, r.y + r.h / 2);
  }
  ctx.restore();
  if (card) {
    const hitAge = G.time - card.hitAt;
    const wobble = hitAge < 0.3 ? Math.sin(hitAge * 46) * 5 * (1 - hitAge / 0.3) : 0;
    const bornAge = G.time - card.bornAt;
    const pop = bornAge < 0.22 ? 1 - (0.22 - bornAge) * 0.9 : 1;
    const w = r.w * pop, h = r.h * pop;
    drawCard(ctx, card, r.x + (r.w - w) / 2 + wobble, r.y + (r.h - h) / 2, w, h, {});
  }
}

function sidePanel(ctx, x, y, w, h, stroke) {
  ctx.fillStyle = 'rgba(10,6,24,0.72)';
  roundRect(ctx, x, y, w, h, 16); ctx.fill();
  ctx.strokeStyle = stroke; ctx.lineWidth = 2;
  roundRect(ctx, x, y, w, h, 16); ctx.stroke();
}

// Left rail: this duel's omen, then the five-rival ladder with deck counts.
function drawLeftRail(ctx, G) {
  const omen = omenElForRound(G.round);
  const e = ELEMENTS[omen];
  ctx.save();
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  sidePanel(ctx, 12, 184, 188, 72, e.main);
  drawElementShape(ctx, omen, 44, 220, 20, e.main);
  ctx.fillStyle = '#ffffff';
  ctx.font = `900 21px ${FONT}`;
  ctx.fillText('OMEN', 122, 206);
  ctx.fillStyle = e.soft;
  ctx.font = `900 20px ${FONT}`;
  ctx.fillText(`${e.name} +1⚔`, 122, 234);

  sidePanel(ctx, 12, 268, 188, 218, 'rgba(255,255,255,0.28)');
  ctx.fillStyle = '#ffd94d';
  ctx.font = `900 19px ${FONT}`;
  ctx.fillText('RIVAL LADDER', 106, 292);
  RIVALS.forEach((r, i) => {
    const y = 322 + i * 30;
    const beaten = i < G.round - 1;
    const current = i === G.round - 1;
    drawElementShape(ctx, r.el, 36, y, 11, beaten ? 'rgba(255,255,255,0.35)' : ELEMENTS[r.el].main);
    ctx.textAlign = 'left';
    ctx.fillStyle = beaten ? 'rgba(255,255,255,0.4)' : current ? '#ffd94d' : '#ffffff';
    ctx.font = `${current ? 900 : 700} 17px ${FONT}`;
    ctx.fillText(`${beaten ? '✓ ' : current ? '▶ ' : ''}${['Pippa','Marlo','Sister','Vex','Emberfall'][i]} ${r.life}♥`, 56, y, 138);
    ctx.textAlign = 'center';
  });
  ctx.fillStyle = 'rgba(255,255,255,0.75)';
  ctx.font = `800 17px ${FONT}`;
  ctx.fillText(`Deck ${G.deck.length} · Rival ${G.rivalDeck.length}`, 106, 464);
  ctx.restore();
}

// Right rail: exact strike totals both ways, so lethal is never a guess.
function drawForecastPanel(ctx, G) {
  const mine = forecastStrikes(G, 'player');
  const theirs = forecastStrikes(G, 'rival');
  ctx.save();
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  sidePanel(ctx, 1080, 486, 188, 158, 'rgba(255,217,77,0.55)');
  ctx.fillStyle = '#ffd94d';
  ctx.font = `900 19px ${FONT}`;
  ctx.fillText('STRIKE FORECAST', 1174, 510);
  ctx.fillStyle = '#5aff8a';
  ctx.font = `900 27px ${FONT}`;
  ctx.fillText(`You −${mine.totalLife}♥`, 1174, 544);
  ctx.fillStyle = '#ff8a8a';
  ctx.fillText(`Rival −${theirs.totalLife}♥`, 1174, 580);
  ctx.fillStyle = '#ffffff';
  ctx.font = `800 17px ${FONT}`;
  const note = mine.totalLife >= G.rivalLife && mine.totalLife > 0
    ? 'LETHAL this turn!'
    : theirs.totalLife >= G.playerLife && theirs.totalLife > 0
      ? 'You die next strike!'
      : G.playedElements.length
        ? `Chain: ${G.playedElements.map((el) => ELEMENTS[el].name).join(' + ')}`
        : 'Pills = lane outcome';
  ctx.fillText(note, 1174, 614, 176);
  ctx.restore();
  return mine;
}

// One pill per lane on the divider: open, kill, pierce spill or plain hit.
function drawForecastPills(ctx, G, mine) {
  ctx.save();
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  for (const f of mine.lanes) {
    if (f.kind === 'empty') continue;
    const label = f.kind === 'open' ? `OPEN −${f.lifeDamage}♥`
      : f.kind === 'kill' ? (f.pierce ? `KILL +${f.lifeDamage}♥` : 'KILL')
        : `HIT −${f.cardDamage}`;
    const fill = f.kind === 'hit' ? 'rgba(70,60,110,0.95)' : 'rgba(20,110,50,0.95)';
    ctx.fillStyle = fill;
    roundRect(ctx, LANE_X[f.lane] - 62, 316, 124, 28, 14); ctx.fill();
    ctx.strokeStyle = '#ffd94d'; ctx.lineWidth = 2;
    roundRect(ctx, LANE_X[f.lane] - 62, 316, 124, 28, 14); ctx.stroke();
    ctx.fillStyle = '#ffffff';
    ctx.font = `900 18px ${FONT}`;
    ctx.fillText(label, LANE_X[f.lane], 331);
  }
  ctx.restore();
}

export function drawTable(ctx, G) {
  drawBackground(ctx, G);
  ctx.fillStyle = 'rgba(255,255,255,0.045)';
  roundRect(ctx, 212, 34, 856, 500, 26); ctx.fill();
  ctx.strokeStyle = 'rgba(255,217,77,0.28)'; ctx.lineWidth = 2;
  roundRect(ctx, 212, 34, 856, 500, 26); ctx.stroke();
  const rival = rivalDef(G);

  // Intent banner across the top — the rival's plan, readable at a glance.
  ctx.save();
  ctx.fillStyle = 'rgba(120,20,20,0.85)';
  roundRect(ctx, 272, 4, 736, 36, 18); ctx.fill();
  ctx.strokeStyle = '#ff8a5a'; ctx.lineWidth = 2;
  roundRect(ctx, 272, 4, 736, 36, 18); ctx.stroke();
  ctx.fillStyle = '#ffe9d9';
  ctx.font = `900 23px ${FONT}`;
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillText(`⚠ ${G.intentText}`, 640, 23, 716);
  ctx.restore();

  // Side panels: rival life top-right, your life bottom-left.
  drawLifePanel(ctx, 1080, 44, rival.name.split(' ')[0].toUpperCase(), G.rivalLife, rival.el, false);
  drawLifePanel(ctx, 12, 548, 'YOU', G.playerLife, 'ember', true);

  // Round / turn / score, top-left.
  ctx.save();
  ctx.fillStyle = 'rgba(10,6,24,0.72)';
  roundRect(ctx, 12, 44, 188, 128, 18); ctx.fill();
  ctx.strokeStyle = 'rgba(255,217,77,0.6)'; ctx.lineWidth = 2;
  roundRect(ctx, 12, 44, 188, 128, 18); ctx.stroke();
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillStyle = '#ffd94d';
  ctx.font = `900 30px ${TITLE_FONT}`;
  ctx.fillText(`ROUND ${G.round}/5`, 106, 76);
  ctx.fillStyle = '#ffffff';
  ctx.font = `800 23px ${FONT}`;
  ctx.fillText(`Turn ${G.turn}`, 106, 110);
  ctx.fillText(`Score ${G.score}`, 106, 142);
  ctx.restore();

  // Energy gems under your life panel.
  ctx.save();
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillStyle = '#cfe9ff';
  ctx.font = `900 21px ${FONT}`;
  ctx.fillText('ENERGY', 106, 700);
  for (let i = 0; i < G.maxEnergy; i++) {
    const gx = 106 + (i - (G.maxEnergy - 1) / 2) * 30;
    ctx.fillStyle = i < G.energy ? '#2ea8ff' : 'rgba(255,255,255,0.16)';
    ctx.beginPath(); ctx.arc(gx, 734, 12, 0, Math.PI * 2); ctx.fill();
    if (i < G.energy) {
      ctx.fillStyle = '#ffffff';
      ctx.font = `900 15px ${FONT}`;
      ctx.fillText('◆', gx, 735);
    }
  }
  ctx.fillStyle = '#ffffff';
  ctx.font = `900 26px ${FONT}`;
  ctx.fillText(`${G.energy}/${G.maxEnergy}`, 106, 770);
  ctx.restore();

  drawLeftRail(ctx, G);
  const myForecast = drawForecastPanel(ctx, G);

  // Rival hand, face-up so its threats can be read and countered.
  const rr = rivalHandRects(G);
  G.rivalHand.forEach((card, i) => drawCard(ctx, card, rr[i].x, rr[i].y, rr[i].w, rr[i].h, {}));
  ctx.save();
  ctx.fillStyle = 'rgba(255,255,255,0.75)';
  ctx.font = `800 17px ${FONT}`;
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  if (G.rivalHand.length) ctx.fillText('RIVAL HAND →', 322, RIVAL_HAND_Y + RIVAL_CARD_H / 2);
  ctx.restore();

  // Lanes.
  for (let lane = 0; lane < 3; lane++) drawLaneSlot(ctx, G, lane, 'rival');
  // centre divider with crossed swords
  ctx.save();
  ctx.strokeStyle = 'rgba(255,217,77,0.4)'; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(240, 330); ctx.lineTo(1040, 330); ctx.stroke();
  ctx.fillStyle = '#ffd94d';
  ctx.font = '900 26px sans-serif';
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillText('⚔', 640, 330);
  ctx.restore();
  for (let lane = 0; lane < 3; lane++) drawLaneSlot(ctx, G, lane, 'player');
  drawForecastPills(ctx, G, myForecast);

  // End turn button, right side.
  const b = END_TURN_BTN;
  ctx.save();
  const grad = ctx.createLinearGradient(b.x, b.y, b.x, b.y + b.h);
  grad.addColorStop(0, G.busy ? '#5a5470' : '#ffb02e');
  grad.addColorStop(1, G.busy ? '#3a3550' : '#e07b00');
  ctx.fillStyle = grad;
  roundRect(ctx, b.x, b.y, b.w, b.h, 18); ctx.fill();
  ctx.strokeStyle = '#ffe9b0'; ctx.lineWidth = 3;
  roundRect(ctx, b.x, b.y, b.w, b.h, 18); ctx.stroke();
  ctx.fillStyle = '#2a1500';
  ctx.font = `900 31px ${FONT}`;
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillText(G.busy ? '…' : 'END', b.x + b.w / 2, b.y + 30);
  ctx.fillText(G.busy ? 'RIVAL' : 'TURN ⏎', b.x + b.w / 2, b.y + 64);
  ctx.restore();

  // Controls hint, right side under the button.
  ctx.save();
  ctx.fillStyle = 'rgba(255,255,255,0.65)';
  ctx.font = `700 16px ${FONT}`;
  ctx.textAlign = 'center';
  ctx.fillText('Click card → lane', 1180, 414);
  ctx.fillText('1–7 select · ←→ lane', 1180, 438);
  ctx.fillText('Space end turn · H help', 1180, 462);
  ctx.restore();

  // Message line above your hand.
  ctx.save();
  ctx.fillStyle = '#ffffff';
  ctx.font = `800 24px ${FONT}`;
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.lineWidth = 5; ctx.strokeStyle = 'rgba(10,6,24,0.8)';
  ctx.strokeText(G.message, 640, 518);
  ctx.fillText(G.message, 640, 518);
  ctx.restore();

  // Your hand: big cards, hover lift, dim what you cannot afford.
  const pr = playerHandRects(G);
  G.hand.forEach((card, i) => {
    const lift = i === G.selected ? 26 : i === G.hover ? 14 : 0;
    drawCard(ctx, card, pr[i].x, pr[i].y, pr[i].w, pr[i].h, {
      selected: i === G.selected,
      hover: i === G.hover,
      dim: card.cost > G.energy && i !== G.selected,
      lift,
    });
    // number-key badge
    ctx.save();
    ctx.fillStyle = 'rgba(10,6,24,0.85)';
    ctx.beginPath(); ctx.arc(pr[i].x + pr[i].w - 16, pr[i].y - lift + pr[i].h - 16, 14, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#ffd94d';
    ctx.font = `900 17px ${FONT}`;
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText(String(i + 1), pr[i].x + pr[i].w - 16, pr[i].y - lift + pr[i].h - 15);
    ctx.restore();
  });

  // Combo banner, centre stage.
  if (G.comboBanner && G.time - G.comboBanner.at < 1.6) {
    const age = G.time - G.comboBanner.at;
    const scale = age < 0.18 ? 0.6 + age * 2.4 : 1;
    ctx.save();
    ctx.translate(640, 514);
    ctx.scale(scale, scale);
    ctx.globalAlpha = age > 1.25 ? 1 - (age - 1.25) / 0.35 : 1;
    ctx.fillStyle = ELEMENTS[G.comboBanner.el].deep;
    roundRect(ctx, -280, -22, 560, 44, 18); ctx.fill();
    ctx.strokeStyle = '#ffd94d'; ctx.lineWidth = 4;
    roundRect(ctx, -280, -22, 560, 44, 18); ctx.stroke();
    ctx.fillStyle = '#ffffff';
    ctx.font = `900 32px ${FONT}`;
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText(`★ ${G.comboBanner.text} ★`, 0, 2);
    ctx.restore();
  }
}
