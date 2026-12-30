# Product requirements

## Game identity
- Title: **SANTA GOES INDIE: The Last Christmas Hustle**.
- A fully playable, self-contained single-player browser game built with HTML5, CSS3, vanilla JavaScript, and HTML Canvas.
- No external image, audio, or API dependency is required for play.

## Story and intro
- Santa is fired from Santa Inc., eats instant noodles in an empty house, loses his sleigh to repossession, and chooses to start an independent Christmas delivery business.
- The opening is an animated five-beat cinematic with custom-drawn characters, subtitles, sound effects, procedural music, voice-style narration when supported, and a working Skip Intro button.

## Core loop
- Move Santa left and right with A/D or Arrow keys; mobile players have accessible touch controls.
- Press Space or the Drop button to release a gravity-based present.
- Presents can collide with visible chimneys. Accurate hits score deliveries; misses consume the finite present supply and add a penalty.
- The route escalates through four levels, with faster movement, increased drop cooldown, and additional chimney layouts.
- The player wins at 10 deliveries, loses after 5 misses or running out of presents before the target.

## Presentation
- Custom Canvas drawing provides a consistent Santa character with breathing, blinking, flying, throwing, happy, disappointed, and victory dance states.
- The village includes parallax sky layers, moon, stars, snow, snowy roofs, glowing windows, chimneys, trees, decorations, and falling snow.
- The UI includes main menu, intro, gameplay HUD, pause, restart, game over, victory, mute, master volume, and mobile controls.

## Validation
- The app must load without a build step using a simple local HTTP server.
- The project must expose `/manus-routes.json` and include a README with local execution instructions.
- Core game logic is covered by a small browser-free test for collision and progression helpers.
