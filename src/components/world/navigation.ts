import { seededRandom, SPECIMENS, REGIONS } from '@/lib/orbital-data';
export interface Obstacle { x: number; z: number; radius: number; scale: number; rotation: number; }
const rng = seededRandom(42719);
export const ROCKS: Obstacle[] = Array.from({ length: 220 }, () => ({ x: (rng() - .5) * 146, z: (rng() - .5) * 146, radius: .4 + rng() * 1.3, scale: .6 + rng() * 2, rotation: rng() * 6.28 })).filter(r => REGIONS.every(c => Math.hypot(c.position[0] - r.x, c.position[2] - r.z) > 9) && SPECIMENS.every(c => Math.hypot(c.position[0] - r.x, c.position[2] - r.z) > 3));
export const OBSTACLES = [...ROCKS, { x: 7, z: -3, radius: 4.2, scale: 1, rotation: 0 }];
export const isBlocked = (x: number, z: number, padding = .45) => Math.abs(x) > 73 || Math.abs(z) > 73 || OBSTACLES.some(o => Math.hypot(x - o.x, z - o.z) < o.radius + padding);
export function findPath(start: [number, number], end: [number, number]): [number, number][] {
  const step = 2, key = (x: number, z: number) => x + ',' + z;
  const sx = Math.round(start[0] / step), sz = Math.round(start[1] / step), ex = Math.round(end[0] / step), ez = Math.round(end[1] / step);
  if (isBlocked(end[0], end[1])) return [];
  type Node = { x: number; z: number; g: number; h: number; parent: Node | null };
  const first: Node = { x: sx, z: sz, g: 0, h: Math.hypot(ex - sx, ez - sz), parent: null }; const open = [first]; const scores = new Map([[key(sx, sz), 0]]); const closed = new Set<string>();
  for (let iteration = 0; open.length && iteration < 5000; iteration++) {
    open.sort((a, b) => a.g + a.h - b.g - b.h); const current = open.shift()!;
    if (Math.hypot(current.x - ex, current.z - ez) <= 1) { const path: [number, number][] = [[end[0], end[1]]]; let n: Node | null = current; while (n?.parent) { path.unshift([n.x * step, n.z * step]); n = n.parent; } return path; }
    closed.add(key(current.x, current.z));
    for (const [dx, dz] of [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [-1, -1], [1, -1], [-1, 1]]) {
      const x = current.x + dx, z = current.z + dz, k = key(x, z); if (closed.has(k) || isBlocked(x * step, z * step, .8)) continue;
      if (dx && dz && (isBlocked((current.x + dx) * step, current.z * step, .8) || isBlocked(current.x * step, (current.z + dz) * step, .8))) continue;
      const g = current.g + Math.hypot(dx, dz); if (g >= (scores.get(k) ?? Infinity)) continue; scores.set(k, g); open.push({ x, z, g, h: Math.hypot(ex - x, ez - z), parent: current });
    }
  }
  return [];
}
