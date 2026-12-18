# PRD — "Zeppelin Skies" (working title)

| | |
|---|---|
| **Status** | Draft v0.1 — product brainstorm (Game Designer · Artist · Software Architect) |
| **Date** | 2026-12-17 |
| **Owner** | alma92350 |
| **Target** | Static HTML/JS game, hosted on GitHub Pages (`gh-pages` branch), playable on desktop and mobile browsers |
| **Default locale** | French (`fr-FR`), English as second language |

---

## 1. Vision

A colourful, top-down, vertically scrolling **airship action game**. The player captains a zeppelin that flies forward over richly different landscapes — France, the Alps, the Andes, the Atlantic, the Grand Canyon — and takes on **missions** that mix shooting, rescue, transport and exploration. Every encounter (aircraft, balloons, other airships, birds, weather) can be **avoided, boarded, helped or fought**. Stars earned in the air buy **upgrades** and, over a campaign, whole **new generations of airship**.

**It is still, first and foremost, a shooter** — but the mission variety (humanitarian transport, rescue, firefighting, escort, recon) gives it a warmer, more adventurous tone than a pure shoot'em up.

### Design pillars

1. **Instantly playable** — one click/tap to start, no install, no account, <5 s to load on 4G.
2. **A big, slow, charming machine** — the zeppelin is heavy and inertial, not a jet. Fun comes from positioning, timing and resource management (fuel, ammo, hull, cargo).
3. **Choose your answer** — avoid, board, help or fight. Pacifist and aggressive playstyles both score.
4. **Colour and variety** — each region has its own palette, hazards, music and enemy mix.
5. **Always growing** — stars → upgrades → new hull generations. Every run makes the next one stronger.

### Non-goals (v1)

- No multiplayer, no accounts, no server, no ads, no in-app purchases.
- No 3D, no realistic flight simulation.
- No user-generated content / level editor (maybe later, since levels are JSON).

---

## 2. Target audience & platforms

| Segment | Need |
|---|---|
| Casual mobile players (commute, 3–8 min sessions) | One-thumb/two-thumb touch, short missions, auto-save |
| PC browser players (keyboard + mouse) | Precise control, longer campaign, remappable keys |
| Retro/steampunk/aviation fans | Charm, historical airships, regions |

**Supported:** latest 2 versions of Chrome, Edge, Firefox, Safari (desktop), Chrome Android, Safari iOS 16+. Landscape and portrait on phone (portrait is the *native* orientation — the game scrolls vertically).

**Performance budget:** 60 fps on a 3-year-old mid-range phone; initial payload ≤ 3 MB (gzip), total ≤ 15 MB lazy-loaded per region; works offline after first load (PWA, optional).

---

## 3. Controls & input (a hard requirement)

### 3.1 Keyboard — **French AZERTY by default**

Bind by **physical key position** (`KeyboardEvent.code`), so that the layout is right on AZERTY and remains comfortable on QWERTY. On an AZERTY keyboard the "ZQSD" cluster is the default; arrows always work too.

| Action | Default (AZERTY label) | Alternative | `event.code` |
|---|---|---|---|
| Move up / down / left / right | **Z Q S D** | Arrow keys | `KeyW KeyA KeyS KeyD` / `Arrow*` |
| Primary fire | **Espace** | Left mouse | `Space` |
| Drop bomb / cargo | **B** *(or Shift)* | Right mouse | `KeyB` |
| Next / previous weapon | **E / A** | Mouse wheel | `KeyE` / `KeyQ`* |
| Throttle up / down | **Maj + ↑ / ↓** *(or R / F)* | – | – |
| Board / interact / dock | **Entrée** *(or F)* | – | `Enter` |
| Special (shield, boost) | **X** | – | `KeyX` |
| Pause | **Échap** or **P** | – | `Escape` |

\* Labels shown in the UI are read from the Keyboard Layout Map API where available (`navigator.keyboard.getLayoutMap()`), with an AZERTY fallback table. All bindings are **remappable** in Settings and saved locally.

### 3.2 Mouse

- Zeppelin **steers toward the pointer** (smoothed, with a dead-zone) — pointer position = target position.
- Left click/hold = fire · Right click = bomb · Wheel = weapon cycle · Middle = special.
- Mouse + keyboard can be mixed at any time (last-used device wins; HUD hints switch accordingly).

### 3.3 Touch (phones/tablets)

- **Drag anywhere in the lower half** = relative steering (finger offset moves the ship; no fixed joystick to miss).
- Optional **virtual joystick** mode (left thumb) + **buttons** (right thumb): Fire, Bomb, Special, Board.
- **Auto-fire** toggle (default ON on touch) — fire button becomes "hold to focus fire / switch weapon".
- Large hit areas (≥ 48 px), safe-area aware (notch), left-handed mirror option, haptic feedback via `navigator.vibrate` where supported.
- Prevent page scroll/zoom/pull-to-refresh (`touch-action: none`, `overscroll-behavior: none`).

### 3.4 Gamepad (stretch)
Standard Gamepad API mapping — nice-to-have for desktop.

---

## 4. Core gameplay

### 4.1 Camera & movement
- Top-down view, ship points **up**, world scrolls **down**. Scroll speed = ship throttle × region wind.
- The ship moves freely within the viewport with **inertia** (heavier hull = more drift). Wind zones push the ship sideways (visible streaks + HUD arrow).
- **Altitude layers (light 2.5D):** *Low* (ground-hugging, hits mountains/canyon walls), *Mid*, *High* (above clouds, thin air). Changing altitude is a short transition (button/key) that scales sprites slightly and changes which hazards/enemies can hit you. Used heavily in the Alps/Andes (peaks) and Atlantic (storm ceilings). **Implemented:** three bands (▲/▼ or R/F, one step at a time); sprites grow slightly with height; birds/balloons live at *mid*, peaks/icebergs at *low*, condors at *high*; **storm clouds strike with lightning at the mid and high lanes (only low is safe)**; entities of another band are faded and cannot hit you; two cloud decks (a high deck drawn above you when low, beneath you when high); shadows lengthen with altitude.

### 4.2 Vital resources (HUD)

| Resource | Purpose | Sources |
|---|---|---|
| **Hull** (health) | Death at 0 | Repair kit pickups, workshop, repair crew upgrade |
| **Fuel** | Engines; at 0 the ship drifts with the wind and can't climb | Aerial refuelling, fuel pickups, workshops |
| **Lift gas** (helium/hydrogen — hydrogen is cheaper but *flammable* hits do extra damage) | Leaks from gas-cell damage → slow sink → forced altitude loss | Repair, workshop |
| **Ammo** (per weapon type) | Guns, missiles, bombs | Pickups, resupply, workshop |
| **Cargo / passengers** | Mission payload (food, medicine, villagers…) | Pickup/board at mission points |
| **Stars ⭐** | Persistent currency | Kills, rescues, bonus sprites, mission rating |

### 4.3 Weapons & tools (unlocked via workshop)

- **Machine guns** (fore, side, rear turrets — number of hardpoints depends on hull).
- **Bombs** — dropped straight down onto ground/sea targets (ground-target layer; area damage).
- **Rockets / homing missiles** — limited ammo.
- **Flak/Shotgun** vs birds & swarms.
- **Harpoon / grapple** — board small craft (see 4.5) or pick up crates.
- **Cargo drop** — precise supply drops (parachute crates).
- **Water bombs** — firefighting missions.
- **Utility:** shield bubble, smoke screen, speed boost, repair drone, searchlight (night/fog), camera (recon missions).

### 4.4 Encounters — the "Avoid · Board · Fight · Help" matrix

| Entity | Avoid | Board | Fight | Help / Interact |
|---|---|---|---|---|
| **Enemy fighters** (biplanes → jets) | Outmanoeuvre, hide in clouds | – | Gun/missile down | – |
| **Enemy bombers / gunships** | Fly under/over | Boarding party captures (big reward) | Heavy flak | – |
| **Rival/pirate airships** | Out-run them | **Boarding mini-game** → capture or loot | Shoot gas cells | Negotiate/pay toll (stars) |
| **Friendly aircraft** | – | Dock to resupply | Don't hit (penalty) | Escort, take wingman, aerial refuel |
| **Tanker blimps** | – | **Fly under the hose** to refuel & rearm | – | Protect them |
| **Hot-air balloons / weather balloons** | Collision hazard (tangle) | – | Pop for stars (neutral → small penalty if civilian) | Rescue stranded aeronauts |
| **Birds** (geese, gulls, condors, eagles) | Flocks block and distract; hit = damage to props | – | Scare with horn / flak (light) | Do **not** kill rare birds (bonus for avoiding) |
| **Ground/sea targets** (AA guns, ships, bridges, camps) | Out of range | Land a team on ships | **Bombs** | Drop food, medicine, supplies |
| **Weather** (storm, lightning, fog, dust, turbulence) | Steer around | – | – | Ride thermals/jet streams for free speed |
| **Terrain** (peaks, canyon walls, icebergs) | Fly around / change altitude | – | – | – |

### 4.5 Boarding mini-game (3 variants, 10–20 s each)
1. **Grapple & timing** — line up with the target, hold in the green zone while the grapple tension bar fills.
2. **Corridor dash** — short on-board top-down room clearing with crew (tap/click targets), ends in capture.
3. **Rescue dock** — match speed with a balloon/aircraft and transfer passengers.

Boarding never pauses the world for long; the zeppelin is vulnerable while engaged → risk/reward.

### 4.6 Aerial refuelling
Tanker appears (scripted or random for long missions). Align under/behind the tanker and hold position in the **fuel cone** while the gauge refills; enemies hunt the tanker (escort mini-objective). Refuelling speed depends on hull size & upgrade.

### 4.7 Bonus sprites & pickups
Floating colourful collectibles: ⭐ stars (1/5/25), repair wrench, fuel can, ammo crate, shield, magnet, score multiplier, "mystery balloon" (random), rare golden items (hidden in secret areas — e.g. a hidden cave or a flying whale in the Atlantic). **Combo chain** for uninterrupted pickups/kills.

---

## 5. Missions (the campaign backbone)

Each **region** has ~6–8 missions plus a boss/finale; each mission is 3–8 minutes and data-driven (JSON). Medals: Bronze / Silver / Gold (hull left, time, stars, optional objectives, "no civilian harmed").

### 5.1 Mission archetypes

| Archetype | Description | Tone |
|---|---|---|
| **Patrol / Clear the skies** | Survive waves, kill quota or fixed distance | Action |
| **Escort** | Protect a convoy, tanker or passenger airship | Action / protect |
| **Humanitarian transport** | Deliver food, vaccines, water to villages: **precise drops** on markers, avoid hostile fire | Gentle |
| **Evacuation** | Pick up civilians from flood/avalanche, fit as many as hold capacity allows | Tension |
| **Firefighting** | Refill water from lake/sea, bomb forest fires | Skill |
| **Search & rescue** | Find stranded hikers/sailors, mark with searchlight | Exploration |
| **Recon / photography** | Fly over points of interest, capture photos, avoid detection | Stealth |
| **Boarding raid** | Capture a pirate airship or armed freighter | Action |
| **Smuggler chase / race** | Reach checkpoints, outrun a rival | Speed |
| **Bombing run** | Destroy AA batteries, bridges, ships | Action |
| **Boss** | Large multi-part airship/fortress/storm-monster | Spectacle |
| **Endless "Free Flight"** | Unlocked per region, high-score mode with random events | Replay |

### 5.2 Regions (launch set — "we could fly over…")

| # | Region | Look & palette | Unique hazards / enemies | Signature missions |
|---|---|---|---|---|
| 1 | **France** (tutorial region) — Normandy coast, Loire châteaux, Paris (Eiffel Tower, Seine), Provence lavender fields | Patchwork fields, greens/yellows/lavender, red roofs, rivers | Early biplanes, geese flocks, small AA guns, hot-air balloon festival | Mail delivery by airship, Paris escort, rescue balloonists |
| 2 | **The Alps** | White glaciers, blue-grey rock, green valleys, alpine lakes | Mountain walls, avalanche (falling snow clouds), eagles, cable cars, strong wind funnels, fog | Avalanche evacuation, cable-car rescue, supply to mountain huts |
| 3 | **The Atlantic** | Deep blues, foam, orange sunsets, icebergs, islands | Storm fronts, lightning, gulls, ships & submarines (ground-sea layer), whales, pirate airships | Convoy escort, lighthouse resupply, tanker rendezvous, pirate boarding |
| 4 | **The Andes** | Terracotta, turquoise lakes, altiplano, jungle edge, Inca-style ruins | Thin air (limited altitude / lift), condors, thermals, mining camps, bandit planes | Medical supplies to remote villages, ruin photography recon, condor-safe flight |
| 5 | **Grand Canyon** | Red/orange layered rock, river, desert, dusk light | Narrow canyon (steer or die), thermals, dust storms, desert gunships, railroad | Canyon race, train escort, flash-flood rescue |
| *(later)* | Sahara, Himalaya, Arctic, Amazon, Japan, Mars-steampunk… | | | |

Each region = **its own palette, parallax layers, ambient sound, music theme, enemy table and boss**.

---

## 6. Progression & economy

### 6.1 Stars ⭐ (soft currency)
Earned from kills, rescues, deliveries, pickups, medals. **Spent at Workshops** between missions (hub screen) and at **mid-air floating workshops/hangar blimps** during long missions (limited, expensive).

### 6.2 Player level (XP) — unlocks
XP from missions → **Pilot Level** unlocks new hull generations, weapons, and workshop tiers.

### 6.3 Airship **generations & forms** (visual + mechanical progression)

The airship's **shape, size and capacity change with level and upgrades**. Each has different stats, hitbox, number of hardpoints and sprite.

| Gen | Name | Form | Size | Role/feel |
|---|---|---|---|---|
| 0 | **Montgolfière** | Hot-air balloon with basket | XS | Tutorial, slow, 1 light gun, very agile |
| 1 | **Petit Ballon dirigeable** (blimp, non-rigid) | Small cigar | S | Fast, fragile, 2 hardpoints |
| 2 | **Zeppelin Classique** | Rigid LZ-style envelope, 4 engine gondolas | M | Balanced; side + rear turrets |
| 3 | **Dirigeable Steampunk** | Brass plates, paddles/propellers, sails | M–L | More hardpoints, cargo bay |
| 4 | **Twin-hull "Catamaran"** | Two envelopes joined by deck | L | Large cargo, wide hitbox, slow |
| 5 | **Airship Carrier** | Huge ship with hangar & drones | XL | Launches wingmen, many turrets, slow turn |
| 6 | **Sky-Frigate / Solar-Hybrid** (future) | Modern composite | L | Fast, shielded, energy weapons |

**Upgrade slots (applies to any hull):** Engines (speed/accel), Envelope (hull HP/armour), Fuel tanks, Gas cells (leak resistance), Cargo bay, Hardpoints (+/type), Ammo racks, Crew (repair/boarding strength), Radar/Searchlight, Paint & figurehead (cosmetic). **Cosmetics:** liveries (French tricolore, steampunk brass, stripes, pirate), emblems, trails.

Upgrade tiers 1→5 per slot; costs scale ~×1.6/tier. Hull *swap* is a major purchase/unlock (level + stars + story mission).

### 6.4 Difficulty
Casual / Standard / Ace — modifies enemy HP, fire rate, fuel burn and star rewards. Adaptive dynamic difficulty (silent help after repeated deaths).

### 6.5 Fail & retry
Death → mission restart from last **checkpoint** (flagged every ~60 s) with a star penalty; or keep stars collected ("insurance" upgrade). Fast restarts (<2 s).

---

## 7. Game feel, audio & music

### 7.1 Audio requirements
- **Music:** one looping theme per region + main menu + boss + victory/defeat stingers. Adaptive layers (calm ↔ combat) via stem crossfade driven by threat level.
- **SFX:** engines (pitch follows throttle), gunfire (per weapon), bombs & explosions, bird squawks, wind, thunder, pickups (pitched combo), UI clicks, boarding grapple, refuel hiss, alarms (low fuel, low hull).
- **Ambience:** per region (sea waves, alpine wind, canyon echo, village bells in France).
- Music mood: orchestral/accordion-tinged musette for France, brass for Alps, ocean strings/shanty for Atlantic, panflute/charango-style for Andes, harmonica/slide-guitar for Canyon.
- **Settings:** master / music / SFX sliders, mute, remember choice.
- **Browser constraint:** audio starts only after the first user gesture → "Tap to start" splash unlocks the `AudioContext`; pause on tab blur.

### 7.2 Sourcing strategy (pick per milestone)
1. **Procedural SFX** generated with a tiny synth (jsfxr-style / WebAudio) → near-zero download size, consistent retro-colourful feel.
2. **CC0 / permissively licensed** music & SFX (OpenGameArt, Kenney, freesound CC0, incompetech CC-BY with attribution) — track licences in `CREDITS.md`.
3. **Own/commissioned/AI-assisted music** (OGG/MP3 loops ~60–90 s each, 96–128 kbps) for final polish.
Audio formats: OGG + MP3 fallback (Safari), sprite-sheet SFX in one file.

### 7.3 Juice
Screen shake (scaled, optional), hit-stop (30–60 ms), squash & stretch on pickups, particle trails, floating score numbers, bomb shockwaves, parallax cloud passes, smooth camera lead in the movement direction.

---

## 8. Art direction (Artist's brief)

**Style:** bright, **storybook / Belle-Époque poster** meets **flat-vector with soft gradients and gentle outlines**; chunky readable silhouettes seen from above; saturated but harmonious palettes per region. Think *"Jules Verne postcard"* rather than gritty realism.

- **Readability first:** player ship, enemies, pickups, hazards, and friends must be distinguishable in <200 ms — consistent colour coding: **friends = teal/blue glow, foes = red/orange accents, neutrals = cream/yellow, pickups = bright gold/green with sparkle**.
- **Layers (back→front):** ground/sea tile → ground features (villages, ships, AA guns — bomb targets) → shadows → low clouds → flying entities → player → high clouds (partially transparent, fade near the player) → weather overlays → HUD.
- **Shadows:** every flying thing casts a soft ground shadow (gives instant depth/altitude cue, cheap).
- **Parallax:** 3 ground layers + cloud layers moving at different speeds.
- **Day/night & weather** variations per mission (palette LUT / tint overlay, searchlight cones).
- **Zeppelin art:** modular — envelope (per generation) + gondola + engines + turrets + livery + damage states (patches, holes, smoke, burning). Rendered as **layered sprites** so upgrades are visible on the ship.
- **Characters:** 2D portraits for Captain, Engineer, Mechanic (workshop), Mayor (humanitarian missions) — expressive, dialogue cards.
- **UI:** Art-nouveau/brass instruments HUD (fuel gauge, altimeter, compass) — large, minimal, translucent on mobile to protect the play field. Fonts: a Belle-Époque display face for titles + a clean sans for numbers (self-hosted subsets, accent support for French).
- **Accessibility:** colour-blind-safe cues (shapes + colours), reduce-motion toggle, flash-effect limiter.

**Asset production pipeline (choose and stick to it):**
- **Preferred:** author in **SVG / Inkscape/Figma**, export and **bake to a texture atlas** (TexturePacker or `free-tex-packer`) at 1× and 2×. Crisp on any DPI, tiny source files.
- **Alternative:** procedurally drawn sprites with Canvas for placeholders/prototyping; swap with final art without code changes (assets referenced by key).
- Free packs usable as placeholders (CC0): Kenney.nl air/ship packs.

---

## 9. Technical architecture (Software Architect's proposal)

### 9.1 Tech stack — recommendation

| Layer | Choice | Rationale |
|---|---|---|
| Game framework | **Phaser 3** (Arcade Physics, scenes, input, audio, scale manager, pooling) | Mature, mobile-friendly, handles touch + keyboard + gamepad, WebGL with Canvas fallback, huge ecosystem. *Alternative: PixiJS + custom loop (lighter, more code).* |
| Language | **TypeScript** (strict) — plain JS ES-modules acceptable | Safer refactors for data-driven design |
| Bundler | **Vite** (dev server, hashed assets, relative `base`) | Static output in `dist/` |
| Audio | Phaser/WebAudio; optional **Howler.js**; procedural SFX | Gesture unlock, sprites, crossfades |
| Physics | Arcade (AABB/circle) with spatial grid for bullet counts | Cheap; no need for Matter |
| Persistence | `localStorage` (versioned JSON) + export/import save code | No backend |
| i18n | Tiny key/value dictionaries `fr.json` (default), `en.json` | Auto-detect `navigator.language`, FR fallback |
| PWA | Web App Manifest + service worker (Workbox) | Installable, offline, add-to-home-screen on phones |
| Tests | **Vitest** (pure logic: economy, mission parser, balance) + **Playwright** smoke tests (loads, no console errors, 1 mission runs) | Playwright is available in the dev environment |
| CI/CD | **GitHub Actions** → build → publish `dist/` to **`gh-pages`** branch | Matches the hosting requirement |

### 9.2 Hosting & deployment (GitHub Pages)
- Repo `alma92350/zeppelin` → site at `https://alma92350.github.io/zeppelin/`.
- Vite `base: './'` (relative paths) so it works under the project sub-path.
- Workflow `.github/workflows/deploy.yml`: on push to `main` → `npm ci && npm run build` → deploy `dist` to `gh-pages` (using `peaceiris/actions-gh-pages` or official `actions/deploy-pages`).
- `404.html` fallback + `.nojekyll`; cache-busting by hashed filenames; service worker versioned to avoid stale caches.
- Optional preview deployments for branches (`gh-pages/preview/<branch>`).

### 9.3 High-level structure

```
/                      repo root
├─ docs/               PRD.md, GDD.md, ADRs
├─ public/             manifest, icons, static audio, fonts
├─ src/
│  ├─ main.ts          bootstrap, Phaser config (scale: FIT/ENVELOP, portrait base 540×960)
│  ├─ scenes/          Boot, Preload, Menu, Hub(Workshop), Briefing, Mission, Boarding, Results, Settings
│  ├─ entities/        Airship, Enemy*, Friendly*, Bird, Balloon, Projectile, Pickup, Boss
│  ├─ systems/         Input (keyboard/mouse/touch/gamepad abstraction), Spawner, MissionRunner,
│  │                   Weapons, Fuel/Resources, Damage, Wind/Weather, Audio, Save, Economy, i18n
│  ├─ ui/              HUD, virtual joystick/buttons, dialogs, upgrade tree
│  ├─ data/            JSON: airships, upgrades, weapons, enemies, missions, regions, loot tables
│  └─ util/            pooling, rng (seeded), math, event bus
├─ tests/              unit + e2e
└─ tools/              atlas packer scripts, audio converters, data validators
```

### 9.4 Key architectural decisions
1. **Data-driven content.** Missions, waves, enemies, upgrades and regions are JSON validated by a schema at build time → adding a mission needs no code.
2. **Input abstraction.** Everything reads an `InputState {moveVec, fire, bomb, special, board, pause}` produced by interchangeable providers (keyboard, pointer, touch, gamepad); the active provider auto-switches.
3. **Mission scripting by scroll distance and time.** Triggers: `at: {distance|time}`, `when: {event}`; actions: `spawnWave`, `spawnGroup`, `setWeather`, `showDialog`, `objective`, `spawnTanker`, `checkpoint`… Deterministic with a seeded RNG (replays/debug).
4. **Object pooling** for bullets, particles, birds, enemies (no GC spikes on mobile).
5. **Fixed-timestep simulation** (60 Hz) decoupled from render; pause on `visibilitychange`.
6. **Scaling:** logical 540×960 portrait canvas, letterboxed/enveloped to any screen; DPR-aware (cap at 2 for performance); desktop uses a wide "play-field with side art" so the 9:16 field isn't tiny on a monitor.
7. **Layered entities:** components for `Health`, `Faction (player/friend/foe/neutral)`, `Behaviour (state machine)`, `Loot`. Simple FSMs for AI: patrol, chase, strafe, flee, escort, flock.
8. **Quality tiers:** auto-detect FPS; lower particle count/shadows/parallax on slow devices; user "Graphics: Low/Med/High".
9. **Save schema versioning** and migration; cloud sync deliberately out of scope.
10. **No external runtime requests** (privacy, offline): all fonts/audio/images self-hosted.

### 9.5 Illustrative data (excerpt)

```jsonc
// data/missions/alps_03_avalanche.json
{
  "id": "alps_03_avalanche",
  "region": "alps",
  "title": { "fr": "Avalanche !", "en": "Avalanche!" },
  "archetype": "evacuation",
  "objectives": [
    { "id": "pick", "type": "pickup", "target": "villager", "count": 12 },
    { "id": "land", "type": "deliver", "zone": "safe_valley" },
    { "id": "nokill", "type": "bonus", "rule": "no_bird_killed" }
  ],
  "script": [
    { "at": { "distance": 200 }, "do": "spawnGroup", "group": "eagles_small" },
    { "at": { "distance": 900 }, "do": "setWeather", "type": "fog", "intensity": 0.6 },
    { "at": { "distance": 1500 }, "do": "checkpoint" }
  ],
  "medals": { "gold": { "hullPct": 60, "minRescued": 12 } },
  "rewards": { "stars": 120, "xp": 80 }
}
```

### 9.6 Security / privacy / compliance
- No tracking by default; optional anonymous, local-only stats. If analytics are added later: privacy-friendly (e.g. GoatCounter) and a consent notice (GDPR — French audience).
- Asset licences tracked in `CREDITS.md`; historic names ("Zeppelin" is a historical brand/term) → check trademark if monetised; working title can change.

---

## 10. Functional requirements (prioritised)

**Priority:** P0 = MVP · P1 = v1.0 · P2 = post-launch.

### Flight & controls
- FR-01 (P0) Airship moves with inertia in 2D inside the viewport; world scrolls vertically.
- FR-02 (P0) Keyboard: ZQSD + arrows + Space (AZERTY default via `event.code`); remappable (P1).
- FR-03 (P0) Mouse steering + click to fire; right click bomb.
- FR-04 (P0) Touch drag steering + on-screen buttons + auto-fire.
- FR-05 (P1) Throttle control, wind zones, altitude layers.
- FR-06 (P2) Gamepad support.

### Combat & encounters
- FR-10 (P0) Primary gun, bombs, health/damage, explosions, game over.
- FR-11 (P0) ≥ 4 enemy types, ≥ 2 friend types, birds, balloons.
- FR-12 (P1) Boarding mini-game (≥ 2 variants) with loot/capture reward.
- FR-13 (P1) Aerial refuelling with tanker.
- FR-14 (P1) Missiles, flak, harpoon, shield, smoke, searchlight.
- FR-15 (P1) Boss encounter per region.
- FR-16 (P1) Friendly-fire/civilian penalties and "avoid" bonuses.

### Missions & world
- FR-20 (P0) Mission runner reading JSON scripts; objectives and win/lose.
- FR-21 (P0) Region 1 (France) fully playable, 5+ missions.
- FR-22 (P1) Regions 2–5 (Alps, Atlantic, Andes, Grand Canyon) with unique hazards and ≥ 5 missions each.
- FR-23 (P1) Mission archetypes: patrol, escort, humanitarian drop, evacuation, firefighting, recon, boarding raid, race.
- FR-24 (P1) Checkpoints; medals; free-flight endless mode per region.

### Progression
- FR-30 (P0) Stars collected, persisted; workshop upgrade screen (≥ 6 upgrades).
- FR-31 (P1) Pilot level/XP; airship generations 0–4 with visually distinct sprites and stats.
- FR-32 (P1) Upgrade tree (engines, envelope, fuel, cargo, hardpoints, crew), cosmetics.
- FR-33 (P1) Bonus sprites/pickups set, combo multiplier.
- FR-34 (P1) Mid-air floating workshop.
- FR-35 (P2) Gen 5–6 hulls, wingmen/drones.

### Presentation & platform
- FR-40 (P0) Responsive portrait canvas that fits any screen; fullscreen; pause on blur.
- FR-41 (P0) French UI default, English alternative.
- FR-42 (P0) Music + SFX with volume/mute; audio unlock on first tap.
- FR-43 (P1) Adaptive music layers, per-region themes/ambience.
- FR-44 (P1) Settings: controls remap, graphics quality, accessibility, language.
- FR-45 (P1) Auto-save (localStorage), export/import save.
- FR-46 (P1) PWA install + offline.
- FR-47 (P0) CI build + deploy to `gh-pages`.

## 11. Non-functional requirements

| ID | Requirement |
|---|---|
| NFR-01 | ≥ 55 fps average on a mid-range 2021 phone; ≥ 60 fps on desktop |
| NFR-02 | First interactive < 5 s on 4G / < 2 s on broadband; initial JS+assets ≤ 3 MB gzip |
| NFR-03 | Input latency < 100 ms perceived; no page scroll/zoom on touch |
| NFR-04 | Runs without network after first load (PWA) |
| NFR-05 | No crash across a 30-minute soak test; memory stable (pooling) |
| NFR-06 | WCAG-minded: text contrast ≥ 4.5:1, scalable HUD, reduce-motion, colour-blind aids |
| NFR-07 | All user-visible strings externalised (i18n); accented French characters render correctly |
| NFR-08 | Saves forward-compatible via schema version |

---

## 12. Product-owner synthesis — brainstorm outcomes

**Where the three disciplines had to agree:**

| Topic | Designer says | Artist says | Architect says | Decision |
|---|---|---|---|---|
| Altitude layers | Adds depth for mountains/storms | Needs scaled sprites + shadow offsets | Doubles collision logic | **Ship as 2 layers (low/high) in P1**; MVP is single layer |
| Many hull generations | Core progression hook | Each needs layered art + damage states | Data-driven stats are cheap | **Modular layered sprites**: envelope variants + shared gondola/turret parts |
| Music richness | Adaptive layers boost tension | Wants region identity | Audio bytes hurt load time | **Lazy-load per region**, stems 96 kbps OGG; procedural SFX |
| Humanitarian missions | Offers emotional contrast | Warm palettes, villagers' portraits | Needs precision drop targeting | **Cargo-drop mechanic** with marker + wind drift; scored on accuracy |
| Boarding | Fun risk/reward | Needs interior art | Mini-game scene complexity | **Start with grapple-timing variant only (P0.5)**; interiors later |
| Mobile controls | Must feel good | Big readable buttons | Pointer-events abstraction | **Relative drag steering + auto-fire** as default on touch |

**Top risks & mitigations**

| Risk | Impact | Mitigation |
|---|---|---|
| Scope creep (5 regions × missions × hulls) | Never ships | Strict vertical slice first (France only, 1 hull, 3 missions), then expand by region |
| Art volume | Delays | Modular sprites, shared tilesets, procedural placeholders, CC0 packs to start |
| Mobile performance | Poor reviews | Pooling, atlases, quality tiers, early device testing |
| iOS audio/fullscreen quirks | Silent game | Gesture-unlock splash, test on real Safari early |
| Balance of economy | Grind/boredom | Spreadsheet-driven tuning, JSON values, playtest telemetry offline |
| Licensing of audio/art | Legal | `CREDITS.md`, prefer CC0/own-made |

**Success metrics (self-hosted, qualitative + local):**
- A new player completes the tutorial mission in < 5 minutes without reading text.
- ≥ 70 % of testers on phone rate controls "good" or better.
- Average session ≥ 8 minutes in playtests; ≥ 40 % return for a second session.
- Zero blocking bugs across Chrome Android, Safari iOS, Chrome/Firefox desktop.

---

## 13. Roadmap & milestones

| Milestone | Scope | Exit criteria |
|---|---|---|
| **M0 — Foundations** (≈ 1 wk) | Repo scaffold, Vite+Phaser+TS, CI → `gh-pages`, responsive canvas, input abstraction (AZERTY/mouse/touch), placeholder art | Live URL shows a ship you can move with keyboard/mouse/touch |
| **M1 — Vertical slice** (≈ 2–3 wk) | Scrolling France map, gun + bombs, 3 enemy types, birds, pickups, HUD (hull/fuel/stars), 1 mission, game over, basic SFX + 1 music loop | Fun 5-min playable loop on phone and PC |
| **M2 — Systems** (≈ 3 wk) | Mission runner (JSON), resources (fuel/ammo), aerial refuelling, friends/tanker, workshop + 6 upgrades, save | 5 France missions with working meta progression |
| **M3 — Depth** (≈ 3–4 wk) | Boarding mini-game, humanitarian drops, rival airship, boss #1, generations 0–2, level/XP, medals | Complete France region incl. boss; 3 hull forms |
| **M4 — Regions** (≈ 6–8 wk) | Alps → Atlantic → Andes → Grand Canyon (one at a time: palette, hazards, enemies, 5+ missions, music) | Each region shippable independently |
| **M5 — Polish** (≈ 2–3 wk) | Adaptive music, juice, accessibility, remap UI, PWA, perf tiers, QA on devices, balance pass | NFR targets met |
| **M6 — Launch** | README, screenshots, credits, itch.io/GitHub Pages announcement | v1.0 tag |

*Estimates are for a small team or one dev with AI assistance; regions are the main elastic scope — release France + Alps as v1.0 if needed.*

---

## 14. Open questions (to decide with the owner)

1. **Final name** — "Zeppelin Skies", "Ciel de Zeppelin", "Dirigeables !", other?
2. **Altitude layers** in v1 or post-launch? (affects collision/art)
3. **Tone:** family-friendly (cartoon violence, no human casualties shown) — assumed yes.
4. **Art source:** do you want hand-made SVG art, CC0 packs as base, or AI-generated concepts then redrawn?
5. **Music source:** procedural/chiptune, CC0 library, or commissioned?
6. **Framework preference:** Phaser 3 (recommended) vs. a lighter custom Canvas/PixiJS build?
7. **Language scope:** FR + EN only, or more?
8. **Monetisation:** none assumed (free, open source). Licence for code/assets?
9. **Gamepad & PWA** in v1 or later?
10. **Historical realism vs fantasy:** keep real-world airship names (LZ, Hindenburg-style) or fully fictional?

---

## 15. Glossary

- **Hardpoint** — mounting slot for a weapon on the hull.
- **Envelope** — the gas bag of the airship.
- **Workshop / Hangar** — upgrade shop, on the hub screen or floating mid-mission.
- **Medal** — Bronze/Silver/Gold mission rating.
- **Checkpoint** — mid-mission respawn point.

## 16. Implementation notes — decisions taken during the build

The shipped game follows this PRD with the following deliberate deviations:

- **Phaser 3.90 pinned** (npm's default is now Phaser 4); Vite + strict TypeScript.
- **DOM menu layer** (`#ui`) over the canvas for hub, workshop, settings and help; the in-mission HUD is drawn by Phaser.
- **Upgrades are global across hulls** (stars buy slot tiers that carry over when you change airship).
- **No explicit throttle**: forward scroll is steady, vertical position implicitly controls speed. Missions run ~2–3 minutes.
- **Keys:** E/Q weapon, C payload, R/F altitude, Enter board, B bomb/drop (physical codes, remappable).
- **Boarding freezes the world** while a short mini-game plays (grapple timing, corridor strike, rescue dock).
- **Mission data is TypeScript** (typed script helpers in `src/data/kit.ts`) instead of JSON files.
- **100 % procedural art and audio**; no asset pipeline.
- **PWA** with a minimal network-first service worker (offline after first visit).
- Campaign: 8 France missions + boss, then 5 + boss per other region; each region unlocks when the previous region's boss falls.

## 17. Eurasia Expedition (post-v1.0 feature)

**Goal.** A second campaign, "Expedition Eurasie → Vladivostok", crossing five countries with new geographies, unlocked after the France boss. The player's airship, upgrades and stars carry over.

| # | Country | Geography & hazards | Mission archetypes | Boss |
|---|---|---|---|---|
| 1 | Germany | Rhine valley, Black Forest fog, Elbe floods, Ruhr industry | patrol, supply drop, evacuation, bombing, escort | The Iron Kaiser (armoured dreadnought) |
| 2 | Poland | Golden plains, Masurian lakes, armoured trains | recon (photo), firefighting, bombing | The Warsaw Colossus (flying fortress) |
| 3 | Russia | Volga, Moscow domes, Ural passes (canyon-style corridor walls, storms) | convoy escort, ring race, evacuation, boarding | The Steel Bear |
| 4 | Siberia | Taiga fires, Trans-Siberian blizzards, Baikal ice, polar bases | firefighting, escort, rescue, bombing | The Flying Icebreaker |
| 5 | Vladivostok | Amur bridge, Golden Horn Bay, Pacific fog, pirate fleet | bombing, patrol, boarding | The Amur Tiger (final boss) |

**Requirements.**
- FR-X1: the campaign screen has a *World / Expedition* switch; the Expedition map is a west→east route with five pins.
- FR-X2: Germany unlocks when the France boss is beaten; each following country unlocks when the previous country's boss is beaten (data: `Region.requires`, `Region.group`).
- FR-X3: each country has its own procedural ground art, regional music (accordion march, polka strings, balalaika, icy bells, triumphant brass), free-flight table and boss (new sprite + pattern set).
- FR-X4: beating the Amur Tiger shows the arrival message "You reached Vladivostok! The Eurasia Expedition is complete."
- FR-X5: all 24 new missions reuse the existing mission-script engine; no new engine mechanics are required.
- Out of scope for this release: a dedicated end credits sequence, expedition-only airships, a persistent "distance travelled" counter.

### Time of day (implemented)

Each mission has a start time (`dawn`, `day`, `sunset`, `dusk`, `night`) and can change it as a scripted event (`tod`, ~6 s transition, e.g. sunset → dusk → night). `src/game/lighting.ts` tints the scene, drives shadow direction/length/strength from the sun, and lights up houses, villages, bridges, lighthouses, vehicles, aircraft nav lights, searchlights and explosions at night; the player has a headlamp (bigger with the searchlight upgrade). Mission cards show the hour. Data: `src/data/timeofday.ts`.

### Peaceful flights (implemented)

A third campaign tab, **🕊️ Peaceful flights**, with three regions — **Riviera → Tulip Country → Aegean Islands** — of four missions each. No enemy appears (only birds, balloons, wind, fog and the odd storm); mission cards carry a dove. Mission types: **sightseeing** (hover over vistas, fly through rings, fireworks finale at night), **passenger transport** (board people on beaches/quays, shuttle them to a welcome pad; two seats), **cargo delivery** (crate drops on villages with crosswinds). The Riviera is open from the start; each region's finale unlocks the next. Medals reward a clean hull, speed and not harming rare birds. Data: `src/data/missions_peace.ts`; tests: `peace.mjs` and the *peaceful regions* unit test (no foe kinds in any script or free-flight table).

**Peaceful editions of the world regions:** four more peaceful regions follow the Aegean — **Peaceful Alps** (🚠 gondola skiers, cheese runs), **Peaceful Andes** (turquoise lakes, pilgrims, Cuzco market), **Peaceful Atlantic** (whale cruise, liner shuttle, lighthouse mail) and **Peaceful Canyon** (red cliffs, hiker shuttle, ranch supplies) — four missions each, reusing the world regions' ground art and music, each ending in a ring-and-panorama finale.

### Weather & terrain pack (implemented)

`src/data/weatherpack.ts` layers extra events onto existing missions: **rain** and **snow** weather (precipitation, tint), **gust zones** (`gust`, `opts.dir` ±1 pushes the airship sideways), **drifting storm cells** (`stormcell`, lightning at the high layer, moves laterally), and **mountain-pass corridors** (Alps recon, Andes vaccine run) using the canyon wall system. Tests: `weather.mjs`.

### Free flight cycle (implemented)

Free flight is divided into 2,400 px legs that rotate **⚔️ war → 🕊️ peace → 📦 humanitarian → 🧳 cargo**, while the time of day advances every leg (day → sunset → dusk → night → dawn, ~6 s transitions); the two cycles are coprime-length (4 vs 5) so combinations vary. War legs use the region's enemy mix; peace legs keep only neutral hazards plus sightseeing points and rings; humanitarian legs hand you crates and spawn villages/huts to supply; cargo legs spawn passengers and a green drop pad. A toast announces each leg and the HUD shows the current icon. Tests: `freeflight.mjs`.

## 18. Test strategy and regression catalogue

**Layers.**
1. *Unit* (Vitest, `tests/unit`): key bindings, economy rules, and **campaign data integrity** (`campaign.test.ts`: unique mission ids, a boss mission and boss definition per region, songs and unlock chains valid, Expedition ends in Vladivostok, scripts only use known entity kinds).
2. *E2E smoke* (`tests/e2e/smoke.mjs`): UI path, AZERTY keyboard, mouse and touch steering.
3. *E2E gameplay* (`gameplay.mjs`): time-of-day lighting and shadows, three altitude layers, bomb craters, boss fight → victory → save, boarding mini-game, tanker refuelling, supply drops, colour-blind markers, defeat reasons, save schema.
4. *E2E regions* (`regions.mjs`): every non-home mission (home + Expedition, 48 in total) starts and runs through its whole script with no console errors.
5b. *E2E peaceful flights* (`peace.mjs`): map/unlock chain, no foes, passenger boarding.
5. *E2E expedition* (`expedition.mjs`): lock/unlock chain, World/Expedition switch, finale message, and each new boss spawns, fights and can be defeated.

CI (`.github/workflows/deploy.yml`) runs unit + build + all e2e before deploying `gh-pages`; a failing test blocks the deploy.

**Regression catalogue (bugs found in play, each now covered by a test).**

| ID | Bug | Root cause | Guard |
|---|---|---|---|
| R1 | After finishing a mission, the next one failed with "Objectives not met" after ~18 s and the balloon exploded | Phaser re-uses the same scene object; `distance` and `checkpoint` were not reset in `create()` | `gameplay.mjs`: *second mission starts at distance 0 without a stale checkpoint* |
| R2 | "Resume at checkpoint" failed instantly ("Time: 0 s") | A checkpoint recorded past the mission end was accepted | `gameplay.mjs`: *a bogus checkpoint does not end the mission instantly* |
| R3 | Defeat screen gave no reason | Cause of death was not tracked | `gameplay.mjs`: *defeat screen names the cause of the burst* |
| R4 | Burst within seconds of starting a mission | No safe start window | 3 s grace (no enemy fire, invulnerability); covered by the second-mission test |
| R5 | Boss/boarding e2e timing flakes on slow CI runners | Fixed short waits | Tests poll with `waitForFunction` and 30 s timeouts |
| R7 | Scripted single spawns ignored their `x` (villages, safe zones, rings landed at random positions) | `form` defaulted to `rand` when `n = 1` | `weather.mjs`: storm cell/gust placement; `runner.ts` honours numeric `x` |
| R8 | Weakened pirates exploded on contact before they could be boarded | Ramming dealt 3 damage to any destructible foe | `gameplay.mjs`: *ramming a weakened pirate does not kill it*; boardable ships are bumped, never rammed |
| R9 | After finishing a region, clicking the next region's pin seemed to do nothing | The mission list is below the map and stayed off-screen on short viewports | `peace.mjs`: *clicking a region pin scrolls its mission list into view* |
| R10 | Clicking a region pin did nothing until the mouse was moved onto the pin's new position | The generic pressed-button `transform: translateY(2px)` replaced the pin's centring transform, so it jumped on mouse-down | `peace.mjs`: *a pressed map pin stays under the cursor* |
| R6 | Stale build served from cache | Static hosting cache | Build id shown on the Home screen |

**Rule.** Every bug fixed from now on gets a regression test and a row in this table before it is merged.
