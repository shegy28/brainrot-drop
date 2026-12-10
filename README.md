# Brainrot Drop

A merge-and-drop physics puzzle game for desktop and mobile browsers. Drop absurd round creatures into a jar, match two of the same kind to merge them into a bigger one, and climb all eight tiers to reach the King Noodle before the pile reaches the red line.

**Play it live:** https://shegy28.github.io/brainrot-drop/

![Brainrot Drop gameplay](screenshot.png)

## How to play

- Move the mouse or drag a finger to aim, click or tap to drop
- Arrow keys and Space also work on desktop
- Two matching creatures that touch merge into the next tier and score points
- Beat Your Best (saved on your device) and the World Best (shared by every player)
- The red line sits 30% down the jar: if a creature that has landed touches it, the game ends instantly

## The creatures

Sir Pebble, Bubblegum Blob, Croissant Cat, Sneaker Frog, Toaster Owl, Banana Bear, Disco Shark, and King Noodle. All characters are drawn in code at runtime, so the game ships with no image or audio files.

## Features

- Real 2D rigid-body physics (Matter.js) with circle collisions, friction and stacking
- Merge system that queues collisions and resolves them outside the physics step, so chain reactions never double-merge
- Scoring per tier, with a bonus for merging two King Noodles
- Next-creature preview and an aiming guide line
- Fail line that flashes as the pile gets close, ignoring creatures that are still falling
- Best score saved in the browser with localStorage
- Shared World Best: the highest score anyone has reached, stored in Supabase (Postgres) behind row level security, so every player sees the same target
- Procedural sound effects generated with the Web Audio API
- Merge pop rings, floating score text, and screen shake on big merges
- Start, game and game over scenes, with Play Again and Menu
- Responsive scaling for phones, tablets and desktop

## Tech

- JavaScript (ES6 classes)
- Phaser 3 game framework with the Matter.js physics engine
- Supabase REST API for the shared World Best score
- No build step: plain files and a CDN script

## Project structure

```
index.html               page shell, loads Phaser and the game scripts
style.css                full-screen layout
src/config.js            canvas size, jar geometry, fail line
src/creatures.js         creature tiers and their procedurally drawn textures
src/storage.js           your best score, saved in the browser
src/worldbest.js         shared World Best score via Supabase
src/sound.js             Web Audio sound effects
src/ui.js                background and buttons
src/scenes/StartScene.js title screen
src/scenes/GameScene.js  jar, dropping, merging, scoring, game over
src/scenes/OverScene.js  game over screen
src/main.js              game bootstrap
```

## Run locally

```bash
git clone https://github.com/shegy28/brainrot-drop.git
cd brainrot-drop
python3 -m http.server
```

Then open http://localhost:8000. Opening `index.html` directly also works in most browsers.

## Author

Chimezie Asouzu ([@shegy28](https://github.com/shegy28))
