// Game state: one plain object G that every other module reads and mutates.
import { PLAYER_MAX_LIFE, HAND_LIMIT } from './config.js';
import { CARD_BY_ID, STARTER_DECK, RIVALS } from './cards-data.js';
import { makeRng, shuffle } from './rng.js';

let uid = 1;
export function makeCard(defId) {
  const def = CARD_BY_ID[defId];
  return {
    uid: uid++, defId, name: def.name, el: def.el, cost: def.cost,
    atk: def.atk, hp: def.hp, maxHp: def.hp, shield: 0,
    ability: def.ability, text: def.text, bornAt: 0, hitAt: -9,
  };
}

export function newGame(seed = 1) {
  return {
    seed, rng: makeRng(seed),
    screen: 'title',        // title | play | draft | win | loss
    paused: false, help: false, frozen: false, time: 0,
    round: 1, turn: 1, score: 0, combos: 0, damageDealt: 0, cardsPlayed: 0,
    playerLife: PLAYER_MAX_LIFE, rivalLife: RIVALS[0].life,
    energy: 3, maxEnergy: 3, rivalEnergy: 3,
    deck: [], hand: [], lanes: [null, null, null],
    rivalDeck: [], rivalHand: [], rivalLanes: [null, null, null],
    collection: STARTER_DECK.slice(),   // grows through drafting
    selected: -1, laneCursor: 1, hover: -1, hoverLane: -1,
    playedElements: [], rivalPlayedElements: [], comboBanner: null, message: '',
    intent: [], intentText: '', busy: false,
    draftChoices: [], lastRivalName: '', shake: 0,
  };
}

export function rivalDef(G) {
  return RIVALS[Math.min(G.round - 1, RIVALS.length - 1)];
}

export function drawCards(G, who, n) {
  const deck = who === 'player' ? G.deck : G.rivalDeck;
  const hand = who === 'player' ? G.hand : G.rivalHand;
  let drawn = 0;
  for (let i = 0; i < n && deck.length && hand.length < HAND_LIMIT; i++) {
    const card = makeCard(deck.pop());
    card.bornAt = G.time;
    hand.push(card);
    drawn++;
  }
  return drawn;
}

// Start (or restart) a round against the current rival.
export function startRound(G, { heal = 0 } = {}) {
  const rival = rivalDef(G);
  G.turn = 1;
  G.playerLife = Math.min(PLAYER_MAX_LIFE, G.playerLife + heal);
  G.rivalLife = rival.life;
  G.maxEnergy = 3; G.energy = 3; G.rivalEnergy = 3;
  G.deck = shuffle(G.rng, G.collection);
  G.rivalDeck = shuffle(G.rng, rival.deck.concat(rival.deck));
  G.hand = []; G.rivalHand = [];
  G.lanes = [null, null, null];
  G.rivalLanes = [null, null, null];
  G.selected = -1; G.playedElements = []; G.rivalPlayedElements = []; G.comboBanner = null;
  G.message = `Round ${G.round} — ${rival.name}, ${rival.title}`;
  drawCards(G, 'player', 5);
  drawCards(G, 'rival', 5);
  G.screen = 'play';
  return rival;
}

export function startRun(G) {
  G.round = 1; G.score = 0; G.combos = 0; G.damageDealt = 0; G.cardsPlayed = 0;
  G.playerLife = PLAYER_MAX_LIFE;
  G.collection = STARTER_DECK.slice();
  startRound(G);
}
