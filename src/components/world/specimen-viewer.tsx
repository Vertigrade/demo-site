'use client';
import { Component, Suspense, useEffect, useMemo, useRef, type ReactNode } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { OrbitControls } from '@react-three/drei';
import * as THREE from 'three';
import { createSpecimen, disposeObject } from '@/lib/models';
import { type Specimen } from '@/lib/orbital-data';
import { useExpedition } from '@/lib/expedition-store';
function Model({ specimen }: { specimen: Specimen }) {
  const object = useMemo(() => { const g = createSpecimen(specimen.category, specimen.color, specimen.id); const bounds = new THREE.Box3().setFromObject(g), size = bounds.getSize(new THREE.Vector3()), center = bounds.getCenter(new THREE.Vector3()), scale = 2.5 / Math.max(size.x, size.y, size.z); g.scale.setScalar(scale); g.position.copy(center.multiplyScalar(-scale)); return g; }, [specimen]); const ref = useRef<THREE.Group>(null);
  useEffect(() => () => disposeObject(object), [object]);
  useFrame(({ clock }) => { if (ref.current && !useExpedition.getState().profile.settings.reducedMotion) ref.current.rotation.y = clock.elapsedTime * .16; });
  return <group ref={ref}><primitive object={object} /><mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -1.6, 0]}><ringGeometry args={[1.3, 1.32, 64]} /><meshBasicMaterial color={specimen.color} transparent opacity={.5} /></mesh></group>;
}
function PreviewFallback({ name }: { name: string }) { return <div className="specimen-fallback" role="status"><span className="eyebrow">{name}</span><strong>3D preview unavailable on this device.</strong><span>All verified field data remains available below.</span></div>; }
class HologramBoundary extends Component<{ children: ReactNode; name: string }, { failed: boolean }> { state = { failed: false }; static getDerivedStateFromError() { return { failed: true }; } render() { return this.state.failed ? <PreviewFallback name={this.props.name} /> : this.props.children; } }
export default function SpecimenViewer({ specimen }: { specimen: Specimen }) {
  return <div className="specimen-viewer"><HologramBoundary name={specimen.latin}><Canvas dpr={[1, 1.3]} camera={{ position: [3, 1.5, 4], fov: 42 }} fallback={<PreviewFallback name={specimen.latin} />}><ambientLight intensity={1.8} /><directionalLight position={[4, 6, 3]} intensity={3} /><pointLight position={[-3, 2, -3]} intensity={20} color={specimen.color} /><Suspense fallback={null}><Model specimen={specimen} /></Suspense><OrbitControls enablePan={false} enableZoom minDistance={2.2} maxDistance={9} /></Canvas></HologramBoundary><span className="micro viewer-label">HOLOGRAPHIC SPECIMEN · DRAG TO ROTATE</span></div>;
}
