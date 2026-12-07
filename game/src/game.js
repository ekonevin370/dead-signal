// DEAD SIGNAL game state and rules: decode drifting transmissions before Signal
// Integrity runs out. You are the radio operator — you never fly anywhere; the
// star chart fills in only because you listened well.

import { SIGNALS } from './signals.js';
import { MAX_DRIFT } from './scramble.js';
import { lockQuality } from './tune.js';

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
    // TUNE THE SIGNAL (v2): before each jump the operator chases the drifting
    // target zone with the needle and locks. Lock quality drives drift speed.
    phase: 'tune',       // 'tune' -> 'travel' -> 'decode'
    tuneNeedle: 0,       // needle position on the dial, -100..100
    tuneTarget: 0,       // live centre of the drifting target zone
    tuneQuality: null,   // lockQuality() result once locked
    tuneStartedAt: 0,    // ms timestamp the tune phase began (set by main.js)
    locks: { perfect: 0, clean: 0, rough: 0, bad: 0 }, // v4: the operator's tuning record
    tuneWindow: 1,       // v3: fraction of the signal window left before the zone jumps
    tuneJumps: 0,        // v3: how many times the zone has jumped this signal
    tuneJumpShift: 0,    // v3: the zone's current home shift after jumps
    travel: null,        // { from:{x,y}, to:{x,y}, startedAt } while the pulse travels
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

/** The point on the chart the array currently sits at: home post, or the last charted system. */
export function arrayPosition(game) {
  return game.charted[game.charted.length - 1] ?? { x: 6, y: 88 };
}

export const TRAVEL_MS = 1100;

/** LOCK the tune and JUMP: grade the needle against the drifting target zone,
 *  spend the jump's Integrity, award a clean-lock bonus, and send the pulse
 *  travelling along the chart route. The decode opens when the pulse arrives. */
export function lockTuneAndJump(game, nowMs) {
  if (game.phase !== 'tune' || game.over || !currentSignal(game)) return false;
  const quality = lockQuality(game.tuneNeedle, game.tuneTarget);
  game.tuneQuality = quality;
  game.locks[quality.id] += 1;
  const cost = jumpCost(game);
  game.integrity -= cost;
  if (quality.bonus > 0) game.integrity = Math.min(START_INTEGRITY, game.integrity + quality.bonus);
  game.jumps += 1;
  const signal = currentSignal(game);
  game.travel = { from: arrayPosition(game), to: { x: signal.x, y: signal.y }, startedAt: nowMs };
  game.phase = 'travel';
  game.feedback = `${quality.label} — needle ${Math.round(quality.off)} off frequency. JUMP −${cost} Integrity${quality.bonus ? `, lock bonus +${quality.bonus}` : ''}. The pulse is travelling to ${signal.system}…`;
  game.feedbackKind = quality.id === 'bad' ? 'bad' : 'good';
  if (game.integrity <= 0) { game.integrity = 0; endRun(game, false); }
  return true;
}

/** Called by the animation clock: when the travelling pulse reaches the system,
 *  the array is in range and the decode begins (drift starts from here). */
export function arriveAtSignal(game, nowMs) {
  if (game.phase !== 'travel' || !game.travel) return false;
  if (nowMs - game.travel.startedAt < TRAVEL_MS) return false;
  game.travel = null;
  game.jumped = true;
  game.phase = 'decode';
  const q = game.tuneQuality;
  game.feedback = `IN RANGE OF ${currentSignal(game).system} — ${q ? q.label : ''}: ${q && q.driftFactor >= 1.4 ? 'the letters will drift SLOWLY. Use the calm.' : q && q.driftFactor < 0.95 ? 'the letters will drift FAST. Type like you mean it.' : 'decode it before it decays!'}`;
  game.feedbackKind = 'good';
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
  if (game.screen !== SCREEN_PLAY || game.over || game.phase !== 'decode') return game.over;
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

/** Drift speeds up as the story deepens — and your tune lock brakes or feeds it:
 *  a PERFECT/CLEAN lock slows the slide of the letters, a BAD lock hurries it. */
export function driftIntervalMs(game) {
  const base = Math.max(650, 1500 - game.index * 110);
  const factor = game.tuneQuality ? game.tuneQuality.driftFactor : 1;
  return Math.round(base * factor);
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
    game.phase = 'tune';
    game.tuneNeedle = 0;
    game.tuneQuality = null;
    game.travel = null;
    game.tuneWindow = 1;
    game.tuneJumps = 0;
    game.tuneJumpShift = 0;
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
