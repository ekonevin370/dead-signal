// TUNE THE SIGNAL — the physical verb of DEAD SIGNAL v2.
// Before every decode the operator tunes the receiver by hand: a target
// frequency zone drifts slowly along the dial (the signal will not sit
// still), and the operator slides the needle — drag, arrow keys, or the
// slider itself — to chase it, then locks. HOW you lock is HOW you play:
// the lock quality sets how fast the message letters drift out of order
// while you decode it. A clean lock buys you a calm signal and a small
// Integrity bonus; a sloppy lock means the letters slide fast and hard.

/** Where the target zone sits for a signal, before its live drift. Deterministic
 *  per system so a screenshot scene and a live run agree. Range: dial -100..100. */
export function tuneTargetBase(index) {
  return ((index * 47 + 23) % 141) - 70;
}

/** The target zone never sits still: it sways along the dial in real time.
 *  `shift` is the SIGNAL WINDOW jump (v3): when the window empties, the zone
 *  jumps to a new home frequency and the chase starts over. */
export function tuneTargetAt(index, elapsedMs, shift = 0) {
  const sway = Math.sin(elapsedMs / 900) * 14 + Math.sin(elapsedMs / 340) * 5;
  return Math.max(-92, Math.min(92, tuneTargetBase(index) + shift + sway));
}

/** How long the operator has before the signal window closes and the zone jumps. */
export const TUNE_WINDOW_MS = 7000;

/** The zone's home shift after `jumps` window expiries: deterministic, well-spread. */
export function tuneJumpShift(jumps) {
  return jumps === 0 ? 0 : ((jumps * 67) % 121) - 60;
}

/** Grade a lock by how far the needle sits from the target zone's centre. */
export function lockQuality(needle, target) {
  const off = Math.abs(needle - target);
  if (off <= 4) return { id: 'perfect', label: 'PERFECT LOCK', driftFactor: 1.9, bonus: 5, off };
  if (off <= 12) return { id: 'clean', label: 'CLEAN LOCK', driftFactor: 1.4, bonus: 3, off };
  if (off <= 26) return { id: 'rough', label: 'ROUGH LOCK', driftFactor: 0.95, bonus: 0, off };
  return { id: 'bad', label: 'BAD LOCK', driftFactor: 0.6, bonus: 0, off };
}

/** Live hint while tuning: how warm is the needle right now? */
export function tuneHint(needle, target) {
  const off = Math.abs(needle - target);
  if (off <= 4) return '◉ ON FREQUENCY — LOCK IT NOW';
  if (off <= 12) return '◎ ALMOST — a breath away';
  if (off <= 26) return '○ CLOSE — keep chasing the zone';
  return '· the needle is far from the drifting zone ·';
}
