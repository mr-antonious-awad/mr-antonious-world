// أصوات اللعبة — كلها مولّدة بـ WebAudio، مفيش أي ملفات صوت خارجية
export class Sfx {
  constructor() {
    this.enabled = true;
    this.ctx = null;
  }
  init() {
    if (this.ctx) return;
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return;
    this.ctx = new AC();
    this.master = this.ctx.createGain();
    this.master.gain.value = 0.5;
    this.master.connect(this.ctx.destination);
  }
  resume() {
    if (this.ctx && this.ctx.state === 'suspended') this.ctx.resume();
  }
  setEnabled(v) {
    this.enabled = v;
    if (this.master) this.master.gain.value = v ? 0.5 : 0;
  }
  tone(freq, dur = 0.15, type = 'sine', vol = 0.3, slideTo = null) {
    if (!this.enabled || !this.ctx) return;
    const t = this.ctx.currentTime;
    const o = this.ctx.createOscillator();
    const g = this.ctx.createGain();
    o.type = type;
    o.frequency.setValueAtTime(freq, t);
    if (slideTo) o.frequency.exponentialRampToValueAtTime(slideTo, t + dur);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(vol, t + 0.02);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g).connect(this.master);
    o.start(t);
    o.stop(t + dur + 0.02);
  }
  click() { this.tone(520, 0.08, 'triangle', 0.18); }
  step(run) { this.tone(run ? 130 : 100, 0.07, 'sine', 0.06, 70); }
  jump() { this.tone(300, 0.18, 'sine', 0.16, 620); }
  correct() { this.tone(660, 0.14, 'sine', 0.22); setTimeout(() => this.tone(990, 0.2, 'sine', 0.2), 110); }
  wrong() { this.tone(190, 0.28, 'sawtooth', 0.14, 110); }
  coin() { this.tone(880, 0.09, 'square', 0.13); setTimeout(() => this.tone(1320, 0.14, 'square', 0.11), 80); }
  gate() {
    if (!this.enabled || !this.ctx) return;
    const t = this.ctx.currentTime;
    const o = this.ctx.createOscillator();
    const g = this.ctx.createGain();
    o.type = 'sawtooth';
    o.frequency.setValueAtTime(90, t);
    o.frequency.linearRampToValueAtTime(45, t + 1.4);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.linearRampToValueAtTime(0.12, t + 0.2);
    g.gain.linearRampToValueAtTime(0.0001, t + 1.5);
    o.connect(g).connect(this.master);
    o.start(t); o.stop(t + 1.6);
  }
  reward() {
    [523, 659, 784, 1046].forEach((f, i) => setTimeout(() => this.tone(f, 0.22, 'sine', 0.2), i * 110));
  }
}
