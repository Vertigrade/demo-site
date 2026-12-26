# Asset provenance and license notices

## Original project work

- `src/lib/models.ts`, `src/lib/character-animations.ts`, `public/models/*.glb`: original procedural ORBITAL model and animation source and exports. Included under the project MIT license.
- `scripts/build-textures.ts`, `public/textures/*.png`: original deterministic seamless basalt PBR maps. Included under MIT.
- `src/lib/audio-engine.ts`, `scripts/build-assets.ts`, `public/audio/*.wav`: original generative audio system and synthesized WAV previews. No sampled commercial recordings. Included under MIT.
- `public/icon.svg` and the ORBITAL orbital mark: original project graphics. Included under MIT for this fictional concept.
- `public/images/*.jpg`: original AI-assisted artwork generated specifically for this project. These are not purchased stock images or the work of a named outside artist. No paid asset license is required to run this supplied concept. Review applicable generation-platform terms and brand requirements before commercial redistribution; this document does not invent third-party copyright ownership or trademark clearance.

VERTIGRADE and ORBITAL are presented as the requested fictional portfolio concept identity, not as an endorsement, real client engagement or real space company.

## Fonts — SIL Open Font License 1.1

- Manrope — Google Fonts; license in `public/licenses/Manrope-OFL.txt`.
- Space Grotesk — Google Fonts; license in `public/licenses/Space-Grotesk-OFL.txt`.
- IBM Plex Mono — IBM/Google Fonts; license in `public/licenses/IBM-Plex-Mono-OFL.txt`.

Fonts are served locally. The original font-family names are retained. Do not sell the fonts by themselves or remove their license notices.

## Libraries

Dependencies are declared and pinned by `package-lock.json`, and are installed from npm rather than redistributed as an untracked vendor folder. Three.js, React, Fiber, Drei, Next.js, Zustand and other dependencies retain their own package licenses. Lucide icons are used under their upstream ISC license. PostgreSQL and its Docker image retain their upstream licenses. See the installed packages' LICENSE files for complete notices.

No paid Blender assets, unlicensed sound libraries, external client marks, remote model CDN, or external texture service is used at runtime.
