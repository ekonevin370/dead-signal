// Progressive scrambling: the longer a signal drifts, the further its letters slide
// out of order. Drift level 0 is the true message; each level swaps more neighbours
// and rotates letters inside each word, deterministically, so a screenshot scene and
// a live game at the same drift always show the same garble.

/** Swap distance grows with drift: letters wander further from home. */
export function scrambleMessage(message, drift) {
  if (drift <= 0) return message;
  const words = message.split(' ');
  return words.map((word) => scrambleWord(word, drift)).join(' ');
}

function scrambleWord(word, drift) {
  const letters = [...word];
  const swaps = Math.min(letters.length - 1, drift);
  for (let i = 0; i < swaps; i++) {
    const a = (i * 2 + drift) % letters.length;
    const b = (a + 1 + (drift % 3)) % letters.length;
    [letters[a], letters[b]] = [letters[b], letters[a]];
  }
  if (drift >= 4 && letters.length > 3) letters.push(letters.shift());
  if (drift >= 7 && letters.length > 4) letters.unshift(letters.pop());
  return letters.join('');
}

/** Per-letter feedback for the player's typing: 'right', 'wrong' or 'todo'. */
export function letterStates(typed, answer) {
  return [...answer].map((ch, i) => {
    if (ch === ' ') return 'space';
    if (i >= typed.length) return 'todo';
    return typed[i] === ch ? 'right' : 'wrong';
  });
}

export const MAX_DRIFT = 9;
