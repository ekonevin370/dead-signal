// DEAD SIGNAL game state and rules: decode drifting transmissions before Signal
// Integrity runs out. You are the radio operator — you never fly anywhere; the
// star chart fills in only because you listened well.

import { SIGNALS } from './signals.js';
import { MAX_DRIFT } from './scramble.js';

export const SCREEN_HOWTO = 'howto';
export const SCREEN_PLAY = 'play';
export const SCREEN_END = 'end';
export const START_INTEGRITY = 100;

export function createGame() {
  return {
    screen: SCREEN_HOWTO,
    index: 0,            // which signal is live
    drift: 0,            // how far the live signal has scrambled
    integrity: START_INTEGRITY,
    typed: '',
    feedback: '',
    feedbackKind: 'good',
    charted: [],         // decoded SIGNALS entries, in order
    log: [],             // Captain's Log strings, in order
    cleanDecodes: 0,
    wrongGuesses: 0,
    jumps: 0,
    jumped: false,       // has the operator JUMPED the array into range of the live signal?
    over: false,
    won: false,
  };
}

/** Integrity cost to JUMP the listening array into range: farther systems cost more. */
export function jumpCost(game) {
  const signal = currentSignal(game);
  if (!signal) return 0;
  const from = game.charted[game.charted.length - 1] ?? { x: 6, y: 88 };
  const dist = Math.hypot(signal.x - from.x, signal.y - from.y);
  return Math.max(3, Math.round(dist / 9));
}

/** Spend Signal Integrity to JUMP into range of the live signal. Without a jump it stays static. */
export function jumpToSignal(game) {
  if (game.jumped || game.over || !currentSignal(game)) return false;
  const cost = jumpCost(game);
  game.integrity -= cost;
  game.jumps += 1;
  game.jumped = true;
  game.feedback = `JUMP COMPLETE — array re-aimed at ${currentSignal(game).system}. Signal Integrity −${cost}. Decode it before it decays!`;
  game.feedbackKind = 'good';
  if (game.integrity <= 0) { game.integrity = 0; endRun(game, false); }
  return true;
}

export function startGame(game) {
  Object.assign(game, createGame(), { screen: SCREEN_PLAY });
  return game;
}

export function currentSignal(game) {
  return SIGNALS[game.index] ?? null;
}

/** One drift tick: the message garbles further and integrity drains. A message left to
 *  decay fully (drift hits the cap) collapses: a heavy integrity loss and partial re-lock. */
export function driftTick(game) {
  if (game.screen !== SCREEN_PLAY || game.over || !game.jumped) return game.over;
  if (game.drift < MAX_DRIFT) {
    game.drift += 1;
    game.integrity -= 1;
  } else {
    game.integrity -= 10;
    game.drift = 4;
    game.feedback = '⚠ SIGNAL DECAYED FULLY — the transmission collapsed into static. Signal Integrity −10. It is re-forming, worse than before: decode it NOW.';
    game.feedbackKind = 'bad';
  }
  if (game.integrity <= 0) { game.integrity = 0; endRun(game, false); }
  return game.over;
}

/** Drift speeds up as the story deepens: later signals decay faster. */
export function driftIntervalMs(game) {
  return Math.max(650, 1500 - game.index * 110);
}

/** Submit the typed reconstruction. Exact match decodes; anything else costs integrity. */
export function submitDecode(game) {
  const signal = currentSignal(game);
  if (!signal || game.over || !game.jumped) return false;
  if (game.typed.toUpperCase() === signal.message) {
    const clean = game.wrongGuesses === 0;
    game.charted.push(signal);
    game.log.push(`${signal.system} — ${signal.log}`);
    if (clean) { game.cleanDecodes += 1; game.integrity = Math.min(START_INTEGRITY, game.integrity + 12); }
    game.feedback = clean ? `DECODED CLEAN — ${signal.system} pinned to the chart. Signal Integrity +12.` : `DECODED — ${signal.system} pinned to the chart.`;
    game.feedbackKind = 'good';
    game.index += 1;
    game.drift = 0;
    game.typed = '';
    game.wrongGuesses = 0;
    game.jumped = false;
    if (game.index >= SIGNALS.length) endRun(game, true);
    return true;
  }
  game.wrongGuesses += 1;
  game.integrity -= 8;
  game.feedback = 'STATIC BURST — that reconstruction is wrong. Signal Integrity −8. Check the green letters and try again.';
  game.feedbackKind = 'bad';
  if (game.integrity <= 0) { game.integrity = 0; endRun(game, false); }
  return false;
}

export function endRun(game, won) {
  game.over = true;
  game.won = won;
  game.screen = SCREEN_END;
}
