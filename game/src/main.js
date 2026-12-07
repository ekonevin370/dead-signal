// Wiring for DEAD SIGNAL: buttons, typing, the drift clock and the ?shot= scenes.

import { createGame, driftIntervalMs, driftTick, lockTuneAndJump, arriveAtSignal, startGame, submitDecode, SCREEN_END } from './game.js';
import { SIGNALS, rankFor } from './signals.js';
import { tuneTargetAt, tuneJumpShift, TUNE_WINDOW_MS } from './tune.js';
import { render } from './ui.js';
import { stageShot } from './shots.js';

const game = createGame();
window.__deadSignal = game; // lets the scripted playtest drive the real game
const params = new URLSearchParams(location.search);
const shot = params.get('shot');
if (shot) stageShot(shot, game);
render(game);
if (game.screen === SCREEN_END) renderEnd();

const input = document.getElementById('answer-input');
document.getElementById('start-button').addEventListener('click', () => {
  startGame(game); game.tuneStartedAt = performance.now(); render(game); slider.focus();
});
document.getElementById('again-button').addEventListener('click', () => {
  startGame(game); game.tuneStartedAt = performance.now(); render(game); slider.focus();
});
document.getElementById('decode-button').addEventListener('click', tryDecode);
document.getElementById('jump-button').addEventListener('click', () => {
  lockTuneAndJump(game, performance.now());
  if (game.screen === SCREEN_END) renderEnd();
  render(game);
  if (game.phase === 'decode') input.focus();
});

// The needle: slider drags, and arrow keys nudge it while tuning.
const slider = document.getElementById('tune-slider');
slider.addEventListener('input', () => { game.tuneNeedle = Number(slider.value); render(game); });
document.addEventListener('keydown', (e) => {
  if (game.phase !== 'tune' || game.screen !== 'play') return;
  if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') {
    game.tuneNeedle = Math.max(-100, Math.min(100, game.tuneNeedle + (e.key === 'ArrowRight' ? 3 : -3)));
    render(game);
    e.preventDefault();
  }
});
input.addEventListener('input', () => { game.typed = input.value.toUpperCase(); render(game); });
input.addEventListener('keydown', (e) => { if (e.key === 'Enter') tryDecode(); });

function tryDecode() {
  game.typed = input.value.toUpperCase();
  const decoded = submitDecode(game);
  if (decoded && game.phase === 'tune') game.tuneStartedAt = performance.now();
  if (game.screen === SCREEN_END) renderEnd();
  render(game);
  input.value = game.typed;
  if (game.phase === 'decode') input.focus();
}

function renderEnd() {
  document.getElementById('end-rank').textContent = rankFor(game.charted.length, SIGNALS.length);
  document.getElementById('end-note').textContent = game.won
    ? 'You answered in static, not words — and the fleet is coming home. The chart and the log are complete.'
    : 'The console faded to static. The signals are still out there, drifting, waiting for a faster ear.';
  document.getElementById('end-charted').textContent = `${game.charted.length} / ${SIGNALS.length}`;
  document.getElementById('end-clean').textContent = String(game.cleanDecodes);
  document.getElementById('end-integrity').textContent = `${game.integrity}%`;
  document.getElementById('end-perfect').textContent = String(game.locks.perfect);
  document.getElementById('end-tune-line').textContent =
    `Tuning record: PERFECT ×${game.locks.perfect} · CLEAN ×${game.locks.clean} · ROUGH ×${game.locks.rough} · BAD ×${game.locks.bad} — your hands set every drift.`;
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

  // The hand loop (v2): the target zone sways while you tune, and the pulse
  // glides along the chart route while you travel. ~20 fps is plenty.
  const handLoop = () => {
    if (game.screen === 'play' && !game.over) {
      if (game.phase === 'tune') {
        const elapsed = performance.now() - (game.tuneStartedAt || performance.now());
        // Signal window (v3): every TUNE_WINDOW_MS the window closes and the
        // zone jumps to a new home frequency — the chase restarts, no cost.
        const jumps = Math.floor(elapsed / TUNE_WINDOW_MS);
        if (jumps !== game.tuneJumps) {
          game.tuneJumps = jumps;
          game.tuneJumpShift = tuneJumpShift(jumps);
          game.feedback = '⚠ SIGNAL WINDOW CLOSED — the zone jumped frequency! Chase it again.';
          game.feedbackKind = 'bad';
        }
        game.tuneWindow = 1 - (elapsed % TUNE_WINDOW_MS) / TUNE_WINDOW_MS;
        game.tuneTarget = tuneTargetAt(game.index, elapsed, game.tuneJumpShift);
        render(game);
      } else if (game.phase === 'travel') {
        if (arriveAtSignal(game, performance.now())) {
          render(game);
          input.focus();
        } else {
          render(game);
        }
      }
    }
    setTimeout(handLoop, 50);
  };
  setTimeout(handLoop, 50);
}
