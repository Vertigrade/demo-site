'use client';
import { useEffect, useMemo, useRef } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import { useTexture } from '@react-three/drei';
import * as THREE from 'three';
import { useExpedition } from '@/lib/expedition-store';
import { orbitalAudio } from '@/lib/audio-engine';
import { assetPath } from '@/lib/config';
export function SpatialAudioListener() { const { camera } = useThree(); const elapsed = useRef(0); const forward = useMemo(() => new THREE.Vector3(), []); useFrame((_, delta) => { elapsed.current += delta; if (elapsed.current < .12 || !useExpedition.getState().audioEnabled) return; elapsed.current = 0; camera.getWorldDirection(forward); orbitalAudio.setListener(camera.position.toArray(), forward.toArray(), camera.up.toArray()); }); return null; }
export function ReflectionEnvironment() {
  const { gl, scene } = useThree();
  useEffect(() => { const canvas = document.createElement('canvas'); canvas.width = 1024; canvas.height = 512; const c = canvas.getContext('2d')!; const gradient = c.createLinearGradient(0, 0, 0, 512); gradient.addColorStop(0, '#81a8c7'); gradient.addColorStop(.43, '#253e59'); gradient.addColorStop(.57, '#0c1e31'); gradient.addColorStop(1, '#040a12'); c.fillStyle = gradient; c.fillRect(0, 0, 1024, 512); const glow = c.createRadialGradient(220, 160, 0, 220, 160, 160); glow.addColorStop(0, '#d4e9fa'); glow.addColorStop(.16, '#a7c9e4'); glow.addColorStop(1, '#43678200'); c.fillStyle = glow; c.fillRect(0, 0, 1024, 512); c.fillStyle = '#81cce9'; c.fillRect(620, 190, 160, 6); c.fillStyle = '#c9e4ef'; c.fillRect(80, 130, 24, 60); const texture = new THREE.CanvasTexture(canvas); texture.mapping = THREE.EquirectangularReflectionMapping; texture.colorSpace = THREE.SRGBColorSpace; const generator = new THREE.PMREMGenerator(gl); const target = generator.fromEquirectangular(texture); const previous = scene.environment; scene.environment = target.texture; return () => { scene.environment = previous; target.dispose(); texture.dispose(); generator.dispose(); }; }, [gl, scene]); return null;
}
export function SkyDome() {
  const texture = useTexture(assetPath('/images/sky-dome.jpg')); useEffect(() => { texture.colorSpace = THREE.SRGBColorSpace; }, [texture]);
  return <mesh rotation={[0, 1.25, 0]}><sphereGeometry args={[265, 48, 24]} /><meshBasicMaterial map={texture} side={THREE.BackSide} fog={false} color="#697f9c" toneMapped={false} depthWrite={false} /></mesh>;
}
export function BiologicalWeather() {
  const ref = useRef<THREE.PointLight>(null); const awakened = useExpedition(s => s.profile.awakened); const count = useExpedition(s => s.profile.discoveries.length); const lightColor = useMemo(() => new THREE.Color(), []);
  useFrame(({ clock }) => { const s = useExpedition.getState(); if (!ref.current) return; const t = s.profile.settings.reducedMotion ? 0 : clock.elapsedTime; const pulse = Math.sin(t * .12) ** 16; const storm = count >= 6 && !awakened; ref.current.position.set(s.position[0] - 8, 16, s.position[2] - 12); ref.current.intensity = awakened ? 30 + Math.sin(t * .4) * 15 : storm ? pulse * 95 : 0; lightColor.set(awakened ? '#71eed5' : '#8e9dff'); ref.current.color.copy(lightColor); });
  return <pointLight ref={ref} distance={65} decay={1.3} />;
}
