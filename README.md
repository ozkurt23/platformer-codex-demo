# Canvas Coin Platformer

A browser-based 2D platform game built with plain HTML, CSS, and JavaScript Canvas.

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
- `Shift` or `J`: air dash
- Hold `ArrowUp` or `W` while dashing: dash upward or diagonally
- `R` or the `Restart` button: restart from the beginning

## Goal

Climb the single tower level, avoid hazards, and collect every gem. Touching spikes, moving hazards, rotating hazards, or falling below the level restarts you from the beginning because there are no checkpoints yet.

## Files

- `index.html`: page structure, canvas, score, and restart button
- `style.css`: simple page and canvas styling
- `src/main.js`: game state, input, physics, camera, hazards, drawing, and game loop
