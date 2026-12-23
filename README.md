# Suncrest Grand Prix

[![make.fun competition](https://make.fun/badge/best-kart-racer-game-20261222-1600.svg)](https://make.fun/bounty/best-kart-racer-game-20261222-1600)
[![Rank](https://make.fun/badge/best-kart-racer-game-20261222-1600/clytjpgemini/suncrest-gp-mf/rank.svg)](https://make.fun/bounty/best-kart-racer-game-20261222-1600)
[![Reward](https://make.fun/badge/best-kart-racer-game-20261222-1600/clytjpgemini/suncrest-gp-mf/reward.svg)](https://make.fun/bounty/best-kart-racer-game-20261222-1600)

Original **true-3D WebGL2** arcade kart racer built with zero external dependencies and zero build step for the make.fun competition [`best-kart-racer-game-20261222-1600`](https://make.fun/bounty/best-kart-racer-game-20261222-1600).

## Highlights

- **3 Landmark-Rich 3D Circuits** with real diverging elevated shortcut bridges:
  1. **Suncrest Viaduct** — sunlit Mediterranean bay, Roman stone viaduct, striped coastal lighthouse, villas, sailboats, and the chevron-lit **Cove Pier Shortcut**.
  2. **Saffron Gorge** — golden-hour terracotta canyon, layered sandstone mesas, natural stone arch, saguaro cacti, and the **Canyon Trestle Shortcut**.
  3. **Lantern Quay** — cobalt-violet twilight harbor, amber paper lantern garlands reflecting on dark bay water, lit cafes, and the **Lantern Boardwalk Shortcut**.
- **8 Color-Coded Glossy 3D Karts** (`Vega`, `Kora`, `Bram`, `Nyx`, `Taro`, `Sora`, `Lio`, `Mina`) with multi-part sculpted chassis, dual chrome exhausts, rotating/turning front wheels, visored helmets, fluttering scarves, and grounded contact shadows.
- **Hop-and-Drift 3-Tier Mini-Turbos** (`Cyan` -> `Gold` -> `Magenta`) with dual rubber skid trails, glowing 4-point star drift sparks, plasma exhaust boost flames, radial speed lines, and dynamic FOV chase camera.
- **Comeback-Weighted Items & Pre-Hit Telegraphs**: `Turbo Surge`, `Pulse Disc` (homing projectile with curved energy trail + pulsing red-gold lock-on ring + HUD `⚠ LOCK-ON!`), `Tar Slick` (oil puddle with yellow/black warning halo), `Aegis Dome` (blocks 1 hit), and `Overdrive Bolt`.
- **Exact Single-Spin Hit** (`applySingleSpinHit`) rotating 360° once with orbiting golden dizzy stars and expanding shockwave ring.
- **Offline Procedural Web Audio** synth (`ProceduralAudio`) and full keyboard + mouse controls.

## Controls

| Key / Input | Action |
|---|---|
| `WASD` / `Arrow Keys` | Drive & Steer |
| `Space` / `Shift` | Hop & Drift (3-tier Mini-Turbo) |
| `E` / `Enter` / `Click` | Use Item |
| `Right Mouse Hold` | Mouse Steering |
| `1` / `2` / `3` | Quick-Switch Circuit |
| `P` / `R` / `M` | Pause / Restart / Mute |

## Screenshots

| Cover Race (`Suncrest Viaduct`) | Starting Grid (8 Karts) |
|---|---|
| ![Cover Race](screenshots/01-cover-race.jpg) | ![Starting Grid](screenshots/02-starting-grid.jpg) |

| Shortcut, Items & Spin-Hit (`Saffron Gorge`) | Twilight Victory (`Lantern Quay`) |
|---|---|
| ![Items & Shortcut](screenshots/03-items-drift-shortcut.jpg) | ![Victory Finish](screenshots/04-finish-victory.jpg) |

## Architecture (`game/src/`)

Clean 12-module ES architecture (`index.html`, `styles.css`, and 12 single-responsibility modules under `140 KB` total):

- `main.js` — `SuncrestGame`, fixed-timestep simulation loop, race/screen state machine
- `tracks.js` — `CIRCUITS`, 3D spline builder, elevation/banking, shortcut branches, surface queries
- `physics.js` — `createKartState`, `stepKartPhysics`, `updateDriftMiniTurbo`, `applySingleSpinHit`, `resolveKartCollisions`
- `items.js` — `COMEBACK_ITEMS`, `rollComebackItem`, `spawnItemProjectile`, `updateProjectilesAndHazards`, `triggerShieldBlock`
- `ai.js` — `RACER_ROSTER`, `computeAiControl`, `chooseRacingLineTarget`, `decideShortcutEntry`, `decideItemUse`
- `camera.js` — `ChaseCamera`, `updateChaseCamera`, `computeViewProjection`
- `gl.js` — `createWebGL2Context`, `compileShaderProgram`, `createMeshBuffers`, `createProceduralTextures`
- `meshes.js` — `buildTrackMesh`, `buildShortcutBridgeMesh`, `buildKartMesh`, `buildGantryMesh`, `buildSceneryMeshes`, `buildItemBoxMesh`
- `renderer.js` — `SceneRenderer`, `renderWorld3D`, `renderKartsAndShadows`, `renderItemsAndTelegraphs`, `renderParticlesAndConfetti`
- `hud.js` — `HudRenderer`, `drawRaceHud`, `drawThreatTelegraph`, `drawMinimapWithShortcut`, `drawCountdownOverlay`, `drawVictoryStandings`
- `input.js` — `InputController`, `bindKeyboardAndMouse`, `readPlayerControls`
- `audio.js` — `ProceduralAudio`, `updateEngineSynth`, `playDriftSpark`, `playBoostBurst`, `playLockOnWarning`, `playSingleSpinHit`, `playFinishFanfare`

## Run Locally & Build Dossier

```bash
node serve.ts                                  # Play at http://127.0.0.1:8080
MAKEFUN_OUTPUT_DIR=out node main.ts            # Deterministic dossier builder (Node 22 stdlib only)
```

MIT Licensed — see [LICENSE](LICENSE).
