import { existsSync, renameSync, writeFileSync, rmSync } from 'node:fs';
import { join } from 'node:path';
import { execSync } from 'node:child_process';

const root = process.cwd();
const apiDir = join(root, 'src', 'app', 'api');
const backupDir = join(root, '.api-static-backup');
const outDir = join(root, 'out');
const typesDir = join(root, '.next', 'types');
const devTypesDir = join(root, '.next', 'dev', 'types');

let moved = false;

try {
  // Clean stale generated types so removed API route references do not break typecheck during export.
  for (const dir of [typesDir, devTypesDir]) {
    if (existsSync(dir)) {
      rmSync(dir, { recursive: true, force: true });
    }
  }

  if (existsSync(apiDir)) {
    if (existsSync(backupDir)) {
      rmSync(backupDir, { recursive: true, force: true });
    }
    renameSync(apiDir, backupDir);
    moved = true;
    console.log('Temporarily excluded src/app/api from static GitHub Pages build.');
  }

  execSync('npx next build', {
    stdio: 'inherit',
    env: {
      ...process.env,
      NEXT_PUBLIC_STATIC_DEMO: 'true',
      NEXT_PUBLIC_BASE_PATH: process.env.NEXT_PUBLIC_BASE_PATH || '/demo-site',
    },
  });

  writeFileSync(join(outDir, '.nojekyll'), '');
  console.log('Static export complete with .nojekyll in ./out');
} finally {
  if (moved && existsSync(backupDir)) {
    renameSync(backupDir, apiDir);
    console.log('Restored src/app/api.');
  }
}
