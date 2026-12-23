/**
 * Procedural Web Audio API sound synthesizer for Grandmaster Tactics.
 * Zero external audio assets — all wooden piece clicks, captures, checks,
 * castling taps, and harmonic arpeggios are synthesized cleanly in real time.
 * Includes safe lazy AudioContext initialization & mobile iOS/Android unlock.
 */

type AudioContextConstructor = typeof AudioContext;

function getAudioContextCtor(): AudioContextConstructor | null {
  if (typeof window === 'undefined') return null;
  const win = window as unknown as {
    AudioContext?: AudioContextConstructor;
    webkitAudioContext?: AudioContextConstructor;
  };
  return win.AudioContext ?? win.webkitAudioContext ?? null;
}

export class SoundEngine {
  private ctx: AudioContext | null = null;
  private noiseBuffer: AudioBuffer | null = null;
  private enabled = true;
  private unlockBound = false;

  constructor() {
    this.bindMobileUnlock();
  }

  private bindMobileUnlock(): void {
    if (typeof window === 'undefined' || this.unlockBound) return;
    this.unlockBound = true;

    const unlockHandler = () => {
      const ctx = this.ensureContext();
      if (ctx && ctx.state === 'suspended') {
        void ctx.resume().catch(() => {
          // Ignore browser autoplay rejections until next gesture
        });
      }
      if (ctx && ctx.state === 'running') {
        window.removeEventListener('pointerdown', unlockHandler, true);
        window.removeEventListener('touchstart', unlockHandler, true);
        window.removeEventListener('keydown', unlockHandler, true);
      }
    };

    window.addEventListener('pointerdown', unlockHandler, { capture: true, passive: true });
    window.addEventListener('touchstart', unlockHandler, { capture: true, passive: true });
    window.addEventListener('keydown', unlockHandler, { capture: true, passive: true });
  }

  private ensureContext(): AudioContext | null {
    if (this.ctx) {
      if (this.ctx.state === 'suspended') {
        void this.ctx.resume().catch(() => {});
      }
      return this.ctx;
    }

    const Ctor = getAudioContextCtor();
    if (!Ctor) return null;

    try {
      this.ctx = new Ctor();
      if (this.ctx.state === 'suspended') {
        void this.ctx.resume().catch(() => {});
      }
      return this.ctx;
    } catch {
      return null;
    }
  }

  private getNoiseBuffer(ctx: AudioContext): AudioBuffer {
    if (this.noiseBuffer && this.noiseBuffer.sampleRate === ctx.sampleRate) {
      return this.noiseBuffer;
    }
    const length = Math.floor(ctx.sampleRate * 0.15);
    const buffer = ctx.createBuffer(1, length, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < length; i++) {
      // Shaped white noise with exponential decay tail for natural wood impact
      data[i] = (Math.random() * 2 - 1) * Math.exp(-i / (ctx.sampleRate * 0.03));
    }
    this.noiseBuffer = buffer;
    return buffer;
  }

  /**
   * Synthesize a single weighted wooden chess piece tap at `startTime`.
   */
  private triggerWoodTap(
    ctx: AudioContext,
    startTime: number,
    options: {
      bodyStartHz: number;
      bodyEndHz: number;
      bodyGain: number;
      bodyDuration: number;
      clickFreq: number;
      clickQ: number;
      clickGain: number;
      clickDuration: number;
    }
  ): void {
    // 1. Resonant hardwood body thump
    const osc = ctx.createOscillator();
    const oscGain = ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(options.bodyStartHz, startTime);
    osc.frequency.exponentialRampToValueAtTime(
      Math.max(30, options.bodyEndHz),
      startTime + options.bodyDuration
    );

    oscGain.gain.setValueAtTime(0.0001, startTime);
    oscGain.gain.linearRampToValueAtTime(options.bodyGain, startTime + 0.004);
    oscGain.gain.exponentialRampToValueAtTime(0.0001, startTime + options.bodyDuration);

    osc.connect(oscGain);
    oscGain.connect(ctx.destination);
    osc.start(startTime);
    osc.stop(startTime + options.bodyDuration + 0.01);

    // 2. Crisp surface transient (filtered noise burst)
    const noise = ctx.createBufferSource();
    noise.buffer = this.getNoiseBuffer(ctx);

    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(options.clickFreq, startTime);
    filter.Q.setValueAtTime(options.clickQ, startTime);

    const noiseGain = ctx.createGain();
    noiseGain.gain.setValueAtTime(0.0001, startTime);
    noiseGain.gain.linearRampToValueAtTime(options.clickGain, startTime + 0.002);
    noiseGain.gain.exponentialRampToValueAtTime(0.0001, startTime + options.clickDuration);

    noise.connect(filter);
    filter.connect(noiseGain);
    noiseGain.connect(ctx.destination);
    noise.start(startTime);
    noise.stop(startTime + options.clickDuration + 0.01);
  }

  /**
   * Synthesize a soft tonal note with gentle attack and exponential decay.
   */
  private triggerTone(
    ctx: AudioContext,
    startTime: number,
    freq: number,
    duration: number,
    gainPeak: number,
    type: OscillatorType = 'sine',
    endFreq?: number
  ): void {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.type = type;
    osc.frequency.setValueAtTime(freq, startTime);
    if (endFreq !== undefined) {
      osc.frequency.exponentialRampToValueAtTime(Math.max(25, endFreq), startTime + duration);
    }

    gain.gain.setValueAtTime(0.0001, startTime);
    gain.gain.linearRampToValueAtTime(gainPeak, startTime + 0.012);
    gain.gain.exponentialRampToValueAtTime(0.0001, startTime + duration);

    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(startTime);
    osc.stop(startTime + duration + 0.02);
  }

  public setEnabled(enabled: boolean): void {
    this.enabled = Boolean(enabled);
  }

  public isEnabled(): boolean {
    return this.enabled;
  }

  public unlock(): void {
    this.ensureContext();
  }

  /** Crisp wooden piece placement on a hardwood board. */
  public playMove(): void {
    if (!this.enabled) return;
    const ctx = this.ensureContext();
    if (!ctx) return;

    const now = ctx.currentTime;
    this.triggerWoodTap(ctx, now, {
      bodyStartHz: 205,
      bodyEndHz: 92,
      bodyGain: 0.24,
      bodyDuration: 0.062,
      clickFreq: 1350,
      clickQ: 1.8,
      clickGain: 0.22,
      clickDuration: 0.028,
    });
  }

  /** Weighty double-impact snap for a piece capture. */
  public playCapture(): void {
    if (!this.enabled) return;
    const ctx = this.ensureContext();
    if (!ctx) return;

    const now = ctx.currentTime;
    // Initial piece strike
    this.triggerWoodTap(ctx, now, {
      bodyStartHz: 265,
      bodyEndHz: 78,
      bodyGain: 0.34,
      bodyDuration: 0.08,
      clickFreq: 1950,
      clickQ: 1.2,
      clickGain: 0.38,
      clickDuration: 0.042,
    });
    // Subtle secondary wood settle clack
    this.triggerWoodTap(ctx, now + 0.026, {
      bodyStartHz: 165,
      bodyEndHz: 72,
      bodyGain: 0.16,
      bodyDuration: 0.055,
      clickFreq: 1100,
      clickQ: 2.0,
      clickGain: 0.14,
      clickDuration: 0.025,
    });
  }

  /** Alerting tactile chime + wood placement for check. */
  public playCheck(): void {
    if (!this.enabled) return;
    const ctx = this.ensureContext();
    if (!ctx) return;

    const now = ctx.currentTime;
    this.triggerWoodTap(ctx, now, {
      bodyStartHz: 230,
      bodyEndHz: 98,
      bodyGain: 0.24,
      bodyDuration: 0.065,
      clickFreq: 1600,
      clickQ: 1.6,
      clickGain: 0.24,
      clickDuration: 0.032,
    });
    // Crisp open-fifth alert bell (D5 + A5)
    this.triggerTone(ctx, now + 0.015, 587.33, 0.26, 0.13, 'triangle');
    this.triggerTone(ctx, now + 0.045, 880.0, 0.3, 0.11, 'sine');
  }

  /** Distinct double wooden placement for kingside/queenside castling. */
  public playCastle(): void {
    if (!this.enabled) return;
    const ctx = this.ensureContext();
    if (!ctx) return;

    const now = ctx.currentTime;
    // King tap
    this.triggerWoodTap(ctx, now, {
      bodyStartHz: 190,
      bodyEndHz: 86,
      bodyGain: 0.25,
      bodyDuration: 0.06,
      clickFreq: 1250,
      clickQ: 1.7,
      clickGain: 0.22,
      clickDuration: 0.028,
    });
    // Rook tap 95ms later with slightly brighter resonance
    this.triggerWoodTap(ctx, now + 0.095, {
      bodyStartHz: 225,
      bodyEndHz: 102,
      bodyGain: 0.23,
      bodyDuration: 0.058,
      clickFreq: 1520,
      clickQ: 1.8,
      clickGain: 0.2,
      clickDuration: 0.026,
    });
  }

  /** Warm, uplifting harmonic arpeggio when a puzzle or drill is solved. */
  public playSuccess(): void {
    if (!this.enabled) return;
    const ctx = this.ensureContext();
    if (!ctx) return;

    const now = ctx.currentTime;
    // C major 9th warm ascending arpeggio: C5 -> E5 -> G5 -> B5 -> C6
    const notes = [
      { freq: 523.25, delay: 0.0, dur: 0.34, gain: 0.13 },
      { freq: 659.25, delay: 0.075, dur: 0.34, gain: 0.13 },
      { freq: 783.99, delay: 0.15, dur: 0.38, gain: 0.14 },
      { freq: 1046.5, delay: 0.23, dur: 0.56, gain: 0.16 },
    ];

    for (const n of notes) {
      this.triggerTone(ctx, now + n.delay, n.freq, n.dur, n.gain, 'sine');
      // Subtle warm octave-below triangle shimmer
      this.triggerTone(ctx, now + n.delay, n.freq * 0.5, n.dur * 0.85, n.gain * 0.35, 'triangle');
    }
  }

  /** Gentle muted wooden thud/buzz for an incorrect move (non-jarring). */
  public playError(): void {
    if (!this.enabled) return;
    const ctx = this.ensureContext();
    if (!ctx) return;

    const now = ctx.currentTime;
    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(420, now);
    filter.connect(ctx.destination);

    const pulse = (offset: number, startHz: number, endHz: number) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(startHz, now + offset);
      osc.frequency.exponentialRampToValueAtTime(endHz, now + offset + 0.11);

      gain.gain.setValueAtTime(0.0001, now + offset);
      gain.gain.linearRampToValueAtTime(0.14, now + offset + 0.01);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + offset + 0.12);

      osc.connect(gain);
      gain.connect(filter);
      osc.start(now + offset);
      osc.stop(now + offset + 0.13);
    };

    pulse(0, 175, 138);
    pulse(0.11, 145, 112);
  }

  /** Soft airy chime when revealing a progressive hint. */
  public playHint(): void {
    if (!this.enabled) return;
    const ctx = this.ensureContext();
    if (!ctx) return;

    const now = ctx.currentTime;
    this.triggerTone(ctx, now, 880.0, 0.24, 0.09, 'sine');
    this.triggerTone(ctx, now + 0.06, 1318.51, 0.34, 0.08, 'sine');
  }

  /** Gentle marimba-like wooden ping for stepping through tutorial lessons & replay. */
  public playTutorialStep(): void {
    if (!this.enabled) return;
    const ctx = this.ensureContext();
    if (!ctx) return;

    const now = ctx.currentTime;
    this.triggerTone(ctx, now, 698.46, 0.13, 0.1, 'sine', 680);
    this.triggerWoodTap(ctx, now, {
      bodyStartHz: 320,
      bodyEndHz: 180,
      bodyGain: 0.08,
      bodyDuration: 0.035,
      clickFreq: 1800,
      clickQ: 2.5,
      clickGain: 0.06,
      clickDuration: 0.016,
    });
  }
}

export const soundEngine = new SoundEngine();
