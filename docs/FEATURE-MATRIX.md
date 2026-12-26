# ORBITAL — 55-phase implementation and adaptation record

This document distinguishes a working feature from a film-production asset requirement. **Implemented** means a concrete system exists in source. **Adapted** means a functional, explicitly bounded alternative is supplied. Browser test results are recorded separately; a listed feature is not a claim that every possible device was tested.

| Phase | Delivery |
| --- | --- |
| 01 Identity | Implemented: ORBITAL, tagline, original orbital mark, VERTIGRADE concept credit, explicit fiction labels. |
| 02 Visual direction | Implemented: deep navy, icy blue, silver, restrained cyan, emerald and violet; cinematic artwork, fog, emissive biology, PBR materials and bloom in Cinematic mode. |
| 03 Immersive site | Implemented/adapted: connected real-time terrain, spacecraft, cockpit, flight, holographic archive and arrival. Entry screen is clearly an art-directed portal using key art rather than falsely presenting the image as a real-time render. |
| 04 Hero | Implemented: original cinematic astronaut-and-spacecraft arrival composition; real articulated astronaut and interactive spacecraft in exploration. |
| 05 Camera | Implemented: orbit, zoom, damping, camera-relative movement, touch controls, bounds, terrain/rock avoidance. Full triangle-accurate collision is not supplied. |
| 06 Astronaut | Adapted: original human-proportioned articulated white/silver explorer, reflective visor, illuminated equipment and life support. Procedural meshes, not a hand-sculpted Blender character. |
| 07 Spacecraft | Implemented/adapted: original white/silver GLB with wings, hull, engines, landing gear, illuminated drives and selectable components. Procedural asset, not a Blender sculpture. |
| 08 Planet | Implemented: continuous terrain, PBR basalt, ferns, luminous trees, minerals, particles, fog, reflective water and sky dome. |
| 09 Night | Implemented: permanent deep-night art direction with blue rim light, restrained reflections and signature vegetation. |
| 10 Animations | Implemented/adapted: ten reusable quaternion animation clips embedded in the astronaut GLB and cross-faded with AnimationMixer. Idle/breathing, walk, run, scan, point, interact, reaction, salute, look-around and turn. Rigid-part articulated rig, no skinned suit deformation or mocap. |
| 11 Exploration | Implemented: unrestricted walking, map travel, optional side objectives, scientific scans, story reveals, environmental glyph puzzle and free exploration after completion. |
| 12 Navigation | Implemented/adapted: scroll-to-enter, destination cards, map beacons, smooth camera travel, shortcuts, revisits. Scroll is reserved for zoom inside the world instead of forcing a long scroll-rail camera. |
| 13 Mission | Implemented: investigate an unexplained biological signal and make first contact with a living world. |
| 14 Regions | Implemented: landing site, luminous forest, resonance caverns, mirror sea, ancient array on one traversable map. |
| 15 Landscape | Implemented/adapted: region-specific vegetation, basalt arches/crystals, water, spires, ecology and color. Cave is an open procedural cavern environment; ocean is shallow exploration, not diving. |
| 16 Ship interaction | Implemented: orbit, zoom, component focusing, technical information, ignition, cockpit entry, launch and bounded flight. |
| 17 Character interaction | Implemented: target head tracking, scanning and pointing, discovery reactions, contextual ship interaction and photo poses. |
| 18 Hybrid interface | Implemented: world HUD, scientific glass panels, cinematic mission/arrival typography and cockpit console. |
| 19 Type | Implemented: locally hosted Space Grotesk display, Manrope UI, IBM Plex Mono telemetry. Font licenses included. |
| 20 Audio | Implemented/adapted: original Web Audio score/drone layers, changing biome harmonies, footsteps, creature calls, suit scan tones, drive effects and separate levels. Original synthesis rather than a recorded orchestral score. |
| 21 Arrival | Implemented/adapted: real-time deep space, ship/planet reveal, ignition, tunable signal, descent camera and transition to surface; skip available. Atmospheric entry is a short stylized sequence, not a fluid simulation. |
| 22 Loading | Implemented: actual Three.js loader resource counts and progress, renderer startup state, errors, retry and graceful WebGL fallback. No invented loading percentage. |
| 23 Mobile | Implemented: responsive HUD/panels, actual touch joystick, orbit/pinch, adaptive DPR/particles/geometry/shadows/effects and accessible mission fallback. Real Chromium touch emulation is tested; physical device matrix is not claimed. |
| 24 Structure | Implemented: introduction, mission, planet, ship, alien life, research and final transmission are accessible through a connected expedition shell and shared state. |
| 25 Ecosystem | Implemented/adapted: vegetation, glasswing, lantern drifter, deep listener, behavior affected by discoveries and detailed scan profiles. Microscopic life is described within scientific records, not a separate microscope simulator. |
| 26 Discovery | Implemented: selection, approach, range, spectral acquisition, research records, credits, clues, chapter updates and puzzle unlock. |
| 27 Living intelligence | Implemented: progressive correlations across biological/mineral records, responsive ecology, array puzzle, persistent awakening and final revelation. |
| 28 Five chapters | Implemented: five individually accessible regions with paired scientific objectives and a linked, progressively revealed narrative. |
| 29 HUD | Implemented: live minimap/player position, visited regions, coordinates, mission tracker, research balance, scanner acquisition, location-dependent atmosphere and notifications. Scientific readings are fictional regional values. |
| 30 Palette | Implemented consistently in world lighting, materials, marks, typography, cockpit and archive. |
| 31 Brand | Implemented: original SVG orbital symbol, wordmark, explorer profile insignia, scientific/spacecraft interface branding and photo watermark. Model markings are simplified geometric insignia. |
| 32 Third-person camera | Implemented: smoothed following with independent orbit, zoom, movement compatibility, region transitions and safety constraints. |
| 33 Movement | Implemented: camera-relative WASD/arrows, Shift sprint, touch joystick, double-click A* route finding and obstacle rejection. No heavy physics-engine dependency. |
| 34 Mystery | Implemented: biome records reveal the same hidden network from different directions; sequence is discovered through observations rather than a locked linear slideshow. |
| 35 Responsiveness | Implemented: wind animation, emissive pulses, observer-aware creatures, discovery-dependent behavior and awakening-driven biological lighting. |
| 36 Rendering | Implemented/adapted: physically based hard-surface materials combined with stylized biology; PMREM reflection environment, PBR textures, restrained post-processing. Film-quality asset parity with the entry art is not claimed. |
| 37 Asset pipeline | Adapted transparently: editable Three.js factories and clip source export original GLB files; deterministic seamless PNG PBR generator; locally licensed fonts. Blender is not available here, so no fake .blend files are included. Small original assets avoid a mandatory compression decoder/CDN. |
| 38 Architecture | Implemented: App Router, TypeScript, Fiber/Drei/Three, modular scene/character/camera/environment, Zustand, Zod, Web Audio, PostgreSQL/Drizzle and isolated API routes. |
| 39 Interactive opening | Implemented: ignition and signal coherence are required for the interactive path; user can skip. Descent and final reveal transition into playable exploration. |
| 40 Cockpit | Implemented/adapted: real-time 3D panoramic cabin, metallic frames, emissive scientific consoles, drag-look, bounded walking and operable dashboard. Compact cabin, not a full ship interior level. |
| 41 Ship functionality | Implemented: engine state, ignition/launch, controlled flight, altitude limits, planetary landing regions, mission/research access and real upgrade effects. |
| 42 Creature behavior | Implemented/adapted: distinct floating gait, fin/tendril motion, observation/curiosity response, rarity and scan descriptions. Rule-based behavior, not a general AI simulation. |
| 43 Evolution | Implemented: persisted discoveries and awakening change biology brightness, creature curiosity and global biological light response. |
| 44 Weather | Implemented/adapted: fog, floating spores, slow wind, luminous water, discovery-triggered biological storm pulses and awakened light. Not a volumetric meteorological simulation. |
| 45 Research | Implemented: rotatable 3D specimens, classification, acquisition data, search/categories, complete findings, writable journal and mystery archive with real unlock requirements. |
| 46 Persistence | Implemented: versioned and validated local saves, malformed-save backup, JSON portability, all requested progression fields, and optional authenticated PostgreSQL cloud save/recovery. Manual sync, no account service. |
| 47 Rewards | Implemented: credits, three working equipment upgrades, seven real achievement conditions, ranks, insignia and unlocked story. No microtransactions or arcade score loop. |
| 48 Onboarding | Implemented: optional prologue, help/manual, real movement/camera/scan completion tracking, shortcuts, first-scan action, mobile navigation and skip. |
| 49 Photo | Implemented: free orbit/pan, focal length, exposure, focus/DOF (Cinematic graphics), lighting, four looks, four poses and real canvas-to-PNG download. No HTML overlay is included in the image. |
| 50 Celestial/lighting | Implemented/adapted: deep night remains primary, panoramic ringed sky, story-driven biological illumination and periodic storm pulses. No continuously cycling day/night or fully simulated astronomical eclipse. |
| 51 Environmental story | Implemented: repeated biological/mineral motifs, light-bearing spires, returning three glyphs, creature behavior, field clues and awakening changes. |
| 52 Accessibility | Implemented: sensitivity, opt-in audio and volumes, subtitles, reduced motion, quality, readable UI, orbit inversion, focus visibility, modal focus trap, keyboard controls and renderer fallback. Complex 3D is not represented as fully equivalent screen-reader spatial navigation. |
| 53 Performance | Implemented: lazy 3D entry, small GLBs, instancing, geometry detail/particle tiers, adaptive DPR, capped shadows, optional bloom/DOF, seeded generation, local assets and resource disposal. No 8 GB GPU minimum. |
| 54 QA | Implemented: exact Next type generation, standalone TypeScript, production build, health check, Playwright journey/API/mobile tests, screenshot review, asset path checks and dependency audit. See validation report for actual results and device limits. |
| 55 ZIP | Implemented by `scripts/package-project.py`: one downloadable ZIP with ORBITAL top-level directory, source, assets, licenses, tests and docs, excluding secrets and caches. Archive contents and a clean extracted install/build are verified before delivery. |

## Honest scope boundary

A full art-studio production with sculpted/retopologized Blender models, mocap, film-score recording, simulation-grade physics and broad physical-device certification is not silently claimed. The source is intentionally organized so those assets can be replaced without replacing the mission, research, persistence, and interface systems. The complete playable conceptual experience is delivered with those adaptations stated plainly.
