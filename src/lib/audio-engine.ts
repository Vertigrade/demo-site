'use client';
import type { Settings } from './profile';
import type { RegionId } from './orbital-data';
class OrbitalAudio {
  context: AudioContext | null = null; master: GainNode | null = null; music: GainNode | null = null; effects: GainNode | null = null;
  drones: OscillatorNode[] = []; filter: BiquadFilterNode | null = null; settings: Settings | null = null;
  async start(settings: Settings) {
    this.settings = settings;
    if (!this.context) {
      this.context = new AudioContext(); const c = this.context;
      this.master = c.createGain(); this.master.connect(c.destination);
      this.music = c.createGain(); this.music.connect(this.master); this.effects = c.createGain(); this.effects.connect(this.master);
      this.filter = c.createBiquadFilter(); this.filter.type = 'lowpass'; this.filter.frequency.value = 450; this.filter.connect(this.music);
      [55, 82.4069, 110, 164.8138, 220.12].forEach((f, i) => { const o = c.createOscillator(); const g = c.createGain(); o.type = i < 2 ? 'sine' : 'triangle'; o.frequency.value = f; g.gain.value = .035 / (1 + i * .5); o.connect(g).connect(this.filter!); o.start(); this.drones.push(o); });
      const length = c.sampleRate * 4; const buffer = c.createBuffer(1, length, c.sampleRate); const samples = buffer.getChannelData(0); let last = 0;
      for (let i = 0; i < length; i++) { last = (last + (Math.random() * 2 - 1) * .02) / 1.02; samples[i] = last * 2.6; }
      const source = c.createBufferSource(); source.buffer = buffer; source.loop = true; const g = c.createGain(); g.gain.value = .12; source.connect(g).connect(this.effects); source.start();
    }
    await this.context.resume(); this.update(settings, true);
  }
  update(s: Settings, enabled: boolean) { this.settings = s; const c = this.context; if (!c || !this.master || !this.music || !this.effects) return; this.master.gain.setTargetAtTime(enabled ? s.master : 0, c.currentTime, .25); this.music.gain.setTargetAtTime(s.music, c.currentTime, .2); this.effects.gain.setTargetAtTime(s.sfx, c.currentTime, .2); }
  setListener(position: [number, number, number], forward: [number, number, number], up: [number, number, number]) { const c = this.context; if (!c) return; const l = c.listener, t = c.currentTime; [l.positionX, l.positionY, l.positionZ].forEach((p, i) => p.setTargetAtTime(position[i], t, .04)); [l.forwardX, l.forwardY, l.forwardZ].forEach((p, i) => p.setTargetAtTime(forward[i], t, .04)); [l.upX, l.upY, l.upZ].forEach((p, i) => p.setTargetAtTime(up[i], t, .04)); }
  toneAt(kind: 'step' | 'creature', position: [number, number, number], pitch = 1) { const c = this.context; if (!c || !this.effects) return; const o = c.createOscillator(), g = c.createGain(), p = c.createPanner(); p.panningModel = 'HRTF'; p.distanceModel = 'inverse'; p.refDistance = 2; p.maxDistance = 50; p.rolloffFactor = 1.25; p.positionX.value = position[0]; p.positionY.value = position[1]; p.positionZ.value = position[2]; const duration = kind === 'step' ? .085 : 1.1, f = (kind === 'step' ? 75 : 720) * pitch; o.type = kind === 'step' ? 'triangle' : 'sine'; o.frequency.setValueAtTime(f, c.currentTime); o.frequency.exponentialRampToValueAtTime(f * (kind === 'step' ? .5 : 1.4), c.currentTime + duration * .6); o.frequency.exponentialRampToValueAtTime(f * .8, c.currentTime + duration); g.gain.setValueAtTime(0, c.currentTime); g.gain.linearRampToValueAtTime(kind === 'step' ? .2 : .12, c.currentTime + .02); g.gain.exponentialRampToValueAtTime(.0001, c.currentTime + duration); o.connect(g).connect(p).connect(this.effects); o.start(); o.stop(c.currentTime + duration + .05); }
  biome(region: RegionId) { if (!this.context) return; const shift = { landing: 1, forest: 1.125, caves: .75, ocean: .89, ruins: 1.335 }[region]; this.drones.forEach((o, i) => o.frequency.setTargetAtTime([55, 82.4069, 110, 164.8138, 220.12][i] * shift, this.context!.currentTime, 3)); this.filter?.frequency.setTargetAtTime(region === 'caves' ? 240 : region === 'forest' ? 700 : 450, this.context.currentTime, 2); }
  tone(kind: 'scan' | 'discover' | 'step' | 'engine' | 'creature' | 'click', pan = 0) {
    const c = this.context; if (!c || !this.effects) return;
    const o = c.createOscillator(); const g = c.createGain(); const p = c.createStereoPanner(); p.pan.value = Math.min(1, Math.max(-1, pan));
    const duration = kind === 'engine' ? 2 : kind === 'discover' ? 1.2 : kind === 'step' ? .07 : .32;
    o.type = kind === 'step' || kind === 'engine' ? 'triangle' : 'sine';
    const f = { scan: 620, discover: 523.25, step: 80, engine: 35, creature: 950, click: 440 }[kind];
    o.frequency.setValueAtTime(f, c.currentTime); o.frequency.exponentialRampToValueAtTime(kind === 'engine' ? 140 : kind === 'discover' ? 1046.5 : f * .7, c.currentTime + duration);
    g.gain.setValueAtTime(0, c.currentTime); g.gain.linearRampToValueAtTime(kind === 'step' ? .11 : .065, c.currentTime + .015); g.gain.exponentialRampToValueAtTime(.0001, c.currentTime + duration);
    o.connect(g).connect(p).connect(this.effects); o.start(); o.stop(c.currentTime + duration + .1);
  }
}
export const orbitalAudio = new OrbitalAudio();
