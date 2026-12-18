// The rival brain: it telegraphs its plan (intent) before you move, then plays it.
// Better rivals block your biggest threat and favour same-element pairs.
import { rivalDef, drawCards } from './state.js';
import { playCard, strikeLanes, checkRoundEnd } from './combat.js';

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

// Greedily plan which rival cards go to which lanes with current energy.
export function planRivalTurn(G) {
  const skill = rivalDef(G).skill;
  let energy = G.rivalEnergy;
  const lanes = G.rivalLanes.map((c) => (c ? c.el : null));
  const hand = G.rivalHand.map((card, i) => ({ card, i }));
  const plan = [];

  const laneValue = (card, lane) => {
    let v = card.atk * 2 + card.hp;
    const threat = G.lanes[lane];
    if (threat) v += skill * threat.atk * 2.2;          // block the scary lane
    else v += 3;                                          // open lane = face damage
    if (lanes.includes(card.el)) v += skill * 4;          // chase combos
    if (card.ability === 'blast' && G.rivalLanes[lane] === null && threat) v += 3;
    return v;
  };

  for (;;) {
    let best = null;
    for (const { card, i } of hand) {
      if (card.cost > energy || plan.some((p) => p.handIndex === i)) continue;
      for (let lane = 0; lane < 3; lane++) {
        if (lanes[lane]) continue;
        const v = laneValue(card, lane) - card.cost * 0.4;
        if (!best || v > best.v) best = { v, card, handIndex: i, lane };
      }
    }
    if (!best) break;
    plan.push({ handIndex: best.handIndex, uid: best.card.uid, name: best.card.name, el: best.card.el, atk: best.card.atk, hp: best.card.hp, lane: best.lane });
    energy -= best.card.cost;
    lanes[best.lane] = best.card.el;
  }
  return plan;
}

export function describeIntent(G) {
  if (!G.intent.length) {
    const open = G.rivalLanes.some((c) => c);
    return open ? 'Rival will strike with its lane cards' : 'Rival is gathering strength…';
  }
  const first = G.intent[0];
  const extra = G.intent.length > 1 ? ` +${G.intent.length - 1} more` : '';
  return `Rival: ${first.name} ${first.atk}⚔/${first.hp}♥ → Lane ${first.lane + 1}${extra}`;
}

export function refreshIntent(G) {
  G.intent = planRivalTurn(G);
  G.intentText = describeIntent(G);
}

// Rival plays its telegraphed plan (cards found again by uid), then strikes.
export async function rivalTakeTurn(G) {
  G.rivalPlayedElements = [];
  const animated = !G.frozen && !G.instant;
  for (const step of G.intent) {
    const idx = G.rivalHand.findIndex((c) => c.uid === step.uid);
    if (idx >= 0 && playCard(G, 'rival', idx, step.lane)) {
      G.message = `${rivalDef(G).name} plays ${step.name} → Lane ${step.lane + 1}`;
      if (animated) await sleep(520);
    }
  }
  // Spend leftover energy on anything playable the plan missed.
  for (let lane = 0; lane < 3; lane++) {
    if (G.rivalLanes[lane]) continue;
    const idx = G.rivalHand.findIndex((c) => c.cost <= G.rivalEnergy);
    if (idx >= 0 && playCard(G, 'rival', idx, lane) && animated) await sleep(420);
  }
  G.message = `${rivalDef(G).name} strikes!`;
  if (animated) await sleep(380);
  strikeLanes(G, 'rival');
  if (animated) await sleep(560);
}

// Full turn cycle when the player ends their turn.
export async function endPlayerTurn(G) {
  if (G.screen !== 'play' || G.busy) return null;
  G.busy = true;
  G.selected = -1;
  const animated = !G.frozen && !G.instant;
  G.message = 'Your cards strike!';
  strikeLanes(G, 'player');
  if (animated) await sleep(620);
  let end = checkRoundEnd(G);
  if (end) { G.busy = false; return end; }

  await rivalTakeTurn(G);
  end = checkRoundEnd(G);
  if (end) { G.busy = false; return end; }

  // Next turn: energy grows, both draw, combo tracker resets.
  G.turn++;
  G.maxEnergy = Math.min(8, 3 + G.turn - 1);
  G.energy = G.maxEnergy;
  G.rivalEnergy = Math.min(8, 3 + G.turn - 1);
  G.playedElements = [];
  drawCards(G, 'player', 1);
  drawCards(G, 'rival', 1);
  G.message = `Turn ${G.turn} — your move`;
  refreshIntent(G);
  G.busy = false;
  return null;
}
