# Medina Rush

[Play in your browser](https://adamettossain-dev.github.io/subway-marocain/)

Choose Adam or Salma and race through a Moroccan medina as day turns to night. Jump onto taxi roofs, roll under rugs and collect dirhams. Mint tea boosts your score and the zellige skateboard protects you from a collision.

## Run locally

Use a WebGL-capable browser. From the repository root, run `python -m http.server 8000` and visit [localhost:8000](http://localhost:8000). Serving over HTTP lets the game load its voice clips. Three.js and the display font are bundled locally. There is no build step.

| Action | Keyboard | Touch |
| --- | --- | --- |
| Change lanes | ← / → or A / D | Swipe left or right |
| Jump | ↑, W or Space | Swipe up |
| Roll | ↓ or S | Swipe down |
| Skateboard | E | Tap the board |
| Pause | Escape | Tap pause |

Open Settings to remap controls or choose a local music file.

## Find your way around

`index.html` contains the menus, HUD and canvases. The startup check in `assets/js/startup.js` loads the scripts from the HTML template in dependency order once WebGL is available. Keep `assets/vendor/three.min.js` before the game scripts and `main.js` last.

| Under `assets/js/` | Responsibility |
| --- | --- |
| `world.js`, `characters.js`, `obstacles.js` | Street geometry, runners, vehicles and pickups |
| `run.js` | Run state, obstacle placement, scoring and menu transitions |
| `controls.js`, `physics.js` | Input bindings, movement and collisions |
| `audio.js` | Sound, music and Darija voice clips |
| `effects.js`, `render.js` | Visual effects, camera and lighting |
| `main.js` | Scene setup, frame loop and adaptive resolution |

The interface styles live in `assets/css/style.css`. The five voice clips stay at the repository root. See [third-party notices](THIRD_PARTY_NOTICES.txt) for Three.js and Racing Sans One.

## Before publishing

Switch runners, open Settings and start a run. Check movement, jumping, rolling, pause, resume and restart. On a phone, check swipe controls and screen rotation. Verify that the voice clips load and the console stays clear.

Created by [Adam Ettossain](https://github.com/adamettossain-dev).
