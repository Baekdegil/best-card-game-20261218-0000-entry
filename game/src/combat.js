// Combat rules: playing cards, combos, abilities, lane strikes and round ends.
import { COMBO_BONUS, ELEMENTS, LANE_X, PLAYER_LANE_Y, PLAYER_MAX_LIFE, RIVAL_LANE_Y } from './config.js';
import { drawCards, rivalDef } from './state.js';
import { burst, floater, shake } from './effects.js';
import { sfx } from './audio.js';

export function laneCentre(lane, who) {
  const y = who === 'player' ? PLAYER_LANE_Y + 80 : RIVAL_LANE_Y + 80;
  return [LANE_X[lane], y];
}

function lanesOf(G, who) { return who === 'player' ? G.lanes : G.rivalLanes; }
function foeOf(who) { return who === 'player' ? 'rival' : 'player'; }

export function canPlay(G, who, handIndex, lane) {
  const hand = who === 'player' ? G.hand : G.rivalHand;
  const energy = who === 'player' ? G.energy : G.rivalEnergy;
  const card = hand[handIndex];
  return !!card && lane >= 0 && lane < 3 && !lanesOf(G, who)[lane] && card.cost <= energy;
}

// Deal damage to a lane card; returns excess damage past its health.
export function damageCard(G, who, lane, amount) {
  const card = lanesOf(G, who)[lane];
  if (!card || amount <= 0) return amount;
  card.hitAt = G.time;
  let left = amount;
  if (card.shield > 0) {
    const absorbed = Math.min(card.shield, left);
    card.shield -= absorbed; left -= absorbed;
  }
  card.hp -= left;
  const excess = Math.max(0, -card.hp);
  if (card.hp <= 0) {
    lanesOf(G, who)[lane] = null;
    const [x, y] = laneCentre(lane, who);
    burst(x, y, ELEMENTS[card.el].main, 22, 260);
    floater(x, y - 40, '✕', '#ffffff', 40);
    if (!G.frozen) sfx.death();
  }
  return excess;
}

export function damageLife(G, who, amount) {
  if (amount <= 0) return;
  if (who === 'player') G.playerLife -= amount; else G.rivalLife -= amount;
  if (who === 'rival') { G.damageDealt += amount; G.score += amount * 10; }
  const x = who === 'player' ? 100 : 1180;
  const y = who === 'player' ? 560 : 150;
  floater(x, y, `-${amount}♥`, '#ff5a5a', 44);
  shake(G.time, 9);
  if (!G.frozen) sfx.hurt();
}

function healLife(G, who, amount) {
  if (who === 'player') G.playerLife = Math.min(PLAYER_MAX_LIFE, G.playerLife + amount);
  else G.rivalLife += amount;
  floater(who === 'player' ? 100 : 1180, who === 'player' ? 560 : 150, `+${amount}♥`, '#5aff8a', 38);
  if (!G.frozen) sfx.heal();
}

// Play hand[handIndex] into a lane. Returns true if it happened.
export function playCard(G, who, handIndex, lane) {
  if (!canPlay(G, who, handIndex, lane)) return false;
  const hand = who === 'player' ? G.hand : G.rivalHand;
  const [card] = hand.splice(handIndex, 1);
  if (who === 'player') { G.energy -= card.cost; G.cardsPlayed++; G.score += 5; }
  else G.rivalEnergy -= card.cost;
  card.bornAt = G.time;
  lanesOf(G, who)[lane] = card;
  const [x, y] = laneCentre(lane, who);
  burst(x, y, ELEMENTS[card.el].main, 14, 180);
  if (!G.frozen) sfx.play();

  // Combo: a second card of the same element this turn gains +2 attack.
  if (who === 'player') {
    if (G.playedElements.includes(card.el)) {
      card.atk += COMBO_BONUS;
      G.combos++; G.score += 40;
      G.comboBanner = { text: `${ELEMENTS[card.el].name.toUpperCase()} COMBO +${COMBO_BONUS}⚔`, el: card.el, at: G.time };
      floater(x, y - 96, `COMBO +${COMBO_BONUS}⚔`, ELEMENTS[card.el].main, 40);
      burst(x, y, '#ffd94d', 26, 300);
      if (!G.frozen) sfx.combo();
    }
    G.playedElements.push(card.el);
  }

  // On-play abilities.
  const foe = foeOf(who);
  switch (card.ability) {
    case 'shield':
      card.shield += 3;
      floater(x, y - 70, '🛡 +3', '#9fd8ff', 30);
      break;
    case 'surge':
      drawCards(G, who, 1);
      floater(x, y - 70, 'Draw 1', ELEMENTS[card.el].soft, 30);
      if (!G.frozen) sfx.draw();
      break;
    case 'drain':
      healLife(G, who, 2);
      break;
    case 'bloom':
      for (const ally of lanesOf(G, who)) if (ally) { ally.hp += 3; ally.maxHp += 3; }
      floater(x, y - 70, 'Bloom +3♥', '#5aff8a', 30);
      if (!G.frozen) sfx.heal();
      break;
    case 'blast':
      if (lanesOf(G, foe)[lane]) {
        floater(...laneCentre(lane, foe), '-2', '#ffb35a', 38);
        damageCard(G, foe, lane, 2);
        if (!G.frozen) sfx.hit();
      } else {
        floater(x, y - 70, 'Blast!', '#ffb35a', 30);
      }
      break;
    case 'pierce':
      break; // passive, resolved when striking
  }
  return true;
}

// Every lane card of `who` strikes the card opposite, or the foe's life.
export function strikeLanes(G, who) {
  const foe = foeOf(who);
  const events = [];
  for (let lane = 0; lane < 3; lane++) {
    const card = lanesOf(G, who)[lane];
    if (!card) continue;
    const defender = lanesOf(G, foe)[lane];
    const [fx2, fy2] = laneCentre(lane, foe);
    if (defender) {
      floater(fx2, fy2 - 60, `-${card.atk}`, '#ffffff', 40);
      const excess = damageCard(G, foe, lane, card.atk);
      events.push({ lane, target: 'card', amount: card.atk });
      if (excess > 0 && card.ability === 'pierce') {
        floater(fx2, fy2 - 104, `Pierce ${excess}!`, '#ffd94d', 32);
        damageLife(G, foe, excess);
        events.push({ lane, target: 'life', amount: excess });
      }
    } else {
      damageLife(G, foe, card.atk);
      events.push({ lane, target: 'life', amount: card.atk });
    }
    if (!G.frozen) sfx.hit();
  }
  return events;
}

// After any damage: has the round (or the run) ended?
export function checkRoundEnd(G) {
  if (G.screen !== 'play') return null;
  if (G.rivalLife <= 0) {
    G.rivalLife = 0;
    G.lastRivalName = rivalDef(G).name;
    G.score += 250 + G.playerLife * 10;
    if (G.round >= 5) {
      G.screen = 'win';
      if (!G.frozen) sfx.win();
      return 'win';
    }
    G.screen = 'draft';
    if (!G.frozen) sfx.draft();
    return 'draft';
  }
  if (G.playerLife <= 0) {
    G.playerLife = 0;
    G.lastRivalName = rivalDef(G).name;
    G.screen = 'loss';
    if (!G.frozen) sfx.lose();
    return 'loss';
  }
  return null;
}
