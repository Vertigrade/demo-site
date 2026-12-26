#!/usr/bin/env python3
"""Create a verified, secret-free ORBITAL source distribution with one root folder."""
from pathlib import Path
import json
import zipfile

ROOT = Path(__file__).resolve().parents[1]
OUTPUT = ROOT / 'public' / 'downloads' / 'ORBITAL-Complete-Project.zip'
SKIP_DIRS = {'node_modules', '.next', '.git', 'artifacts', 'test-results', 'playwright-report', '__pycache__', 'downloads', '.cache', 'dist', 'out'}
SKIP_NAMES = {'.env', '.DS_Store', 'integrate-world.mjs'}
REQUIRED = ['package.json', 'package-lock.json', 'README.md', '.env.example', 'next.config.ts', 'drizzle.config.ts', 'src/app/page.tsx', 'src/app/layout.tsx', 'src/app/globals.css', 'src/app/api/health/route.ts', 'src/app/api/expedition/route.ts', 'src/db/index.ts', 'src/db/schema.ts', 'src/lib/models.ts', 'src/lib/character-animations.ts', 'scripts/setup-check.mjs', 'docs/TROUBLESHOOTING.md', 'public/models/astronaut.glb', 'public/models/pathfinder.glb', 'public/models/glasswing.glb', 'public/models/memory-spire.glb', 'public/images/orbital-arrival.jpg', 'public/images/sky-dome.jpg', 'public/textures/basalt-color.png', 'public/textures/basalt-normal.png', 'public/textures/basalt-roughness.png', 'public/audio/elyra-ambience.wav', 'public/fonts/manrope.ttf', 'public/licenses/Manrope-OFL.txt', 'docs/FEATURE-MATRIX.md', 'docs/KNOWN-LIMITATIONS.md', 'tests/orbital.spec.ts', 'tests/interaction.spec.ts']

def include(path):
    rel = path.relative_to(ROOT)
    if any(part in SKIP_DIRS for part in rel.parts):
        return False
    if path.name in SKIP_NAMES or path.suffix in {'.zip', '.log', '.tsbuildinfo', '.pyc'}:
        return False
    if path.name.startswith('.env') and path.name != '.env.example':
        return False
    return path.is_file()

def main():
    for name in REQUIRED:
        if not (ROOT / name).is_file():
            raise RuntimeError('Required distribution file missing: ' + name)
    package = json.loads((ROOT / 'package.json').read_text())
    for dep in ['next', 'react', 'three', '@react-three/fiber', '@react-three/drei', 'drizzle-orm', 'pg', 'zustand', 'zod']:
        if dep not in package['dependencies']:
            raise RuntimeError('Required declared dependency missing: ' + dep)
    OUTPUT.parent.mkdir(parents=True, exist_ok=True)
    files = sorted(p for p in ROOT.rglob('*') if include(p))
    with zipfile.ZipFile(OUTPUT, 'w', compression=zipfile.ZIP_DEFLATED, compresslevel=9) as archive:
        for path in files:
            archive.write(path, 'ORBITAL/' + path.relative_to(ROOT).as_posix())
    with zipfile.ZipFile(OUTPUT) as archive:
        names = set(archive.namelist())
        for name in REQUIRED:
            assert 'ORBITAL/' + name in names, name
        assert archive.testzip() is None, 'Archive integrity check failed'
        assert not any('/node_modules/' in n or '/.next/' in n or n.endswith('/.env') for n in names)
    print(f'Created and verified {OUTPUT.name}: {len(files)} files, {OUTPUT.stat().st_size:,} bytes')
    print('One top-level folder: ORBITAL/')

if __name__ == '__main__':
    main()
