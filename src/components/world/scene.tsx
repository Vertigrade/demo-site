'use client';
import { Component, Suspense, useEffect, useMemo, useRef, useState, type ComponentRef, type ReactNode } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { OrbitControls, PerformanceMonitor, Stars, useGLTF, useProgress } from '@react-three/drei';
import { Bloom, DepthOfField, EffectComposer } from '@react-three/postprocessing';
import * as THREE from 'three';
import { useExpedition, type Mode } from '@/lib/expedition-store';
import { orbitalAudio } from '@/lib/audio-engine';
import { terrainHeight } from '@/lib/orbital-data';
import { PlanetEnvironment } from './environment';
import { ReflectionEnvironment, SpatialAudioListener } from './atmosphere';
import Astronaut from './character';
import { CameraRig, useMovementKeys } from './controls';
import { assetPath } from '@/lib/config';
function Pathfinder({ tracked }: { tracked: THREE.Vector3 }) {
  const gltf = useGLTF(assetPath('/models/pathfinder.glb')); const model = useMemo(() => gltf.scene.clone(true), [gltf.scene]); const mode = useExpedition(s => s.mode); const keys = useMovementKeys(); const elapsed = useRef(0); const tick = useRef(0);
  useEffect(() => { if (mode === 'flight') { const p = useExpedition.getState().position; model.position.set(p[0], Math.max(9, p[1]), p[2]); } else model.position.set(7, terrainHeight(7, -3), -3); model.rotation.set(0, Math.PI * .16, 0); elapsed.current = 0; }, [mode, model]);
  useFrame(({ clock }, rawDelta) => { const d = Math.min(rawDelta, .05), s = useExpedition.getState(); elapsed.current += d;
    model.traverse(o => { if (o.name.startsWith('engine_plume_')) { o.visible = s.engines; o.scale.y = .85 + Math.sin(clock.elapsedTime * 35) * .06 + (s.mode === 'flight' ? .8 : 0); } });
    model.visible = s.mode !== 'cockpit';
    if (s.mode === 'flight') {
      const k = keys.current, speed = s.profile.upgrades.includes('engine') ? 15 : 10; let dx = 0, dz = 0;
      if (!s.panel) { dx = (k.has('d') || k.has('arrowright') ? 1 : 0) - (k.has('a') || k.has('arrowleft') ? 1 : 0) + s.joystick[0]; dz = (k.has('s') || k.has('arrowdown') ? 1 : 0) - (k.has('w') || k.has('arrowup') ? 1 : 0) - s.joystick[1]; model.position.x = THREE.MathUtils.clamp(model.position.x + dx * speed * d, -65, 65); model.position.z = THREE.MathUtils.clamp(model.position.z + dz * speed * d, -65, 65); model.position.y = THREE.MathUtils.clamp(model.position.y + ((k.has('e') ? 1 : 0) - (k.has('q') ? 1 : 0)) * 5 * d, 8, 25); }
      model.position.y = THREE.MathUtils.damp(model.position.y, Math.max(11, model.position.y), 1, d); model.rotation.z = THREE.MathUtils.damp(model.rotation.z, -dx * .18, 3, d); if (dx || dz) { const a = Math.atan2(dx, dz); model.rotation.y += Math.atan2(Math.sin(a - model.rotation.y), Math.cos(a - model.rotation.y)) * Math.min(1, d * 2); } tracked.copy(model.position); tick.current += d; if (tick.current > .3) { s.setPosition([model.position.x, model.position.y, model.position.z]); tick.current = 0; }
    }
  });
  return <primitive object={model} dispose={null} onClick={(e: { stopPropagation: () => void; object: THREE.Object3D }) => { e.stopPropagation(); if (useExpedition.getState().mode === 'explore') useExpedition.getState().setMode('ship'); else { let o: THREE.Object3D | null = e.object; let n = ''; while (o) { n += o.name; o = o.parent; } useExpedition.getState().select(n.includes('engine') ? 'ship:engines' : n.includes('wing') ? 'ship:wings' : 'ship:hull'); } }} />;
}
function Cockpit() {
  const mode = useExpedition(s => s.mode); const region = useExpedition(s => s.region); const engines = useExpedition(s => s.engines); const p = useExpedition(s => s.position); if (mode !== 'cockpit') return null;
  return <group position={[p[0], terrainHeight(p[0], p[2]), p[2]]}>
    <mesh position={[0, .32, -.3]}><boxGeometry args={[5.8, .3, 5]} /><meshStandardMaterial color="#111e2b" metalness={.7} roughness={.3} /></mesh>
    {[-1, 1].map(side => <group key={side}><mesh position={[side * 2.7, 1.55, -1.7]} rotation={[0, 0, side * .13]}><boxGeometry args={[.16, 3.2, 6]} /><meshStandardMaterial color="#73869b" metalness={.9} roughness={.24} /></mesh><mesh position={[side * 2.55, 2.94, -1.7]}><boxGeometry args={[.04, .04, 5.8]} /><meshBasicMaterial color="#80dfff" /></mesh><mesh position={[side * 1.8, .9, -.9]} rotation={[-.35, 0, side * -.12]}><boxGeometry args={[1.8, .22, 2.1]} /><meshStandardMaterial color="#142332" metalness={.75} roughness={.28} /></mesh><mesh position={[side * 1.8, 1.03, -1]} rotation={[-Math.PI / 2 - .35, 0, side * -.12]}><planeGeometry args={[1.45, 1.5]} /><meshStandardMaterial color="#0b3042" emissive="#177396" emissiveIntensity={.6} /></mesh>{Array.from({ length: 7 }, (_, i) => <mesh key={i} position={[side * 1.8, 1.12 + i * .015, -1.6 + i * .15]} rotation={[-Math.PI / 2 - .35, 0, 0]}><planeGeometry args={[.9 - i * .05, .018]} /><meshBasicMaterial color={engines ? '#71dce9' : '#436879'} /></mesh>)}</group>)}
    <mesh position={[0, 1, -2.1]} rotation={[-.23, 0, 0]}><boxGeometry args={[2.7, .35, 1.25]} /><meshStandardMaterial color="#233345" metalness={.8} roughness={.3} /></mesh><mesh position={[0, 3, -2.5]}><boxGeometry args={[5.5, .16, .14]} /><meshStandardMaterial color="#9faebd" metalness={.8} roughness={.2} /></mesh><mesh position={[0, 1.22, -2]} rotation={[-Math.PI / 2 - .23, 0, 0]}><planeGeometry args={[2.3, .8]} /><meshBasicMaterial color={region === 'ruins' ? '#4a3e74' : '#164052'} /></mesh><pointLight position={[0, 2.4, -.5]} color="#5fcbff" intensity={7} distance={7} />
  </group>;
}
function Capture() {
  const tick = useExpedition(s => s.captureTick); const filter = useExpedition(s => s.photo.filter); const { gl } = useThree();
  useEffect(() => { if (!tick) return; const timer = window.setTimeout(() => { try { const canvas = document.createElement('canvas'); canvas.width = gl.domElement.width; canvas.height = gl.domElement.height; const ctx = canvas.getContext('2d'); if (!ctx) throw new Error('Canvas unavailable'); ctx.filter = filter === 'monochrome' ? 'grayscale(1) contrast(1.15)' : filter === 'arctic' ? 'saturate(.6) hue-rotate(12deg) contrast(1.1)' : filter === 'film' ? 'sepia(.2) saturate(.7) contrast(1.13)' : 'none'; ctx.drawImage(gl.domElement, 0, 0); ctx.filter = 'none'; ctx.fillStyle = '#ffffff'; ctx.font = `${Math.max(15, canvas.width * .018)}px sans-serif`; ctx.fillText('O R B I T A L', canvas.width * .04, canvas.height * .93); ctx.font = `${Math.max(10, canvas.width * .007)}px monospace`; ctx.fillStyle = '#a6cadb'; ctx.fillText('ELYRA-9  /  VERTIGRADE CONCEPT EXPEDITION', canvas.width * .04, canvas.height * .96); canvas.toBlob(blob => { if (!blob) return; const url = URL.createObjectURL(blob); const a = document.createElement('a'); a.href = url; a.download = `ORBITAL-${Date.now()}.png`; a.click(); setTimeout(() => URL.revokeObjectURL(url), 3000); useExpedition.getState().notify('FRAME CAPTURED', 'Your full-resolution expedition photograph has been downloaded.'); }, 'image/png'); } catch { useExpedition.getState().notify('CAPTURE UNAVAILABLE', 'Your browser could not export this frame. Try another browser.'); } }, 140); return () => clearTimeout(timer); }, [tick, gl, filter]); return null;
}
function Ready() { const frames = useRef(0); useFrame(() => { if (++frames.current === 2) useExpedition.setState({ ready: true, worldError: null }); }); return null; }
function Surface({ low }: { low: boolean }) {
  const tracked = useMemo(() => new THREE.Vector3(0, 0, 3), []); const mode = useExpedition(s => s.mode); const panel = useExpedition(s => s.panel); const photo = useExpedition(s => s.photo);
  return <><SpatialAudioListener /><ReflectionEnvironment /><PlanetEnvironment low={low} /><Astronaut tracked={tracked} /><Pathfinder tracked={tracked} /><Cockpit /><CameraRig tracked={tracked} /><Capture /><Ready /><ambientLight intensity={panel === 'photo' ? photo.light * .35 : .1} />{!low && (panel === 'photo' && photo.aperture > 0 ? <EffectComposer multisampling={0}><Bloom intensity={.35} luminanceThreshold={1.1} mipmapBlur /><DepthOfField focusDistance={photo.focus} focusRange={4} bokehScale={photo.aperture} /></EffectComposer> : <EffectComposer multisampling={0}><Bloom intensity={mode === 'cockpit' ? .2 : .35} luminanceThreshold={1.1} mipmapBlur /></EffectComposer>)}</>;
}
function ArrivalSpace({ stage }: { stage: number }) {
  const gltf = useGLTF(assetPath('/models/pathfinder.glb')); const ship = useMemo(() => gltf.scene.clone(true), [gltf.scene]); const { camera } = useThree(); const start = useRef(0); const previousStage = useRef(stage);
  useFrame(({ clock }, delta) => { if (previousStage.current !== stage) { previousStage.current = stage; start.current = clock.elapsedTime; } const t = clock.elapsedTime - start.current; const descent = stage === 3 ? Math.min(1, t / 7) : 0; const destination = new THREE.Vector3(12 - descent * 9, 6 - descent * 5, 17 - descent * 27); camera.position.lerp(destination, 1 - Math.exp(-Math.min(delta, .05) * 1.3)); camera.lookAt(0, -1 - descent * 5, -4 - descent * 12); ship.position.set(Math.sin(clock.elapsedTime * .15) * .4, Math.sin(clock.elapsedTime * .3) * .2, -descent * 12); ship.rotation.y = -.3; ship.traverse(o => { if (o.name.startsWith('engine_plume_')) o.visible = stage > 0; }); });
  return <><color attach="background" args={['#020611']} /><Stars radius={150} depth={80} count={2200} factor={2.4} fade speed={.15} /><ambientLight intensity={.5} /><directionalLight position={[-15, 20, 5]} intensity={3} color="#9dccff" /><pointLight position={[0, 0, 4]} color="#65bfff" intensity={20} /><group position={[0, -16, -40]}><mesh><sphereGeometry args={[22, 64, 40]} /><meshStandardMaterial color="#1b4668" metalness={.3} roughness={.7} /></mesh><mesh scale={1.03}><sphereGeometry args={[22, 48, 32]} /><meshBasicMaterial color="#57a7dc" transparent opacity={.08} side={THREE.BackSide} /></mesh><mesh rotation={[1.2, 0, -.3]}><ringGeometry args={[29, 39, 100]} /><meshBasicMaterial color="#9cc5df" transparent opacity={.15} side={THREE.DoubleSide} /></mesh></group><primitive object={ship} dispose={null} /><Ready /></>;
}
class SceneBoundary extends Component<{ children: ReactNode }, { error: boolean }> {
  state = { error: false }; static getDerivedStateFromError() { return { error: true }; }
  componentDidCatch() { useExpedition.setState({ ready: true, worldError: 'The 3D renderer could not start.' }); }
  render() { return this.state.error ? <WorldFallback /> : this.props.children; }
}
function WorldFallback() {
  useEffect(() => { useExpedition.setState({ ready: true, worldError: 'WebGL is unavailable. Accessible mission mode is active.' }); }, []);
  return <div className="world-fallback"><div><span className="eyebrow">ACCESSIBLE MISSION MODE</span><h2>The expedition continues.</h2><p>3D rendering is unavailable on this device. The map, scientific scanner, campaign, journal, and saves remain accessible.</p><button className="button secondary" onClick={() => location.reload()}>Retry 3D renderer</button></div></div>;
}
export function LoadingReadout() {
  const { active, loaded, total, errors } = useProgress(); const ready = useExpedition(s => s.ready);
  if (ready && !active) return null;
  return <div className="world-loading"><div className="loading-orbit" /><span className="eyebrow">PATHFINDER / EQUIPMENT CHECK</span><h2>{errors.length ? 'A resource did not arrive.' : 'Preparing your expedition.'}</h2><p>{total ? `${loaded} / ${total} resources loaded` : 'Starting the real-time renderer…'}</p>{total > 0 && <progress value={loaded} max={total} aria-label="Asset loading progress" />}{errors.length > 0 && <button className="button" onClick={() => location.reload()}>Retry loading</button>}<span className="micro">ELYRA-9 · FIRST CONTACT PROTOCOL</span></div>;
}
export default function World({ arrivalStage = 0 }: { arrivalStage?: number }) {
  const quality = useExpedition(s => s.profile.settings.quality); const reduced = useExpedition(s => s.profile.settings.reducedMotion); const mode = useExpedition(s => s.mode); const photo = useExpedition(s => s.photo); const panel = useExpedition(s => s.panel); const [degraded, setDegraded] = useState(false);
  const [mobile] = useState(() => typeof window !== 'undefined' && (window.innerWidth < 760 || (navigator.hardwareConcurrency || 8) < 5));
  const low = quality === 'low' || quality === 'auto' && (mobile || degraded); const filter = panel === 'photo' ? photo.filter : 'natural';
  return <div className={'world-canvas filter-' + filter} aria-label="Interactive 3D alien planet. Drag to orbit, scroll to zoom, and use WASD to move."><SceneBoundary><Canvas key={mode === 'arrival' ? 'arrival' : 'surface'} camera={{ position: [12, 7, 16], fov: 48, near: .1, far: 330 }} dpr={low ? 1 : [1, 1.5]} shadows={!low} gl={{ antialias: !low, preserveDrawingBuffer: true, powerPreference: 'high-performance' }} fallback={<WorldFallback />} onCreated={({ gl }) => { gl.toneMapping = THREE.ACESFilmicToneMapping; gl.toneMappingExposure = 1.05; }}><Suspense fallback={null}>{mode === 'arrival' ? <ArrivalSpace stage={arrivalStage} /> : <Surface low={low} />}</Suspense>{quality === 'auto' && !reduced && <PerformanceMonitor onDecline={() => setDegraded(true)} />}</Canvas></SceneBoundary><LoadingReadout /></div>;
}
