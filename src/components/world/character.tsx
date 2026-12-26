'use client';
import { useEffect, useMemo, useRef } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import { useGLTF } from '@react-three/drei';
import * as THREE from 'three';
import { useExpedition } from '@/lib/expedition-store';
import { orbitalAudio } from '@/lib/audio-engine';
import { specimenById, terrainHeight } from '@/lib/orbital-data';
import { createAstronautAnimations } from '@/lib/character-animations';
import { findPath, isBlocked } from './navigation';
import { useMovementKeys } from './controls';
import { assetPath } from '@/lib/config';
const UP = new THREE.Vector3(0, 1, 0);
export default function Astronaut({ tracked }: { tracked: THREE.Vector3 }) {
  const gltf = useGLTF(assetPath('/models/astronaut.glb')); const model = useMemo(() => gltf.scene.clone(true), [gltf.scene]); const keys = useMovementKeys(); const camera = useThree(s => s.camera); const navigationTick = useExpedition(s => s.navigationTick); const waypoint = useExpedition(s => s.waypoint); const path = useRef<[number, number][]>([]); const tick = useRef(0), footstep = useRef(0), reaction = useRef(0), lastDiscovery = useRef(useExpedition.getState().profile.discoveries.length), lastAwakened = useRef(useExpedition.getState().profile.awakened); const current = useRef(''); const direction = useMemo(() => new THREE.Vector3(), []), forward = useMemo(() => new THREE.Vector3(), []), right = useMemo(() => new THREE.Vector3(), []);
  const mixer = useMemo(() => new THREE.AnimationMixer(model), [model]);
  const clips = useMemo(() => (gltf.animations.length ? gltf.animations : createAstronautAnimations()), [gltf.animations]);
  const head = useMemo(() => model.getObjectByName('head'), [model]);
  // Resolved lazily so an action that was discarded (StrictMode remount, mixer
  // reset) is simply re-registered instead of being replayed in an invalid state.
  const clipAction = (name: string) => { const clip = clips.find(c => c.name === name); return clip ? mixer.clipAction(clip) : null; };
  // React StrictMode runs effects twice in development. Uncaching the root here
  // invalidates every AnimationAction created by the memo below, so the next
  // transition threw "Cannot set properties of undefined (setting '_cacheIndex')"
  // and took down the whole canvas. Stop playback only; mixer.clipAction() then
  // re-registers an action safely if it was ever discarded.
  useEffect(() => () => { mixer.stopAllAction(); }, [mixer]);
  useEffect(() => { const p = useExpedition.getState().position; model.position.set(p[0], terrainHeight(p[0], p[2]), p[2]); model.rotation.y = Math.PI; tracked.copy(model.position); }, [model, navigationTick, tracked]);
  useEffect(() => { if (!waypoint) { path.current = []; return; } path.current = findPath([model.position.x, model.position.z], [waypoint[0], waypoint[2]]); if (!path.current.length) { useExpedition.getState().notify('PATH OBSTRUCTED', 'Choose a clear patch of terrain or use WASD to approach.'); useExpedition.getState().setWaypoint(null); } }, [waypoint, model]);
  useFrame((state, rawDelta) => {
    const delta = Math.min(rawDelta, .05), s = useExpedition.getState(), canMove = s.mode === 'explore' && !s.panel, k = keys.current;
    const x = (k.has('d') || k.has('arrowright') ? 1 : 0) - (k.has('a') || k.has('arrowleft') ? 1 : 0) + s.joystick[0], z = (k.has('w') || k.has('arrowup') ? 1 : 0) - (k.has('s') || k.has('arrowdown') ? 1 : 0) + s.joystick[1], run = k.has('shift'); direction.set(0, 0, 0);
    if (canMove && (Math.abs(x) > .05 || Math.abs(z) > .05)) { if (s.waypoint) s.setWaypoint(null); camera.getWorldDirection(forward); forward.y = 0; forward.normalize(); right.crossVectors(forward, UP); direction.addScaledVector(forward, z).addScaledVector(right, x).normalize(); }
    else if (canMove && path.current.length) { const p = path.current[0]; direction.set(p[0] - model.position.x, 0, p[1] - model.position.z); if (direction.length() < .45) { path.current.shift(); if (!path.current.length) s.setWaypoint(null); } direction.normalize(); }
    const active = canMove && direction.lengthSq() > .01, speed = (run ? 6.4 : 3.3) * (s.profile.upgrades.includes('boots') ? 1.35 : 1); let turning = false;
    if (active) {
      // Slide around obstacles instead of stopping dead. Pressing straight into a
      // rock previously produced zero movement with no feedback, which reads as a
      // broken control. Sideways resolution walks the explorer around the obstacle.
      const step = speed * delta;
      const apply = (dx: number, dz: number) => { if (isBlocked(model.position.x + dx, model.position.z + dz)) return false; model.position.x += dx; model.position.z += dz; return true; };
      const advanced = apply(direction.x * step, direction.z * step) || apply(-direction.z * step, direction.x * step) || apply(direction.z * step, -direction.x * step);
      if (advanced) { const angle = Math.atan2(direction.x, direction.z), dif = Math.atan2(Math.sin(angle - model.rotation.y), Math.cos(angle - model.rotation.y)); turning = Math.abs(dif) > 1.8; model.rotation.y += dif * Math.min(1, delta * 9); footstep.current += delta; if (footstep.current > (run ? .3 : .48)) { orbitalAudio.toneAt('step', [model.position.x, model.position.y + .1, model.position.z]); footstep.current = 0; } }
    }
    if (s.profile.discoveries.length > lastDiscovery.current || s.profile.awakened !== lastAwakened.current) reaction.current = 2.4; lastDiscovery.current = s.profile.discoveries.length; lastAwakened.current = s.profile.awakened; reaction.current = Math.max(0, reaction.current - delta);
    let desired = s.panel === 'photo' ? s.photo.pose : s.scanId ? 'scan' : reaction.current > 0 ? 'reaction' : active ? run ? 'run' : turning ? 'turn' : 'walk' : s.selected?.startsWith('ship:') ? 'interact' : s.selected ? 'point' : !s.profile.settings.reducedMotion && state.clock.elapsedTime % 22 > 16 ? 'look-around' : 'idle';
    if (current.current !== desired) {
      try {
        const outgoing = clipAction(current.current), incoming = clipAction(desired);
        outgoing?.fadeOut(.28); incoming?.reset().fadeIn(.28).play(); current.current = desired;
      } catch {
        // A discarded action must never take down the render loop.
        mixer.stopAllAction(); current.current = desired; clipAction(desired)?.reset().play();
      }
    }
    mixer.update(delta);
    const target = specimenById(s.selected || ''); if (head && target && !active && s.panel !== 'photo') { const a = Math.atan2(target.position[0] - model.position.x, target.position[2] - model.position.z) - model.rotation.y; head.rotation.y = THREE.MathUtils.clamp(Math.atan2(Math.sin(a), Math.cos(a)), -.55, .55); }
    model.visible = ['explore', 'ship'].includes(s.mode); model.position.y = terrainHeight(model.position.x, model.position.z); tracked.copy(model.position); tick.current += delta; if (tick.current > .22 && s.mode === 'explore') { s.setPosition([model.position.x, model.position.y, model.position.z]); tick.current = 0; }
  });
  return <primitive object={model} dispose={null} />;
}
