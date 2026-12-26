'use client';
import { useExpedition } from '@/lib/expedition-store';
import { MissionsPanel, MapPanel } from './mission-map';
import { ResearchPanel } from './research';
import { ProfilePanel, SettingsPanel } from './profile-settings';
import { HelpPanel, PhotoPanel, PuzzlePanel, TransmissionPanel } from './experience-panels';
export default function Panels() { const panel = useExpedition(s => s.panel); switch (panel) { case 'missions': return <MissionsPanel />; case 'map': return <MapPanel />; case 'research': return <ResearchPanel />; case 'profile': return <ProfilePanel />; case 'settings': return <SettingsPanel />; case 'help': return <HelpPanel />; case 'photo': return <PhotoPanel />; case 'puzzle': return <PuzzlePanel />; case 'transmission': return <TransmissionPanel />; default: return null; } }
