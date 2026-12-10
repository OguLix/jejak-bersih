const MUTE_STORAGE_KEY = 'jejak_bersih_muted';

class RetroSoundEngine {
  private ctx: AudioContext | null = null;
  private muted: boolean = false;

  constructor() {
    try {
      this.muted = localStorage.getItem(MUTE_STORAGE_KEY) === 'true';
    } catch {
      this.muted = false;
    }
  }

  public isMuted(): boolean {
    return this.muted;
  }

  public setMuted(val: boolean): void {
    this.muted = val;
    try {
      localStorage.setItem(MUTE_STORAGE_KEY, String(val));
    } catch {
      // Ignore storage failures
    }
  }

  public toggleMute(): boolean {
    this.setMuted(!this.muted);
    if (!this.muted) {
      this.playClick();
    }
    return this.muted;
  }

  private ensureContext(): AudioContext | null {
    if (this.muted) return null;
    if (typeof window === 'undefined') return null;
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) return null;
      this.ctx = new AudioCtx();
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  private playTone(
    freq: number,
    duration: number,
    type: OscillatorType = 'square',
    gainPeak = 0.08,
    delay = 0,
    slideTo?: number
  ) {
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime + delay;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    if (slideTo !== undefined) {
      osc.frequency.exponentialRampToValueAtTime(Math.max(40, slideTo), now + duration);
    }

    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(gainPeak, now + 0.012);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + duration + 0.02);
  }

  public playClick() {
    this.playTone(580, 0.06, 'triangle', 0.08, 0, 720);
  }

  public playPickup() {
    this.playTone(440, 0.07, 'square', 0.06, 0, 660);
    this.playTone(660, 0.09, 'triangle', 0.08, 0.055, 880);
  }

  public playBagFull() {
    this.playTone(220, 0.09, 'sawtooth', 0.06, 0, 170);
    this.playTone(170, 0.11, 'sawtooth', 0.05, 0.09, 140);
  }

  public playCorrect(combo: number) {
    const semitoneBoost = Math.min(combo - 1, 8);
    const mult = Math.pow(2, semitoneBoost / 12);
    this.playTone(523.25 * mult, 0.08, 'square', 0.065, 0);
    this.playTone(659.25 * mult, 0.09, 'square', 0.065, 0.07);
    this.playTone(783.99 * mult, 0.14, 'triangle', 0.09, 0.14);
    if (combo >= 3) {
      this.playTone(1046.5 * mult, 0.18, 'triangle', 0.085, 0.21);
    }
  }

  public playWrong() {
    this.playTone(260, 0.14, 'sawtooth', 0.07, 0, 195);
    this.playTone(185, 0.22, 'sawtooth', 0.075, 0.13, 120);
  }

  public playWashHands() {
    // Sparkling bubbly arpeggio
    const notes = [587.33, 739.99, 880, 1174.66, 1318.51];
    notes.forEach((freq, idx) => {
      this.playTone(freq, 0.1, 'sine', 0.085, idx * 0.055, freq * 1.08);
    });
    this.playTone(1479.98, 0.22, 'triangle', 0.08, notes.length * 0.055);
  }

  public playDash() {
    this.playTone(300, 0.09, 'triangle', 0.055, 0, 140);
  }

  public playStep() {
    this.playTone(135 + Math.random() * 25, 0.03, 'triangle', 0.025, 0, 80);
  }

  public playTick() {
    this.playTone(880, 0.045, 'square', 0.04, 0);
  }

  public playRoundEnd(victory: boolean) {
    if (victory) {
      const melody = [
        { f: 523.25, d: 0.11, t: 0 },
        { f: 659.25, d: 0.11, t: 0.11 },
        { f: 783.99, d: 0.11, t: 0.22 },
        { f: 1046.5, d: 0.28, t: 0.34 },
        { f: 880.0, d: 0.12, t: 0.56 },
        { f: 1046.5, d: 0.36, t: 0.69 },
      ];
      melody.forEach((n) => this.playTone(n.f, n.d, 'triangle', 0.09, n.t));
    } else {
      const melody = [
        { f: 440, d: 0.14, t: 0 },
        { f: 392, d: 0.14, t: 0.15 },
        { f: 349.23, d: 0.14, t: 0.3 },
        { f: 329.63, d: 0.32, t: 0.45 },
      ];
      melody.forEach((n) => this.playTone(n.f, n.d, 'triangle', 0.08, n.t));
    }
  }
}

export const soundEngine = new RetroSoundEngine();
