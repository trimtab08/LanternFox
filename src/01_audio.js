// ---------- audio: all sound is synthesized ----------
const PENTA = [0, 2, 4, 7, 9, 12, 14, 16, 19, 21, 24, 26, 28, 31, 33, 36];
const mtof = (m) => 440 * Math.pow(2, (m - 69) / 12);
const GAPS = { grow: 0.2, spore: 0.12, chirp: 0.3, howl: 0.8, rescue: 0.3, snip: 0.12, bloom: 0.05, hit: 0.045, pop: 0.035, gem: 0.028, shoot: 0.07, zap: 0.08, boom: 0.09, swipe: 0.09, tick: 0.045, coin: 0.05, hurt: 0.12 };
const Snd = {
  ctx: null, sfx: null, mus: null, noise: null, last: {},
  init() {
    if (this.ctx) {
      if (this.ctx.state === 'suspended') this.ctx.resume().catch(() => {});
      return;
    }
    try {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return;
      const c = new AC();
      this.ctx = c;
      const comp = c.createDynamicsCompressor();
      comp.threshold.value = -16; comp.ratio.value = 5; comp.attack.value = 0.004; comp.release.value = 0.2;
      comp.connect(c.destination);
      this.sfx = c.createGain(); this.sfx.connect(comp);
      this.mus = c.createGain(); this.mus.connect(comp);
      const len = c.sampleRate | 0;
      const b = c.createBuffer(1, len, c.sampleRate);
      const ch = b.getChannelData(0);
      for (let i = 0; i < len; i++) ch[i] = Math.random() * 2 - 1;
      this.noise = b;
      this.apply();
      setTimeout(() => Music.start(), 0);
    } catch (e) { this.ctx = null; }
  },
  apply() {
    if (!this.ctx) return;
    this.sfx.gain.value = Save.d.set.sfx ? 0.5 : 0;
    this.mus.gain.value = Save.d.set.music ? 0.3 : 0;
  },
  suspend() { if (this.ctx && this.ctx.state === 'running') this.ctx.suspend().catch(() => {}); },
  resume() { if (this.ctx && this.ctx.state === 'suspended') this.ctx.resume().catch(() => {}); },
  tone(f, dur, type, vol, slide, delay, dest) {
    const c = this.ctx, t = c.currentTime + (delay || 0);
    const o = c.createOscillator(), g = c.createGain();
    o.type = type || 'sine';
    o.frequency.setValueAtTime(f, t);
    if (slide) o.frequency.exponentialRampToValueAtTime(Math.max(20, slide), t + dur);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(Math.max(0.0002, vol), t + 0.008);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g); g.connect(dest || this.sfx);
    o.start(t); o.stop(t + dur + 0.03);
  },
  nz(dur, vol, ftype, freq, delay, q, dest) {
    const c = this.ctx, t = c.currentTime + (delay || 0);
    const s = c.createBufferSource(); s.buffer = this.noise;
    const f = c.createBiquadFilter(); f.type = ftype || 'lowpass'; f.frequency.value = freq || 1000; f.Q.value = q || 0.8;
    const g = c.createGain();
    g.gain.setValueAtTime(Math.max(0.0002, vol), t);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    s.connect(f); f.connect(g); g.connect(dest || this.sfx);
    s.start(t, Math.random() * 0.5); s.stop(t + dur + 0.03);
  },
  play(name, p) {
    if (!this.ctx || !Save.d.set.sfx || this.ctx.state !== 'running') return;
    const now = this.ctx.currentTime;
    const gap = GAPS[name] || 0.03;
    if (this.last[name] !== undefined && now - this.last[name] < gap) return;
    this.last[name] = now;
    try { this.voice(name, p || 0); } catch (e) { /* never let audio break the game */ }
  },
  voice(name, p) {
    switch (name) {
      case 'gem': {
        const f = mtof(76 + PENTA[Math.min(p, PENTA.length - 1)]);
        this.tone(f, 0.08, 'sine', 0.11); this.tone(f * 2, 0.05, 'triangle', 0.03);
        break;
      }
      case 'coin': this.tone(1318, 0.07, 'triangle', 0.12); this.tone(1976, 0.14, 'triangle', 0.1, 0, 0.05); break;
      case 'hit': this.nz(0.03, 0.05, 'highpass', 2600); break;
      case 'pop': this.tone(rr(340, 460), 0.09, 'sine', 0.1, 140); break;
      case 'hurt': this.tone(160, 0.2, 'square', 0.09, 70); this.nz(0.15, 0.16, 'lowpass', 500); break;
      case 'shoot': this.tone(rr(620, 700), 0.06, 'triangle', 0.035, 980); break;
      case 'swipe': this.nz(0.11, 0.09, 'bandpass', 1800, 0, 1.5); break;
      case 'zap': this.nz(0.09, 0.1, 'bandpass', 3200, 0, 2); this.tone(1800, 0.06, 'square', 0.03, 500); break;
      case 'boom': this.nz(0.28, 0.2, 'lowpass', 520); this.tone(110, 0.24, 'sine', 0.18, 40); break;
      case 'levelup': [72, 76, 79, 84, 88].forEach((m, i) => this.tone(mtof(m), 0.22, 'triangle', 0.13, 0, i * 0.055)); break;
      case 'select': this.tone(880, 0.1, 'triangle', 0.13); this.tone(1320, 0.18, 'sine', 0.1, 0, 0.06); break;
      case 'click': this.tone(720, 0.05, 'triangle', 0.08); break;
      case 'tick': this.tone(1500 + p * 40, 0.03, 'square', 0.035); break;
      case 'chest': [60, 64, 67, 72, 76, 79, 84].forEach((m, i) => this.tone(mtof(m), 0.3, 'triangle', 0.1, 0, i * 0.05)); this.nz(0.6, 0.05, 'highpass', 5000); break;
      case 'morph': [60, 62, 64, 67, 69, 72, 74, 76, 79, 81, 84, 86].forEach((m, i) => this.tone(mtof(m), 0.2, 'triangle', 0.05 + i * 0.003, 0, 1.5 * Math.sqrt(i / 11))); break;   // a climb that quickens, under a form changing
      case 'evolve': [48, 55, 60, 64, 67, 72].forEach((m) => this.tone(mtof(m), 1.0, 'sawtooth', 0.035)); [84, 88, 91, 96].forEach((m, i) => this.tone(mtof(m), 0.4, 'triangle', 0.09, 0, 0.1 + i * 0.08)); break;
      case 'warn': this.tone(98, 0.7, 'sawtooth', 0.09, 82); this.tone(98, 0.7, 'sawtooth', 0.09, 82, 0.8); break;
      case 'heal': this.tone(660, 0.12, 'sine', 0.09, 990); break;
      case 'quest': [67, 72, 76, 79].forEach((m, i) => this.tone(mtof(m), 0.25, 'triangle', 0.11, 0, i * 0.08)); break;
      case 'victory': [60, 64, 67, 72, 67, 72, 76, 79, 84].forEach((m, i) => this.tone(mtof(m), 0.4, 'triangle', 0.12, 0, i * 0.12)); break;
      case 'death': [64, 60, 57, 52].forEach((m, i) => this.tone(mtof(m), 0.35, 'triangle', 0.1, 0, i * 0.16)); break;
      case 'bell': this.tone(1046, 0.6, 'sine', 0.12); this.tone(1568, 0.6, 'sine', 0.07, 0, 0.02); break;
      case 'buy': this.tone(988, 0.08, 'triangle', 0.12); this.tone(1318, 0.12, 'triangle', 0.12, 0, 0.07); this.tone(1976, 0.2, 'sine', 0.08, 0, 0.14); break;
      case 'deny': this.tone(220, 0.12, 'square', 0.05, 180); break;
      case 'bloom': {
        const n = Math.max(1, p);
        [72, 76, 79, 84, 88, 91, 96, 100, 103, 108].slice(0, Math.min(10, 2 + n)).forEach((m, i) => this.tone(mtof(m), 0.32, 'triangle', 0.09, 0, i * 0.035));
        this.tone(mtof(60), 0.6, 'sine', 0.12); this.tone(mtof(67), 0.6, 'sine', 0.08);
        this.nz(0.5, 0.05, 'highpass', 6000);
        break;
      }
      case 'perfect':
        [72, 79, 84, 88, 91, 96, 100, 103, 108].forEach((m, i) => this.tone(mtof(m), 0.45, 'triangle', 0.1, 0, i * 0.04));
        [60, 64, 67, 72].forEach((m) => this.tone(mtof(m), 0.9, 'sine', 0.07));
        this.nz(0.7, 0.06, 'highpass', 7000);
        break;
      case 'snip': this.tone(2400, 0.05, 'square', 0.05, 900); this.nz(0.06, 0.08, 'highpass', 4000); break;
      case 'grow': {
        const base = [60, 62, 65, 67][Math.min(3, p)] || 60;
        [0, 7, 12, 16, 19].slice(0, 3 + Math.min(2, p)).forEach((m, i) => this.tone(mtof(base + 12 + m), 0.5, 'triangle', 0.08, 0, i * 0.07));
        this.tone(mtof(base), 0.9, 'sine', 0.1); this.nz(0.4, 0.04, 'bandpass', 2400, 0.05, 0.7);
        break;
      }
      case 'spore': this.nz(0.22, 0.07, 'bandpass', 900, 0, 1.2); this.tone(rr(180, 230), 0.12, 'sine', 0.05, 120); break;
      case 'elf': [79, 84, 88].forEach((m, i) => this.tone(mtof(m), 0.25, 'triangle', 0.07, 0, i * 0.06)); this.tone(mtof(67), 0.5, 'sine', 0.06); break;
      case 'card': this.nz(0.12, 0.08, 'bandpass', 2600, 0, 1.4); this.tone(1320, 0.12, 'triangle', 0.08, 1760, 0.05); this.tone(1760, 0.18, 'sine', 0.06, 0, 0.12); break;
      case 'pet': { const b = [72, 79, 76, 67, 74, 62][p] || 72; this.tone(mtof(b), 0.12, 'sine', 0.07, mtof(b + 5)); this.tone(mtof(b + 7), 0.16, 'triangle', 0.05, 0, 0.08); break; }
      case 'song': [67, 71, 74, 79, 76, 74, 71, 72, 76, 79, 84].forEach((m, i) => this.tone(mtof(m), 0.32, 'triangle', 0.08, 0, i * 0.17)); [55, 59, 62].forEach((m, i) => this.tone(mtof(m), 1.6, 'sine', 0.04, 0, i * 0.6)); break;
      case 'tend': [79, 83, 86, 91].forEach((m, i) => this.tone(mtof(m), 0.2, 'sine', 0.07, 0, i * 0.05)); this.nz(0.3, 0.04, 'highpass', 6000); break;
      case 'firefly': for (let i = 0; i < 8; i++) this.tone(rr(1800, 3200), 0.09, 'sine', 0.04, 0, i * 0.07); break;
      case 'speak': this.tone(mtof(76), 0.3, 'sine', 0.06, mtof(83)); this.tone(mtof(88), 0.3, 'triangle', 0.04, 0, 0.12); break;
      case 'friend': [72, 76, 79, 84, 88, 91].forEach((m, i) => this.tone(mtof(m), 0.32, 'triangle', 0.1, 0, i * 0.07)); this.nz(0.5, 0.04, 'highpass', 5000); break;
      case 'talk': for (let i = 0; i < 4; i++) this.tone(rr(520, 760), 0.05, 'triangle', 0.045, 0, i * 0.07); break;
      case 'chirp': this.tone(2400, 0.06, 'sine', 0.06, 3200); this.tone(2900, 0.07, 'sine', 0.05, 3600, 0.09); break;
      case 'howl': this.tone(330, 0.7, 'sawtooth', 0.045, 560); this.tone(332, 0.7, 'triangle', 0.05, 540, 0.02); break;
      case 'rescue': [76, 79, 84, 88].forEach((m, i) => this.tone(mtof(m), 0.25, 'triangle', 0.11, 0, i * 0.06)); break;
      case 'catch': [84, 91, 96].forEach((m, i) => this.tone(mtof(m) * (1 + (p || 0) * 0.06), 0.16, 'sine', 0.08, 0, i * 0.04)); break;
      case 'stir': this.nz(0.18, 0.06, 'bandpass', 900, 0, 1.2); this.tone(520, 0.12, 'triangle', 0.05, 380); break;
      case 'combo': this.tone(mtof(84 + Math.min(p, 8) * 2), 0.15, 'triangle', 0.1); this.tone(mtof(91 + Math.min(p, 8) * 2), 0.2, 'sine', 0.07, 0, 0.05); break;
    }
  },
};

// ---------- music: a small generative night tune ----------
const Music = {
  on: false, step: 0, nextT: 0, timer: 0, bpm: 88, intensity: 0,
  chords: [[57, 60, 64], [53, 57, 60], [48, 52, 55], [55, 59, 62]],
  start() {
    if (!Snd.ctx || this.on) return;
    this.on = true;
    this.nextT = Snd.ctx.currentTime + 0.12;
    this.timer = setInterval(() => this.sched(), 70);
  },
  stop() { this.on = false; clearInterval(this.timer); },
  sched() {
    const c = Snd.ctx;
    if (!c || c.state !== 'running') return;
    const spb = 60 / this.bpm / 2;
    if (this.nextT < c.currentTime - 0.05) this.nextT = c.currentTime + 0.05;
    while (this.nextT < c.currentTime + 0.3) { this.note(this.step, this.nextT - c.currentTime, spb); this.nextT += spb; this.step++; }
  },
  note(s, d, spb) {
    if (!Save.d.set.music) return;
    const bar = Math.floor(s / 8) % 4, ch = this.chords[bar], k = s % 8, M = Snd.mus;
    try {
      if (k === 0) {
        ch.forEach((m) => Snd.tone(mtof(m), spb * 8, 'sine', 0.035, 0, d, M));
        Snd.tone(mtof(ch[0] - 12), spb * 3.5, 'triangle', 0.09, 0, d, M);
      }
      if (k === 4) Snd.tone(mtof(ch[0] - 12), spb * 2.5, 'triangle', 0.06, 0, d, M);
      const pat = [0, 1, 2, 1, 2, 0, 1, 2];
      const variation = (Math.floor(s / 32) % 2) ? 12 : 0;
      if (k !== 7 || bar % 2) Snd.tone(mtof(ch[pat[k]] + 12 + (k === 6 ? variation : 0)), spb * 1.4, 'triangle', 0.028, 0, d, M);
      if (this.intensity > 0) {
        if (k % 2 === 1) Snd.nz(0.04, 0.025 * this.intensity, 'highpass', 7000, d, 1, M);
        if (k === 0 || k === 4) Snd.tone(120, 0.16, 'sine', 0.12 * this.intensity, 45, d, M);
        if (k === 2 || k === 6) Snd.nz(0.1, 0.04 * this.intensity, 'bandpass', 1800, d, 1, M);
      }
    } catch (e) { /* ignore */ }
  },
};
