# Canvas Coin Platformer

A small browser-based 2D platform game built with plain HTML, CSS, and JavaScript Canvas.

## Run locally

Start a local server from the project folder:

```bash
python3 -m http.server 8000
```

Then open this URL in your browser:

```text
http://localhost:8000
```

## Controls

- `ArrowLeft` or `A`: move left
- `ArrowRight` or `D`: move right
- `Space`, `W`, or `ArrowUp`: jump / double jump
- `Shift` or `J`: dash
- `Restart` button: reset the level

## Goal

Collect every coin in the level. When all coins are collected, the win message appears.

## Files

- `index.html`: page structure, canvas, score, and restart button
- `style.css`: simple page and canvas styling
- `src/main.js`: game state, input, physics, AABB collision, drawing, and game loop
