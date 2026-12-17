# Zeppelin Skies

A colourful top-down, vertically scrolling airship game. Fly a hot-air balloon, then blimps, zeppelins, steampunk gas-ships, catamarans, carriers and flying frigates over **France, the Alps, the Atlantic, the Andes and the Grand Canyon** — shooting, rescuing, delivering, firefighting, boarding and refuelling in mid-air.

**Play:** https://alma92350.github.io/Zeppelin/ · Design document: [docs/PRD.md](docs/PRD.md) · Credits: [CREDITS.md](CREDITS.md)

Static site: Phaser 3.90 + Vite + TypeScript. All art and audio are generated procedurally at run time (no asset files). Installable as a PWA and playable offline after the first visit.

## Develop

```bash
npm install
npm run dev        # http://localhost:5173
npm test           # unit tests (Vitest)
npm run build      # type-check + outputs dist/
npm run test:e2e   # Playwright: smoke, gameplay (boss, boarding, refuel, regressions), every mission loads, Expedition features
```
Set `CHROMIUM_PATH` if Playwright's browser lives elsewhere. Add `?lang=en` to the URL for English (French is the default).

## Controls

| Device | Steer | Fire | Bomb / drop | Other |
|---|---|---|---|---|
| Keyboard (AZERTY default) | **Z Q S D** or arrows | Espace | B / Maj | E/Q weapon · C payload · R/F altitude · Entrée board · Échap/P pause |
| Mouse | move pointer | left click | right click | wheel: weapon |
| Touch | drag anywhere | FIRE button (auto-fire option) | BOMB button | ALT, BOARD buttons |
| Gamepad | left stick / d-pad | A / RT | B / LT | X special · Y payload · LB/RB weapon · Select board · Start pause |

Keys are bound by physical position (`KeyboardEvent.code`) and are remappable in **Settings**.

## Content

- **World campaign:** 5 regions × 5 missions + a boss each (France has 8 + boss).
- **Eurasia Expedition** (unlocked after the France boss): Germany → Poland → Russia → Siberia → **Vladivostok**, 22 more missions and 5 more bosses with new landscapes and music.
- Mission types: patrol, humanitarian, evacuation, escort, bombing, refuelling, recon, firefighting, race, boarding, rescue.
- 7 airship generations with 9 global upgrade slots, workshop unlocks, liveries, emblems and trails.
- Endless **Free flight** per region. Difficulty, assist, colour-blind markers, flash limiter, reduced motion, HUD scale, left-handed layout.

## Deployment

Pushing to `main` runs `.github/workflows/deploy.yml` (tests → build → e2e → publish `dist/` to `gh-pages`).
One-time setup: repo **Settings → Pages → Source: Deploy from a branch → `gh-pages` / root**.
