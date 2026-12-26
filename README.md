# ORBITAL
## Beyond Earth. Beyond Imagination.

An original, fictional 3D first-contact expedition and portfolio concept for **VERTIGRADE** built with Next.js, React Three Fiber, and Three.js. ORBITAL is not a space agency, real mission, or commercial client project.

**Live Demo:** https://vertigrade.github.io/demo-site/

> **Note:** Cloud save (PostgreSQL synchronization) is **disabled in this live demo** because GitHub Pages hosts static files only. All 3D exploration, scanning, journal entries, achievements, and browser-based local saves (including JSON export/import) work fully without a server.

The ZIP extracts into a single `ORBITAL/` folder. It contains the runnable application, original procedural model sources and exported animated GLBs, generated PBR textures, original audio previews, cinematic artwork, local fonts and their licenses, PostgreSQL schema, browser tests, and this documentation. It does **not** contain dependencies, build caches, secrets, or the ZIP itself.

## Requirements

- Node.js **22 LTS** and npm 10 or newer.
- PostgreSQL 16+, or Docker with Docker Compose.
- A modern WebGL 2 browser for real-time 3D. Chromium is used for the automated tests. A readable mission-mode fallback is provided if WebGL fails.
- No paid assets, API keys, external media CDN, or account is required.

## Install and run

From the extracted `ORBITAL` folder:

```sh
node scripts/setup-check.mjs   # diagnoses Node, dependencies, database and assets
npm ci
npm run dev
```

Open **http://localhost:3000**. That is enough to explore: the world, scanning, journal, achievements and local saves all run in the browser with **no database required**.

PostgreSQL is only needed for optional manual cloud saves and `/api/health`. Without it the app still builds and starts; those two endpoints return a clear degraded response instead of failing. To enable cloud saves:

```sh
docker compose up -d      # bundled PostgreSQL (or set DATABASE_URL yourself)
npx drizzle-kit push      # creates the cloud-save table once
```

`cp .env.example .env` (Windows: `Copy-Item .env.example .env`) is optional and only used to point at a different database. When no `DATABASE_URL` is set, the documented local default `postgresql://postgres:postgres@127.0.0.1:5432/app_db` is used. The Docker container publishes only on loopback, and the example password is for local development only — replace it for any real deployment.

If something does not start, read **`docs/TROUBLESHOOTING.md`**. It covers the missing-`.env` build error, unreachable PostgreSQL, Node version, port conflicts, WebGL fallback, silent audio, and `503` cloud saves.

## Production

```sh
npx next typegen
npm exec tsc -- --noEmit --pretty false
npm run build
npm run start
```

Set `DATABASE_URL` in your hosting environment and apply the schema before using cloud synchronization. Set `NEXT_PUBLIC_APP_URL` to the public HTTPS origin for correct social metadata. Keep database credentials server-side. For production releases use reviewed migrations instead of applying an unreviewed schema push to valuable data.

The platform preview uses its own managed start command and `/api/health` readiness check.

## The experience

- **Cinematic entry:** original key art, ORBITAL identity, destination cards, responsive navigation, and scroll-to-enter interaction.
- **Interactive arrival:** wake Pathfinder, tune an actual frequency control, lock the coherent signal, then descend. The sequence is skippable.
- **One connected world:** the landing site, a luminous forest, resonance caverns, mirror sea, and ancient array share one traversable terrain. Walk between them or use the map.
- **Character and camera:** camera-relative WASD / arrows, Shift running, double-click A* pathfinding, rock/ship collision, smooth follow, orbit, zoom, touch movement, and an articulated astronaut with ten embedded, cross-faded animation clips.
- **Scientific progression:** ten discoverable specimens, range-checked approach-and-scan, 32 simulated spectral acquisition passes, actual records, research credits, five linked chapters, optional objectives, seven achievements, ranks, and persistent upgrades.
- **Living ecology:** procedural wind-driven ferns, veilwood trees, moving and reactive creatures, PBR basalt, animated water, a panoramic star field, bioluminescent weather, and a persistent planetary awakening.
- **Pathfinder:** inspect the airframe, wings, and engines; enter a 3D panoramic cockpit; look around and move within the cabin; activate engines; launch; navigate bounded low-altitude flight; choose a landing region.
- **Research:** rotatable 3D specimens, taxonomy, full-text search, category filters, field analysis, original user-written journal entries, delete controls, and progressively unlocked mystery records.
- **First contact:** solve the three-glyph sequence using the actual research clues, trigger the planetary response, receive the final transmission, and download an expedition report. Free exploration remains available afterward.
- **Photo mode:** orbit and pan, physical focal length, exposure, focus distance, cinematic-quality depth of field, lighting, filters, poses, and actual full-resolution PNG capture and download without HTML interface panels.
- **Saves:** validated versioned local persistence, malformed-save preservation, portable JSON import/export, optional PostgreSQL cloud copy, and private recovery codes.
- **Comfort:** master/music/effects levels, opt-in audio, camera sensitivity, orbit inversion, reduced motion, subtitles, readable interface, and adaptive/performance/cinematic graphics.

Scientific readouts, planetary data, species, and transmissions are **fictional simulations**, not real observations.

## Controls

| Action | Input |
| --- | --- |
| Move | WASD or arrows; touch joystick |
| Run | Shift |
| Orbit | Left drag / one-finger drag |
| Zoom | Wheel / pinch |
| Walk to a destination | Double-click clear terrain |
| Scan nearest unknown / cancel scan | E |
| Map | M |
| Research | R |
| Photo mode | P |
| Help / orientation | H or ? |
| Close interface | Escape |
| Photo camera pan | Right drag |
| Controlled flight | WASD / arrows / joystick |
| Flight altitude | Q / E |
| Cockpit | Drag to look; WASD to move within the cabin |

On mobile, the menu contains every major destination and the controls manual. To start immediately, select **Begin expedition**, then **Let's explore** or **Try your first scan**.

## Save, restore, and privacy

The local key is `orbital-expedition-v1`. Only the profile and cloud credentials persist; transient camera, scanner, and interface states do not. New sessions start at the landing site with progress intact.

Imports are checked with Zod; unknown specimen/reward identifiers and duplicates are removed. Invalid imports do not replace existing data. An unreadable or incompatible local save is preserved as `orbital-expedition-recovery`; download it from **Mission control → Saves & downloads → Export recovered save copy**. Restore a valid exported version-1 profile to recover playable progress. If browser storage is blocked, the UI explains that the session is temporary and profile export is still available.

Cloud saves are **manual**, not continuous multiplayer synchronization. Creation returns a random profile ID and private bearer recovery key; only a one-way hash of that key is stored server-side. Reads and updates require the key. Copy the complete recovery code somewhere private. Anyone with that code can control the corresponding save. Cloud restore/import replaces the current local profile, so export a backup first. No email, cookies, tracking analytics, or external account is used.

This anonymous recovery-key design is suitable for a portfolio concept, not a replacement for a production identity provider, account recovery service, or multi-user authorization platform. The in-memory rate limiter should be replaced with a shared store for multi-instance hosting.

## Project structure

```text
src/app/                     App Router page, metadata, global design system
src/app/api/expedition/      Validated create/read/update cloud profile API
src/app/api/health/          PostgreSQL readiness endpoint
src/components/             Entry, HUD, arrival, application orchestration
src/components/panels/      Missions, map, research, settings, saves, photo, story
src/components/world/       Scene, character, camera, terrain, atmosphere, navigation
src/lib/                    Data, model factories, clips, audio, saves, validation
src/db/                     Drizzle PostgreSQL client and schema
public/models/              Four original GLBs; astronaut includes ten clips
public/textures/            Original seamless basalt PBR maps
public/images/              Original AI-assisted key art and sky panorama
public/audio/               Original synthesized WAV previews
public/fonts/               Locally served fonts; no font-network dependency
public/licenses/            SIL Open Font License notices
scripts/                    Reproducible asset generation and packaging
 tests/                     Playwright interaction and API tests
 docs/                      Feature mapping, limitations, validation records
```

## Rebuild original procedural assets

```sh
npx tsx scripts/build-assets.ts
npx tsx scripts/build-textures.ts
```

The GLB exporter includes a Node-compatible FileReader adapter. It exports the astronaut, Pathfinder, glasswing, and memory spire. Geometry, materials, animation clips, and PNG generation are provided as editable source. Artwork and font files are already included; no image-generation service is required to install or run the project.

## Tests

The delivery validation record is in **`docs/VALIDATION.md`**: ten passing browser scenarios, seven passing system tests, clean extracted installation/build, and an actual HTTP-verified source ZIP. Scope and physical-device limits are stated explicitly.

With the production preview already running, or allowing Playwright to start the development server:

```sh
npx playwright install --with-deps chromium
npx playwright test
node --import tsx --test scripts/test-systems.ts
```

The suite tests navigation, responsive entry, the entire ten-scan campaign and final puzzle, actual journal persistence, equipment purchase, cockpit ignition and flight, PNG/report/profile downloads, cloud authorization and updates, resource paths, interactive arrival, real Chromium touch joystick/camera gestures, and import/recovery behavior. Tests use software WebGL flags in this sandbox. This is automated Chromium coverage, not a claim of hardware testing on every mobile device or browser.

## Download/repackage

```sh
python3 scripts/package-project.py
```

The output is `public/downloads/ORBITAL-Complete-Project.zip`. The packaging tool verifies required entries and creates one top-level `ORBITAL/` directory. The app exposes the ZIP in **Mission control → Saves & downloads → Download complete project**. On the secured platform preview, use that in-app link: the external sandbox gateway requires its platform traffic token, so anonymous requests to the raw preview hostname return 403. This restriction is outside the application; local installations do not require a sandbox token. Generated downloads, dependencies, actual `.env` files, screenshots, and build caches are excluded.

## Practical production limits — please read

See `docs/FEATURE-MATRIX.md` and `docs/KNOWN-LIMITATIONS.md` for the precise adaptation of all 55 requested phases.

Most importantly: the entry image is cinematic key art, while the explorable world is actual, lighter-weight procedural WebGL. The original articulated GLBs and clips were generated with Three.js, **not Blender**; this package does not pretend to include sculpted film-quality Blender assets, motion capture, facial animation, or simulated suit cloth. The music is original generative synthesis, not a recorded orchestra. Collision and flight are deliberately bounded exploration systems, not a complete physics or spacecraft simulator. These are explicit production choices, not hidden placeholder interactions.

Code and original procedural assets: MIT. Bundled fonts: SIL OFL; see `public/licenses`. See `ASSET-LICENSES.md` before redistributing artwork or making commercial brand claims.
