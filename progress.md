Original prompt: Build a classic Snake game in this repo.

- 2026-02-04: Initialized progress.md. Repo was empty aside from .git.
- 2026-02-04: Added vanilla Snake implementation (index.html, styles.css, main.js) with deterministic step, fullscreen toggle, and render_game_to_text/advanceTime hooks.
- 2026-02-04: Extracted deterministic game logic to game-logic.js and added node:test coverage in tests/game-logic.test.js. Updated package.json for ESM + tests.
- 2026-02-04: Ran Playwright client via temporary python3 server (needed escalation). Screenshots/state stored in output/web-game.
TODO:
- Re-run Playwright client after any future UI changes.
