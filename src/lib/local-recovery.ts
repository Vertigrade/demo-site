'use client';
import { validateProfile } from './profile';
export function prepareLocalSave(): 'ok' | 'recovered' | 'unavailable' {
  try { const raw = localStorage.getItem('orbital-expedition-v1'); if (!raw) return 'ok'; let valid = false; try { const parsed = JSON.parse(raw); valid = parsed.version === 1 && !!validateProfile(parsed.state?.profile); } catch { valid = false; }
    if (valid) return 'ok'; localStorage.setItem('orbital-expedition-recovery', raw); localStorage.removeItem('orbital-expedition-v1'); return 'recovered';
  } catch { return 'unavailable'; }
}
export function recoveryCopy() { try { return localStorage.getItem('orbital-expedition-recovery'); } catch { return null; } }
