# POSTAL Web

A browser port of **POSTAL: Classic and Uncut (1997)** running directly in the browser using WebAssembly and SDL2, compiled from the official open-source C++ engine (GPL v2)

Play it here: https://weaponsmg1.github.io/pl1-web/

# How to Play
- Open the site in your browser

- Click **Download & Play** to cache the game files

- After the first download all files are saved in your browser (IndexedDB) so next time you just press **Play** without downloading again

# About the Port
This is a WebAssembly build of the original C++ POSTAL 1 + RSPiX engine compiled with Emscripten and SDL2

Everything runs client-side in the browser as a static site without any backend

# Features
- Full POSTAL 1 engine running in WebAssembly + SDL2 (Canvas + WebAudio)

- Browser caching via IndexedDB so you only download game files once

- Persistent saves stored in the browser (`IDBFS`) with Export / Import to JSON

- All 29 Steam achievements ported with official Steam icons, in-game unlock notifications, and an Achievements viewer

- Live volume & mute controls both in Settings and in-game next to the FPS counter

- Mobile touch controls (twin-stick Move + combined Aim & Fire stick, weapon bar with icons, Grenade, Execute, Suicide, Run, Duck, Next Level button, and automatic Menu D-Pad mode)

# Controls

Desktop:
- `WASD` — Move
- `Mouse` — Aim & Fire (click game screen to lock cursor)
- `Shift` — Run
- `F` — Duck
- `X` — Execute wounded
- `Q` — Suicide
- `1`–`0` — Weapons
- `F1` / `F9` — Next Level (when hostiles quota is met)
- `Esc` — Menu

Mobile / Touch:
- Left Stick — Move
- Right Stick (`AIM & FIRE`) — Aim 360° & Shoot
- Top Bar — Weapon Slots (`1`–`0`) & Prev/Next
- `GREN` — Hold & Release to throw grenade
- `EXEC` — Execute wounded (`X`)
- `Q` — Suicide
- `RUN` / `DUCK` — Toggle run / crouch
- `NEXT` — Advance to next level when goal is met
- Menu Mode — Automatic D-Pad arrows + `ENTER` + `BACK`

# Run Locally
If you want to host or test it locally you just need Node.js

```bash
node serve.mjs
```

Then open http://localhost:8080/ in your browser

# Credits & License
Original [POSTAL 1 source code](https://github.com/RWS-Studios/POSTAL-SourceCode) by [Running With Scissors](https://runningwithscissors.com/) (GPL v2)

All game assets belong to [Running With Scissors](https://runningwithscissors.com/) — POSTAL: Classic and Uncut is free on [Steam](https://store.steampowered.com/app/232770/POSTAL/) and [GOG](https://www.gog.com/game/postal_classic_and_uncut)
