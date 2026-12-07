# Dead Signal

[![Competition](https://make.fun/badge/best-space-exploration-game-20261204-1200.svg)](https://make.fun/bounty/best-space-exploration-game-20261204-1200)
[![Rank](https://make.fun/badge/best-space-exploration-game-20261204-1200/ekonevin370/dead-signal/rank.svg)](https://make.fun/bounty/best-space-exploration-game-20261204-1200)
[![Reward](https://make.fun/badge/best-space-exploration-game-20261204-1200/ekonevin370/dead-signal/reward.svg)](https://make.fun/bounty/best-space-exploration-game-20261204-1200)

An original space exploration game built for the make.fun bounty
[Make the best space exploration game](https://make.fun/bounty/best-space-exploration-game-20261204-1200).

You are not the pilot. You are the **radio operator** at Deep-Space Listening
Post 7, drawn as a vintage radio console crossed with a paper star chart —
warm amber on dark charcoal, monospace typewriter type. No flying, no
shooting, no mining.

**New in v3:** the tuning dial is now a real oscilloscope — a live
**waveform** that flattens from jagged static into a clean carrier line as
your needle nears the frequency — and a **signal window** pressures every
tune: let it empty and the target zone jumps frequency and the chase
restarts. The screenshots lead with the tune itself: dial, wave and needle
mid-chase.

**New in v2 — TUNE THE SIGNAL:** before every jump you tune the receiver by
hand. A target frequency zone **drifts along the tuning dial** and will not
sit still; you slide the needle (drag, or arrow keys) to chase it and LOCK.
Your lock *is* your difficulty: a PERFECT or CLEAN lock slows the coming
drift and earns a small Integrity bonus, a BAD lock makes the letters slide
fast. Locking sends a pulse **travelling along a drawn route on the star
chart** — no teleporting; you watch it cross the paper map, and every
travelled route stays inked on the chart.

Each of nine star systems broadcasts a transmission whose letters **drift
further out of order in real time** the longer you take. Spend your one
resource, **Signal Integrity**, to JUMP your listening array into range of a
system (farther systems cost more), then reconstruct the original message by
typing it — green letters sit in their true place, red ones are wrong. Let a
message decay fully and it collapses (−10 Integrity); wrong decodes cost −8;
clean decodes restore +12. Drift ticks faster in later systems.

Every decode reveals that system's coordinates: it is pinned on the **paper
star chart**, and its discovery is written into the **Captain's Log**. The
nine messages build one story — a lost fleet, a hunter that follows sound,
and a reply that must be sent in static, not words. Chart all nine before
Integrity runs out to earn the rank **Listener of the Void**.

## Play it

No install and no network: serve the `game/` folder with any static file
server and open `index.html` in a desktop browser.

```sh
node serve.ts        # then open http://localhost:8080
```

## Hand it in

`main.ts` (Node 22, standard library only) copies `game/` and `screenshots/`
to `/output` and writes `dossier.json` with the vendored `buildDossier`:

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

## Layout

- `game/index.html` — the console page and its three screens
- `game/styles.css` — the amber-on-charcoal console / paper-chart look
- `game/src/signals.js` — the nine transmissions, coordinates and log lore
- `game/src/scramble.js` — progressive drift scrambling and letter feedback
- `game/src/tune.js` — TUNE THE SIGNAL: the drifting target zone and lock grading
- `game/src/game.js` — integrity, tune locks, travel, drift/decay, decoding and the run
- `game/src/ui.js` — the console, star chart and Captain's Log rendering
- `game/src/shots.js` — the `?shot=` scenes used for the screenshots
- `game/src/main.js` — wiring and the escalating drift clock
- `vendor/makefun-game.ts` — the make.fun dossier library, unchanged
- `screenshots/` — real renders of the game in a browser

MIT licensed — see `LICENSE`.
