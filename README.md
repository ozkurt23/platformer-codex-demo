# Summit Gem Runner

Summit Gem Runner is a playable browser-based precision platformer built with
plain HTML, CSS, and JavaScript Canvas. It includes a handcrafted vertical map,
health and hazards, double jump and air dash movement, and a grid-based custom
map editor with local save/import/export support.

The project deliberately has no package manager, build step, server framework,
or runtime dependency beyond a modern browser.

## Current Status

The default map and custom-map workflow are playable. Custom maps are stored in
the browser's `localStorage`; there is no backend, account system, multiplayer,
or cross-device persistence. Canvas-drawn fallbacks keep the game usable if a
sprite fails to load.

## Run

From the repository root:

```bash
python3 -m http.server 8000
```

Open <http://localhost:8000>, then choose **Start Default Map** or
**Custom Map Editor**.

## Controls

- Move: `A` / `D` or left / right arrows
- Jump and double jump: `Space`, `W`, or up arrow
- Air dash: `Shift` or `J`
- Upward/diagonal dash: hold `W` or up while dashing
- Restart: `R` or the on-screen Restart button

Collect every gem to open the finish gate. Hazards remove one of three health
points; hearts restore health. Falling or losing all health restarts the map.

## Custom Map Editor

Choose a platform, spike, gem, heart, start, finish, moving-hazard,
rotating-hazard, or erase tool and click the canvas. Right-click also erases.
Use movement keys to pan while editing.

- **Save / Load** uses browser `localStorage`.
- **Export** writes JSON to the text area.
- **Import** replaces the editor map with valid pasted JSON.
- **Play Custom Map** runs the current editor state.

## Validation

There is no automated gameplay suite. The lightweight static checks are:

```bash
node --check src/main.js
python3 -m http.server 8000
curl --fail http://localhost:8000/
```

After code or map changes, manually verify the default-map objective, damage
and restart behavior, movement abilities, and editor save/import/play flow in a
browser.

## Structure

- `index.html` — menu, HUD, editor controls, and canvas
- `style.css` — page, menu, HUD, editor, and canvas styling
- `src/main.js` — maps, state, physics, rendering, hazards, editor, and loop
- `assets/kenney-pixel-platformer/` — only the CC0 sprites used by the game and
  their license note

The single JavaScript file is intentional for this small no-build project. If
it grows substantially, separate map data, engine logic, and editor logic
before adding a framework.

## Assets

Sprites come from the
[Kenney Pixel Platformer](https://kenney.nl/assets/pixel-platformer) pack under
Creative Commons CC0. Attribution is not required, but the source and license
are retained in `assets/kenney-pixel-platformer/ASSET_LICENSE.md`.
