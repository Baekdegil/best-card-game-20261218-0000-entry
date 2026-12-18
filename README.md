# Emberfall Duels

[![make.fun bounty](https://make.fun/badge/best-card-game-20261218-0000.svg)](https://make.fun/bounty/best-card-game-20261218-0000)
[![make.fun rank](https://make.fun/badge/best-card-game-20261218-0000/Baekdegil/best-card-game-20261218-0000-entry/rank.svg)](https://make.fun/bounty/best-card-game-20261218-0000)
[![make.fun reward](https://make.fun/badge/best-card-game-20261218-0000/Baekdegil/best-card-game-20261218-0000-entry/reward.svg)](https://make.fun/bounty/best-card-game-20261218-0000)

Entry for the [make.fun best card game bounty](https://make.fun/bounty/best-card-game-20261218-0000).

**Five rivals. Four elements. One telegraphed plan to outplay.**
Emberfall Duels is a lane-based card battler: your hand of big, readable
cards faces the rival's face-up hand across three lanes, and every turn the
banner at the top tells you exactly what the rival intends to play — block
it, race it, or combo past it.

## How to play

- **Click a card, then a lane** (or keys 1–7, ←/→, Enter). The blue gem
  is the energy cost; energy grows by 1 every turn, up to 8.
- **End turn** (button or Space): your lane cards strike the card
  opposite, or the rival's life if the lane is open. Then the rival plays
  its telegraphed plan and strikes back.
- **★ Element combos:** the second card of the same element you play in a
  turn gains **+2⚔** with a banner and a chime. Ember 🔥, Tide 💧, Thorn 🌿
  and Star ★ are colour **and** shape coded, so suits read at a glance.
- **Abilities:** Shield absorbs damage, Pierce spills excess into life,
  Surge draws, Drain heals, Bloom grows every lane card, Blast hits the
  card opposite for 2 the moment it lands.
- **⚠ Read the intent banner.** The rival's hand is face-up and its plan
  is announced before you move — later rivals block your biggest threat
  and chase their own combos.
- **Draft between rounds:** win a duel, pick 1 of 3 cards (two copies join
  your deck), heal 6♥, and face a stronger rival — 16♥ Pippa Ember up to
  the 34♥ Emberfall itself. Beat all five to be Champion.
- **Keyboard:** 1–7 select · ←→ lane · Enter play · Space end turn ·
  H help · P pause · M mute · R restart.

## Running it

Static files under `game/` — serve the folder with any static server and
open `index.html`. No build step, no network, no external assets: all art
is canvas vector drawing and all sound is synthesised with WebAudio.
Add `?seed=N` for a deterministic deal, `?test=1` for a scripted
self-test of the full rules, or `?shot=cover|title|win|loss` for the
staged screenshot states.

## Source layout

One clear job per file under `game/src/`:

- `config.js` — canvas, table geometry, the four elements (colour + shape)
- `rng.js` — deterministic seeded randomness and shuffling
- `cards-data.js` — the 24-card pool, starter deck, five escalating rivals
- `state.js` — the game object, dealing, round/run setup
- `combat.js` — playing cards, combos, abilities, lane strikes, round ends
- `ai.js` — rival planner, intent telegraph, full turn cycle
- `draft.js` — draft 1-of-3 between rounds
- `audio.js` — original WebAudio synth effects
- `effects.js` — particles, floating damage numbers, screen shake
- `render-cards.js` — card faces: cost gem, creature, attack/health
- `render-table.js` — the duel table, hands, lanes, life, intent, combo
- `render-screens.js` — title, draft, champion, defeated, help, pause
- `input.js` — keyboard + mouse controls
- `shots.js` — staged screenshot states and the `?test=1` self-test
- `main.js` — boot, canvas scaling, render loop
