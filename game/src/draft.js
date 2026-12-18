// Between rounds: draft 1 of 3 new cards into your deck and heal.
import { CARDS, CARD_BY_ID } from './cards-data.js';
import { ELEMENTS, omenElForRound } from './config.js';
import { shuffle } from './rng.js';
import { startRound } from './state.js';
import { refreshIntent } from './ai.js';

export function rollDraft(G) {
  // Favour stronger cards as rounds climb.
  const minCost = G.round >= 3 ? 3 : 2;
  const pool = CARDS.filter((c) => c.cost >= minCost);
  G.draftChoices = shuffle(G.rng, pool).slice(0, 3).map((c) => c.id);
  return G.draftChoices;
}

// Why a draft pick fits (or not): element depth already in the deck feeds
// combo chains, copies raise draw odds, and next duel's omen is known.
export function draftSynergy(G, id) {
  const def = CARD_BY_ID[id];
  const sameElement = G.collection.filter((c) => CARD_BY_ID[c].el === def.el).length;
  const copies = G.collection.filter((c) => c === id).length;
  const nextOmen = omenElForRound(G.round + 1);
  return {
    element: def.el,
    elementName: ELEMENTS[def.el].name,
    sameElement,
    copies,
    omenFit: def.el === nextOmen,
    nextOmenName: ELEMENTS[nextOmen].name,
    line: `${sameElement} ${ELEMENTS[def.el].name} in deck · ${copies} cop${copies === 1 ? 'y' : 'ies'} held`,
    omenLine: def.el === nextOmen
      ? `★ Next omen: ${ELEMENTS[nextOmen].name} +1⚔`
      : `Next omen: ${ELEMENTS[nextOmen].name}`,
  };
}

export function applyDraft(G, choiceIndex) {
  const id = G.draftChoices[choiceIndex];
  if (!id) return false;
  G.collection.push(id, id);           // two copies join the deck
  G.round++;
  startRound(G, { heal: 6 });
  refreshIntent(G);
  return true;
}
