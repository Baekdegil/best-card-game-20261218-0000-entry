// Emberfall Duels — boot, canvas scaling, render loop, ?shot= and ?test= modes.
import { W, H } from './config.js';
import { newGame } from './state.js';
import { refreshIntent } from './ai.js';
import { drawTable } from './render-table.js';
import { drawTitle, drawDraft, drawWin, drawLoss, drawHelp, drawPaused } from './render-screens.js';
import { attachInput } from './input.js';
import { stageShot, runSelfTest } from './shots.js';
import { updateFx, drawFx, shakeOffset, burst } from './effects.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const status = document.getElementById('status');
const params = new URLSearchParams(location.search);
const seed = Number(params.get('seed')) || 20261218;

const G = newGame(seed);
refreshIntent(G);

let view = { scale: 1, ox: 0, oy: 0 };
function resize() {
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  canvas.width = Math.floor(innerWidth * dpr);
  canvas.height = Math.floor(innerHeight * dpr);
  view.scale = Math.min(canvas.width / W, canvas.height / H);
  view.ox = (canvas.width - W * view.scale) / 2;
  view.oy = (canvas.height - H * view.scale) / 2;
}
addEventListener('resize', resize);
resize();

function toGameCoords(e) {
  const rect = canvas.getBoundingClientRect();
  const px = (e.clientX - rect.left) * (canvas.width / rect.width);
  const py = (e.clientY - rect.top) * (canvas.height / rect.height);
  return [(px - view.ox) / view.scale, (py - view.oy) / view.scale];
}
attachInput(canvas, G, toGameCoords);

function render() {
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.fillStyle = '#0b0618';
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  const [sx, sy] = G.frozen ? [0, 0] : shakeOffset(G.time);
  ctx.setTransform(view.scale, 0, 0, view.scale, view.ox + sx * view.scale, view.oy + sy * view.scale);
  if (G.screen === 'title') drawTitle(ctx, G);
  else if (G.screen === 'draft') drawDraft(ctx, G);
  else if (G.screen === 'win') drawWin(ctx, G);
  else if (G.screen === 'loss') drawLoss(ctx, G);
  else drawTable(ctx, G);
  drawFx(ctx, G.time);
  if (G.help) drawHelp(ctx, G);
  else if (G.paused) drawPaused(ctx);
  status.textContent = `${G.screen} round ${G.round} you ${G.playerLife} rival ${G.rivalLife} score ${G.score}. ${G.message}`;
}

let last = performance.now();
let winBurstAt = 0;
function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;
  if (!G.frozen && !G.paused) {
    G.time += dt;
    updateFx(dt);
    if (G.screen === 'win' && G.time - winBurstAt > 0.5) {
      winBurstAt = G.time;
      burst(240 + Math.random() * 800, 140 + Math.random() * 260,
        ['#ffd94d', '#ff7a26', '#2ea8ff', '#b06bff'][Math.floor(Math.random() * 4)], 30, 320);
    }
  }
  render();
  requestAnimationFrame(frame);
}

const shot = params.get('shot');
if (shot) stageShot(G, shot);

if (params.get('test') === '1') {
  runSelfTest().then((result) => {
    window.__TEST__ = result;
    document.title = result.pass ? `TEST PASS ${result.checks}` : `TEST FAIL ${result.failures.join('; ')}`;
    console.log(document.title, result);
    G.screen = 'title';
    G.message = document.title;
  });
}

requestAnimationFrame(frame);
