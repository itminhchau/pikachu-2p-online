/**
 * Web Audio API sound effects and optional chiptune adventure background music.
 */

(function (global) {
  const App = (global.PikachuApp = global.PikachuApp || {});
  class SoundManager {
  constructor() {
    this.ctx = null;
    this.sfxEnabled = true;
    this.bgmEnabled = false;
    this.bgmTimer = null;
    this.bgmStep = 0;
  }

  ensureContext() {
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return null;
      this.ctx = new AudioCtx();
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  playTone(freq, duration, type = 'sine', gainVal = 0.14, delay = 0, slideTo = null) {
    if (!this.sfxEnabled) return;
    const ctx = this.ensureContext();
    if (!ctx) return;

    const now = ctx.currentTime + delay;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    if (slideTo) {
      osc.frequency.exponentialRampToValueAtTime(slideTo, now + duration);
    }

    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(gainVal, now + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.001, now + duration);

    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + duration + 0.02);
  }

  playSelect(player = 1) {
    const base = player === 1 ? 520 : 620;
    this.playTone(base, 0.08, 'triangle', 0.12, 0, base * 1.18);
  }

  playDeselect() {
    this.playTone(360, 0.07, 'sine', 0.08, 0, 280);
  }

  playMatch(combo = 1) {
    const semitoneBoost = Math.min(combo - 1, 10);
    const root = 523.25 * Math.pow(2, semitoneBoost / 12);
    this.playTone(root, 0.11, 'triangle', 0.16, 0);
    this.playTone(root * 1.25, 0.12, 'triangle', 0.15, 0.055);
    this.playTone(root * 1.5, 0.18, 'sine', 0.16, 0.11);
    if (combo >= 3) {
      // Electric Pikachu zap accent
      this.playTone(1200, 0.12, 'sawtooth', 0.05, 0.04, 480);
    }
  }

  playError() {
    this.playTone(210, 0.12, 'sawtooth', 0.08, 0, 150);
    this.playTone(165, 0.14, 'sawtooth', 0.07, 0.08, 120);
  }

  playShuffle() {
    const notes = [330, 392, 494, 587, 659];
    notes.forEach((n, idx) => {
      this.playTone(n, 0.09, 'triangle', 0.1, idx * 0.04);
    });
  }

  playHint() {
    this.playTone(784, 0.12, 'sine', 0.12, 0);
    this.playTone(1046.5, 0.2, 'sine', 0.12, 0.1);
  }

  playTick() {
    this.playTone(880, 0.05, 'square', 0.04, 0);
  }

  playLevelClear() {
    const melody = [
      { f: 523.25, d: 0.12, t: 0 },
      { f: 659.25, d: 0.12, t: 0.12 },
      { f: 783.99, d: 0.12, t: 0.24 },
      { f: 1046.5, d: 0.35, t: 0.36 },
      { f: 783.99, d: 0.12, t: 0.56 },
      { f: 1046.5, d: 0.45, t: 0.7 },
    ];
    melody.forEach((n) => this.playTone(n.f, n.d, 'triangle', 0.16, n.t));
  }

  playGameOver() {
    const notes = [392, 349.23, 311.13, 261.63];
    notes.forEach((n, i) => this.playTone(n, 0.24, 'sawtooth', 0.07, i * 0.18));
  }

  startBGM() {
    if (this.bgmTimer) return;
    this.bgmEnabled = true;
    // Cheerful adventure 8-bit loop
    const pattern = [
      523.25, 659.25, 783.99, 659.25, 880.0, 783.99, 659.25, 587.33,
      523.25, 587.33, 659.25, 783.99, 659.25, 587.33, 523.25, 0,
    ];
    this.bgmTimer = window.setInterval(() => {
      if (!this.bgmEnabled) return;
      const ctx = this.ensureContext();
      if (!ctx) return;
      const freq = pattern[this.bgmStep % pattern.length];
      this.bgmStep++;
      if (freq > 0) {
        const now = ctx.currentTime;
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(freq, now);
        gain.gain.setValueAtTime(0.001, now);
        gain.gain.linearRampToValueAtTime(0.035, now + 0.02);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.2);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(now);
        osc.stop(now + 0.22);
      }
    }, 240);
  }

  stopBGM() {
    this.bgmEnabled = false;
    if (this.bgmTimer) {
      clearInterval(this.bgmTimer);
      this.bgmTimer = null;
    }
  }

  toggleBGM() {
    if (this.bgmEnabled) {
      this.stopBGM();
    } else {
      this.startBGM();
    }
    return this.bgmEnabled;
  }
}

const sound = new SoundManager();
  App.sound = sound;
})(window);
