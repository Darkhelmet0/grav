# 🔧 Gadget Grove — Build it. Race it! 🏁

A love letter to *Super Solvers: Gizmos & Gadgets*, rebuilt for the web and
tuned for **ages 5–7**. Collect parts by solving hands-on science puzzles,
bolt them onto your rover, then race Sprocket the robot!

Works on **touch devices and desktop** — big buttons, drag-and-drop, almost no
reading required (instructions are also spoken aloud).

## Play it

It's a static site with zero dependencies and no build step:

```bash
# any static server works, e.g.
npx serve .
# or
python3 -m http.server 8000
```

then open the printed URL. (Opening `index.html` directly won't work because
the game uses ES modules — it needs to be served over http.)

To put it online, enable **GitHub Pages** for this repo (Settings → Pages →
deploy from branch) — no build step needed.

## The game

| Station | Science idea | Earns |
|---|---|---|
| 🛞 **Gear Works** | gears mesh and carry the motor's spin | Wheels |
| 🧲 **Magnet Lab** | magnets attract iron & steel, not wood/cloth/plastic | Engine |
| ⛰️ **Ramp Room** | a taller ramp makes the car roll faster and farther | Body |
| 💡 **Power Lab** | electricity needs a complete loop of conductors | Battery |

Find all four parts → **build your rover** (drag the parts on) → **race!**
Tap the stars during the race for speed boosts. Progress is saved in the
browser, so kids can pick up where they left off.

## Design notes (for grown-ups)

- **No failure states.** Wrong answers wobble and bounce back with a gentle
  hint; kids can retry forever. Losing the race is rare and ends with
  encouragement and an instant rematch.
- **Touch-first.** Pointer events everywhere, fat hit targets, no hover, no
  double-tap zoom. A fixed 960×600 stage scales to fit any screen; portrait
  phones get a friendly "turn your device" prompt.
- **No assets, no network.** All art is inline SVG + emoji; all sound is
  synthesized with WebAudio; prompts use the browser's speech synthesis.
  The whole game is a handful of small files.
- **Replayable.** Every station can be replayed from the garage even after
  its part is found.

## Code layout

```
index.html          shell: stage, HUD, overlay
css/style.css       all styling + animations
js/main.js          boot, screen router, title + garage, reward overlay
js/state.js         progress (localStorage)
js/audio.js         WebAudio sfx + spoken prompts
js/art.js           SVG rover + parametric gear generator
js/util.js          stage scaling, drag helper, confetti
js/games/gears.js   Gear Works
js/games/magnet.js  Magnet Lab
js/games/ramp.js    Ramp Room
js/games/circuit.js Power Lab
js/build.js         assemble the rover
js/race.js          the big race + win screen
```
