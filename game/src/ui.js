// Rendering for DEAD SIGNAL: the radio console, the paper star chart and the Captain's Log.
// Everything is drawn with plain DOM so screenshots read like a photographed console page.

import { SIGNALS } from './signals.js';
import { scrambleMessage, letterStates } from './scramble.js';
import { currentSignal, jumpCost, SCREEN_END, SCREEN_HOWTO } from './game.js';

const el = (id) => document.getElementById(id);

export function render(game) {
  el('screen-howto').style.display = game.screen === SCREEN_HOWTO ? '' : 'none';
  el('screen-play').style.display = game.screen === 'play' || game.screen === SCREEN_END ? '' : 'none';
  el('screen-end').style.display = game.screen === SCREEN_END ? '' : 'none';
  el('integrity-fill').style.width = `${game.integrity}%`;
  el('integrity-fill').className = `integrity-fill ${game.integrity > 50 ? 'ok' : game.integrity > 25 ? 'warn' : 'low'}`;
  el('integrity-label').textContent = `SIGNAL INTEGRITY ${game.integrity}%`;
  el('charted-label').textContent = `SYSTEMS CHARTED ${game.charted.length} / ${SIGNALS.length}`;
  renderMap(game);
  renderLog(game);
  if (game.screen === 'play') renderConsole(game);
}

function renderConsole(game) {
  const signal = currentSignal(game);
  if (!signal) return;
  el('freq-label').textContent = `▸ INCOMING ${signal.freq} MHz — ${signal.system}`;
  el('jump-button').style.display = game.jumped ? 'none' : '';
  el('jump-button').textContent = `🛰 JUMP ARRAY TO ${signal.system} — COST ${jumpCost(game)} INTEGRITY`;
  el('drift-label').textContent = game.jumped
    ? `DRIFT LEVEL ${game.drift} — the longer you wait, the further the letters slide`
    : 'OUT OF RANGE — the array must JUMP before this signal can be decoded';
  el('scrambled-label').textContent = game.jumped ? scrambleMessage(signal.message, game.drift) : '≈ static ≈ static ≈ static ≈';
  el('clue-label').textContent = `CONTEXT: ${signal.clue}`;
  const tiles = el('tiles');
  tiles.innerHTML = '';
  const typedUpper = game.typed.toUpperCase();
  const inputEl = el('answer-input');
  if (document.activeElement !== inputEl && inputEl.value !== game.typed) inputEl.value = game.typed;
  letterStates(typedUpper, signal.message).forEach((state, i) => {
    const span = document.createElement('span');
    span.className = state === 'space' ? 'tile-space' : `tile tile-${state}`;
    span.textContent = state === 'space' ? ' ' : (typedUpper[i] ?? '·');
    tiles.appendChild(span);
  });
  const fb = el('feedback');
  fb.textContent = game.feedback;
  fb.className = `feedback feedback-${game.feedbackKind}`;
}

function renderMap(game) {
  const map = el('star-map');
  map.innerHTML = '';
  for (const signal of SIGNALS) {
    const pin = document.createElement('div');
    const found = game.charted.includes(signal);
    const live = currentSignal(game) === signal && game.screen === 'play';
    pin.className = `pin ${found ? 'pin-found' : live ? 'pin-live' : 'pin-faint'}`;
    pin.style.left = `${signal.x}%`;
    pin.style.top = `${signal.y}%`;
    pin.innerHTML = found ? `✦<span>${signal.system}</span>` : live ? `◎<span>SIGNAL?</span>` : `·<span></span>`;
    map.appendChild(pin);
  }
}

function renderLog(game) {
  const list = el('log-list');
  list.innerHTML = '';
  if (game.log.length === 0) {
    const li = document.createElement('li');
    li.textContent = 'No discoveries yet. Decode a transmission to make the first entry.';
    list.appendChild(li);
  }
  game.log.forEach((entry, i) => {
    const li = document.createElement('li');
    li.textContent = `ENTRY ${i + 1}. ${entry}`;
    list.appendChild(li);
  });
  el('log-count').textContent = `CAPTAIN'S LOG — ${game.log.length} DISCOVERIES`;
}
