// Screenshot scenes behind ?shot=howto|play|log|end. Each drives the real game into a
// real state so a screenshot is the game as it is actually played.

import { SIGNALS } from './signals.js';
import { SCREEN_END, SCREEN_HOWTO, startGame } from './game.js';

function decodeInto(game, count) {
  for (let i = 0; i < count; i++) {
    game.charted.push(SIGNALS[i]);
    game.log.push(`${SIGNALS[i].system} — ${SIGNALS[i].log}`);
  }
  game.index = count;
}

function stagePlayShot(game) {
  startGame(game);
  decodeInto(game, 2);
  game.jumped = true;
  game.phase = 'decode';
  game.tuneQuality = { id: 'clean', label: 'CLEAN LOCK', driftFactor: 1.4, bonus: 3, off: 7 };
  game.jumps = 3;
  game.integrity = 74;
  game.drift = 5;
  game.typed = 'THE FLEET IS LISTX';
  game.feedback = 'Letters in green sit in their true place. One letter is wrong — the signal keeps drifting…';
  game.feedbackKind = 'good';
}

function stageLogShot(game) {
  startGame(game);
  decodeInto(game, 5);
  game.jumped = true;
  game.phase = 'decode';
  game.tuneQuality = { id: 'perfect', label: 'PERFECT LOCK', driftFactor: 1.9, bonus: 5, off: 2 };
  game.jumps = 6;
  game.integrity = 88;
  game.drift = 2;
  game.feedback = 'DECODED CLEAN — ORISON BELT pinned to the chart. Signal Integrity +12.';
}

function stageEndShot(game) {
  startGame(game);
  decodeInto(game, SIGNALS.length);
  game.cleanDecodes = 6;
  game.locks = { perfect: 4, clean: 3, rough: 1, bad: 1 };
  game.integrity = 63;
  game.over = true;
  game.won = true;
  game.screen = SCREEN_END;
}

function stageTuneShot(game) {
  startGame(game);
  decodeInto(game, 2);
  game.phase = 'tune';
  game.jumped = false;
  game.jumps = 2;
  game.integrity = 81;
  game.tuneNeedle = 14;
  game.tuneTarget = 24;
  game.tuneWindow = 0.62;
  game.feedback = 'The wave is half-tamed — the needle is close. Chase the amber zone before the window closes…';
  game.feedbackKind = 'good';
}

export function stageShot(name, game) {
  if (name === 'tune') { stageTuneShot(game); return 'tune'; }
  if (name === 'play') { stagePlayShot(game); return 'play'; }
  if (name === 'log') { stageLogShot(game); return 'log'; }
  if (name === 'end') { stageEndShot(game); return 'end'; }
  game.screen = SCREEN_HOWTO;
  return 'howto';
}
