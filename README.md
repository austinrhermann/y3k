# Warmech

Mech battles in a ruined megacity, in the browser. Works with mouse and keyboard, and with touch on a phone held sideways.

## Run it

```
npm install
npm run build
```

Then double-click `index.html`. The whole game is in that one file.

## Put it online

Vercel builds it from this repository with the settings in `vercel.json`. The website is what lands in `dist/`.

On an iPhone, open the site in Safari and use Share > Add to Home Screen to play without the browser bars.

## Where things are

| Path | What |
| --- | --- |
| `src/main.js` | Setup screen, mouse and keyboard, main loop |
| `src/pad.js` | Touch controls |
| `src/game.js` | Rules, movement, weapons, camera |
| `src/war.js` | War between two bases: what stands where, machines in store, reinforcements, transports, who takes which machine |
| `src/bots.js` | How bots think: lances, flanking, raids, cover, rooftops, firing |
| `src/units.js` | Speeds, health and weapon numbers, soldier roles |
| `src/roster.js` | Armies, which machines they have, how tall they are, balance |
| `src/level.js` | Plans each battlefield: hills, the city and its quarters, roads |
| `src/arena.js`, `src/ruins.js`, `src/collapse.js` | Builds that city, and how it breaks |
| `src/fx.js`, `src/fx/` | Explosions, sparks, smoke and sound |
| `src/models/` | Every mech, tank, soldier and prop, built in code. `n5.js` has the newest thirty machines, `base.js` the bases, soldier weapons and the gun cabin |
| `tools/effects/` | Python scripts that made the explosion sprites |
