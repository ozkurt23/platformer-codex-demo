# Summit Gem Runner

A browser-based 2D precision platformer built with plain HTML, CSS, and JavaScript Canvas. The art is original pixel-style Canvas drawing; there are no external assets, packages, or build tools.

## Run locally

Start a local server from the project folder:

```bash
python3 -m http.server 8000
```

Then open this URL in your browser:

```text
http://localhost:8000
```

## Main menu

The game starts at a menu instead of immediately launching the level.

- `Start Default Map`: play the handcrafted tower map.
- `Custom Map Editor`: build and play a simple custom map.
- `Controls / How to Play`: view movement and objective help.

## Controls

- `ArrowLeft` or `A`: move left
- `ArrowRight` or `D`: move right
- `Space`, `W`, or `ArrowUp`: jump / double jump
- `Shift` or `J`: air dash
- Hold `ArrowUp` or `W` while dashing: dash upward or diagonally
- `R` or the `Restart` button: restart the current map

## Goal

Collect every gem, survive the hazards, and reach the finish gate. The finish opens only after all gems are collected.

## Health

The player starts with 3 health. Hazards deal 1 damage and trigger brief invincibility frames. At 0 health, the current map restarts from the beginning. Falling out of the world also restarts the current map.

Heart pickups restore 1 health up to a maximum of 3.

## Custom map editor

The editor is grid-based. Pick a tool, then click the canvas to place objects. Right click or use the erase tool to remove objects.

Editor tools:

- Platform
- Spike
- Gem
- Heart
- Player start
- Finish area
- Moving hazard
- Rotating hazard
- Erase

Editor actions:

- `Play Custom Map`: starts the current custom map.
- `Clear Map`: resets the editor to a blank starter map.
- `Save` / `Load`: stores or loads the custom map from `localStorage`.
- `Export`: writes map JSON into the textarea.
- `Import`: loads map JSON from the textarea.
- `Back to Menu`: returns to the main menu.

While editing, use movement keys to pan around the map.

## Files

- `index.html`: page structure, menu, HUD, editor controls, canvas
- `style.css`: page, menu, HUD, editor, and canvas styling
- `src/main.js`: game state, movement, maps, health, camera, pixel drawing, hazards, editor, and game loop
