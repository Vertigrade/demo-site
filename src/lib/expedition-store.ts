'use client';
import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';
import { ACHIEVEMENTS, REGIONS, SPECIMENS, UPGRADES, getChapter, regionById, specimenById, type RegionId, type Vec3 } from './orbital-data';
import { newProfile, validateProfile, type Profile, type Settings } from './profile';
import { IS_STATIC_DEMO } from './config';
export type Mode = 'home' | 'explore' | 'ship' | 'cockpit' | 'flight' | 'arrival';
export type Panel = 'missions' | 'map' | 'research' | 'settings' | 'help' | 'profile' | 'photo' | 'puzzle' | 'transmission' | null;
export interface Notice { id: number; title: string; text: string; }
export interface PhotoSettings { exposure: number; focalLength: number; focus: number; aperture: number; light: number; filter: string; pose: string; }
interface ExpeditionState {
  profile: Profile; mode: Mode; panel: Panel; region: RegionId; position: Vec3; waypoint: Vec3 | null; selected: string | null;
  scanId: string | null; scanProgress: number; spectrum: number[]; notices: Notice[]; engines: boolean; audioEnabled: boolean; ready: boolean; hydrated: boolean; worldError: string | null;
  cloud: { id: string; key: string } | null; syncStatus: string; photo: PhotoSettings; captureTick: number; navigationTick: number; joystick: [number, number]; moved: boolean; rotated: boolean;
  setReady: (ready: boolean) => void; setMode: (mode: Mode) => void; setPanel: (panel: Panel) => void; begin: () => void; travel: (id: RegionId) => void;
  setPosition: (position: Vec3) => void; setWaypoint: (p: Vec3 | null) => void; select: (id: string | null) => void;
  requestScan: (id?: string) => void; updateScan: (progress: number, spectrum: number[]) => void; completeScan: () => void; cancelScan: () => void;
  notify: (title: string, text: string) => void; dismiss: (id: number) => void; updateSettings: (settings: Partial<Settings>) => void;
  setCallsign: (name: string) => void; addNote: (text: string) => void; deleteNote: (id: string) => void; buyUpgrade: (id: string) => void;
  awaken: () => void; toggleEngines: () => void; launch: () => void; toggleAudio: () => void; setPhoto: (s: Partial<PhotoSettings>) => void;
  capture: () => void; setJoystick: (v: [number, number]) => void; markRotated: () => void; completeTutorial: () => void;
  importProfile: (input: unknown) => boolean; reset: () => void; saveCloud: () => Promise<void>; restoreCloud: (code: string) => Promise<void>; tickTime: () => void;
}
function withAchievements(profile: Profile): Profile {
  const ids = new Set(profile.achievements);
  if (profile.discoveries.length) ids.add('first-contact');
  if (REGIONS.every(r => profile.visited.includes(r.id))) ids.add('wayfarer');
  if (SPECIMENS.filter(s => s.category === 'Fauna').every(s => profile.discoveries.includes(s.id))) ids.add('xenobiologist');
  if (profile.discoveries.length >= SPECIMENS.length) ids.add('archivist');
  if (profile.awakened) ids.add('awakening');
  if (profile.notes.length) ids.add('storyteller');
  return { ...profile, achievements: [...ids] };
}
export function researchBalance(p: Profile) { return SPECIMENS.filter(s => p.discoveries.includes(s.id)).reduce((n, s) => n + s.points, 0) - UPGRADES.filter(u => p.upgrades.includes(u.id as 'scanner')).reduce((n, u) => n + u.cost, 0); }
export const useExpedition = create<ExpeditionState>()(persist((set, get) => ({
  profile: newProfile(), mode: 'home', panel: null, region: 'landing', position: [0, 0, 3], waypoint: null, selected: null,
  scanId: null, scanProgress: 0, spectrum: [], notices: [], engines: false, audioEnabled: false, ready: false, hydrated: false, worldError: null,
  cloud: null, syncStatus: 'Local save active', photo: { exposure: 1, focalLength: 45, focus: 12, aperture: 0, light: 1, filter: 'natural', pose: 'idle' }, captureTick: 0, navigationTick: 0, joystick: [0, 0], moved: false, rotated: false,
  setReady: ready => set({ ready }),
  setMode: mode => set(s => ({ mode, panel: null, scanId: null, waypoint: null, joystick: [0, 0], ready: s.mode === 'home' || s.mode === 'arrival' || mode === 'arrival' || mode === 'home' ? false : s.ready, worldError: s.mode === 'home' || s.mode === 'arrival' ? null : s.worldError })),
  setPanel: panel => set({ panel }),
  begin: () => { const s = get(); set({ mode: 'explore', panel: s.profile.tutorialDone ? null : 'help', ready: s.mode === 'home' || s.mode === 'arrival' ? false : s.ready, worldError: s.mode === 'home' || s.mode === 'arrival' ? null : s.worldError }); },
  travel: id => {
    const r = regionById(id); const p = get().profile;
    set({ region: id, mode: 'explore', panel: null, ready: get().mode === 'home' || get().mode === 'arrival' ? false : get().ready, worldError: get().mode === 'home' || get().mode === 'arrival' ? null : get().worldError, position: [r.position[0], 0, r.position[2] + 4], waypoint: null, selected: null, scanId: null, navigationTick: get().navigationTick + 1, profile: withAchievements({ ...p, visited: [...new Set([...p.visited, id])] }) });
    get().notify('LOCATION ACQUIRED', r.name + ' · ' + r.coordinates);
  },
  setPosition: position => {
    const s = get(); const nearest = REGIONS.reduce((a, b) => Math.hypot(position[0] - b.position[0], position[2] - b.position[2]) < Math.hypot(position[0] - a.position[0], position[2] - a.position[2]) ? b : a);
    const profile = !s.profile.visited.includes(nearest.id) && Math.hypot(position[0] - nearest.position[0], position[2] - nearest.position[2]) < 18 ? withAchievements({ ...s.profile, visited: [...s.profile.visited, nearest.id] }) : s.profile;
    set({ position, moved: s.moved || Math.hypot(position[0], position[2] - 3) > 2, region: nearest.id, profile });
  },
  setWaypoint: waypoint => set({ waypoint }), select: selected => set({ selected }),
  requestScan: id => {
    const s = get(); if (s.scanId) return;
    const target = id ? specimenById(id) : SPECIMENS.filter(x => x.region === s.region && !s.profile.discoveries.includes(x.id)).sort((a, b) => Math.hypot(a.position[0] - s.position[0], a.position[2] - s.position[2]) - Math.hypot(b.position[0] - s.position[0], b.position[2] - s.position[2]))[0];
    if (!target) { s.notify('REGION CATALOGUED', 'All local signatures have been analysed. Open the map to continue.'); return; }
    if (s.profile.discoveries.includes(target.id)) { set({ selected: target.id, panel: 'research' }); return; }
    const dx = s.position[0] - target.position[0], dz = s.position[2] - target.position[2];
    const distance = Math.hypot(dx, dz), range = s.profile.upgrades.includes('scanner') ? 14 : 7;
    const approach: Vec3 = [target.position[0] + dx / Math.max(distance, 1) * 4, 0, target.position[2] + dz / Math.max(distance, 1) * 4];
    set({ scanId: target.id, selected: target.id, scanProgress: 0, spectrum: [], waypoint: distance <= range ? null : approach });
  },
  updateScan: (scanProgress, spectrum) => set({ scanProgress, spectrum }),
  completeScan: () => {
    const s = get(); const item = specimenById(s.scanId || ''); if (!item) return;
    const previousChapter = getChapter(s.profile.discoveries, s.profile.awakened);
    const profile = withAchievements({ ...s.profile, discoveries: [...new Set([...s.profile.discoveries, item.id])] });
    set({ profile, scanId: null, scanProgress: 1, waypoint: null });
    s.notify('DISCOVERY RECORDED', item.name + ' · +' + item.points + ' research credits');
    const nextChapter = getChapter(profile.discoveries, profile.awakened);
    if (previousChapter?.id !== nextChapter?.id) s.notify('MISSION UPDATED', nextChapter ? 'Chapter 0' + nextChapter.id + ' · ' + nextChapter.title : 'Expedition complete. The world remembers you.');
    for (const id of profile.achievements.filter(a => !s.profile.achievements.includes(a))) { const a = ACHIEVEMENTS.find(a => a.id === id); if (a) s.notify('INSIGNIA UNLOCKED', a.name); }
  },
  cancelScan: () => set({ scanId: null, scanProgress: 0, waypoint: null }),
  notify: (title, text) => set(s => ({ notices: [...s.notices.slice(-3), { id: Date.now() + Math.random(), title, text }] })),
  dismiss: id => set(s => ({ notices: s.notices.filter(n => n.id !== id) })),
  updateSettings: settings => set(s => ({ profile: { ...s.profile, settings: { ...s.profile.settings, ...settings } } })),
  setCallsign: callsign => set(s => ({ profile: { ...s.profile, callsign: callsign.trim().slice(0, 24) || 'EXPLORER 01' } })),
  addNote: text => { if (!text.trim()) return; set(s => ({ profile: withAchievements({ ...s.profile, notes: [{ id: crypto.randomUUID(), text: text.trim().slice(0, 4000), date: new Date().toISOString() }, ...s.profile.notes].slice(0, 100) }) })); get().notify('JOURNAL SAVED', 'Your field observation is stored with this expedition.'); },
  deleteNote: id => set(s => ({ profile: { ...s.profile, notes: s.profile.notes.filter(n => n.id !== id) } })),
  buyUpgrade: id => { const s = get(); const u = UPGRADES.find(u => u.id === id); if (!u || s.profile.upgrades.includes(id as 'scanner') || researchBalance(s.profile) < u.cost) return; set({ profile: { ...s.profile, upgrades: [...s.profile.upgrades, id as 'scanner'] } }); s.notify('SYSTEM UPGRADED', u.name + ' installed.'); },
  awaken: () => { const s = get(); if (s.profile.discoveries.length < 10) { s.notify('ARRAY INCOMPLETE', 'Catalogue all ten signatures before making contact.'); return; } set({ profile: withAchievements({ ...s.profile, awakened: true }), panel: 'transmission' }); s.notify('PLANETARY EVENT', 'Every light on Elyra-9 turns toward you.'); },
  toggleEngines: () => { set(s => ({ engines: !s.engines })); get().notify('PATHFINDER SYSTEMS', get().engines ? 'Ion drives online. Launch clearance granted.' : 'Ion drives in standby.'); },
  launch: () => { const s = get(); if (!s.engines) { s.notify('IGNITION REQUIRED', 'Activate the ion drives before launch.'); return; } set({ mode: 'flight', panel: null, position: [s.position[0], 8, s.position[2]], profile: { ...s.profile, achievements: [...new Set([...s.profile.achievements, 'pilot'])] } }); },
  toggleAudio: () => set(s => ({ audioEnabled: !s.audioEnabled })),
  setPhoto: photo => set(s => ({ photo: { ...s.photo, ...photo } })), capture: () => set(s => ({ captureTick: s.captureTick + 1 })),
  setJoystick: joystick => set({ joystick }), markRotated: () => set({ rotated: true }), completeTutorial: () => set(s => ({ profile: { ...s.profile, tutorialDone: true }, panel: null })),
  importProfile: input => { const profile = validateProfile(input); if (!profile) return false; set({ profile: withAchievements(profile), cloud: null, syncStatus: 'Imported local profile · cloud disconnected' }); get().notify('PROFILE RESTORED', 'Validated expedition data loaded successfully.'); return true; },
  reset: () => set({ profile: newProfile(), mode: 'home', panel: null, cloud: null, position: [0, 0, 3], region: 'landing', scanId: null, waypoint: null, selected: null, engines: false, syncStatus: 'Local save active' }),
  saveCloud: async () => {
    if (IS_STATIC_DEMO) { set({ syncStatus: 'Cloud save is disabled in this demo. Your local save is active.' }); return; }
    const s = get(); set({ syncStatus: 'Synchronizing…' });
    try {
      const res = await fetch(s.cloud ? '/api/expedition/' + s.cloud.id : '/api/expedition', { method: s.cloud ? 'PUT' : 'POST', headers: { 'Content-Type': 'application/json', ...(s.cloud ? { Authorization: 'Bearer ' + s.cloud.key } : {}) }, body: JSON.stringify({ profile: s.profile }) });
      const data = await res.json(); if (!res.ok) throw new Error(data.error || 'Cloud unavailable');
      set({ cloud: s.cloud || { id: data.id, key: data.key }, syncStatus: 'Cloud synchronized · ' + new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) });
      get().notify('CLOUD SAVE VERIFIED', 'Your expedition has been stored on the server.');
    } catch (e) { set({ syncStatus: e instanceof Error ? e.message : 'Cloud unavailable; local save is safe.' }); }
  },
  restoreCloud: async code => {
    if (IS_STATIC_DEMO) { set({ syncStatus: 'Cloud save is disabled in this demo. Import a local JSON backup instead.' }); return; }
    const [id, key] = code.trim().split('.'); if (!id || !key) { set({ syncStatus: 'Enter the complete recovery code.' }); return; }
    try { const r = await fetch('/api/expedition/' + encodeURIComponent(id), { headers: { Authorization: 'Bearer ' + key } }); const d = await r.json(); if (!r.ok) throw new Error(d.error || 'Restore failed'); const p = validateProfile(d.profile); if (!p) throw new Error('Invalid remote profile'); set({ profile: withAchievements(p), cloud: { id, key }, syncStatus: 'Cloud profile restored' }); get().notify('EXPEDITION RESTORED', 'Welcome back, ' + p.callsign + '.'); } catch (e) { set({ syncStatus: e instanceof Error ? e.message : 'Restore failed' }); }
  },
  tickTime: () => set(s => ({ profile: { ...s.profile, playSeconds: s.profile.playSeconds + 15 } })),
}), { name: 'orbital-expedition-v1', version: 1, storage: createJSONStorage(() => localStorage), skipHydration: true,
  partialize: s => ({ profile: s.profile, cloud: s.cloud }),
  merge: (saved, current) => { const data = saved as { profile?: unknown; cloud?: ExpeditionState['cloud'] } | undefined; const profile = validateProfile(data?.profile); return { ...current, profile: profile || newProfile(), cloud: data?.cloud && typeof data.cloud.id === 'string' && typeof data.cloud.key === 'string' ? data.cloud : null }; },
}));
