# ORBITAL delivery state

## Status

The runnable, fullstack ORBITAL portfolio concept is implemented, production-build validated, browser tested and packaged. All 55 requested phases are mapped explicitly in `docs/FEATURE-MATRIX.md`, including practical adaptations. This is not a false claim that Blender/mocap/orchestral/simulation-grade studio production occurred.

## Completed systems

Cinematic branded entry; interactive skippable arrival; one connected five-region WebGL world; original articulated animated GLBs; third-person movement/orbit/zoom; A* point destinations; touch joystick and orbit; ten scientific discoveries; five chapters; actual research/journal and mystery records; array puzzle and final transmission/report; reactive biology/weather; ship inspection, 3D cockpit, ignition, controlled flight and landing; achievements/ranks and working upgrades; original adaptive/spatial Web Audio; full PNG photo mode including Cinematic DOF; accessibility/settings; validated local saves, corrupt-save preservation, JSON portability and private PostgreSQL cloud recovery; WebGL/preview fallbacks; source ZIP.

## Verified results

- Next route type generation: passed.
- Standalone TypeScript: passed.
- Production build: passed.
- ESLint: passed with a scoped, documented imperative Three.js mutation exception.
- Managed server and PostgreSQL health check: passed.
- Final combined Playwright run: 10 passed, 0 failed.
- Deterministic system tests: 7 passed, 0 failed.
- Production dependency audit: 0 vulnerabilities.
- Full dependency audit: 4 moderate development-only Drizzle tooling advisories; no high or critical.
- Original asset paths and actual PNG/report/profile downloads: verified.
- ZIP integrity, required entries, real HTTP download: verified.
- Clean extracted npm install, schema configuration, type generation, TypeScript and production build: passed.
- **Fixed a real onboarding defect:** a fresh extraction without `.env` previously failed `npm run build` and `npm run dev` with `Error: DATABASE_URL is required`. The database client no longer throws at import; it falls back to the documented local default, and PostgreSQL is now genuinely optional. Verified from a clean extraction: build succeeds with no `.env`, the site serves `200`, and with an unreachable database `/api/health` returns `503` with guidance while cloud saves return `"Cloud storage unavailable. Your local save is safe."` instead of crashing. `node scripts/setup-check.mjs` now diagnoses Node, dependencies, `.env`, database reachability, Docker and assets; `docs/TROUBLESHOOTING.md` documents the remaining causes.

**Two further defects were found by re-testing against `npm run dev` (the path users actually run), then fixed:**

1. **Inert development page.** Next.js dev servers block "cross-origin" dev resources, so opening the app via `http://127.0.0.1:3000` rendered markup with no event handlers — clicking anything did nothing. Fixed with `allowedDevOrigins: ['localhost', '127.0.0.1']` in `next.config.ts`; verified that dev now hydrates, opens dialogs and switches modes. Production was never affected because it ships no dev resources.
2. **Canvas crash in development.** `React.StrictMode` runs effects twice in development, and the character cleanup called `AnimationMixer.uncacheRoot()`, invalidating memoized `AnimationAction`s. The next transition threw `Cannot set properties of undefined (setting '_cacheIndex')` and killed the render loop. Fixed by stopping playback without uncaching and resolving actions lazily so a discarded action is re-registered; verified no animation failures after entering the world, moving, scanning and cancelling.
3. **Dead-end movement and unreliable joystick.** Pressing straight into a rock produced zero movement with no feedback, and the joystick depended on pointer capture, which some mobile browsers and synthetic input drop silently. Movement now slides around obstacles (with a perpendicular fallback) and the joystick tracks its active pointer on `window`; the full 10-test suite passes against the dev server.

## Distribution

`public/downloads/ORBITAL-Complete-Project.zip` extracts to `ORBITAL/`.

The website also exposes it under **Mission control → Saves & downloads → Download complete project**. Use the authenticated platform preview: the raw sandbox hostname requires the platform traffic token and rejects anonymous direct requests before reaching the application. Use `python3 scripts/package-project.py` to regenerate after editing the source. No secrets, dependencies, build caches, debug files or nested ZIPs belong in the distribution.

## Known production differences / exact next task

See `docs/KNOWN-LIMITATIONS.md`. Original model geometry is procedural and articulated, not a sculpted Blender skinned-suit production. Music is synthesized, not recorded orchestral audio. Physics and flight are intentionally bounded; broad physical-device/browser certification is not claimed.

For a larger art-production continuation, the exact next task is to replace the original procedural astronaut and spacecraft with optimized Blender-authored GLBs while preserving/adapting the named animation contract in `character.tsx` and `character-animations.ts`. Then extend precise scene collision and run a real multi-device performance/accessibility matrix. Existing campaign, research, saves, interfaces and rendering architecture should be preserved rather than restarted.

No known blocking type, import, production-build or tested-interaction errors remain at delivery. No autonomous background worker or future unattended continuation is promised.
