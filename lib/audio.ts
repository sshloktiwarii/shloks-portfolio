// Procedural Web Audio API Sound Synthesizer
// Zero AI Slop: 0 KB Media Files, 100% Mathematically Synthesized Mechanical Feedback
// Fully compliant with browser Autoplay Policies (AudioContext unlocked strictly on user gesture)

class SoundSynthesizer {
  private ctx: AudioContext | null = null;
  private isMuted: boolean = false;
  private hasInteracted: boolean = false;
  private warpOsc1: OscillatorNode | null = null;
  private warpOsc2: OscillatorNode | null = null;
  private warpGain: GainNode | null = null;

  constructor() {
    if (typeof window !== 'undefined') {
      const storedMute = window.sessionStorage.getItem('motion_sound_muted');
      this.isMuted = storedMute === 'true';

      // One-time gesture listener to unlock Web Audio context without console warnings
      const unlockAudio = () => {
        this.hasInteracted = true;
        if (this.ctx && this.ctx.state === 'suspended') {
          this.ctx.resume().catch(() => {});
        }
        window.removeEventListener('pointerdown', unlockAudio);
        window.removeEventListener('keydown', unlockAudio);
        window.removeEventListener('touchstart', unlockAudio);
      };

      window.addEventListener('pointerdown', unlockAudio, { once: true, passive: true });
      window.addEventListener('keydown', unlockAudio, { once: true, passive: true });
      window.addEventListener('touchstart', unlockAudio, { once: true, passive: true });
    }
  }

  private initContext(canCreate: boolean = false): AudioContext | null {
    if (typeof window === 'undefined') return null;

    // Never instantiate before a user gesture unless explicitly triggered by click/interaction
    if (!this.ctx && (this.hasInteracted || canCreate)) {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (AudioCtx) {
        try {
          this.ctx = new AudioCtx();
        } catch {
          return null;
        }
      }
    }

    if (this.ctx && this.ctx.state === 'suspended' && (this.hasInteracted || canCreate)) {
      this.ctx.resume().catch(() => {});
    }

    return this.ctx;
  }

  public registerUserGesture(): void {
    this.hasInteracted = true;
    this.initContext(true);
  }

  public toggleMute(): boolean {
    this.registerUserGesture();
    this.isMuted = !this.isMuted;
    if (typeof window !== 'undefined') {
      window.sessionStorage.setItem('motion_sound_muted', String(this.isMuted));
    }
    if (!this.isMuted) {
      this.playMechanicalClick();
    }
    return this.isMuted;
  }

  public setMuted(muted: boolean): void {
    this.isMuted = muted;
    if (typeof window !== 'undefined') {
      window.sessionStorage.setItem('motion_sound_muted', String(this.isMuted));
    }
  }

  public getMutedState(): boolean {
    return this.isMuted;
  }

  // Micro-tactile blip for button hover (active strictly after first user gesture)
  public playHoverBlip(freq: number = 720): void {
    if (this.isMuted || !this.hasInteracted) return;
    const ctx = this.initContext(false);
    if (!ctx || ctx.state !== 'running') return;

    try {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();

      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, ctx.currentTime);
      osc.frequency.exponentialRampToValueAtTime(freq * 1.35, ctx.currentTime + 0.025);

      gain.gain.setValueAtTime(0.018, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + 0.025);

      osc.connect(gain);
      gain.connect(ctx.destination);

      osc.start();
      osc.stop(ctx.currentTime + 0.025);
    } catch {
      // Graceful silence
    }
  }

  // Precision mechanical snap for selections / toggles (explicit user gesture)
  public playMechanicalClick(): void {
    if (this.isMuted) return;
    this.registerUserGesture();
    const ctx = this.initContext(true);
    if (!ctx) return;

    try {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      const filter = ctx.createBiquadFilter();

      filter.type = 'bandpass';
      filter.frequency.setValueAtTime(1400, ctx.currentTime);
      filter.Q.setValueAtTime(3.5, ctx.currentTime);

      osc.type = 'triangle';
      osc.frequency.setValueAtTime(220, ctx.currentTime);
      osc.frequency.exponentialRampToValueAtTime(45, ctx.currentTime + 0.04);

      gain.gain.setValueAtTime(0.06, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + 0.04);

      osc.connect(filter);
      filter.connect(gain);
      gain.connect(ctx.destination);

      osc.start();
      osc.stop(ctx.currentTime + 0.04);
    } catch {
      // Graceful silence
    }
  }

  // Modal open chord (harmonic chime upon explicit user click)
  public playModalChord(): void {
    if (this.isMuted) return;
    this.registerUserGesture();
    const ctx = this.initContext(true);
    if (!ctx) return;

    try {
      const chords = [330, 440, 660];
      chords.forEach((f, idx) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();

        osc.type = 'sine';
        osc.frequency.setValueAtTime(f, ctx.currentTime + idx * 0.02);

        gain.gain.setValueAtTime(0.025, ctx.currentTime + idx * 0.02);
        gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + 0.18 + idx * 0.02);

        osc.connect(gain);
        gain.connect(ctx.destination);

        osc.start(ctx.currentTime + idx * 0.02);
        osc.stop(ctx.currentTime + 0.2 + idx * 0.02);
      });
    } catch {
      // Graceful silence
    }
  }

  // Elastic tensile pull feedback (changes frequency as user drags downward)
  public playTensileSqueak(ratio: number = 0.5): void {
    if (this.isMuted) return;
    this.registerUserGesture();
    const ctx = this.initContext(true);
    if (!ctx) return;

    try {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      const baseFreq = 180 + Math.min(Math.max(ratio, 0), 1) * 320;

      osc.type = 'triangle';
      osc.frequency.setValueAtTime(baseFreq, ctx.currentTime);
      osc.frequency.exponentialRampToValueAtTime(baseFreq + 60, ctx.currentTime + 0.03);

      gain.gain.setValueAtTime(0.02, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + 0.035);

      osc.connect(gain);
      gain.connect(ctx.destination);

      osc.start();
      osc.stop(ctx.currentTime + 0.035);
    } catch {
      // Graceful silence
    }
  }

  // Handover release chord (triumphant systems-engage sound when gateway opens)
  public playHandoverReleaseChord(): void {
    if (this.isMuted) return;
    this.registerUserGesture();
    const ctx = this.initContext(true);
    if (!ctx) return;

    try {
      const frequencies = [220, 277.18, 329.63, 440, 554.37, 659.25];
      frequencies.forEach((f, idx) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();

        osc.type = 'sine';
        osc.frequency.setValueAtTime(f, ctx.currentTime + idx * 0.03);

        const volume = 0.035 / (1 + idx * 0.2);
        gain.gain.setValueAtTime(volume, ctx.currentTime + idx * 0.03);
        gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + 0.45 + idx * 0.03);

        osc.connect(gain);
        gain.connect(ctx.destination);

        osc.start(ctx.currentTime + idx * 0.03);
        osc.stop(ctx.currentTime + 0.5 + idx * 0.03);
      });
    } catch {
      // Graceful silence
    }
  }

  // Console telemetry tick
  public playConsoleTick(): void {
    if (this.isMuted) return;
    const ctx = this.initContext(false);
    if (!ctx || ctx.state !== 'running') return;

    try {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();

      osc.type = 'square';
      osc.frequency.setValueAtTime(1200, ctx.currentTime);

      gain.gain.setValueAtTime(0.008, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + 0.012);

      osc.connect(gain);
      gain.connect(ctx.destination);

      osc.start();
      osc.stop(ctx.currentTime + 0.012);
    } catch {
      // Graceful silence
    }
  }

  // Resume dock swoosh
  public playDockSwoosh(): void {
    if (this.isMuted) return;
    this.registerUserGesture();
    const ctx = this.initContext(true);
    if (!ctx) return;

    try {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();

      osc.type = 'sine';
      osc.frequency.setValueAtTime(160, ctx.currentTime);
      osc.frequency.exponentialRampToValueAtTime(520, ctx.currentTime + 0.08);

      gain.gain.setValueAtTime(0.03, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + 0.09);

      osc.connect(gain);
      gain.connect(ctx.destination);

      osc.start();
      osc.stop(ctx.currentTime + 0.09);
    } catch {
      // Graceful silence
    }
  }

  // Playful tactile poke pop when clicking/tapping the character bust
  public playPokePop(): void {
    if (this.isMuted) return;
    this.registerUserGesture();
    const ctx = this.initContext(true);
    if (!ctx) return;

    try {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();

      osc.type = 'sine';
      osc.frequency.setValueAtTime(420, ctx.currentTime);
      osc.frequency.exponentialRampToValueAtTime(880, ctx.currentTime + 0.018);
      osc.frequency.exponentialRampToValueAtTime(260, ctx.currentTime + 0.05);

      gain.gain.setValueAtTime(0.04, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + 0.05);

      osc.connect(gain);
      gain.connect(ctx.destination);

      osc.start();
      osc.stop(ctx.currentTime + 0.05);
    } catch {
      // Graceful silence
    }
  }

  // Elastic boing / harmonic snapback when tether rebounds
  public playElasticBoing(): void {
    if (this.isMuted) return;
    this.registerUserGesture();
    const ctx = this.initContext(true);
    if (!ctx) return;

    try {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();

      osc.type = 'triangle';
      osc.frequency.setValueAtTime(320, ctx.currentTime);
      osc.frequency.exponentialRampToValueAtTime(140, ctx.currentTime + 0.12);

      gain.gain.setValueAtTime(0.03, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + 0.14);

      osc.connect(gain);
      gain.connect(ctx.destination);

      osc.start();
      osc.stop(ctx.currentTime + 0.14);
    } catch {
      // Graceful silence
    }
  }

  // Micro chirp for doodle interactions
  public playDoodleWiggle(): void {
    if (this.isMuted) return;
    const ctx = this.initContext(false);
    if (!ctx || ctx.state !== 'running') return;

    try {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();

      osc.type = 'sine';
      osc.frequency.setValueAtTime(840, ctx.currentTime);
      osc.frequency.exponentialRampToValueAtTime(1120, ctx.currentTime + 0.02);

      gain.gain.setValueAtTime(0.015, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + 0.02);

      osc.connect(gain);
      gain.connect(ctx.destination);

      osc.start();
      osc.stop(ctx.currentTime + 0.02);
    } catch {
      // Graceful silence
    }
  }

  // 10. Procedural Dual-Oscillator Warp Pitch Acceleration Sweep
  public startWarpCharge(): void {
    if (this.isMuted) return;
    this.registerUserGesture();
    const ctx = this.initContext(true);
    if (!ctx) return;

    this.stopWarpCharge();

    try {
      this.warpOsc1 = ctx.createOscillator();
      this.warpOsc2 = ctx.createOscillator();
      this.warpGain = ctx.createGain();

      this.warpOsc1.type = 'sawtooth';
      this.warpOsc1.frequency.setValueAtTime(65, ctx.currentTime);
      this.warpOsc1.frequency.exponentialRampToValueAtTime(440, ctx.currentTime + 1.8);

      this.warpOsc2.type = 'sine';
      this.warpOsc2.frequency.setValueAtTime(130, ctx.currentTime);
      this.warpOsc2.frequency.exponentialRampToValueAtTime(880, ctx.currentTime + 1.8);

      this.warpGain.gain.setValueAtTime(0.015, ctx.currentTime);
      this.warpGain.gain.linearRampToValueAtTime(0.16, ctx.currentTime + 1.8);

      this.warpOsc1.connect(this.warpGain);
      this.warpOsc2.connect(this.warpGain);
      this.warpGain.connect(ctx.destination);

      this.warpOsc1.start();
      this.warpOsc2.start();
    } catch {
      // Graceful silence
    }
  }

  public stopWarpCharge(): void {
    if (this.warpGain && this.ctx) {
      try {
        this.warpGain.gain.linearRampToValueAtTime(0, this.ctx.currentTime + 0.1);
        const osc1 = this.warpOsc1;
        const osc2 = this.warpOsc2;
        this.warpOsc1 = null;
        this.warpOsc2 = null;
        setTimeout(() => {
          try {
            if (osc1) { osc1.stop(); osc1.disconnect(); }
            if (osc2) { osc2.stop(); osc2.disconnect(); }
          } catch {}
        }, 120);
      } catch {}
    }
  }

  public updateWarpThrottle(progress: number): void {
    if (this.isMuted || !this.ctx || !this.warpOsc1 || !this.warpGain) return;
    try {
      const normalized = Math.min(1, Math.max(0, progress / 100));
      const f1 = 65 + normalized * 380;
      const f2 = 130 + normalized * 760;
      this.warpOsc1.frequency.setValueAtTime(f1, this.ctx.currentTime);
      if (this.warpOsc2) {
        this.warpOsc2.frequency.setValueAtTime(f2, this.ctx.currentTime);
      }
      this.warpGain.gain.setValueAtTime(0.02 + normalized * 0.18, this.ctx.currentTime);
    } catch {}
  }

  public playThrottleNotch(): void {
    if (this.isMuted) return;
    const ctx = this.initContext(true);
    if (!ctx) return;
    try {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(920, ctx.currentTime);
      osc.frequency.exponentialRampToValueAtTime(240, ctx.currentTime + 0.035);
      gain.gain.setValueAtTime(0.04, ctx.currentTime);
      gain.gain.linearRampToValueAtTime(0, ctx.currentTime + 0.035);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start();
      osc.stop(ctx.currentTime + 0.035);
    } catch {}
  }

  public playWarpBoom(): void {
    if (this.isMuted) return;
    this.registerUserGesture();
    const ctx = this.initContext(true);
    if (!ctx) return;

    try {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();

      osc.type = 'sine';
      osc.frequency.setValueAtTime(130, ctx.currentTime);
      osc.frequency.exponentialRampToValueAtTime(32, ctx.currentTime + 0.75);

      gain.gain.setValueAtTime(0.35, ctx.currentTime);
      gain.gain.linearRampToValueAtTime(0, ctx.currentTime + 0.75);

      osc.connect(gain);
      gain.connect(ctx.destination);

      osc.start();
      osc.stop(ctx.currentTime + 0.75);
    } catch {}
  }
}

export const soundEngine = new SoundSynthesizer();
