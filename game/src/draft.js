// Between rounds: draft 1 of 3 new cards into your deck and heal.
import { CARDS } from './cards-data.js';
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

export function applyDraft(G, choiceIndex) {
  const id = G.draftChoices[choiceIndex];
  if (!id) return false;
  G.collection.push(id, id);           // two copies join the deck
  G.round++;
  startRound(G, { heal: 6 });
  refreshIntent(G);
  return true;
}
