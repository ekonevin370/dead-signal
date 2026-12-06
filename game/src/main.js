// Wiring for DEAD SIGNAL: buttons, typing, the drift clock and the ?shot= scenes.

import { createGame, driftIntervalMs, driftTick, jumpToSignal, startGame, submitDecode, SCREEN_END } from './game.js';
import { SIGNALS, rankFor } from './signals.js';
import { render } from './ui.js';
import { stageShot } from './shots.js';

const game = createGame();
const params = new URLSearchParams(location.search);
const shot = params.get('shot');
if (shot) stageShot(shot, game);
render(game);
if (game.screen === SCREEN_END) renderEnd();

const input = document.getElementById('answer-input');
document.getElementById('start-button').addEventListener('click', () => {
  startGame(game); render(game); input.focus();
});
document.getElementById('again-button').addEventListener('click', () => {
  startGame(game); render(game); input.focus();
});
document.getElementById('decode-button').addEventListener('click', tryDecode);
document.getElementById('jump-button').addEventListener('click', () => {
  jumpToSignal(game);
  if (game.screen === SCREEN_END) renderEnd();
  render(game);
  input.focus();
});
input.addEventListener('input', () => { game.typed = input.value.toUpperCase(); render(game); });
input.addEventListener('keydown', (e) => { if (e.key === 'Enter') tryDecode(); });

function tryDecode() {
  game.typed = input.value.toUpperCase();
  submitDecode(game);
  if (game.screen === SCREEN_END) renderEnd();
  render(game);
  input.value = game.typed;
  input.focus();
}

function renderEnd() {
  document.getElementById('end-rank').textContent = rankFor(game.charted.length, SIGNALS.length);
  document.getElementById('end-note').textContent = game.won
    ? 'You answered in static, not words — and the fleet is coming home. The chart and the log are complete.'
    : 'The console faded to static. The signals are still out there, drifting, waiting for a faster ear.';
  document.getElementById('end-charted').textContent = `${game.charted.length} / ${SIGNALS.length}`;
  document.getElementById('end-clean').textContent = String(game.cleanDecodes);
  document.getElementById('end-integrity').textContent = `${game.integrity}%`;
}

// The drift clock: real time is the enemy, and it ticks faster for later signals.
// Frozen in screenshot scenes so renders are stable.
if (!shot) {
  const tick = () => {
    if (game.screen === 'play' && !game.over) {
      driftTick(game);
      if (game.screen === SCREEN_END) renderEnd();
      render(game);
    }
    setTimeout(tick, driftIntervalMs(game));
  };
  setTimeout(tick, driftIntervalMs(game));
}
