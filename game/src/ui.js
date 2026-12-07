// Rendering for DEAD SIGNAL: the radio console, the paper star chart and the Captain's Log.
// Everything is drawn with plain DOM so screenshots read like a photographed console page.

import { SIGNALS } from './signals.js';
import { scrambleMessage, letterStates } from './scramble.js';
import { currentSignal, jumpCost, TRAVEL_MS, SCREEN_END, SCREEN_HOWTO } from './game.js';
import { tuneHint } from './tune.js';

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
  renderTune(game, signal);
  el('jump-button').textContent = `🎚 LOCK & JUMP TO ${signal.system} — COST ${jumpCost(game)} INTEGRITY`;
  el('drift-label').textContent = game.phase === 'decode'
    ? `DRIFT LEVEL ${game.drift} — the longer you wait, the further the letters slide`
    : game.phase === 'travel'
      ? 'PULSE IN TRANSIT — watch it cross the chart below…'
      : 'OUT OF RANGE — TUNE the signal and LOCK & JUMP before it can be decoded';
  el('scrambled-label').textContent = game.phase === 'decode' ? scrambleMessage(signal.message, game.drift) : '≈ static ≈ static ≈ static ≈';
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

const dialPct = (v) => `${((v + 100) / 200) * 100}%`;

/** The oscilloscope (v3): a wild, jagged wave while the needle is far from the
 *  zone, flattening into a clean carrier line as the operator gets on frequency.
 *  Jaggedness is a deterministic function of the needle's distance, so a still
 *  screenshot and a live console at the same distance show the same wave. */
function drawWave(game) {
  const canvas = el('tune-wave');
  if (!canvas || !canvas.getContext) return;
  const ctx = canvas.getContext('2d');
  const { width, height } = canvas;
  const off = Math.abs(game.tuneNeedle - game.tuneTarget);
  const wild = Math.max(0, Math.min(1, off / 60)); // 1 = pure static, 0 = locked on
  ctx.fillStyle = '#0f0d09';
  ctx.fillRect(0, 0, width, height);
  ctx.strokeStyle = 'rgba(201,162,39,.25)';
  ctx.beginPath(); ctx.moveTo(0, height / 2); ctx.lineTo(width, height / 2); ctx.stroke();
  ctx.strokeStyle = wild < 0.12 ? '#9fd66a' : '#e8b93e';
  ctx.lineWidth = 2;
  ctx.beginPath();
  const t = performance.now() / 300;
  for (let x = 0; x <= width; x += 4) {
    const carrier = Math.sin(x / 46 + t) * (3 + wild * 5);
    const jag = wild * Math.sin(x / 7 + t * 3.1) * 9 * Math.sin(x / 23 - t * 1.7);
    const y = height / 2 + carrier + jag;
    if (x === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
  }
  ctx.stroke();
}

/** The tuning dial: a drifting amber target zone and the operator's needle on it. */
function renderTune(game, signal) {
  const panel = el('tune-panel');
  const lock = el('lock-label');
  if (game.phase === 'tune') {
    panel.style.display = '';
    lock.style.display = 'none';
    drawWave(game);
    el('window-fill').style.width = `${Math.round(game.tuneWindow * 100)}%`;
    el('window-fill').className = `window-fill ${game.tuneWindow > 0.45 ? 'ok' : game.tuneWindow > 0.2 ? 'warn' : 'low'}`;
    el('tune-zone').style.left = dialPct(game.tuneTarget - 13);
    el('tune-zone').style.width = '13%';
    el('tune-needle').style.left = dialPct(game.tuneNeedle);
    const slider = el('tune-slider');
    if (document.activeElement !== slider && Number(slider.value) !== Math.round(game.tuneNeedle)) {
      slider.value = String(Math.round(game.tuneNeedle));
    }
    el('tune-hint').textContent = tuneHint(game.tuneNeedle, game.tuneTarget);
    // Live radio numbers (v4): the needle and target as real frequencies,
    // dial -100..100 mapped to ±2.00 MHz around the signal's home frequency.
    const base = parseFloat(signal.freq);
    const mhz = (v) => (base + v / 50).toFixed(2);
    el('tune-readout').textContent = `NEEDLE ${mhz(game.tuneNeedle)} MHz · TARGET ${mhz(game.tuneTarget)} MHz`;
    const scale = el('tune-scale').children;
    for (let i = 0; i < 5; i++) scale[i].textContent = mhz(-100 + i * 50);
    el('lock-stamp').style.display = 'none';
  } else {
    panel.style.display = 'none';
    if (game.tuneQuality) {
      lock.style.display = '';
      const q = game.tuneQuality;
      lock.textContent = `🎚 ${q.label} — needle ${Math.round(q.off)} off · drift ${q.driftFactor >= 1.4 ? 'SLOWED' : q.driftFactor < 0.95 ? 'HURRIED' : 'steady'} by your lock`;
      lock.className = `lock-label lock-${q.id}`;
      // The stamp (v4): slams on while the pulse travels, gone by the decode.
      const stamp = el('lock-stamp');
      if (game.phase === 'travel') {
        stamp.style.display = '';
        stamp.textContent = `✦ ${q.label} — CARRIER ACQUIRED ✦`;
      } else {
        stamp.style.display = 'none';
      }
    } else {
      lock.style.display = 'none';
    }
  }
}

function renderMap(game) {
  const map = el('star-map');
  map.innerHTML = '';
  // Route lines: the travelled path is inked onto the paper chart for good —
  // home post -> each charted system, in the order the pulse visited them.
  const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  svg.setAttribute('class', 'route-layer');
  svg.setAttribute('viewBox', '0 0 100 100');
  svg.setAttribute('preserveAspectRatio', 'none');
  const home = { x: 6, y: 88 };
  const path = [home, ...game.charted];
  for (let i = 1; i < path.length; i++) {
    const line = document.createElementNS('http://www.w3.org/2000/svg', 'line');
    line.setAttribute('x1', path[i - 1].x); line.setAttribute('y1', path[i - 1].y);
    line.setAttribute('x2', path[i].x); line.setAttribute('y2', path[i].y);
    line.setAttribute('class', 'route-line');
    svg.appendChild(line);
  }
  if (game.travel) {
    const t = game.travel;
    const line = document.createElementNS('http://www.w3.org/2000/svg', 'line');
    line.setAttribute('x1', t.from.x); line.setAttribute('y1', t.from.y);
    line.setAttribute('x2', t.to.x); line.setAttribute('y2', t.to.y);
    line.setAttribute('class', 'route-line route-live');
    svg.appendChild(line);
  }
  map.appendChild(svg);
  // Chart dressing (v4): a compass rose and survey coordinates inked on the paper.
  const compass = document.createElement('div');
  compass.className = 'map-compass';
  compass.innerHTML = `✛<span>N</span>`;
  map.appendChild(compass);
  const coordTL = document.createElement('div');
  coordTL.className = 'map-coord map-coord-tl';
  coordTL.textContent = 'SECTOR K-7 · SURVEY 2089';
  map.appendChild(coordTL);
  const coordBR = document.createElement('div');
  coordBR.className = 'map-coord map-coord-br';
  coordBR.textContent = 'RA 04h 12m · DEC +22° 41′';
  map.appendChild(coordBR);
  const homePin = document.createElement('div');
  homePin.className = 'pin pin-home';
  homePin.style.left = `${home.x}%`;
  homePin.style.top = `${home.y}%`;
  homePin.innerHTML = `⌂<span>POST 7</span>`;
  map.appendChild(homePin);
  // The travelling pulse: a bright marker gliding along the live route line.
  if (game.travel) {
    const t = game.travel;
    const p = Math.max(0, Math.min(1, (performance.now() - t.startedAt) / TRAVEL_MS));
    const marker = document.createElement('div');
    marker.className = 'travel-marker';
    marker.style.left = `${t.from.x + (t.to.x - t.from.x) * p}%`;
    marker.style.top = `${t.from.y + (t.to.y - t.from.y) * p}%`;
    marker.textContent = '➤';
    map.appendChild(marker);
  }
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
