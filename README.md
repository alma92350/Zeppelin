# Zeppelin Skies

Top-down scrolling airship game (working title) — see [docs/PRD.md](docs/PRD.md).
Static site built with Phaser 3 + Vite + TypeScript, deployed to the `gh-pages` branch.

## Play / develop

```bash
npm install
npm run dev        # http://localhost:5173
npm test           # unit tests
npm run build      # outputs dist/
npm run test:e2e   # browser smoke test (needs a build; set CHROMIUM_PATH if Playwright's browser is elsewhere)
```

## Controls (M0)

| Device | Steer | Fire | Bomb | Pause |
|---|---|---|---|---|
| Keyboard (AZERTY default) | **Z Q S D** or arrows | Espace | B / Maj | Échap / P |
| Mouse | move pointer | left click | right click | – |
| Touch | drag anywhere | FIRE button (auto-fire on) | BOMB button | – |

Keys are bound by physical position (`KeyboardEvent.code`), so ZQSD is right on AZERTY and still comfortable on QWERTY.
Add `?lang=en` to the URL for English (French is the default).

## Deployment

Pushing to `main` runs `.github/workflows/deploy.yml` (tests → build → e2e → publish `dist/` to `gh-pages`).
One-time setup: repo **Settings → Pages → Source: Deploy from a branch → `gh-pages` / root**.
Site URL: `https://alma92350.github.io/Zeppelin/`.
