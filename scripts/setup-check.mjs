#!/usr/bin/env node
/**
 * ORBITAL setup doctor — diagnoses the common reasons a fresh extraction will not run.
 * Usage:  node scripts/setup-check.mjs
 */
import { spawnSync } from 'node:child_process';
import { existsSync, readFileSync } from 'node:fs';
import net from 'node:net';
import path from 'node:path';
import process from 'node:process';

const root = process.cwd();
const problems = [];
const warnings = [];
const good = [];

const line = (icon, text) => console.log(`${icon}  ${text}`);
const major = Number(process.versions.node.split('.')[0]);

console.log(`\nORBITAL setup check — Node ${process.versions.node} on ${process.platform}\n`);

if (major < 20) problems.push(`Node.js ${major} is too old. Install Node.js 22 LTS, then run "npm ci" again.`);
else good.push(`Node.js ${process.versions.node} satisfies the requirement (22 LTS recommended).`);

if (!existsSync(path.join(root, 'package.json'))) problems.push('Run this script from the extracted ORBITAL project folder (the directory containing package.json).');
if (!existsSync(path.join(root, 'node_modules'))) problems.push('Dependencies are missing. Run: npm ci');
else good.push('Dependencies installed.');

const envFile = path.join(root, '.env');
let url = process.env.DATABASE_URL || '';
if (existsSync(envFile)) {
  good.push('.env present.');
  for (const raw of readFileSync(envFile, 'utf8').split(/\r?\n/)) {
    const match = raw.match(/^\s*DATABASE_URL\s*=\s*(.+)\s*$/);
    if (match) { url = match[1].trim().replace(/^["']|["']$/g, ''); break; }
  }
} else if (url) good.push('DATABASE_URL provided by the environment; .env file is optional.');
else warnings.push('No .env file. The documented local default postgres://postgres:postgres@127.0.0.1:5432/app_db will be used — start the bundled database with: docker compose up -d');

if (url.includes('localhost') || url.includes('127.0.0.1')) {
  const parsed = new URL(url);
  const host = parsed.hostname || '127.0.0.1';
  const port = Number(parsed.port || 5432);
  const reachable = await new Promise(resolve => {
    const socket = net.connect({ host, port, timeout: 4000 });
    socket.once('connect', () => { socket.destroy(); resolve(true); });
    socket.once('timeout', () => { socket.destroy(); resolve(false); });
    socket.once('error', () => resolve(false));
  });
  if (reachable) good.push(`PostgreSQL reachable at ${host}:${port}.`);
  else problems.push(`PostgreSQL is not reachable at ${host}:${port}. Start it with "docker compose up -d", then wait a few seconds and retry. If port 5432 is already used by another service, change the published port in docker-compose.yml and update DATABASE_URL.`);
} else if (url) {
  good.push(`Remote database URL detected (${new URL(url).host}). Cloud providers usually need ?sslmode=require in the connection string.`);
}

const docker = spawnSync('docker', ['--version'], { encoding: 'utf8' });
if (docker.error || docker.status !== 0) warnings.push('Docker was not found. Either install Docker for the bundled PostgreSQL container, or point DATABASE_URL at any existing PostgreSQL 16+ instance.');
else good.push('Docker available for the bundled PostgreSQL container.');

const scripts = existsSync(path.join(root, 'public', 'models', 'astronaut.glb')) ? good.push('Original 3D models, textures, audio and fonts are present.') : problems.push('public/models/astronaut.glb is missing — re-extract the archive completely.');

console.log('');
good.forEach(item => line('✔', item));
warnings.forEach(item => line('•', item));
problems.forEach(item => line('✘', item));

console.log('\nNext commands');
console.log('  npm ci                      install dependencies');
console.log('  docker compose up -d        start local PostgreSQL (or set DATABASE_URL)');
console.log('  npx drizzle-kit push        create the cloud-save table');
console.log('  npm run dev                 http://localhost:3000');

console.log('\nExploration, scanning, the journal and local saves work without PostgreSQL.');
console.log('Only optional cloud synchronization and /api/health need the database.\n');

if (problems.length) { console.log(`Fix ${problems.length} issue${problems.length > 1 ? 's' : ''} above, then re-run this check.\n`); process.exitCode = 1; }
else console.log('Setup looks ready. Run: npm run dev\n');
