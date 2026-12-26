# ORBITAL — final validation record

Validation completed in the development sandbox on **2026-12-26, 08:36 UTC**. This record reports executed checks, not a promise of universal browser or hardware certification.

## Build and runtime

| Check | Observed result |
| --- | --- |
| `npx next typegen` | PASS; App Router types generated |
| `npm exec tsc -- --noEmit --pretty false` | PASS; no TypeScript errors |
| `npm run build` | PASS; optimized Next.js production build |
| `npm run lint` | PASS; only a documented, scoped Three.js scene-mutation lint exception |
| Managed production bootstrap/start | PASS |
| `/api/health` with local PostgreSQL | HTTP 200, `{"ok":true}` |
| Production dependency audit | 0 vulnerabilities |
| Full dependency audit | 4 moderate development-only advisories; 0 high or critical |

The remaining advisories are the Drizzle CLI's legacy `@esbuild-kit`/esbuild development tooling chain. It is not exposed by the application server. A breaking forced Drizzle downgrade was deliberately not used to hide the warning. The Node asset/test scripts emit a Three.js CommonJS deprecation notice; this is not a runtime build failure.

## Browser suite — 10 passed in one final combined run

Executed `npx playwright test`: **10 passed, 0 failed**, approximately 3.1 minutes.

1. Interactive arrival: actual ignition, frequency incoherence/coherence gating, transmission lock, descent, camera and real movement training, audio opt-in, no normal-path console/runtime errors.
2. Mobile: real Chromium touch events, captured joystick input, more than two metres of measured avatar displacement, touch orbit, responsive navigation and field journal access.
3. Profile safety and recovery: invalid JSON profile rejected without replacement; private server recovery code restores actual profile fields.
4. Unsupported WebGL: renderer failure is caught; readable mission mode still scans and opens verified research; specimen preview failure does not destroy the archive.
5. Corrupt local storage: invalid raw save is preserved and its recovery file can actually be downloaded.
6. Entry/navigation: desktop and mobile entry layouts, all five mission chapters, interactive five-region map and empty research state.
7. Full expedition: actual movement and all ten range-checked scans across all five regions; record persistence; journal save; correct glyph sequence; final report download; equipment purchase; actual PNG/profile downloads; ship inspection, cockpit ignition, launch, controlled flight and landing; cloud save; full progress after reload.
8. Cloud API: malformed payload rejection, authenticated create/read/update, rejection of missing credentials and verified updated data.
9. Asset paths: original GLB, WAV, image and local-font resources return successfully with nonempty data.
10. Cinematic quality: shadow/post-processing renderer, depth-of-field parameter, film filter, point pose, nonblank canvas pixels, genuine PNG download, no shader/runtime errors.

Keyboard tests wait for explicit client hydration. Movement checks assert actual live coordinates rather than assuming a frame rate. Touch testing uses Chrome DevTools touch events, not just a narrowed desktop viewport. Expected initialization errors in the deliberately disabled-WebGL test are caught and handled; they are not mislabeled as normal rendering failures.

## Deterministic systems — 7 passed

Executed `node --import tsx --test scripts/test-systems.ts`: **7 passed, 0 failed**.

- Ten unique specimens, paired correctly across five regions.
- All five chapters advance from actual discoveries; final contact remains gated.
- Profile version/range validation, unknown-identifier removal and duplicate normalization.
- Traversable A* route, spacecraft collision rejection and world bounds.
- Human-scale explorer and usable spacecraft bounds.
- Ten finite-data animation clips target actual articulated joints.
- Exported astronaut GLB has a valid binary header and really contains all ten clips.

## Visual and file-output inspection

Captured and inspected desktop 1440×900, mobile 390×844, real-time world, and a 1024×768 Cinematic photo output. Reviewed entry typography/composition, minimap sizing, terrain/vegetation, HUD responsiveness and the actual downloaded PNG. The photo contains the world and ORBITAL concept watermark, but no HTML interface panels. The Cinematic PNG export was approximately 744 KiB, not an empty placeholder.

## ZIP and clean extracted build

- Generated `public/downloads/ORBITAL-Complete-Project.zip` with one top-level **ORBITAL/** folder.
- Verified ZIP integrity and required source, dependency declarations, README, environment example, API routes, database schema, GLBs, embedded animations, PBR textures, WAVs, artwork, local fonts and font licenses.
- Verified exclusions: no actual `.env`, node_modules, .next, caches, screenshots, test artifacts or nested project ZIP.
- Extracted to a clean temporary **ORBITAL/** folder.
- Ran `npm ci` successfully: 458 packages installed from the declared lockfile.
- Copied the example environment, ran the included Drizzle configuration successfully, and confirmed the schema had no unexpected changes.
- Ran route generation, standalone TypeScript and production build successfully from the extracted source.
- Requested the source ZIP from the running application over HTTP: status 200, `application/zip`; downloaded bytes exactly matched the generated file.
- The external sandbox gateway requires an `e2b-traffic-access-token` supplied by the platform. Anonymous direct-host requests return 403 before reaching Next.js. Download through the authenticated preview's Mission control → Saves & downloads link. This is a hosting access restriction, not an unverified public-link claim.
- Application headers do not block cross-origin iframe embedding by the preview platform.
- Final validation/state documentation is added to the same verified application source; no application code changed after the clean extracted build.

## Re-verification after runnability fixes (same day, 2026-12-26)

The reported "cannot run the project" issue was reproduced, root-caused and fixed, then re-verified:

| Defect | Root cause | Fix | Evidence |
| --- | --- | --- | --- |
| `npm run build` / `npm run dev` crashed with `Error: DATABASE_URL is required` | The Drizzle pool threw at import time when `.env` was absent | Client falls back to the documented local default and never throws; PostgreSQL is optional | Fresh extraction with **no `.env`**: `npm run build` succeeded; with an unreachable database the page served `200`, `/api/health` returned `503` with guidance, cloud save returned `503` "Cloud storage unavailable. Your local save is safe." |
| `npm run dev` rendered markup but ignored every click | Next dev blocked "cross-origin" dev resources for origin `127.0.0.1`, so the client runtime never loaded | `allowedDevOrigins: ['localhost','127.0.0.1']` | Dev hydrates (`data-hydrated="true"`), dialogs open, mode switches |
| Canvas crashed on entering the world in development | `StrictMode` double-effects + `AnimationMixer.uncacheRoot()` invalidated memoized actions → `Cannot set properties of undefined (setting '_cacheIndex')` | Cleanup stops playback only; actions resolved lazily and re-registered | Entered world, moved, scanned, cancelled: zero page errors, zero animation failures |
| Pressing straight into a rock gave zero movement; joystick dropped gestures | Axis-only collision resolution and reliance on pointer capture | Obstacle slide-around with perpendicular fallback; joystick tracks its active pointer on `window` | Full 10-test suite passes against the dev server; measured avatar displacement asserted from live coordinates |

**Full 10-test Playwright suite: 10 passed, 0 failed**, executed against `npm run dev` rather than only a production server, so the path users actually run is covered. Zero page errors on the normal path.

**Fresh-extraction runnability proof (no `.env`, no database):** `npm ci` → 458 packages; `npm run build` succeeded; `npm run dev` hydrated, loaded the real-time world, rendered a canvas, and registered keyboard movement with zero console or page errors.

`node scripts/setup-check.mjs` reports Node, dependencies, `.env`, database reachability, Docker and asset presence, and exits `1` when something must be fixed. `docs/TROUBLESHOOTING.md` documents all of the above with commands.

## Scope not claimed

No actual RTX laptop benchmark, physical iOS/Android device lab, Safari/Firefox certification, comprehensive screen-reader spatial equivalence, film-quality Blender production, orchestral recording, full triangle-mesh physics or orbital simulator is claimed. The exact practical adaptations of every requested phase are in `FEATURE-MATRIX.md` and `KNOWN-LIMITATIONS.md`.
