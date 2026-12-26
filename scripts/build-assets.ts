import * as THREE from 'three';
import { GLTFExporter } from 'three/addons/exporters/GLTFExporter.js';
import { mkdir, writeFile } from 'node:fs/promises';
import { createAstronaut, createShip, createCreature, createMonolith } from '../src/lib/models';
import { createAstronautAnimations } from '../src/lib/character-animations';
class NodeFileReader {
  result: ArrayBuffer | string | null = null; onloadend: (() => void) | null = null;
  readAsArrayBuffer(blob: Blob) { blob.arrayBuffer().then(data => { this.result = data; this.onloadend?.(); }); }
  readAsDataURL(blob: Blob) { blob.arrayBuffer().then(data => { this.result = `data:${blob.type};base64,${Buffer.from(data).toString('base64')}`; this.onloadend?.(); }); }
}
Object.assign(globalThis, { FileReader: NodeFileReader });
async function main() {
  await mkdir('public/models', { recursive: true }); await mkdir('public/audio', { recursive: true });
  for (const [name, factory] of Object.entries({ astronaut: createAstronaut, pathfinder: createShip, glasswing: createCreature, 'memory-spire': createMonolith })) {
    const scene = new THREE.Scene(); scene.add(factory());
    const result = await new GLTFExporter().parseAsync(scene, { binary: true, onlyVisible: true, animations: name === 'astronaut' ? createAstronautAnimations() : [], copyright: 'ORBITAL / VERTIGRADE — original procedural concept assets' });
    if (result instanceof ArrayBuffer) { await writeFile(`public/models/${name}.glb`, Buffer.from(result)); console.log('Exported', name); }
  }
  async function wave(name: string, seconds: number, frequency: number, scan = false) {
    const rate = 22050, n = Math.floor(rate * seconds), b = Buffer.alloc(44 + n * 2); b.write('RIFF'); b.writeUInt32LE(36 + n * 2, 4); b.write('WAVEfmt ', 8); b.writeUInt32LE(16, 16); b.writeUInt16LE(1, 20); b.writeUInt16LE(1, 22); b.writeUInt32LE(rate, 24); b.writeUInt32LE(rate * 2, 28); b.writeUInt16LE(2, 32); b.writeUInt16LE(16, 34); b.write('data', 36); b.writeUInt32LE(n * 2, 40);
    for (let i = 0; i < n; i++) { const t = i / rate, env = Math.sin(Math.PI * i / n) ** 2; const v = (Math.sin(2 * Math.PI * (frequency * t + (scan ? 150 * t * t : 0))) * .13 + Math.sin(2 * Math.PI * frequency * 1.5 * t) * .05) * env; b.writeInt16LE(Math.max(-32767, Math.min(32767, v * 32767)), 44 + i * 2); } await writeFile('public/audio/' + name + '.wav', b);
  }
  await wave('elyra-ambience', 12, 55); await wave('spectral-scan', 1.4, 440, true); await wave('discovery', 1.8, 523.25); console.log('Original audio WAVs exported.');
}
main().catch(e => { console.error(e); process.exit(1); });
