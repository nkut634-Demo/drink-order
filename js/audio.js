/**
 * 原生 Web Audio API 音效合成模組 (零外部音訊檔依賴)
 */
class SoundEngine {
  constructor() {
    this.enabled = true;
    this.ctx = null;
  }

  _ensureContext() {
    if (!this.enabled) return null;
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return null;
    if (!this.ctx) {
      this.ctx = new AudioCtx();
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  toggle() {
    this.enabled = !this.enabled;
    if (this.enabled) {
      this.playClick();
    }
    return this.enabled;
  }

  _playTone({ freq, duration, type = 'sine', volume = 0.12, delay = 0 }) {
    const ctx = this._ensureContext();
    if (!ctx) return;

    const startTime = ctx.currentTime + delay;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.type = type;
    osc.frequency.setValueAtTime(freq, startTime);

    gain.gain.setValueAtTime(0.001, startTime);
    gain.gain.exponentialRampToValueAtTime(volume, startTime + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.001, startTime + duration);

    osc.connect(gain);
    gain.connect(ctx.destination);

    osc.start(startTime);
    osc.stop(startTime + duration + 0.02);
  }

  playClick() {
    this._playTone({ freq: 620, duration: 0.06, type: 'triangle', volume: 0.08 });
  }

  playAddToCart() {
    this._playTone({ freq: 523.25, duration: 0.09, type: 'sine', volume: 0.11, delay: 0 });
    this._playTone({ freq: 659.25, duration: 0.09, type: 'sine', volume: 0.11, delay: 0.06 });
    this._playTone({ freq: 783.99, duration: 0.14, type: 'sine', volume: 0.12, delay: 0.12 });
  }

  playRemove() {
    this._playTone({ freq: 380, duration: 0.08, type: 'triangle', volume: 0.09, delay: 0 });
    this._playTone({ freq: 280, duration: 0.1, type: 'triangle', volume: 0.08, delay: 0.05 });
  }

  playError() {
    this._playTone({ freq: 220, duration: 0.12, type: 'sawtooth', volume: 0.07, delay: 0 });
    this._playTone({ freq: 185, duration: 0.16, type: 'sawtooth', volume: 0.07, delay: 0.1 });
  }

  playOrderSuccess() {
    const notes = [523.25, 659.25, 783.99, 1046.5];
    notes.forEach((freq, idx) => {
      this._playTone({
        freq,
        duration: idx === notes.length - 1 ? 0.28 : 0.11,
        type: 'triangle',
        volume: 0.12,
        delay: idx * 0.08
      });
    });
  }
}

window.SoundEngine = SoundEngine;
