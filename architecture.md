# Architecture and design

## Technical approach
- Static web project served from the repository root.
- `index.html` owns accessible UI structure and stable controls.
- `styles.css` owns the responsive overlay system, palette, typography, and touch affordances.
- `src/game.js` owns the Canvas loop, deterministic gameplay state, input, scene rendering, intro cinematic, HUD synchronization, and screen transitions.
- `src/audio.js` owns lazy Web Audio initialization, procedural music, UI/effect tones, and optional speech synthesis.
- No runtime dependency, asset request, database, or server API is necessary.

## Design exploration
- 0.06 probability — Alpine picture-book: warm paper textures and stitched illustrations.
- 0.04 probability — Neon toybox: electric gradients, chunky arcade UI, and synth-driven rhythm.
- 0.02 probability — **Midnight craft arcade (selected)**: an editorial startup pitch deck colliding with a hand-drawn Christmas card.

## Selected design movement
**Midnight craft arcade** uses high-contrast winter skies, editorial spacing, and imperfect hand-drawn marks to make Santa's bootstrapped route feel scrappy, warm, and playable.

## Core principles
1. Make the night sky feel deep and dimensional while keeping delivery targets readable.
2. Let gold mean opportunity, coral mean hustle, and mint mean a successful route.
3. Put story in the same visual language as play: the Canvas is the stage, not a separate cutscene asset.
4. Keep every action legible on both keyboard and a thumb-sized touch screen.

## Color philosophy
Ink and midnight blue carry the pressure of a cold night shift. Cream snow keeps the scene human, while coral gives Santa an independent-brand energy. Gold is reserved for the next action, reward, and small signs of hope; mint is a calm confirmation color for deliveries.

## Layout paradigm
The gameplay view is an expansive horizontal illustration with a restrained HUD floating above it. Menus are editorial cards offset over the scene instead of centered dashboards, leaving the world visible as a reminder of the route.

## Signature elements
- A five-point star mark and bootstrapped route badge.
- Snowy rooftop silhouettes with tiny glowing windows.
- Coral and gold microcopy that reads like a pitch deck from Santa's new company.

## Interaction and animation
Input is immediate and forgiving. Santa eases into horizontal movement, bobs in flight, throws with a readable arm pose, celebrates briefly after a hit, and slumps after a miss. Buttons lift on hover and mobile controls use circular hit areas. Intro scenes use slow parallax and staged reveals rather than a slideshow.

## Typography and voice
System UI sans is used for crisp small-screen legibility. Headlines are oversized, tight, and editorial. Copy is direct, wry, and optimistic: “No corporate funding. Just route density.” and “The reindeer union is asking for snacks.”

## Brand essence
A scrappy holiday arcade about making the first delivery when the big company says no. Personality: stubborn, funny, warm.

## Wordmark and signature color
The wordmark is a two-line lockup with a coral `GOES INDIE` hit and a star-shaped gold mark. Signature color: bootstrap coral `#ff715b`.
