// Staged screenshot states (?shot=cover|title|win|loss) and the ?test=1 self-test.
// Shots stage real game state through the same rules the player uses.
import { newGame, makeCard, startRun, startRound } from './state.js';
import { playCard, damageCard, checkRoundEnd } from './combat.js';
import { endPlayerTurn, refreshIntent, planRivalTurn } from './ai.js';
import { rollDraft, applyDraft } from './draft.js';

function staged(cardId, tweaks = {}) {
  const card = makeCard(cardId);
  Object.assign(card, tweaks);
  card.bornAt = 0; card.hitAt = -9;
  return card;
}

export function stageShot(G, name) {
  G.frozen = true;
  G.instant = true;
  G.time = 10;
  if (name === 'title') {
    G.screen = 'title';
    return G;
  }
  if (name === 'win') {
    Object.assign(G, { screen: 'win', round: 5, score: 3840, combos: 9, damageDealt: 118, playerLife: 13 });
    return G;
  }
  if (name === 'loss') {
    Object.assign(G, { screen: 'loss', round: 3, score: 1490, combos: 4, damageDealt: 52, lastRivalName: 'Sister Bramble' });
    return G;
  }
  // Cover: mid-duel vs Marlo Tide — both hands, lanes filled, combo just landed.
  startRun(G);
  G.round = 2; G.turn = 4; G.score = 1240; G.combos = 3;
  startRound(G);
  G.turn = 4; G.maxEnergy = 6; G.energy = 5; G.rivalEnergy = 6;
  G.playerLife = 18; G.rivalLife = 14;
  G.rivalHand = ['reef-lancer', 'mist-oracle', 'abyss-serpent', 'puddle-sprite'].map((id) => staged(id));
  G.hand = ['magma-brute', 'comet-rider', 'thorn-archer', 'spark-mote', 'wave-warden'].map((id) => staged(id));
  G.rivalLanes = [staged('wave-warden', { shield: 3, hp: 4 }), null, staged('nova-duellist', { hp: 3 })];
  G.lanes = [staged('ember-fox', { atk: 5 }), staged('grove-guardian', { hp: 6 }), null];
  G.selected = 0;
  G.comboBanner = { text: 'EMBER COMBO +2⚔', el: 'ember', at: 9.75 };
  G.message = 'Magma Brute — pick a lane';
  refreshIntent(G);
  return G;
}

// Scripted playthrough of the real rules; returns { pass, checks, failures }.
export async function runSelfTest() {
  const failures = [];
  let checks = 0;
  const ok = (cond, label) => { checks++; if (!cond) failures.push(label); };

  const G = newGame(42);
  G.frozen = true; G.instant = true;
  startRun(G); refreshIntent(G);
  ok(G.screen === 'play', 'run starts in play');
  ok(G.hand.length === 5 && G.rivalHand.length === 5, 'both hands dealt 5');
  ok(G.energy === 3 && G.playerLife === 24 && G.rivalLife === 16, 'starting life/energy');
  ok(typeof G.intentText === 'string' && G.intentText.length > 0, 'intent telegraphed');

  // Play a card: energy spent, lane filled.
  G.hand = [makeCard('cinder-imp'), makeCard('ember-fox'), makeCard('wave-warden')];
  G.energy = 6; G.maxEnergy = 6;
  ok(playCard(G, 'player', 0, 0), 'play cinder imp');
  ok(G.energy === 5 && G.lanes[0]?.name === 'Cinder Imp', 'energy spent, lane filled');
  ok(!playCard(G, 'player', 0, 0), 'occupied lane refused');

  // Combo: second Ember card gains +2 attack.
  ok(playCard(G, 'player', 0, 1), 'play ember fox');
  ok(G.lanes[1].atk === 5, 'combo +2 attack applied');
  ok(G.combos === 1 && G.comboBanner !== null, 'combo counted and bannered');

  // Shield ability.
  ok(playCard(G, 'player', 0, 2), 'play wave warden');
  ok(G.lanes[2].shield === 3, 'shield ability grants 3');

  // Damage: shield absorbs first, excess reported.
  const excess = damageCard(G, 'player', 2, 4);
  ok(G.lanes[2].shield === 0 && G.lanes[2].hp === 5 && excess === 0, 'shield absorbs damage');
  const killExcess = damageCard(G, 'player', 0, 5);
  ok(G.lanes[0] === null && killExcess === 4, 'lethal damage clears lane, excess 4');

  // Full turn: strikes, rival plays its plan, energy grows, draw happens.
  G.lanes[0] = makeCard('magma-brute');
  const rivalLifeBefore = G.rivalLife;
  const handBefore = G.hand.length;
  await endPlayerTurn(G);
  ok(G.rivalLife < rivalLifeBefore, 'lane strikes damage rival life');
  ok(G.turn === 2 && G.maxEnergy === 4 && G.energy === 4, 'turn 2 energy grows and refills');
  ok(G.hand.length >= handBefore, 'drew at turn start');
  ok(G.rivalLanes.some(Boolean) || G.rivalHand.length < 5, 'rival played cards');
  ok(Array.isArray(planRivalTurn(G)), 'rival planner returns a plan');

  // Abilities: surge draws, drain heals, bloom grows lane cards, blast hits opposite.
  const A = newGame(7); A.frozen = true; A.instant = true;
  startRun(A); refreshIntent(A);
  A.energy = 9; A.maxEnergy = 9; A.playerLife = 10;
  A.hand = [makeCard('puddle-sprite'), makeCard('briar-wolf'), makeCard('sproutling'), makeCard('thorn-archer')];
  A.rivalLanes[2] = makeCard('wave-warden');
  const aHand = A.hand.length;
  playCard(A, 'player', 0, 0);
  ok(A.hand.length === aHand, 'surge draws a replacement');
  playCard(A, 'player', 0, 1);
  ok(A.playerLife === 12, 'drain heals 2');
  const hpBefore = A.lanes[0].hp;
  playCard(A, 'player', 0, 2);
  ok(A.lanes[0].hp === hpBefore + 3, 'bloom +3 health to lane cards');
  A.lanes[2] = null; // free the lane for the archer opposite the warden
  A.hand.unshift(makeCard('thorn-archer'));
  playCard(A, 'player', 0, 2);
  ok(A.rivalLanes[2].hp === 4, 'blast deals 2 opposite');

  // Pierce: excess spills to life on strike.
  const P = newGame(9); P.frozen = true; P.instant = true;
  startRun(P); refreshIntent(P);
  P.hand = []; P.rivalHand = [];
  P.lanes = [makeCard('comet-rider'), null, null];   // 4 atk pierce
  P.rivalLanes = [makeCard('cinder-imp'), null, null]; // 1 hp
  const pLife = P.rivalLife;
  await endPlayerTurn(P);
  ok(P.rivalLife === pLife - 3, 'pierce excess hits rival life');

  // Round win → draft → next rival is stronger.
  const D = newGame(11); D.frozen = true; D.instant = true;
  startRun(D); refreshIntent(D);
  D.rivalLife = 2; D.lanes = [makeCard('magma-brute'), null, null]; D.rivalLanes = [null, null, null];
  await endPlayerTurn(D);
  ok(D.screen === 'draft', 'rival at 0 life opens draft');
  rollDraft(D);
  ok(D.draftChoices.length === 3, 'draft offers 3 cards');
  const deckBefore = D.collection.length;
  ok(applyDraft(D, 0), 'draft pick applies');
  ok(D.round === 2 && D.collection.length === deckBefore + 2, 'round 2, deck grew by 2');
  ok(D.rivalLife === 20 && D.screen === 'play', 'next rival has 20 life');

  // Loss and champion win.
  const L = newGame(13); L.frozen = true; L.instant = true;
  startRun(L); L.playerLife = 0;
  ok(checkRoundEnd(L) === 'loss' && L.screen === 'loss', 'player at 0 life loses');
  const Wn = newGame(15); Wn.frozen = true; Wn.instant = true;
  startRun(Wn); Wn.round = 5; Wn.rivalLife = 0;
  ok(checkRoundEnd(Wn) === 'win' && Wn.screen === 'win', 'beating rival 5 is champion');

  // Determinism: same seed, same opening hand.
  const s1 = newGame(99); startRun(s1);
  const s2 = newGame(99); startRun(s2);
  ok(s1.hand.map((c) => c.defId).join() === s2.hand.map((c) => c.defId).join(), 'seeded deal is deterministic');

  return { pass: failures.length === 0, checks, failures };
}
