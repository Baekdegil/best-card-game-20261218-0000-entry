// Keyboard + mouse: click card → click lane, or 1–7, arrows, Enter, Space.
import { END_TURN_BTN, PLAY_BTN, AGAIN_BTN } from './config.js';
import { startRun } from './state.js';
import { playCard, checkRoundEnd } from './combat.js';
import { endPlayerTurn, refreshIntent } from './ai.js';
import { rollDraft, applyDraft } from './draft.js';
import { playerHandRects, laneRect } from './render-table.js';
import { draftRects } from './render-screens.js';
import { sfx } from './audio.js';

const inRect = (x, y, r) => x >= r.x && x <= r.x + r.w && y >= r.y && y <= r.y + r.h;

function afterPlayerPlay(G) {
  G.selected = -1;
  const end = checkRoundEnd(G);
  if (end === 'draft') rollDraft(G);
}

export function tryPlaySelected(G, lane) {
  if (G.selected < 0 || G.busy || G.screen !== 'play') return false;
  const card = G.hand[G.selected];
  if (!card) return false;
  if (G.lanes[lane]) { G.message = `Lane ${lane + 1} is occupied`; return false; }
  if (card.cost > G.energy) { G.message = `Need ${card.cost}◆ — you have ${G.energy}◆`; return false; }
  if (playCard(G, 'player', G.selected, lane)) {
    G.message = `${card.name} → Lane ${lane + 1}`;
    afterPlayerPlay(G);
    return true;
  }
  return false;
}

export async function pressEndTurn(G) {
  if (G.screen !== 'play' || G.busy) return;
  const end = await endPlayerTurn(G);
  if (end === 'draft') rollDraft(G);
}

export function attachInput(canvas, G, toGameCoords) {
  canvas.addEventListener('mousemove', (e) => {
    const [x, y] = toGameCoords(e);
    G.hover = -1; G.hoverLane = -1;
    if (G.screen === 'play') {
      playerHandRects(G).forEach((r, i) => { if (inRect(x, y, r)) G.hover = i; });
      for (let lane = 0; lane < 3; lane++) if (inRect(x, y, laneRect(lane, 'player'))) G.hoverLane = lane;
    } else if (G.screen === 'draft') {
      draftRects().forEach((r, i) => { if (inRect(x, y, r)) G.hover = i; });
    }
  });

  canvas.addEventListener('click', (e) => {
    const [x, y] = toGameCoords(e);
    if (G.help) { G.help = false; return; }
    if (G.paused) { G.paused = false; return; }
    if (G.screen === 'title') {
      if (inRect(x, y, PLAY_BTN)) { startRun(G); refreshIntent(G); sfx.play(); }
      return;
    }
    if (G.screen === 'win' || G.screen === 'loss') {
      if (inRect(x, y, AGAIN_BTN)) { startRun(G); refreshIntent(G); sfx.play(); }
      return;
    }
    if (G.screen === 'draft') {
      draftRects().forEach((r, i) => { if (inRect(x, y, r)) { applyDraft(G, i); sfx.draft(); } });
      return;
    }
    if (G.screen !== 'play' || G.busy) return;
    if (inRect(x, y, END_TURN_BTN)) { pressEndTurn(G); return; }
    let clickedHand = -1;
    playerHandRects(G).forEach((r, i) => { if (inRect(x, y, r)) clickedHand = i; });
    if (clickedHand >= 0) {
      G.selected = G.selected === clickedHand ? -1 : clickedHand;
      G.message = G.selected >= 0 ? `${G.hand[G.selected].name} — pick a lane` : 'Your move';
      sfx.select();
      return;
    }
    for (let lane = 0; lane < 3; lane++) {
      if (inRect(x, y, laneRect(lane, 'player'))) { tryPlaySelected(G, lane); return; }
    }
  });

  window.addEventListener('keydown', (e) => {
    const key = e.key.toLowerCase();
    if (key === 'h' || key === '?') { G.help = !G.help; return; }
    if (key === 'm') { G.message = sfx.toggleMute() ? 'Muted' : 'Sound on'; return; }
    if (G.help) return;
    if (key === 'p') { G.paused = !G.paused; return; }
    if (G.paused) return;
    if (key === 'r') { startRun(G); refreshIntent(G); return; }
    if (G.screen === 'title' || G.screen === 'win' || G.screen === 'loss') {
      if (key === 'enter' || key === ' ') { e.preventDefault(); startRun(G); refreshIntent(G); sfx.play(); }
      return;
    }
    if (G.screen === 'draft') {
      const i = Number(key) - 1;
      if (i >= 0 && i < 3) { applyDraft(G, i); sfx.draft(); }
      return;
    }
    if (G.screen !== 'play' || G.busy) return;
    if (key >= '1' && key <= '7') {
      const i = Number(key) - 1;
      if (i < G.hand.length) { G.selected = i; sfx.select(); }
    } else if (key === 'arrowleft') { G.laneCursor = Math.max(0, G.laneCursor - 1); e.preventDefault(); }
    else if (key === 'arrowright') { G.laneCursor = Math.min(2, G.laneCursor + 1); e.preventDefault(); }
    else if (key === 'enter') { tryPlaySelected(G, G.laneCursor); }
    else if (key === ' ' || key === 'e') { e.preventDefault(); pressEndTurn(G); }
    else if (key === 'escape') { G.selected = -1; }
  });
}
