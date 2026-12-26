import * as THREE from 'three';
const white = () => new THREE.MeshPhysicalMaterial({ color: '#dce4eb', roughness: .32, metalness: .55, clearcoat: .4 });
const silver = () => new THREE.MeshStandardMaterial({ color: '#7c92a4', metalness: .85, roughness: .28 });
const dark = () => new THREE.MeshStandardMaterial({ color: '#101b2a', metalness: .6, roughness: .42 });
const glow = (c = '#67dbff', strength = 2) => new THREE.MeshStandardMaterial({ color: c, emissive: c, emissiveIntensity: strength, toneMapped: false });
function mesh(g: THREE.BufferGeometry, m: THREE.Material, p: number[] = [0, 0, 0], scale?: number[]) { const o = new THREE.Mesh(g, m); o.position.set(p[0], p[1], p[2]); if (scale) o.scale.set(scale[0], scale[1], scale[2]); o.castShadow = true; o.receiveShadow = true; return o; }
function box(parent: THREE.Object3D, size: number[], p: number[], m: THREE.Material) { const o = mesh(new THREE.BoxGeometry(...size as [number, number, number]), m, p); parent.add(o); return o; }
function sphere(parent: THREE.Object3D, size: number[], p: number[], m: THREE.Material, detail = 20) { const o = mesh(new THREE.SphereGeometry(1, detail, Math.floor(detail * .7)), m, p, size); parent.add(o); return o; }
function cylinder(parent: THREE.Object3D, r: number, h: number, p: number[], m: THREE.Material, r2 = r) { const o = mesh(new THREE.CylinderGeometry(r, r2, h, 16), m, p); parent.add(o); return o; }
function torus(parent: THREE.Object3D, radius: number, tube: number, p: number[], m: THREE.Material) { const o = mesh(new THREE.TorusGeometry(radius, tube, 8, 32), m, p); parent.add(o); return o; }
export function createAstronaut() {
  const a = new THREE.Group(); a.name = 'ORBITAL_Explorer'; const w = white(), s = silver(), d = dark(), c = glow(); w.metalness = .17; w.roughness = .6; w.clearcoat = .12;
  const core = new THREE.Group(); core.name = 'torso'; core.position.y = 1.24; a.add(core);
  sphere(core, [.28, .35, .18], [0, 0, 0], w);
  box(core, [.43, .35, .09], [0, .02, .16], w); box(core, [.26, .2, .035], [0, .04, .218], d);
  box(core, [.12, .017, .012], [-.03, .08, .24], c); box(core, [.055, .017, .012], [.06, .03, .24], c);
  for (let i = 0; i < 3; i++) box(core, [.03, .025, .012], [-.065 + i * .06, -.03, .24], s);
  for (const side of [-1, 1]) { const strap = box(core, [.045, .38, .03], [side * .19, .03, .17], d); strap.rotation.z = side * .1; }
  box(core, [.35, .47, .21], [0, .01, -.23], s); box(core, [.29, .38, .11], [0, .02, -.37], w);
  for (const side of [-1, 1]) { cylinder(core, .065, .36, [side * .22, .01, -.27], w); box(core, [.015, .18, .012], [side * .11, .05, -.433], c); }
  const head = new THREE.Group(); head.name = 'head'; head.position.set(0, 1.78, .005); a.add(head);
  cylinder(head, .18, .065, [0, -.265, 0], s); torus(head, .185, .02, [0, -.25, 0], c).rotation.x = Math.PI / 2;
  sphere(head, [.295, .29, .265], [0, 0, 0], w, 32);
  const visor = new THREE.MeshPhysicalMaterial({ color: '#081a2e', metalness: 1, roughness: .08, clearcoat: 1, envMapIntensity: 3 });
  const face = mesh(new THREE.SphereGeometry(.272, 40, 24, 0, Math.PI), visor, [0, .005, .028], [1, .92, 1]); head.add(face);
  const rim = torus(head, .264, .018, [0, .008, .054], s); rim.scale.y = .92;
  for (const side of [-1, 1]) { sphere(head, [.065, .105, .09], [side * .28, -.02, 0], s); box(head, [.035, .06, .025], [side * .296, .035, .08], c); }
  cylinder(a, .255, .115, [0, .965, 0], d); box(a, [.46, .07, .27], [0, .96, .01], s); box(a, [.08, .075, .025], [0, .96, .16], c);
  for (const side of [-1, 1]) {
    const sideName = side < 0 ? 'left' : 'right';
    const arm = new THREE.Group(); arm.name = sideName + '_arm'; arm.position.set(side * .335, 1.48, 0); a.add(arm);
    sphere(arm, [.13, .15, .14], [0, -.01, 0], w); sphere(arm, [.105, .205, .11], [side * .025, -.17, 0], w);
    cylinder(arm, .085, .07, [side * .04, -.34, 0], d); const elbow = new THREE.Group(); elbow.name = sideName + '_elbow'; elbow.position.set(side * .04, -.36, 0); arm.add(elbow);
    sphere(elbow, [.095, .18, .1], [0, -.14, .01], w); cylinder(elbow, .1, .06, [0, -.28, .01], s); sphere(elbow, [.084, .11, .078], [0, -.36, .025], d);
    box(arm, [.04, .08, .023], [0, -.12, .11], c);
    const hip = new THREE.Group(); hip.name = sideName + '_hip'; hip.position.set(side * .145, .91, 0); a.add(hip);
    sphere(hip, [.13, .25, .135], [0, -.19, 0], w); cylinder(hip, .115, .065, [0, -.39, 0], d);
    const knee = new THREE.Group(); knee.name = sideName + '_knee'; knee.position.y = -.42; hip.add(knee);
    sphere(knee, [.112, .205, .12], [0, -.17, 0], w); box(knee, [.15, .12, .04], [0, -.02, .1], s);
    cylinder(knee, .112, .07, [0, -.335, 0], d); box(knee, [.22, .14, .34], [0, -.4, .055], w); box(knee, [.23, .035, .35], [0, -.478, .055], d);
    box(knee, [.025, .14, .015], [side * .07, -.15, .115], c);
  }
  return a;
}
function wingGeometry(side: number) {
  const shape = new THREE.Shape(); shape.moveTo(.8 * side, 2.1); shape.lineTo(5.7 * side, -2.8); shape.lineTo(3.6 * side, -3.3); shape.lineTo(.8 * side, -2.3); shape.closePath();
  const g = new THREE.ExtrudeGeometry(shape, { depth: .14, bevelEnabled: true, bevelSegments: 1, steps: 1, bevelSize: .06, bevelThickness: .04 }); g.rotateX(Math.PI / 2); return g;
}
export function createShip() {
  const g = new THREE.Group(); g.name = 'Pathfinder_01'; const w = white(), s = silver(), d = dark(), c = glow('#65cfff', 3);
  sphere(g, [1.05, .62, 3.55], [0, 1.7, .15], w, 40);
  const nose = mesh(new THREE.ConeGeometry(.9, 2.6, 4), w, [0, 1.63, 3.1], [1, 1, .7]); nose.rotation.x = Math.PI / 2; nose.rotation.y = Math.PI / 4; g.add(nose);
  box(g, [1.34, .35, 3.5], [0, 1.35, -.2], d);
  const glass = new THREE.MeshPhysicalMaterial({ color: '#0b2337', metalness: .95, roughness: .1, clearcoat: 1 });
  sphere(g, [.82, .46, 1.65], [0, 2.02, 1.1], glass, 32);
  box(g, [.055, .065, 2.4], [0, 2.42, 1], s);
  for (const side of [-1, 1]) {
    const wing = mesh(wingGeometry(side), w, [0, 1.45, 0]); wing.name = side < 0 ? 'port_wing' : 'starboard_wing'; g.add(wing);
    const stripe = box(g, [.075, .04, 2.2], [side * 3.2, 1.52, -1.8], d); stripe.rotation.y = side * .78;
    const rail = box(g, [.12, .14, 1.5], [side * 4.7, 1.45, -2.5], s); rail.rotation.y = side * -.38;
    box(g, [.08, .075, .48], [side * 5.24, 1.55, -2.83], c);
    const engine = cylinder(g, .48, 2.6, [side * 1.4, 1.65, -1.85], s); engine.rotation.x = Math.PI / 2; engine.name = side < 0 ? 'port_engine' : 'starboard_engine';
    const shroud = cylinder(g, .54, 1.25, [side * 1.4, 1.65, -1.28], w); shroud.rotation.x = Math.PI / 2;
    torus(g, .38, .09, [side * 1.4, 1.65, -3.19], d); torus(g, .3, .055, [side * 1.4, 1.65, -3.22], c);
    const e = cylinder(g, .26, .05, [side * 1.4, 1.65, -3.25], c); e.rotation.x = Math.PI / 2;
    const flame = mesh(new THREE.ConeGeometry(.29, 2.1, 20, 1, true), new THREE.MeshBasicMaterial({ color: '#70d6ff', transparent: true, opacity: .25, depthWrite: false, side: THREE.DoubleSide }), [side * 1.4, 1.65, -4.28]); flame.rotation.x = -Math.PI / 2; flame.name = 'engine_plume_' + side; flame.visible = false; g.add(flame);
    const strut = cylinder(g, .065, 1.25, [side * 1.5, .66, -.9], s); strut.rotation.z = -side * .3;
    box(g, [.75, .13, 1.1], [side * 1.7, .12, -.9], d);
    for (let i = 0; i < 4; i++) box(g, [.6, .018, .035], [side * .72, 2.03 - i * .035, -1.1 - i * .36], s);
  }
  const fin = box(g, [.12, 1.45, 1.45], [0, 2.65, -2.24], w); fin.rotation.x = -.35;
  box(g, [.14, .035, .7], [0, 3.33, -2.43], c);
  cylinder(g, .065, 1.18, [0, .62, 2.3], s); box(g, [.64, .13, .84], [0, .1, 2.4], d);
  box(g, [.38, .02, .5], [.4, 2.13, -.2], d);
  return g;
}
export function createCrystal(color = '#b99bff') {
  const group = new THREE.Group(); group.name = 'Resonance_Lattice'; const m = new THREE.MeshPhysicalMaterial({ color, emissive: color, emissiveIntensity: .45, metalness: .55, roughness: .14, transparent: true, opacity: .86, clearcoat: 1 });
  for (let i = 0; i < 7; i++) { const angle = i * 2.4; const h = i === 0 ? 2.8 : .8 + (i % 3) * .5; const c = mesh(new THREE.ConeGeometry(.3, h, 5), m, [i === 0 ? 0 : Math.sin(angle) * .75, h * .42, i === 0 ? 0 : Math.cos(angle) * .65]); c.rotation.z = Math.sin(i) * .22; group.add(c); }
  return group;
}
export function createPlant(color = '#66f1d1', tree = false) {
  const group = new THREE.Group(); group.name = tree ? 'Veilwood' : 'Lumen_Fern'; const m = glow(color, .65); const stem = new THREE.MeshStandardMaterial({ color: '#153e42', metalness: .3, roughness: .65 });
  const h = tree ? 5 : .7; cylinder(group, tree ? .14 : .035, h, [0, h / 2, 0], stem, tree ? .28 : .045);
  if (tree) {
    const cap = sphere(group, [2.6, .5, 2.6], [0, h, 0], new THREE.MeshStandardMaterial({ color: '#14373b', emissive: color, emissiveIntensity: .12, roughness: .68, metalness: .12 }), 28); cap.name = 'canopy';
    const p = cap.geometry.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i), z = p.getZ(i), n = 1 + Math.sin(Math.atan2(z, x) * 9) * .035; p.setX(i, x * n); p.setZ(i, z * n); } cap.geometry.computeVertexNormals();
    const ring = torus(group, 2.54, .014, [0, h - .06, 0], m); ring.rotation.x = Math.PI / 2;
    for (let i = 0; i < 7; i++) { const angle = i / 7 * Math.PI * 2; const curve = new THREE.CatmullRomCurve3([new THREE.Vector3(0, h - .2, 0), new THREE.Vector3(Math.sin(angle) * 1.6, h - .36, Math.cos(angle) * 1.6), new THREE.Vector3(Math.sin(angle) * 2.45, h - .2, Math.cos(angle) * 2.45)]); group.add(mesh(new THREE.TubeGeometry(curve, 12, .012, 4, false), m)); }
  }
  else for (let i = 0; i < 9; i++) { const angle = i * 2.4; const leaf = sphere(group, [.08, .46 + (i % 3) * .13, .055], [Math.sin(angle) * .28, .45, Math.cos(angle) * .28], m, 10); leaf.rotation.z = Math.sin(angle) * -.65; leaf.rotation.x = Math.cos(angle) * .65; }
  return group;
}
export function createCreature(color = '#86eada', jelly = false) {
  const group = new THREE.Group(); group.name = jelly ? 'Lantern_Drifter' : 'Glasswing'; const m = new THREE.MeshPhysicalMaterial({ color, emissive: color, emissiveIntensity: .35, metalness: .45, roughness: .2, transparent: true, opacity: .8, side: THREE.DoubleSide });
  sphere(group, jelly ? [.58, .3, .58] : [.8, .17, .4], [0, 0, 0], m, 24);
  if (jelly) { for (let i = 0; i < 7; i++) { const t = i / 7 * Math.PI * 2; const curve = new THREE.CatmullRomCurve3([new THREE.Vector3(Math.sin(t) * .35, -.1, Math.cos(t) * .35), new THREE.Vector3(Math.sin(t + .4) * .45, -.7, Math.cos(t + .4) * .45), new THREE.Vector3(Math.sin(t + .9) * .55, -1.3, Math.cos(t + .9) * .55)]); const tentacle = mesh(new THREE.TubeGeometry(curve, 12, .015, 4, false), glow(color, .9)); tentacle.name = 'tendril_' + i; group.add(tentacle); } }
  else {
    for (const side of [-1, 1]) { const shape = new THREE.Shape(); shape.moveTo(0, .3); shape.quadraticCurveTo(1.1 * side, .6, 1.8 * side, -.35); shape.quadraticCurveTo(.5 * side, -.1, 0, -.4); const fin = mesh(new THREE.ShapeGeometry(shape, 12), m, [0, 0, 0]); fin.rotation.x = -Math.PI / 2; fin.name = side < 0 ? 'left_fin' : 'right_fin'; group.add(fin); }
    const tail = mesh(new THREE.ConeGeometry(.07, 1.5, 8), m, [0, 0, -.9]); tail.rotation.x = -Math.PI / 2; group.add(tail);
    sphere(group, [.055, .05, .055], [-.28, .06, .3], glow('#e0fbff', 2)); sphere(group, [.055, .05, .055], [.28, .06, .3], glow('#e0fbff', 2));
  }
  return group;
}
export function createMonolith(color = '#b59cff') {
  const g = new THREE.Group(); g.name = 'Memory_Spire'; const stone = new THREE.MeshStandardMaterial({ color: '#1e2a3d', metalness: .5, roughness: .48 });
  box(g, [1.25, 4.8, .75], [0, 2.4, 0], stone); box(g, [1.7, .2, 1.2], [0, .1, 0], stone);
  for (let i = 0; i < 8; i++) { const line = box(g, [.5 - i % 3 * .1, .023, .015], [Math.sin(i * 2) * .13, .8 + i * .43, .385], glow(color, .8)); line.rotation.z = (i % 3 - 1) * .45; }
  const orbit = torus(g, .28, .018, [0, 4.1, .39], glow(color, 1)); orbit.rotation.z = .4;
  return g;
}
export function createSpecimen(category: string, color: string, id = '') {
  if (category === 'Flora') return createPlant(color, id === 'veil-tree');
  if (category === 'Fauna') return createCreature(color, id === 'cave-drifter');
  if (category === 'Mineral') return createCrystal(color);
  if (category === 'Artifact') return createMonolith(color);
  const g = createCrystal(color); g.scale.set(.65, .65, .65); const r = torus(g, 1.1, .025, [0, 1, 0], glow(color, 1.3)); r.rotation.x = .6; return g;
}
export function disposeObject(object: THREE.Object3D) { const materials = new Set<THREE.Material>(); object.traverse(o => { if (o instanceof THREE.Mesh) { o.geometry.dispose(); for (const m of Array.isArray(o.material) ? o.material : [o.material]) materials.add(m); } }); materials.forEach(m => m.dispose()); }
