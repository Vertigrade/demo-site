# Troubleshooting: getting ORBITAL running

Run the doctor first — it reports the exact problem on your machine:

```sh
node scripts/setup-check.mjs
```

It checks Node version, dependencies, `.env`, PostgreSQL reachability, Docker, and the bundled assets, then prints the commands you still need. Exit code `1` means something must be fixed.

---

## 1. `Error: DATABASE_URL is required` / `Failed to collect page data for /api/expedition`

**This was a real defect in earlier builds of this project and is now fixed.** The database client used to throw at import time, so `npm run build` and `npm run dev` crashed whenever `.env` was missing.

Current behaviour: the client falls back to the documented local default `postgresql://postgres:postgres@127.0.0.1:5432/app_db` and never throws on import. If PostgreSQL is unavailable, the site still builds, starts, and runs — only optional cloud sync and `/api/health` report degradation:

- `GET /` → `200`
- `GET /api/health` → `503` with `{"ok":false,"database":"unavailable","hint":"…"}`
- cloud save → `503` `"Cloud storage unavailable. Your local save is safe."`

Exploration, movement, scanning, the journal, achievements, and local saves are browser-side and need no database.

**To use cloud saves:** start PostgreSQL, then create the table once.

```sh
docker compose up -d
npx drizzle-kit push
```

## 2. PostgreSQL is not reachable

- `docker compose up -d` — wait 5–10 seconds for the healthcheck, then `docker compose ps` should show `healthy`.
- If the container keeps restarting: `docker compose logs postgres`.
- Port `5432` already used by another Postgres? Change the published port in `docker-compose.yml` (for example `127.0.0.1:5433:5432`) and set `DATABASE_URL=postgresql://postgres:postgres@127.0.0.1:5433/app_db`.
- Prefer an existing database (Homebrew/`apt`/managed)? Skip Docker and set `DATABASE_URL` yourself. Remote providers usually need `?sslmode=require` in the URL.

## 3. Node.js version

Next.js 16 requires Node.js **20.9+**; Node **22 LTS** is recommended.

```sh
node -v        # must print v20.9 or newer
```

If it is older, install Node 22 LTS and then run `npm ci` again. The doctor reports this automatically.

## 4. `npm ci` fails

- `npm error EUSAGE`: `package-lock.json` and `package.json` disagree — run `npm install` instead, which regenerates the lockfile.
- Corporate proxy / registry blocked: configure npm (`npm config set proxy …`) or use `npm install --registry=https://registry.npmjs.org`.
- Never run `npm ci` inside `node_modules`; run it from the extracted `ORBITAL/` folder (the one containing `package.json`).

## 5. `.env` step fails on Windows

`cmd.exe` has no `cp`. Use either:

```powershell
Copy-Item .env.example .env
```

```cmd
copy .env.example .env
```

This step is now optional for local development — it only exists so you can point at a different database.

## 6. `EADDRINUSE: port 3000 already in use`

Something else is listening on 3000. Use another port:

```sh
npm run dev -- -p 3100      # development
npx next start -p 3100      # production
```

Find the blocking process: `lsof -i :3000` (macOS/Linux) or `netstat -ano | findstr :3000` (Windows). After changing the port, remember §6b: prefer `localhost:3100` in development.

Something else is listening on 3000. Use another port:

```sh
npm run dev -- -p 3100      # development
npx next start -p 3100      # production
```

Find the blocking process: `lsof -i :3000` (macOS/Linux) or `netstat -ano | findstr :3000` (Windows).

## 6b. The page loads but nothing is clickable (`npm run dev`)

**Symptom:** text and images appear, but clicking *Begin expedition*, *The mission*, or the speaker button does nothing, and the world never starts.

**Cause:** Next.js development servers block "cross-origin" dev resources by default. Opening the app through `http://127.0.0.1:3000` counts as a different origin from `localhost`, so the client runtime never loads and React never attaches event handlers. The HTML still renders, which makes it look like a styling problem rather than a hydration failure.

**Fix:** `next.config.ts` already sets `allowedDevOrigins: ['localhost', '127.0.0.1']`, which is the fix Next.js documents for this warning. If you removed it, restore that line and restart `npm run dev`. Alternatively open `http://localhost:3000` instead of `127.0.0.1`.

**Verify:** run `node scripts/setup-check.mjs`, or open the browser console — a `Blocked cross-origin request to Next.js dev resource` warning means the origin allow-list is missing. Production builds (`npm run build` / `npm run start`) are unaffected because they ship no dev resources.

This defect was present in earlier builds of this project and is fixed. It is separate from WebGL: an inert page shows content but ignores every click, while a WebGL failure shows the readable *accessible mission mode* message.

Related, now fixed: in development the character's animation cleanup invalidated mixer actions on StrictMode's double mount, so **entering the world could crash the canvas** with `Cannot set properties of undefined (setting '_cacheIndex')`. Cleanup now only stops playback and actions are resolved lazily. If you still see that message, you are running an older extraction — re-download and re-run `npm ci`.

## 7. Nothing renders, or the "accessible mission mode" message appears

The 3D world needs WebGL 2. If the renderer cannot start, ORBITAL deliberately falls back to a readable mission mode so scanning, research, journal, and saves keep working.

- Enable hardware acceleration in the browser (Chrome/Edge: `chrome://settings/system` → *Use graphics acceleration when available*, then restart).
- Update GPU drivers.
- Try a different browser. Headless and remote-desktop VMs often lack working WebGL.
- Lower the render cost in-app: **Settings → Graphics quality → Performance** (fewer particles, no shadows, no post-processing).
- The sandbox tests use software WebGL flags; a normal desktop browser with hardware acceleration gives the intended quality.

## 8. Audio is silent

Browsers block audio until you interact. Click the speaker button in the header — that gesture is what unlocks the Web Audio context. Then set **Settings → Master volume**. This is browser policy, not a bug.

## 9. Cloud save returns `503`

Either PostgreSQL is not running (see §2) or the table was never created (`npx drizzle-kit push`). Your local save is unaffected. Cloud synchronization is manual by design: **Mission control → Saves & downloads → Create cloud save**. Keep the returned recovery code private.

## 10. Scans start but never complete

The scanner only completes when the explorer is within range — 7 m, or 14 m with the spectral-array upgrade. If a scan stalls, you are too far away: press `E` again after approaching, or open **Map** and travel to the region. In accessible mission mode, the scanner completes without approach so the research archive remains usable.

## 11. Rebuilding the download

After editing source, regenerate the archive with `python3 scripts/package-project.py` (needs Python 3). It re-verifies required files and excludes secrets, caches, and screenshots. Python is not needed to install or run the website itself.

---

### Still failing?

Run this and read the tail of the output:

```sh
node scripts/setup-check.mjs
npm run build 2>&1 | tail -40
```

Report the doctor output plus the build tail. Do **not** delete `node_modules` or `.next` as a first step — it rarely helps and hides the real message.
