# ORBITAL technical architecture

## Rendering and transitions

`OrbitalExperience` is a client-side expedition shell rendered by the App Router page. The entry is immediate local key art and HTML, while `world/scene.tsx` is lazy-loaded with SSR disabled only when needed. One Fiber Canvas owns the connected surface, character, ship, cockpit, flight and photo renderer. The arrival uses a separate Canvas key and its own space/planet camera. The store resets readiness when starting a fresh scene; a two-frame readiness gate follows actual loader completion.

`environment.tsx` owns terrain, deterministic rocks, instanced wind-driven ferns, biome structures, water and selectable organisms. `atmosphere.tsx` owns the local sky, PMREM environment, HRTF listener and story-dependent biological lighting. Performance mode reduces instance/particle/rock detail and DPR, disables shadows and omits post-processing. Cinematic mode enables shadows, restrained bloom and optional photo DOF. Auto mode detects small/weaker devices and can degrade after sustained frame-rate decline.

All media is local. Three's loader provides real resource counts. Asset/renderer errors lead to retry controls and a readable 2D mission mode. No loading percentage is invented.

## Character, animation and navigation

`models.ts` is the editable original hard-surface/biology factory library. `build-assets.ts` exports actual GLBs, including ten quaternion/scale animation clips from `character-animations.ts`. `character.tsx` uses AnimationMixer actions with fades, camera-relative movement, contextual head targeting, scanning, pointing, interaction, discovery reaction and photo poses.

`navigation.ts` provides deterministic collision circles and A* routing on a two-metre grid. A path is requested only when a destination changes; the frame loop follows its waypoints. Manual movement cancels autopilot. Character movement slides along rejected axes. Camera controls retain independent orbit/zoom while applying character displacement, with ground/rock safety. The cockpit has its own bounded drag-look/cabin movement. Flight is intentionally bounded to the expedition area and altitude.

## Game and scientific state

The Zustand store separates persistent profile state from transient scene/interface state. Authored `orbital-data.ts` defines five regions, ten specimens, five campaign chapters, upgrades and achievements. Scan requests choose the nearest unknown local specimen and set a reachable approach target when out of range. The scanner acquires 32 authored-fiction spectral samples only after the explorer is within effective range. Completed acquisitions create actual research records and credits; chapter/achievement/rank conditions are derived from these records.

The mystery archive unlocks correlations at actual discovery thresholds. All ten signatures are required before the array accepts its three-glyph puzzle. Correct input sets a persisted awakening flag, changes the world lighting/ecology and unlocks the transmission/report. Nothing locks the visitor out of exploration afterward.

## Persistence, validation and server API

`profile.ts` defines the Zod version-1 schema and normalization rules. Local rehydration validates first. Invalid/incompatible data is preserved separately before starting a fresh playable profile. JSON export/import is actual file I/O through browser Blob/File APIs; invalid imports cannot overwrite current progress.

Cloud API routes use the configured Drizzle `db` client exclusively:

- `POST /api/expedition`: validate profile, generate a profile ID and random private key, store a one-way key hash and JSONB profile, return the ID/key once.
- `GET /api/expedition/:id`: require matching bearer key and return the profile with no-store headers.
- `PUT /api/expedition/:id`: require the same key, validate payload, then update JSONB and timestamp.
- `GET /api/health`: database readiness check.

The cloud ID and private key stay in the local profile credential store and are never included in public URLs or ordinary profile exports. Manual synchronization is explicit. Rate limiting is in-memory and must be upgraded for multi-instance production deployment. No real credentials are shipped in the archive.

## Audio and capture

Web Audio starts only through interaction. Independent music/effects gains feed the master gain. Biome transitions retune the generative ambient layers. UI/suit tones are non-positional. Footsteps and creature calls use HRTF panners at world positions, with a camera-updated audio listener and distance attenuation.

Photo mode uses the actual perspective camera and renderer exposure. DOF is a real post-processing effect in Cinematic quality. Browser capture reads the preserved WebGL canvas, applies the selected color filter in a clean 2D output canvas, adds the ORBITAL concept watermark, exports PNG and starts a real download. HTML HUD, labels and dialogs are not captured.

## Interface and accessibility

Semantic controls, visible focus styles, labelled fields, keyboard shortcuts, modal focus traps, Escape dismissal, opt-in audio, reduced-motion preference detection and readable UI support the visual experience. Touch movement uses actual pointer capture and normalised joystick vectors. The responsive navigation exposes all destinations rather than hiding functionality on small screens. Essential campaign text, research and save systems remain readable independently of 3D.

## Distribution

The Python packaging script creates one ZIP rooted at `ORBITAL/`, verifies essential source/assets/declarations, checks archive integrity, and excludes actual environment files, node_modules, .next, test artifacts, generated downloads and caches. A clean extracted `npm ci`, type generation, TypeScript and production build are performed before delivery. See the final validation record for observed results, not assumed claims.
