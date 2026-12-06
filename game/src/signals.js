// The nine transmissions of DEAD SIGNAL, in story order.
// Each decoded message pins its system on the star chart and adds a Captain's Log entry.
// Together they tell one small story: a lost fleet that was never lost — it was listening back.

export const SIGNALS = [
  {
    system: 'KEPLER VERGE', freq: '118.4', x: 14, y: 62,
    message: 'WE ARE STILL HERE',
    clue: 'A crew that refuses to be counted as lost.',
    log: 'Distress call, looping for 41 years. The Verge beacon crew never left — they have been waiting for someone to answer.',
  },
  {
    system: 'HALCYON DRIFT', freq: '121.9', x: 30, y: 34,
    message: 'DO NOT FOLLOW THE LIGHT',
    clue: 'A warning about a beautiful trap.',
    log: 'Warning logged: the bright beacon at Halcyon is not a lighthouse. Ships that steered for it never reported again.',
  },
  {
    system: 'MERIDIAN HOLLOW', freq: '97.2', x: 46, y: 70,
    message: 'THE FLEET IS LISTENING',
    clue: 'Someone out there hears every word you send.',
    log: 'The lost fleet is not silent. It monitors every channel — including this console. It knows we are decoding.',
  },
  {
    system: 'SABLE REACH', freq: '104.6', x: 58, y: 22,
    message: 'CARRY THE LAST MAP HOME',
    clue: 'An order about a chart that must survive.',
    log: 'A dying cartographer hid the only complete star map inside these transmissions. Each decode restores one piece.',
  },
  {
    system: 'ORISON BELT', freq: '88.1', x: 68, y: 52,
    message: 'SILENCE WAS OUR ARMOR',
    clue: 'Why a whole fleet chose never to answer.',
    log: 'The fleet went quiet on purpose: something hunts by sound. Every broadcast we make is a risk we now share.',
  },
  {
    system: 'VELA THRESHOLD', freq: '133.7', x: 78, y: 30,
    message: 'ANSWER AND WE COME HOME',
    clue: 'A promise that waits on a single reply.',
    log: 'The Threshold signal is a bargain: one clear answer from a living operator, and the fleet breaks its silence.',
  },
  {
    system: 'ASHEN COIL', freq: '76.3', x: 36, y: 82,
    message: 'THE HUNTER HEARS MUSIC',
    clue: 'What the thing in the dark is drawn to.',
    log: 'The hunter does not chase ships. It follows music, rhythm, pattern — a perfectly ordered signal is a beacon to it.',
  },
  {
    system: 'PALE ANCHOR', freq: '142.0', x: 86, y: 66,
    message: 'SEND STATIC NOT WORDS',
    clue: 'How to reply without being hunted.',
    log: 'Final instruction from the Anchor: answer in raw static, no pattern, no words. Noise is the only safe language left.',
  },
  {
    system: 'THE QUIET STAR', freq: '000.0', x: 52, y: 46,
    message: 'WE HEARD YOU LISTENER',
    clue: 'The last transmission is addressed to you.',
    log: 'The fleet heard our static and understood. Nine systems charted, one story whole: they are coming home. — End of log.',
  },
];

export function rankFor(charted, total) {
  if (charted >= total) return 'Listener of the Void';
  if (charted >= 7) return 'Keeper of Frequencies';
  if (charted >= 5) return 'Signal Warden';
  if (charted >= 3) return 'Night Operator';
  if (charted >= 1) return 'First Ear';
  return 'Static Dreamer';
}
