// All sound is synthesised with WebAudio: no audio files, no network.
// Every effect is one small function so the game can call it by name.
export class SoundFX {
  constructor() {
    this.ctx = null;
    this.muted = false;
  }

  ensure() {
    if (!this.ctx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return;
      this.ctx = new AC();
    }
    if (this.ctx.state === 'suspended') this.ctx.resume();
  }

  toggleMute() {
    this.muted = !this.muted;
    return this.muted;
  }

  tone(freqFrom, freqTo, duration, type, volume) {
    if (this.muted || !this.ctx) return;
    const t0 = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = type || 'sine';
    osc.frequency.setValueAtTime(freqFrom, t0);
    osc.frequency.exponentialRampToValueAtTime(Math.max(1, freqTo), t0 + duration);
    gain.gain.setValueAtTime(volume || 0.12, t0);
    gain.gain.exponentialRampToValueAtTime(0.001, t0 + duration);
    osc.connect(gain).connect(this.ctx.destination);
    osc.start(t0);
    osc.stop(t0 + duration + 0.02);
  }

  noise(duration, volume, lowpass) {
    if (this.muted || !this.ctx) return;
    const t0 = this.ctx.currentTime;
    const len = Math.floor(this.ctx.sampleRate * duration);
    const buffer = this.ctx.createBuffer(1, len, this.ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
    const src = this.ctx.createBufferSource();
    src.buffer = buffer;
    const filter = this.ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = lowpass || 1200;
    const gain = this.ctx.createGain();
    gain.gain.setValueAtTime(volume || 0.15, t0);
    gain.gain.exponentialRampToValueAtTime(0.001, t0 + duration);
    src.connect(filter).connect(gain).connect(this.ctx.destination);
    src.start(t0);
  }

  jump() { this.tone(280, 620, 0.16, 'sine', 0.12); }
  doubleJump() { this.tone(420, 880, 0.14, 'triangle', 0.1); }
  dash() { this.noise(0.18, 0.14, 2400); }
  corn() { this.tone(880, 1320, 0.09, 'sine', 0.1); this.tone(1320, 1760, 0.1, 'sine', 0.07); }
  feather() { this.tone(520, 1040, 0.22, 'triangle', 0.12); }
  hide() { this.tone(300, 180, 0.25, 'sine', 0.1); }
  hit() { this.noise(0.22, 0.2, 500); this.tone(160, 60, 0.25, 'square', 0.12); }
  stumble() { this.tone(220, 110, 0.18, 'sawtooth', 0.08); }
  spotted() { this.tone(700, 700, 0.07, 'square', 0.09); this.tone(700, 700, 0.07, 'square', 0.09); }
  caught() {
    this.tone(392, 392, 0.18, 'sawtooth', 0.12);
    setTimeout(() => this.tone(311, 311, 0.18, 'sawtooth', 0.12), 180);
    setTimeout(() => this.tone(233, 110, 0.4, 'sawtooth', 0.12), 360);
  }
  escaped() {
    const notes = [523, 659, 784, 1047];
    notes.forEach((n, i) => setTimeout(() => this.tone(n, n, 0.22, 'triangle', 0.12), i * 130));
  }
  stage() { this.tone(440, 660, 0.15, 'triangle', 0.1); this.tone(660, 880, 0.15, 'triangle', 0.08); }
}
