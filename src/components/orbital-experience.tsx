'use client';
import dynamic from 'next/dynamic';
import { useEffect, useState } from 'react';
import { useExpedition } from '@/lib/expedition-store';
import { orbitalAudio } from '@/lib/audio-engine';
import { seededRandom, specimenById } from '@/lib/orbital-data';
import { prepareLocalSave } from '@/lib/local-recovery';
import { Header } from './ui';
import Home from './home';
import HUD, { Notifications } from './hud';
import Arrival from './arrival';
import Panels from './panels';
const World = dynamic(() => import('./world/scene'), { ssr: false, loading: () => <div className="world-loading"><div className="loading-orbit" /><span className="eyebrow">INITIALIZING FLIGHT SYSTEMS</span><h2>Preparing your expedition.</h2><p>Loading the real-time renderer…</p></div> });
export default function OrbitalExperience() {
  const mode = useExpedition(s => s.mode), panel = useExpedition(s => s.panel), settings = useExpedition(s => s.profile.settings), audioEnabled = useExpedition(s => s.audioEnabled), region = useExpedition(s => s.region), scanId = useExpedition(s => s.scanId), discoveries = useExpedition(s => s.profile.discoveries.length); const hydrated = useExpedition(s => s.hydrated); const [arrivalStage, setArrivalStage] = useState(0), [caption, setCaption] = useState('');
  useEffect(() => { let saved: string | null = null; try { saved = localStorage.getItem('orbital-expedition-v1'); } catch {} const recovery = prepareLocalSave(); void useExpedition.persist?.rehydrate(); if (recovery === 'recovered') useExpedition.getState().notify('LOCAL SAVE RECOVERED', 'Unreadable or incompatible data was preserved as a recovery copy. Export it from Mission control → Saves & downloads.'); if (recovery === 'unavailable') useExpedition.getState().notify('SESSION-ONLY EXPEDITION', 'Browser storage is unavailable. Export your profile before leaving.'); if (!saved && matchMedia('(prefers-reduced-motion: reduce)').matches) useExpedition.getState().updateSettings({ reducedMotion: true }); useExpedition.setState({ hydrated: true }); }, []);
  useEffect(() => { if (audioEnabled) void orbitalAudio.start(settings); orbitalAudio.update(settings, audioEnabled); }, [settings, audioEnabled]);
  useEffect(() => { orbitalAudio.biome(region); if (mode !== 'home') { const captions = { landing: '[A low planetary signal pulses beneath the wind.]', forest: '[Glasswings call softly. The forest answers in light.]', caves: '[Seven crystalline notes repeat in the darkness.]', ocean: '[A luminous tide moves against the wind.]', ruins: '[The spires resonate with a familiar pulse.]' }; const start = setTimeout(() => setCaption(captions[region]), 0); const timer = setTimeout(() => setCaption(''), 6000); return () => { clearTimeout(start); clearTimeout(timer); }; } }, [region, mode]);
  useEffect(() => { if (discoveries) orbitalAudio.tone('discover'); }, [discoveries]);
  useEffect(() => useExpedition.subscribe((state, previous) => { if (state.mode === 'arrival' && previous.mode !== 'arrival') setArrivalStage(0); }), []);
  useEffect(() => { if (mode === 'home') return; const timer = setInterval(() => useExpedition.getState().tickTime(), 15000); return () => clearInterval(timer); }, [mode]);
  useEffect(() => {
    const keyboard = (e: KeyboardEvent) => { const target = e.target as HTMLElement; if (e.key === 'Escape') { useExpedition.getState().setPanel(null); return; } if (['INPUT', 'TEXTAREA', 'SELECT'].includes(target.tagName) || target.isContentEditable || e.ctrlKey || e.metaKey || e.altKey) return; const s = useExpedition.getState(), key = e.key.toLowerCase(); if (s.panel) return; if (key === 'm') s.setPanel('map'); if (key === 'r') s.setPanel('research'); if (key === 'p' && !['home', 'arrival'].includes(s.mode)) s.setPanel('photo'); if (key === 'e' && s.mode === 'explore') s.scanId ? s.cancelScan() : s.requestScan(); if (key === '?' || key === 'h') s.setPanel('help'); };
    window.addEventListener('keydown', keyboard); return () => window.removeEventListener('keydown', keyboard);
  }, []);
  useEffect(() => { if (mode !== 'home' || panel) return; let amount = 0, last = 0; const wheel = (e: WheelEvent) => { if (Date.now() - last > 500) amount = 0; last = Date.now(); amount += Math.max(0, e.deltaY); if (amount > 150) useExpedition.getState().begin(); }; window.addEventListener('wheel', wheel, { passive: true }); return () => window.removeEventListener('wheel', wheel); }, [mode, panel]);
  useEffect(() => {
    if (!scanId) return; const item = specimenById(scanId); if (!item) return; const random = seededRandom(scanId.split('').reduce((s, c) => s + c.charCodeAt(0), 0)); const samples: number[] = []; let played = false;
    const timer = setInterval(() => { const s = useExpedition.getState(); if (!s.ready && !s.worldError) return; if (s.scanId !== scanId) return; const distance = Math.hypot(s.position[0] - item.position[0], s.position[2] - item.position[2]); const range = s.profile.upgrades.includes('scanner') ? 14 : 7; if (distance > range && !s.worldError) return; if (s.worldError) s.setPosition(item.position); if (!played) { orbitalAudio.tone('scan'); played = true; } const i = samples.length; samples.push(.12 + Math.abs(Math.sin(i * .55 + random() * .4)) * .75); s.updateScan(samples.length / 32, [...samples]); if (samples.length >= 32) { clearInterval(timer); s.completeScan(); } }, 75);
    return () => clearInterval(timer);
  }, [scanId]);
  return <main data-hydrated={hydrated} className={'orbital-app ' + (settings.reducedMotion ? 'reduced-motion ' : '') + (settings.readable ? 'readable-ui ' : '') + (panel ? 'panel-open ' : '') + 'app-mode-' + mode}><a className="skip-link" href="#main-experience">Skip to experience controls</a>{mode === 'home' ? <Home /> : <World arrivalStage={arrivalStage} />}<Header /><div id="main-experience" tabIndex={-1}><HUD />{mode === 'arrival' && <Arrival stage={arrivalStage} onStage={setArrivalStage} />}</div>{caption && settings.subtitles && mode !== 'home' && !panel && <div className="ambient-caption" role="status">{caption}</div>}<Panels /><Notifications /></main>;
}
