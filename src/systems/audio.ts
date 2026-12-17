/**
 * Procedural audio: no audio files are downloaded. SFX and music are synthesised with WebAudio.
 * The AudioContext is created/resumed on the first user gesture (browser autoplay policy, iOS).
 */
import { SONGS, type Song, type VoiceId } from '../data/songs';

type Ctx = AudioContext;
const midiToHz = (m: number) => 440 * Math.pow(2, (m - 69) / 12);

class AudioEngine {
  ctx?: Ctx;
  private master!: GainNode;
  private musicBus!: GainNode;
  private sfxBus!: GainNode;
  private layerBase!: GainNode;
  private layerCombat!: GainNode;
  private noiseBuf!: AudioBuffer;
  private vol = { master: 0.8, music: 0.6, sfx: 0.8, muted: false };
  private last = new Map<string, number>();
  private loops = new Map<string, { stop: () => void; set?: (v: number) => void }>();

  // music state
  private song?: Song;
  private songId = '';
  private timer?: number;
  private nextTime = 0;
  private step = 0;
  private intensity = 0;

  unlock() {
    if (!this.ctx) {
      const AC = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (!AC) return;
      this.ctx = new AC();
      const c = this.ctx;
      this.master = c.createGain();
      const comp = c.createDynamicsCompressor();
      this.musicBus = c.createGain();
      this.sfxBus = c.createGain();
      this.layerBase = c.createGain();
      this.layerCombat = c.createGain();
      this.layerCombat.gain.value = 0;
      this.layerBase.connect(this.musicBus);
      this.layerCombat.connect(this.musicBus);
      this.musicBus.connect(this.master);
      this.sfxBus.connect(this.master);
      this.master.connect(comp);
      comp.connect(c.destination);
      const len = c.sampleRate * 2;
      this.noiseBuf = c.createBuffer(1, len, c.sampleRate);
      const d = this.noiseBuf.getChannelData(0);
      for (let i = 0; i < len; i++) d[i] = Math.random() * 2 - 1;
      this.applyVolumes();
    }
    if (this.ctx.state === 'suspended') void this.ctx.resume();
  }

  suspend() { if (this.ctx && this.ctx.state === 'running') void this.ctx.suspend(); }
  resume() { if (this.ctx && this.ctx.state === 'suspended') void this.ctx.resume(); }

  setVolumes(v: Partial<typeof this.vol>) { Object.assign(this.vol, v); this.applyVolumes(); }
  private applyVolumes() {
    if (!this.ctx) return;
    const t = this.ctx.currentTime;
    this.master.gain.setTargetAtTime(this.vol.muted ? 0 : this.vol.master, t, 0.02);
    this.musicBus.gain.setTargetAtTime(this.vol.music * 0.7, t, 0.02);
    this.sfxBus.gain.setTargetAtTime(this.vol.sfx, t, 0.02);
  }

  // ---------- primitives ----------
  private tone(o: { type?: OscillatorType; f: number; f2?: number; dur: number; vol?: number; att?: number; at?: number; lp?: number; dest?: AudioNode; detune?: number }) {
    const c = this.ctx!; const t0 = (o.at ?? c.currentTime);
    const osc = c.createOscillator(); const g = c.createGain();
    osc.type = o.type ?? 'sine';
    osc.frequency.setValueAtTime(o.f, t0);
    if (o.f2) osc.frequency.exponentialRampToValueAtTime(Math.max(1, o.f2), t0 + o.dur);
    if (o.detune) osc.detune.value = o.detune;
    const v = o.vol ?? 0.2; const att = o.att ?? 0.005;
    g.gain.setValueAtTime(0.0001, t0);
    g.gain.linearRampToValueAtTime(v, t0 + att);
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + o.dur);
    let n: AudioNode = osc;
    if (o.lp) { const f = c.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = o.lp; osc.connect(f); n = f; }
    n.connect(g); g.connect(o.dest ?? this.sfxBus);
    osc.start(t0); osc.stop(t0 + o.dur + 0.05);
  }
  private noise(o: { dur: number; vol?: number; type?: BiquadFilterType; f?: number; f2?: number; q?: number; at?: number; att?: number; dest?: AudioNode }) {
    const c = this.ctx!; const t0 = o.at ?? c.currentTime;
    const src = c.createBufferSource(); src.buffer = this.noiseBuf; src.loop = true;
    const f = c.createBiquadFilter(); f.type = o.type ?? 'lowpass';
    f.frequency.setValueAtTime(o.f ?? 1000, t0);
    if (o.f2) f.frequency.exponentialRampToValueAtTime(Math.max(20, o.f2), t0 + o.dur);
    f.Q.value = o.q ?? 0.7;
    const g = c.createGain();
    g.gain.setValueAtTime(0.0001, t0);
    g.gain.linearRampToValueAtTime(o.vol ?? 0.2, t0 + (o.att ?? 0.005));
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + o.dur);
    src.connect(f); f.connect(g); g.connect(o.dest ?? this.sfxBus);
    src.start(t0, Math.random()); src.stop(t0 + o.dur + 0.05);
  }

  /** Play a named sound effect. Rate-limited per name. */
  sfx(name: SfxName, arg = 0) {
    if (!this.ctx || this.vol.muted) return;
    const now = this.ctx.currentTime;
    const gap = SFX_GAP[name] ?? 0.03;
    if (now - (this.last.get(name) ?? -9) < gap) return;
    this.last.set(name, now);
    switch (name) {
      case 'shoot': this.tone({ type: 'square', f: 880 + Math.random() * 80, f2: 260, dur: 0.07, vol: 0.07 }); break;
      case 'flak': this.noise({ dur: 0.18, vol: 0.2, f: 2200, f2: 300 }); this.tone({ f: 140, f2: 50, dur: 0.15, vol: 0.25 }); break;
      case 'missile': this.noise({ dur: 0.6, vol: 0.16, type: 'bandpass', f: 400, f2: 2200, q: 2 }); break;
      case 'bombDrop': this.tone({ type: 'sine', f: 1000, f2: 220, dur: 0.6, vol: 0.12 }); break;
      case 'explode': this.noise({ dur: 0.55, vol: 0.35, f: 2400, f2: 120 }); this.tone({ f: 120, f2: 35, dur: 0.5, vol: 0.4 }); break;
      case 'bigExplode': this.noise({ dur: 1.2, vol: 0.5, f: 2200, f2: 80 }); this.tone({ f: 90, f2: 28, dur: 1.1, vol: 0.5 }); break;
      case 'hit': this.tone({ type: 'sawtooth', f: 220, f2: 70, dur: 0.16, vol: 0.2, lp: 1200 }); this.noise({ dur: 0.1, vol: 0.15, f: 3000 }); break;
      case 'tick': this.tone({ type: 'triangle', f: 1400, f2: 900, dur: 0.04, vol: 0.06 }); break;
      case 'pickup': { const base = 72 + Math.min(12, arg); this.tone({ type: 'triangle', f: midiToHz(base), dur: 0.12, vol: 0.16 }); this.tone({ type: 'triangle', f: midiToHz(base + 7), dur: 0.16, vol: 0.14, at: now + 0.07 }); break; }
      case 'star': this.tone({ f: 1320, dur: 0.18, vol: 0.14 }); this.tone({ f: 1760, dur: 0.22, vol: 0.12, at: now + 0.06 }); break;
      case 'powerup': [60, 64, 67, 72].forEach((m, i) => this.tone({ type: 'square', f: midiToHz(m + 12), dur: 0.1, vol: 0.09, at: now + i * 0.06 })); break;
      case 'alarm': this.tone({ type: 'square', f: 760, dur: 0.12, vol: 0.09 }); this.tone({ type: 'square', f: 560, dur: 0.12, vol: 0.09, at: now + 0.14 }); break;
      case 'bird': this.tone({ f: 1800, f2: 2600, dur: 0.08, vol: 0.05 }); this.tone({ f: 2400, f2: 1700, dur: 0.1, vol: 0.05, at: now + 0.09 }); break;
      case 'horn': this.tone({ type: 'sawtooth', f: 150, dur: 0.5, vol: 0.18, lp: 700, att: 0.04 }); this.tone({ type: 'sawtooth', f: 225, dur: 0.5, vol: 0.12, lp: 700, att: 0.04 }); break;
      case 'grapple': this.noise({ dur: 0.12, vol: 0.2, type: 'highpass', f: 2000 }); this.tone({ type: 'sawtooth', f: 200, f2: 900, dur: 0.25, vol: 0.1 }); break;
      case 'thunder': this.noise({ dur: 1.6, vol: 0.5, f: 700, f2: 60, att: 0.05 }); break;
      case 'click': this.tone({ type: 'triangle', f: 700, f2: 500, dur: 0.05, vol: 0.1 }); break;
      case 'drop': this.noise({ dur: 0.2, vol: 0.25, f: 500, f2: 120 }); this.tone({ f: 100, f2: 50, dur: 0.18, vol: 0.3 }); break;
      case 'splash': this.noise({ dur: 0.5, vol: 0.25, type: 'bandpass', f: 1800, f2: 500, q: 0.8 }); break;
      case 'shield': this.tone({ type: 'sine', f: 300, f2: 900, dur: 0.4, vol: 0.18 }); break;
      case 'boost': this.noise({ dur: 0.7, vol: 0.2, type: 'bandpass', f: 300, f2: 1800, q: 1.5 }); break;
      case 'camera': this.noise({ dur: 0.05, vol: 0.15, type: 'highpass', f: 3000 }); this.tone({ f: 1800, dur: 0.05, vol: 0.08, at: now + 0.06 }); break;
      case 'win': [60, 64, 67, 72, 76].forEach((m, i) => this.tone({ type: 'triangle', f: midiToHz(m + 12), dur: 0.3, vol: 0.16, at: now + i * 0.11 })); break;
      case 'lose': [67, 63, 60, 55].forEach((m, i) => this.tone({ type: 'sawtooth', f: midiToHz(m), dur: 0.4, vol: 0.12, lp: 900, at: now + i * 0.2 })); break;
      case 'board': [55, 60, 64, 67, 72].forEach((m, i) => this.tone({ type: 'square', f: midiToHz(m + 12), dur: 0.12, vol: 0.09, at: now + i * 0.07 })); break;
      case 'rescue': [67, 71, 74].forEach((m, i) => this.tone({ type: 'sine', f: midiToHz(m + 12), dur: 0.22, vol: 0.14, at: now + i * 0.09 })); break;
    }
  }

  /** Continuous sounds. `set` adjusts intensity 0..1. */
  loop(name: 'engine' | 'wind' | 'refuel' | 'sea', on: boolean) {
    if (!this.ctx) return;
    const has = this.loops.get(name);
    if (!on) { has?.stop(); this.loops.delete(name); return; }
    if (has) return;
    const c = this.ctx; const g = c.createGain(); g.gain.value = 0; g.connect(this.sfxBus);
    const stops: Array<() => void> = [];
    let set: ((v: number) => void) | undefined;
    if (name === 'engine') {
      const o1 = c.createOscillator(), o2 = c.createOscillator(); o1.type = 'sawtooth'; o2.type = 'square';
      o1.frequency.value = 52; o2.frequency.value = 52.7;
      const lp = c.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 260;
      o1.connect(lp); o2.connect(lp); lp.connect(g); o1.start(); o2.start();
      g.gain.value = 0.05;
      set = (v) => { const t = c.currentTime; o1.frequency.setTargetAtTime(48 + v * 30, t, 0.1); o2.frequency.setTargetAtTime(48.7 + v * 30, t, 0.1); g.gain.setTargetAtTime(0.04 + v * 0.05, t, 0.1); };
      stops.push(() => { o1.stop(); o2.stop(); });
    } else {
      const src = c.createBufferSource(); src.buffer = this.noiseBuf; src.loop = true;
      const f = c.createBiquadFilter();
      f.type = name === 'refuel' ? 'highpass' : 'lowpass';
      f.frequency.value = name === 'wind' ? 500 : name === 'sea' ? 700 : 3000;
      src.connect(f); f.connect(g); src.start();
      g.gain.value = name === 'refuel' ? 0.08 : 0.05;
      const lfo = c.createOscillator(), lg = c.createGain(); lfo.frequency.value = name === 'sea' ? 0.18 : 0.12; lg.gain.value = 250;
      lfo.connect(lg); lg.connect(f.frequency); lfo.start();
      set = (v) => g.gain.setTargetAtTime(0.02 + v * 0.1, c.currentTime, 0.2);
      stops.push(() => { src.stop(); lfo.stop(); });
    }
    this.loops.set(name, { stop: () => { g.gain.setTargetAtTime(0, c.currentTime, 0.05); setTimeout(() => { stops.forEach((s) => { try { s(); } catch { /* */ } }); g.disconnect(); }, 300); }, set });
  }
  loopLevel(name: string, v: number) { this.loops.get(name)?.set?.(v); }
  stopAllLoops() { for (const k of [...this.loops.keys()]) this.loop(k as 'engine', false); }

  // ---------- music ----------
  playSong(id: string) {
    if (!this.ctx) { this.songId = id; return; }
    if (this.songId === id && this.timer) return;
    this.stopSong();
    const s = SONGS[id]; if (!s) return;
    this.song = s; this.songId = id; this.step = 0; this.nextTime = this.ctx.currentTime + 0.1;
    this.timer = window.setInterval(() => this.pump(), 30);
  }
  stopSong() { if (this.timer) clearInterval(this.timer); this.timer = undefined; this.songId = ''; }
  currentSong() { return this.songId; }
  /** 0 = calm, 1 = full combat: fades drum/arp layer. */
  setIntensity(v: number) {
    this.intensity = v;
    if (this.ctx) this.layerCombat.gain.setTargetAtTime(Math.max(0, Math.min(1, v)), this.ctx.currentTime, 0.6);
  }
  private pump() {
    const c = this.ctx, s = this.song; if (!c || !s) return;
    const stepDur = 60 / s.bpm / (s.stepsPerBar / s.beatsPerBar);
    while (this.nextTime < c.currentTime + 0.18) {
      this.playStep(s, this.step, this.nextTime, stepDur);
      this.nextTime += stepDur; this.step++;
    }
  }
  private deg(s: Song, d: number) {
    const n = s.scale.length; const o = Math.floor(d / n); const i = ((d % n) + n) % n;
    return s.root + s.scale[i] + 12 * o;
  }
  private playStep(s: Song, step: number, at: number, dur: number) {
    const bar = Math.floor(step / s.stepsPerBar); const k = step % s.stepsPerBar;
    const chord = s.chords[bar % s.chords.length];
    const lead = s.lead[bar % s.lead.length][k];
    const base = this.layerBase, comb = this.layerCombat;
    if (lead !== null && lead !== undefined) this.voice(s.voices.lead, midiToHz(this.deg(s, lead + chord) + 12), dur * (s.leadLen ?? 1.6), 0.16, at, base);
    const b = s.bass[k % s.bass.length];
    if (b !== null && b !== undefined) this.voice(s.voices.bass, midiToHz(this.deg(s, chord + b) - 12), dur * 1.8, 0.2, at, base);
    if (k === 0) this.voice(s.voices.pad, midiToHz(this.deg(s, chord + 2)), dur * s.stepsPerBar * 1.02, 0.07, at, base);
    if (k === 0) this.voice(s.voices.pad, midiToHz(this.deg(s, chord + 4)), dur * s.stepsPerBar * 1.02, 0.06, at, base);
    // combat layer
    const arp = s.arp[k % s.arp.length];
    if (arp !== null && arp !== undefined) this.voice(s.voices.arp, midiToHz(this.deg(s, chord + arp) + 12), dur * 1.2, 0.09, at, comb);
    const dr = s.drums[k % s.drums.length];
    if (dr) { if (dr.includes('k')) this.voice('kick', 60, dur, 0.5, at, comb); if (dr.includes('s')) this.voice('snare', 200, dur, 0.25, at, comb); if (dr.includes('h')) this.voice('hat', 8000, dur * 0.5, 0.1, at, comb); }
  }
  private voice(id: VoiceId, f: number, dur: number, vol: number, at: number, dest: AudioNode) {
    switch (id) {
      case 'accordion': this.tone({ type: 'sawtooth', f, dur, vol: vol * 0.7, at, dest, lp: 2200, att: 0.03, detune: -8 }); this.tone({ type: 'sawtooth', f, dur, vol: vol * 0.7, at, dest, lp: 2200, att: 0.03, detune: 8 }); break;
      case 'brass': this.tone({ type: 'sawtooth', f, dur, vol, at, dest, lp: 1500, att: 0.06 }); break;
      case 'strings': this.tone({ type: 'sawtooth', f, dur, vol: vol * 0.7, at, dest, lp: 1800, att: 0.12, detune: -6 }); this.tone({ type: 'sawtooth', f, dur, vol: vol * 0.7, at, dest, lp: 1800, att: 0.12, detune: 6 }); break;
      case 'pan': this.tone({ type: 'sine', f, dur, vol: vol * 1.2, at, dest, att: 0.04 }); this.noise({ dur, vol: vol * 0.25, type: 'bandpass', f, q: 8, at, dest, att: 0.04 }); break;
      case 'pluck': this.tone({ type: 'triangle', f, dur: Math.min(dur, 0.35), vol, at, dest, att: 0.003 }); break;
      case 'harmonica': this.tone({ type: 'square', f, dur, vol: vol * 0.6, at, dest, lp: 2400, att: 0.05 }); break;
      case 'bass': this.tone({ type: 'triangle', f, dur, vol, at, dest, att: 0.01, lp: 500 }); break;
      case 'pad': this.tone({ type: 'sine', f, dur, vol, at, dest, att: 0.25 }); break;
      case 'bell': this.tone({ type: 'sine', f, dur: dur * 2, vol, at, dest }); this.tone({ type: 'sine', f: f * 2.01, dur, vol: vol * 0.4, at, dest }); break;
      case 'kick': this.tone({ f: 130, f2: 40, dur: 0.18, vol, at, dest }); break;
      case 'snare': this.noise({ dur: 0.12, vol: vol * 0.8, type: 'highpass', f: 1500, at, dest }); break;
      case 'hat': this.noise({ dur: 0.04, vol, type: 'highpass', f: 7000, at, dest }); break;
    }
  }
}

export type SfxName = 'shoot' | 'flak' | 'missile' | 'bombDrop' | 'explode' | 'bigExplode' | 'hit' | 'tick' | 'pickup' | 'star' | 'powerup' | 'alarm' | 'bird' | 'horn' | 'grapple' | 'thunder' | 'click' | 'drop' | 'splash' | 'shield' | 'boost' | 'camera' | 'win' | 'lose' | 'board' | 'rescue';
const SFX_GAP: Partial<Record<SfxName, number>> = { shoot: 0.05, tick: 0.04, hit: 0.08, pickup: 0.03, bird: 0.15, alarm: 0.4, explode: 0.05 };

export const audio = new AudioEngine();
