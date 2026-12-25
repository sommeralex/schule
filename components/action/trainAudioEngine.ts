/**
 * Procedural Web Audio API engine for the train crossing action scene.
 * Client-side only — never instantiate during SSR.
 */
export class TrainAudioEngine {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private rumbleGain: GainNode | null = null;
  private rumbleFilter: BiquadFilterNode | null = null;
  private subOsc: OscillatorNode | null = null;
  private subGain: GainNode | null = null;
  private noiseSource: AudioBufferSourceNode | null = null;
  private noiseBuffer: AudioBuffer | null = null;
  private clackTimer: number | null = null;
  private bellTimer: number | null = null;
  private muted = false;
  private active = false;
  private progress = 0;
  private hornStages = new Set<number>();

  private ensureContext(): AudioContext | null {
    if (typeof window === "undefined") return null;
    if (this.ctx && this.ctx.state !== "closed") return this.ctx;
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext })
        .webkitAudioContext;
    if (!AudioCtx) return null;
    const ctx = new AudioCtx();
    const master = ctx.createGain();
    master.gain.value = this.muted ? 0 : 0.85;
    master.connect(ctx.destination);
    this.ctx = ctx;
    this.masterGain = master;
    this.noiseBuffer = this.createNoiseBuffer(ctx, 2.5);
    return ctx;
  }

  private createNoiseBuffer(ctx: AudioContext, durationSec: number): AudioBuffer {
    const length = Math.floor(ctx.sampleRate * durationSec);
    const buffer = ctx.createBuffer(1, length, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    let lastOut = 0;
    for (let i = 0; i < length; i += 1) {
      const white = Math.random() * 2 - 1;
      // Soft brown/pinkish noise for deep realistic rail rumble
      data[i] = (lastOut + 0.04 * white) / 1.04;
      lastOut = data[i];
      data[i] *= 3.2;
    }
    return buffer;
  }

  public async start(): Promise<void> {
    this.stop();
    const ctx = this.ensureContext();
    if (!ctx || !this.masterGain || !this.noiseBuffer) return;

    if (ctx.state === "suspended") {
      try {
        await ctx.resume();
      } catch {
        // Ignore autoplay rejection; user can toggle sound button
      }
    }

    this.active = true;
    this.progress = 0;
    this.hornStages.clear();

    // 1. Continuous rail & train rumble (looped filtered noise)
    const noise = ctx.createBufferSource();
    noise.buffer = this.noiseBuffer;
    noise.loop = true;

    const filter = ctx.createBiquadFilter();
    filter.type = "lowpass";
    filter.frequency.value = 140;
    filter.Q.value = 1.4;

    const rumbleGain = ctx.createGain();
    rumbleGain.gain.setValueAtTime(0.06, ctx.currentTime);

    noise.connect(filter).connect(rumbleGain).connect(this.masterGain);
    noise.start();

    // Deep sub-bass engine vibration
    const subOsc = ctx.createOscillator();
    subOsc.type = "triangle";
    subOsc.frequency.value = 48;
    const subGain = ctx.createGain();
    subGain.gain.setValueAtTime(0.03, ctx.currentTime);
    subOsc.connect(subGain).connect(this.masterGain);
    subOsc.start();

    this.noiseSource = noise;
    this.rumbleFilter = filter;
    this.rumbleGain = rumbleGain;
    this.subOsc = subOsc;
    this.subGain = subGain;

    // 2. Rhythmic rail clack ("ta-damm ... ta-damm")
    this.scheduleClack();

    // 3. Crossing warning bell ("ding-ding-ding")
    this.scheduleBell();
  }

  private scheduleClack(): void {
    if (!this.active) return;
    this.triggerClackPair();
    const intervalMs = Math.max(290, 620 - this.progress * 310);
    this.clackTimer = window.setTimeout(() => this.scheduleClack(), intervalMs);
  }

  private triggerClackPair(): void {
    const ctx = this.ctx;
    if (!ctx || !this.masterGain || !this.noiseBuffer || ctx.state !== "running") return;
    const now = ctx.currentTime;
    const intensity = 0.04 + Math.pow(this.progress, 1.35) * 0.28;

    [0, 0.11 - this.progress * 0.035].forEach((offset, idx) => {
      const src = ctx.createBufferSource();
      src.buffer = this.noiseBuffer;

      const bp = ctx.createBiquadFilter();
      bp.type = "bandpass";
      bp.frequency.value = (idx === 0 ? 320 : 260) + this.progress * 260;
      bp.Q.value = 2.6;

      const gain = ctx.createGain();
      const start = now + offset;
      gain.gain.setValueAtTime(0.0001, start);
      gain.gain.exponentialRampToValueAtTime(intensity * (idx === 0 ? 1 : 0.78), start + 0.012);
      gain.gain.exponentialRampToValueAtTime(0.0001, start + 0.085);

      src.connect(bp).connect(gain).connect(this.masterGain!);
      src.start(start, Math.random() * 1.2, 0.1);
    });
  }

  private scheduleBell(): void {
    if (!this.active) return;
    this.triggerBell();
    const intervalMs = this.progress > 0.75 ? 560 : 780;
    this.bellTimer = window.setTimeout(() => this.scheduleBell(), intervalMs);
  }

  private triggerBell(): void {
    const ctx = this.ctx;
    if (!ctx || !this.masterGain || ctx.state !== "running") return;
    const now = ctx.currentTime;
    const vol = 0.035 + this.progress * 0.038;

    const partials = [
      { freq: 880, gain: vol },
      { freq: 1318.5, gain: vol * 0.5 },
      { freq: 2110, gain: vol * 0.28 },
    ];

    for (const p of partials) {
      const osc = ctx.createOscillator();
      osc.type = "sine";
      osc.frequency.setValueAtTime(p.freq, now);
      const gain = ctx.createGain();
      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.linearRampToValueAtTime(p.gain, now + 0.008);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.42);
      osc.connect(gain).connect(this.masterGain);
      osc.start(now);
      osc.stop(now + 0.45);
    }
  }

  public updateProgress(progress: number): void {
    const p = Math.max(0, Math.min(1, progress));
    this.progress = p;

    const ctx = this.ctx;
    if (!ctx || !this.active || ctx.state !== "running") return;

    const now = ctx.currentTime;
    if (this.rumbleFilter) {
      const targetCutoff = 140 + Math.pow(p, 1.55) * 810;
      this.rumbleFilter.frequency.setTargetAtTime(targetCutoff, now, 0.08);
    }
    if (this.rumbleGain) {
      const targetGain = 0.06 + Math.pow(p, 1.45) * 0.44;
      this.rumbleGain.gain.setTargetAtTime(targetGain, now, 0.08);
    }
    if (this.subGain) {
      const targetSub = 0.03 + Math.pow(p, 1.4) * 0.16;
      this.subGain.gain.setTargetAtTime(targetSub, now, 0.08);
    }
    if (this.subOsc) {
      this.subOsc.frequency.setTargetAtTime(48 + p * 18, now, 0.1);
    }

    // Trigger European two-tone horn at ~2s (0.05), ~18s (0.45), ~30s (0.75), ~36s (0.9)
    const milestones: Array<{ stage: number; at: number; intensity: number }> = [
      { stage: 1, at: 0.04, intensity: 0.45 },
      { stage: 2, at: 0.45, intensity: 0.65 },
      { stage: 3, at: 0.75, intensity: 0.85 },
      { stage: 4, at: 0.9, intensity: 1.0 },
    ];
    for (const m of milestones) {
      if (p >= m.at && !this.hornStages.has(m.stage)) {
        this.hornStages.add(m.stage);
        this.playHorn(m.intensity);
      }
    }
  }

  public playHorn(intensity = 0.7): void {
    const ctx = this.ctx;
    if (!ctx || !this.masterGain || ctx.state !== "running") return;
    const now = ctx.currentTime;
    const dur = 0.9 + intensity * 0.35;

    const filter = ctx.createBiquadFilter();
    filter.type = "lowpass";
    filter.frequency.setValueAtTime(520 + intensity * 680, now);
    filter.Q.value = 1.8;

    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(0.085 + intensity * 0.11, now + 0.08);
    gain.gain.setValueAtTime(0.08 + intensity * 0.1, now + dur * 0.68);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + dur);

    filter.connect(gain).connect(this.masterGain);

    // Classic European two-tone chord (Eb4 + G4) with subtle Doppler bend
    [311.13, 392.0].forEach((freq, idx) => {
      const osc = ctx.createOscillator();
      osc.type = idx === 0 ? "sawtooth" : "triangle";
      osc.frequency.setValueAtTime(freq * 1.015, now);
      osc.frequency.exponentialRampToValueAtTime(freq * 0.975, now + dur);
      osc.connect(filter);
      osc.start(now);
      osc.stop(now + dur + 0.04);
    });
  }

  public setMuted(muted: boolean): void {
    this.muted = muted;
    if (!this.ctx || !this.masterGain) return;
    this.masterGain.gain.setTargetAtTime(muted ? 0 : 0.85, this.ctx.currentTime, 0.04);
  }

  public playDoorUnlock(): void {
    const ctx = this.ensureContext();
    if (!ctx || !this.masterGain || ctx.state !== "running") return;
    const now = ctx.currentTime;
    [587.33, 880].forEach((freq, i) => {
      const osc = ctx.createOscillator();
      osc.type = "triangle";
      const t = now + i * 0.09;
      osc.frequency.setValueAtTime(freq, t);
      const gain = ctx.createGain();
      gain.gain.setValueAtTime(0.0001, t);
      gain.gain.linearRampToValueAtTime(0.11, t + 0.015);
      gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.35);
      osc.connect(gain).connect(this.masterGain!);
      osc.start(t);
      osc.stop(t + 0.38);
    });
  }

  public playDoorOpen(): void {
    const ctx = this.ensureContext();
    if (!ctx || !this.masterGain || ctx.state !== "running") return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    osc.type = "sine";
    osc.frequency.setValueAtTime(520, now);
    osc.frequency.exponentialRampToValueAtTime(760, now + 0.12);
    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(0.09, now + 0.012);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.22);
    osc.connect(gain).connect(this.masterGain);
    osc.start(now);
    osc.stop(now + 0.25);
  }

  public playWrong(): void {
    const ctx = this.ensureContext();
    if (!ctx || !this.masterGain || ctx.state !== "running") return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    osc.type = "sawtooth";
    osc.frequency.setValueAtTime(190, now);
    osc.frequency.exponentialRampToValueAtTime(135, now + 0.2);

    const lp = ctx.createBiquadFilter();
    lp.type = "lowpass";
    lp.frequency.value = 480;

    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(0.12, now + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.24);

    osc.connect(lp).connect(gain).connect(this.masterGain);
    osc.start(now);
    osc.stop(now + 0.26);
  }

  public playSuccess(): void {
    this.stop();
    const ctx = this.ensureContext();
    if (!ctx || !this.masterGain || !this.noiseBuffer) return;
    const now = ctx.currentTime;

    // Pass-by Doppler whoosh
    const src = ctx.createBufferSource();
    src.buffer = this.noiseBuffer;
    const bp = ctx.createBiquadFilter();
    bp.type = "bandpass";
    bp.frequency.setValueAtTime(900, now);
    bp.frequency.exponentialRampToValueAtTime(180, now + 0.85);
    bp.Q.value = 1.2;
    const wGain = ctx.createGain();
    wGain.gain.setValueAtTime(0.0001, now);
    wGain.gain.linearRampToValueAtTime(0.28, now + 0.14);
    wGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.9);
    src.connect(bp).connect(wGain).connect(this.masterGain);
    src.start(now, 0, 0.95);

    // Warm rescue triad (C5 - E5 - G5)
    [523.25, 659.25, 783.99].forEach((freq, idx) => {
      const osc = ctx.createOscillator();
      osc.type = "triangle";
      const t = now + 0.15 + idx * 0.08;
      osc.frequency.setValueAtTime(freq, t);
      const gain = ctx.createGain();
      gain.gain.setValueAtTime(0.0001, t);
      gain.gain.linearRampToValueAtTime(0.11, t + 0.03);
      gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.75);
      osc.connect(gain).connect(this.masterGain!);
      osc.start(t);
      osc.stop(t + 0.8);
    });
  }

  public playCrash(): void {
    this.stop();
    const ctx = this.ensureContext();
    if (!ctx || !this.masterGain || !this.noiseBuffer) return;
    const now = ctx.currentTime;

    // Deep impact thud
    const thud = ctx.createOscillator();
    thud.type = "sine";
    thud.frequency.setValueAtTime(140, now);
    thud.frequency.exponentialRampToValueAtTime(28, now + 0.7);
    const thudGain = ctx.createGain();
    thudGain.gain.setValueAtTime(0.45, now);
    thudGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.85);
    thud.connect(thudGain).connect(this.masterGain);
    thud.start(now);
    thud.stop(now + 0.9);

    // Metallic screech (decaying high-band brake noise)
    const src = ctx.createBufferSource();
    src.buffer = this.noiseBuffer;
    const bp = ctx.createBiquadFilter();
    bp.type = "bandpass";
    bp.frequency.setValueAtTime(1450, now + 0.05);
    bp.frequency.exponentialRampToValueAtTime(320, now + 1.35);
    bp.Q.value = 3.5;
    const nGain = ctx.createGain();
    nGain.gain.setValueAtTime(0.0001, now);
    nGain.gain.linearRampToValueAtTime(0.32, now + 0.03);
    nGain.gain.exponentialRampToValueAtTime(0.0001, now + 1.4);
    src.connect(bp).connect(nGain).connect(this.masterGain);
    src.start(now, 0.2, 1.45);
  }

  public stop(): void {
    this.active = false;
    if (this.clackTimer !== null) {
      window.clearTimeout(this.clackTimer);
      this.clackTimer = null;
    }
    if (this.bellTimer !== null) {
      window.clearTimeout(this.bellTimer);
      this.bellTimer = null;
    }
    try {
      this.noiseSource?.stop();
    } catch {
      // Already stopped
    }
    try {
      this.subOsc?.stop();
    } catch {
      // Already stopped
    }
    this.noiseSource?.disconnect();
    this.subOsc?.disconnect();
    this.rumbleFilter?.disconnect();
    this.rumbleGain?.disconnect();
    this.subGain?.disconnect();
    this.noiseSource = null;
    this.subOsc = null;
    this.rumbleFilter = null;
    this.rumbleGain = null;
    this.subGain = null;
  }

  public dispose(): void {
    this.stop();
    if (this.ctx && this.ctx.state !== "closed") {
      this.ctx.close().catch(() => {});
    }
    this.ctx = null;
    this.masterGain = null;
    this.noiseBuffer = null;
  }
}
