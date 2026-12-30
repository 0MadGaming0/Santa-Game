# SANTA GOES INDIE: The Last Christmas Hustle

A fully playable original holiday delivery game built with vanilla HTML, CSS, JavaScript, and HTML Canvas. Santa has been fired, his sleigh has been repossessed, and his independent delivery company needs its first ten successful chimney drops.

## Run locally

This is a static browser game. From the project directory, run:

```bash
python3 -m http.server 3000
```

Then open [http://localhost:3000](http://localhost:3000). A local HTTP server is recommended instead of opening `index.html` directly so ES modules work consistently.

## Controls

- **A / D** or **Left / Right arrows**: move Santa.
- **Space**: release a present.
- **P** or **Escape**: pause/resume.
- On touch devices, use the left/right circles and the gold **DROP** button.
- Use the note icon in the HUD to mute/unmute audio and adjust master volume.

## Game rules

Deliver 10 presents to win. Presents fall with gravity and must enter the highlighted chimney. A miss reduces the remaining supply and adds a penalty; five misses ends the route. The route escalates as successful deliveries accumulate, changing Santa's movement feel and target spacing.

## Files

- `index.html` — accessible shell, overlays, menus, HUD, and controls.
- `styles.css` — responsive visual system.
- `src/game.js` — Canvas renderer, intro, gameplay, input, and state machine.
- `src/audio.js` — procedural Web Audio music/effects and optional narration.
- `public/manus-routes.json` — stable route manifest for preview tooling.
- `requirements.md` / `architecture.md` — product and technical design records.

No third-party assets or packages are required; characters, village art, snowfall, music, and effects are generated in the browser.
