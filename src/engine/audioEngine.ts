import { AudioVolumes, MusicMood } from './types';
import { AVAILABLE_ASSET_SET } from '../generated/assetManifest';

/**
 * Studio-Grade Hybrid Noir Audio Engine (v2.1):
 * - Guards against redundant same-mood restarts (switching views never restarts music!)
 * - Smooth 1-second music crossfading between Lyria 4 48kHz stereo tracks
 * - Automatic music & rain ducking whenever a voiced phone call plays
 * - Real HTMLAudioElement playback timing & click-to-scrub seeking for Audio Forensics Lab
 * - View-aware procedural rain soundscape (stereo pink/brown bed + droplet patina + rare distant thunder)
 *   with smooth 'outdoor' (~2200Hz) <-> 'indoor' (~550Hz muffled windowpane) <-> 'off' transitions
 * - Grounded tactile physical foley SFX (paper, folder, twine, pin, vibrate, send, tape_click, uv_toggle, deadbolt, car_wiper)
 *   plus 100% backwards-compatible legacy SFX keys, ringtone, DTMF, and bandpass tuner feedback
 */

export type RainAmbienceMode = 'off' | 'outdoor' | 'indoor';

export type SfxType =
  | 'message_in'
  | 'message_out'
  | 'click'
  | 'evidence'
  | 'string_snap'
  | 'alert'
  | 'glitch'
  | 'unlock'
  | 'call_connect'
  | 'act_sting'
  // Tactile physical foley (v2.1)
  | 'paper'
  | 'folder'
  | 'twine'
  | 'pin'
  | 'vibrate'
  | 'send'
  | 'tape_click'
  | 'uv_toggle'
  | 'deadbolt'
  | 'car_wiper';

const MUSIC_FILE_MAP: Record<MusicMood, string[]> = {
  menu: ['./assets/audio/music/riverstone_rain.mp3'],
  investigation: ['./assets/audio/music/midnight_investigation.mp3'],
  boathouse: ['./assets/audio/music/boathouse_stealth.mp3'],
  vault8: ['./assets/audio/music/vault8_terminal.mp3'],
  flashback: ['./assets/audio/music/ghost_of_victoria.mp3'],
  tension: [
    './assets/audio/music/harbor_confrontation.mp3',
    './assets/audio/music/boathouse_stealth.mp3',
  ],
  epilogue: [
    './assets/audio/music/trails_end.mp3',
    './assets/audio/music/ghost_of_victoria.mp3',
  ],
};

const MOOD_CHORDS: Record<MusicMood, number[]> = {
  menu: [110, 130.81, 164.81, 196.0],
  investigation: [98, 116.54, 146.83, 174.61],
  boathouse: [82.41, 98.0, 123.47, 155.56],
  vault8: [73.42, 87.31, 110.0, 138.59],
  flashback: [130.81, 155.56, 196.0, 233.08],
  tension: [87.31, 103.83, 130.81, 155.56],
  epilogue: [146.83, 185.0, 220.0, 277.18],
};

const DTMF_FREQS: Record<string, [number, number]> = {
  '1': [697, 1209],
  '2': [697, 1336],
  '3': [697, 1477],
  '4': [770, 1209],
  '5': [770, 1336],
  '6': [770, 1477],
  '7': [852, 1209],
  '8': [852, 1336],
  '9': [852, 1477],
  '0': [941, 1336],
};

class NoirAudioEngine {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private musicGain: GainNode | null = null;
  private sfxGain: GainNode | null = null;

  // Procedural rain ambience graph: [bed + droplets] -> rainFilter -> rainBusGain -> sfxGain
  private rainFilter: BiquadFilterNode | null = null;
  private rainBusGain: GainNode | null = null;
  private rainMode: RainAmbienceMode = 'outdoor';
  private dropletTimer: number | null = null;
  private thunderTimer: number | null = null;

  // Cached procedural noise buffers for zero-GC organic foley
  private whiteNoiseBuffer: AudioBuffer | null = null;
  private pinkNoiseBuffer: AudioBuffer | null = null;
  private brownNoiseBuffer: AudioBuffer | null = null;

  private padOscillators: OscillatorNode[] = [];

  private htmlMusic: HTMLAudioElement | null = null;
  private currentMusicUrl: string | null = null;
  private crossfadeTimer: number | null = null;

  private htmlVoice: HTMLAudioElement | null = null;
  private voiceDuckFactor = 1.0;

  private ringtoneTimer: number | null = null;

  private currentMood: MusicMood = 'menu';
  private volumes: AudioVolumes = { master: 0.78, music: 0.52, sfx: 0.78, voice: 0.95 };
  private muted = false;
  private rainEnabled = true;
  private initialized = false;

  public unlock() {
    if (this.initialized) {
      if (this.ctx && this.ctx.state === 'suspended') {
        this.ctx.resume().catch(() => {});
      }
      return;
    }
    try {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      this.ctx = new AudioCtx();
      this.masterGain = this.ctx.createGain();
      this.musicGain = this.ctx.createGain();
      this.sfxGain = this.ctx.createGain();

      this.musicGain.connect(this.masterGain);
      this.sfxGain.connect(this.masterGain);
      this.masterGain.connect(this.ctx.destination);

      this.initNoiseBuffers();
      this.applyVolumes();
      this.startRainBed();
      this.initialized = true;
      const targetMood = this.currentMood;
      this.currentMood = '' as MusicMood; // force initial start
      this.setMood(targetMood);
    } catch {
      // Headless or restricted audio environment
    }
  }

  public setVolumes(partial: Partial<AudioVolumes>) {
    this.volumes = { ...this.volumes, ...partial };
    this.applyVolumes();
  }

  public getVolumes(): AudioVolumes {
    return { ...this.volumes };
  }

  public setMuted(muted: boolean) {
    this.muted = muted;
    this.applyVolumes();
  }

  public setRainAudio(enabled: boolean) {
    this.rainEnabled = enabled;
    this.updateRainAmbience(0.25);
  }

  public setRainAmbienceMode(mode: RainAmbienceMode): void {
    this.rainMode = mode;
    this.updateRainAmbience(0.42);
  }

  public getRainAmbienceMode(): RainAmbienceMode {
    return this.rainMode;
  }

  private targetMusicVolume(): number {
    if (this.muted) return 0;
    return Math.max(0, Math.min(1, this.volumes.master * this.volumes.music * this.voiceDuckFactor));
  }

  private updateRainAmbience(timeConstant = 0.32) {
    if (!this.ctx || !this.rainBusGain || !this.rainFilter) return;
    const now = this.ctx.currentTime;
    const active = this.rainEnabled && this.rainMode !== 'off';
    const rainDuck = this.voiceDuckFactor < 0.99 ? 0.32 : 1.0;

    let targetGain = 0;
    let targetCutoff = 1200;

    if (active) {
      if (this.rainMode === 'outdoor') {
        targetGain = 0.2 * rainDuck;
        targetCutoff = 2200;
      } else {
        // 'indoor': cozy muffled rain against Adam's office windowpane
        targetGain = 0.11 * rainDuck;
        targetCutoff = 550;
      }
    }

    this.rainBusGain.gain.setTargetAtTime(targetGain, now, timeConstant);
    this.rainFilter.frequency.setTargetAtTime(targetCutoff, now, timeConstant);
  }

  private applyVolumes() {
    const m = this.muted ? 0 : this.volumes.master;
    if (this.masterGain && this.ctx) {
      this.masterGain.gain.setTargetAtTime(m, this.ctx.currentTime, 0.08);
    }
    if (this.musicGain && this.ctx) {
      this.musicGain.gain.setTargetAtTime(
        this.volumes.music * this.voiceDuckFactor,
        this.ctx.currentTime,
        0.15
      );
    }
    if (this.sfxGain && this.ctx) {
      this.sfxGain.gain.setTargetAtTime(this.volumes.sfx, this.ctx.currentTime, 0.05);
    }
    this.updateRainAmbience(0.22);
    if (this.htmlMusic) {
      this.htmlMusic.volume = this.targetMusicVolume();
    }
    if (this.htmlVoice) {
      this.htmlVoice.volume = Math.max(0, Math.min(1, m * this.volumes.voice));
    }
  }

  private initNoiseBuffers() {
    if (!this.ctx) return;
    const sr = this.ctx.sampleRate;
    const len = Math.floor(sr * 2.0);

    // White noise buffer
    const whiteBuf = this.ctx.createBuffer(1, len, sr);
    const whiteData = whiteBuf.getChannelData(0);
    for (let i = 0; i < len; i++) {
      whiteData[i] = Math.random() * 2 - 1;
    }
    this.whiteNoiseBuffer = whiteBuf;

    // Pink noise buffer (Paul Kellet's approximation)
    const pinkBuf = this.ctx.createBuffer(1, len, sr);
    const pinkData = pinkBuf.getChannelData(0);
    let b0 = 0,
      b1 = 0,
      b2 = 0,
      b3 = 0,
      b4 = 0,
      b5 = 0,
      b6 = 0;
    for (let i = 0; i < len; i++) {
      const white = Math.random() * 2 - 1;
      b0 = 0.99886 * b0 + white * 0.0555179;
      b1 = 0.99332 * b1 + white * 0.0750759;
      b2 = 0.969 * b2 + white * 0.153852;
      b3 = 0.8665 * b3 + white * 0.3104856;
      b4 = 0.55 * b4 + white * 0.5329522;
      b5 = -0.7616 * b5 - white * 0.016898;
      pinkData[i] = (b0 + b1 + b2 + b3 + b4 + b5 + b6 + white * 0.5362) * 0.085;
      b6 = white * 0.115926;
    }
    this.pinkNoiseBuffer = pinkBuf;

    // Brown noise buffer (warm low rumble for thunder & heavy desk/rain body)
    const brownBuf = this.ctx.createBuffer(1, sr * 4, sr);
    const brownData = brownBuf.getChannelData(0);
    let lastOut = 0;
    for (let i = 0; i < brownData.length; i++) {
      const white = Math.random() * 2 - 1;
      lastOut = (lastOut + 0.024 * white) / 1.024;
      brownData[i] = Math.max(-1, Math.min(1, lastOut * 3.4));
    }
    this.brownNoiseBuffer = brownBuf;
  }

  private startRainBed() {
    if (!this.ctx || !this.sfxGain) return;
    const sr = this.ctx.sampleRate;
    const durationSec = 4;
    const bufferSize = sr * durationSec;
    const fadeSamples = Math.floor(sr * 0.28);
    // Stereo decorrelated pink+brown blend for wide, warm, non-fatiguing rain bed
    const buffer = this.ctx.createBuffer(2, bufferSize, sr);

    for (let ch = 0; ch < 2; ch++) {
      const data = buffer.getChannelData(ch);
      let b0 = 0,
        b1 = 0,
        b2 = 0,
        brown = 0;
      for (let i = 0; i < bufferSize; i++) {
        const white = Math.random() * 2 - 1;
        b0 = 0.997 * b0 + white * 0.029;
        b1 = 0.985 * b1 + white * 0.032;
        b2 = 0.95 * b2 + white * 0.048;
        brown = (brown + 0.018 * white) / 1.018;
        data[i] = (b0 + b1 + b2) * 0.22 + brown * 0.14;
      }
      // Seamless loop crossfade over the boundary to prevent any loop seam
      for (let i = 0; i < fadeSamples; i++) {
        const t = i / fadeSamples;
        const tailIdx = bufferSize - fadeSamples + i;
        data[i] = data[i] * t + data[tailIdx] * (1 - t);
      }
    }

    const noise = this.ctx.createBufferSource();
    noise.buffer = buffer;
    noise.loop = true;

    // Soft highpass to keep sub-100Hz clean and prevent muddiness
    const bedHighpass = this.ctx.createBiquadFilter();
    bedHighpass.type = 'highpass';
    bedHighpass.frequency.value = 115;
    bedHighpass.Q.value = 0.5;

    // Mode-controlled warm lowpass (outdoor ~2200Hz, indoor ~550Hz)
    this.rainFilter = this.ctx.createBiquadFilter();
    this.rainFilter.type = 'lowpass';
    this.rainFilter.frequency.value = this.rainMode === 'indoor' ? 550 : 2200;
    this.rainFilter.Q.value = 0.55;

    this.rainBusGain = this.ctx.createGain();
    this.rainBusGain.gain.value = 0.0001;

    noise.connect(bedHighpass);
    bedHighpass.connect(this.rainFilter);
    this.rainFilter.connect(this.rainBusGain);
    this.rainBusGain.connect(this.sfxGain);
    noise.start();

    this.updateRainAmbience(0.35);
    this.scheduleRainDroplet();
    this.scheduleDistantThunder(true);
  }

  private scheduleRainDroplet() {
    if (this.dropletTimer !== null) {
      window.clearTimeout(this.dropletTimer);
    }
    const nextDelayMs = 220 + Math.random() * 760;
    this.dropletTimer = window.setTimeout(() => {
      this.triggerRainDroplet();
      this.scheduleRainDroplet();
    }, nextDelayMs);
  }

  private triggerRainDroplet() {
    if (
      !this.ctx ||
      this.ctx.state !== 'running' ||
      !this.rainFilter ||
      !this.whiteNoiseBuffer ||
      !this.rainEnabled ||
      this.rainMode === 'off' ||
      this.muted
    ) {
      return;
    }

    const now = this.ctx.currentTime;
    const isIndoor = this.rainMode === 'indoor';
    const dur = isIndoor ? 0.022 + Math.random() * 0.022 : 0.016 + Math.random() * 0.024;

    const src = this.ctx.createBufferSource();
    src.buffer = this.whiteNoiseBuffer;
    const offset = Math.random() * Math.max(0.05, this.whiteNoiseBuffer.duration - dur - 0.02);

    const bp = this.ctx.createBiquadFilter();
    bp.type = 'bandpass';
    bp.frequency.value = isIndoor
      ? 480 + Math.random() * 520
      : 1450 + Math.random() * 2100;
    bp.Q.value = isIndoor ? 3.8 : 2.6;

    const g = this.ctx.createGain();
    const peak = (isIndoor ? 0.048 : 0.036) * (0.55 + Math.random() * 0.65);
    g.gain.setValueAtTime(0.0001, now);
    g.gain.linearRampToValueAtTime(peak, now + 0.004);
    g.gain.exponentialRampToValueAtTime(0.0001, now + dur);

    src.connect(bp);
    bp.connect(g);

    // Subtle stereo spread so droplets dot the windowpane / pavement organically
    try {
      if (typeof this.ctx.createStereoPanner === 'function') {
        const pan = this.ctx.createStereoPanner();
        pan.pan.value = (Math.random() * 2 - 1) * 0.72;
        g.connect(pan);
        pan.connect(this.rainFilter);
      } else {
        g.connect(this.rainFilter);
      }
    } catch {
      g.connect(this.rainFilter);
    }

    src.start(now, offset, dur + 0.01);
  }

  private scheduleDistantThunder(initial = false) {
    if (this.thunderTimer !== null) {
      window.clearTimeout(this.thunderTimer);
    }
    const nextDelayMs = initial
      ? 14000 + Math.random() * 14000
      : 28000 + Math.random() * 26000;
    this.thunderTimer = window.setTimeout(() => {
      this.triggerDistantThunder();
      this.scheduleDistantThunder(false);
    }, nextDelayMs);
  }

  private triggerDistantThunder() {
    if (
      !this.ctx ||
      this.ctx.state !== 'running' ||
      !this.rainBusGain ||
      !this.brownNoiseBuffer ||
      !this.rainEnabled ||
      this.rainMode === 'off' ||
      this.muted ||
      this.voiceDuckFactor < 0.9
    ) {
      return;
    }

    const now = this.ctx.currentTime;
    const totalDur = 3.6 + Math.random() * 1.4;
    const src = this.ctx.createBufferSource();
    src.buffer = this.brownNoiseBuffer;

    const lp = this.ctx.createBiquadFilter();
    lp.type = 'lowpass';
    const startFreq = this.rainMode === 'indoor' ? 110 : 148;
    lp.frequency.setValueAtTime(startFreq, now);
    lp.frequency.exponentialRampToValueAtTime(56, now + totalDur);
    lp.Q.value = 0.85;

    const g = this.ctx.createGain();
    const peak = this.rainMode === 'indoor' ? 0.24 : 0.34;
    g.gain.setValueAtTime(0.0001, now);
    g.gain.linearRampToValueAtTime(peak, now + 0.55);
    g.gain.linearRampToValueAtTime(peak * 0.52, now + 1.25);
    g.gain.linearRampToValueAtTime(peak * 0.78, now + 1.75);
    g.gain.exponentialRampToValueAtTime(0.0001, now + totalDur);

    src.connect(lp);
    lp.connect(g);
    g.connect(this.rainBusGain);

    src.start(now, 0, totalDur + 0.05);
  }

  private stopSynthPads() {
    for (const osc of this.padOscillators) {
      try {
        osc.stop();
        osc.disconnect();
      } catch {
        // ignore
      }
    }
    this.padOscillators = [];
  }

  private startSynthMood(mood: MusicMood) {
    if (!this.ctx || !this.musicGain) return;
    this.stopSynthPads();
    const freqs = MOOD_CHORDS[mood] || MOOD_CHORDS.investigation;

    const padFilter = this.ctx.createBiquadFilter();
    padFilter.type = 'lowpass';
    padFilter.frequency.value = mood === 'vault8' ? 420 : mood === 'epilogue' ? 900 : 540;

    const padGain = this.ctx.createGain();
    padGain.gain.setValueAtTime(0.001, this.ctx.currentTime);
    padGain.gain.linearRampToValueAtTime(0.08, this.ctx.currentTime + 1.6);

    padFilter.connect(padGain);
    padGain.connect(this.musicGain);

    freqs.forEach((freq, idx) => {
      if (!this.ctx) return;
      const osc = this.ctx.createOscillator();
      osc.type = idx === 0 ? 'sine' : 'triangle';
      osc.frequency.value = freq;
      osc.detune.value = (idx - 1.5) * 4;
      osc.connect(padFilter);
      osc.start();
      this.padOscillators.push(osc);
    });
  }

  private resolveAudioAsset(preferredPath: string): string | null {
    const base = preferredPath.replace(/\.(mp3|wav|ogg)$/i, '');
    for (const ext of ['.mp3', '.wav', '.ogg']) {
      const candidate = `${base}${ext}`;
      if (AVAILABLE_ASSET_SET.has(candidate)) return candidate;
    }
    return null;
  }

  private resolveMoodMusic(mood: MusicMood): string | null {
    const candidates = MUSIC_FILE_MAP[mood] || [];
    for (const c of candidates) {
      const resolved = this.resolveAudioAsset(c);
      if (resolved) return resolved;
    }
    return null;
  }

  private crossfadeToAudio(nextUrl: string) {
    const prevAudio = this.htmlMusic;
    const nextAudio = new Audio(nextUrl);
    nextAudio.loop = true;
    nextAudio.volume = 0;

    if (this.crossfadeTimer) {
      window.clearInterval(this.crossfadeTimer);
      this.crossfadeTimer = null;
    }

    nextAudio
      .play()
      .then(() => {
        this.stopSynthPads();
        this.htmlMusic = nextAudio;
        this.currentMusicUrl = nextUrl;

        const steps = 16;
        let step = 0;
        const startPrevVol = prevAudio ? prevAudio.volume : 0;

        this.crossfadeTimer = window.setInterval(() => {
          step++;
          const t = Math.min(1, step / steps);
          const target = this.targetMusicVolume();
          if (nextAudio) nextAudio.volume = target * t;
          if (prevAudio) prevAudio.volume = Math.max(0, startPrevVol * (1 - t));
          if (step >= steps) {
            if (prevAudio) prevAudio.pause();
            if (this.crossfadeTimer) {
              window.clearInterval(this.crossfadeTimer);
              this.crossfadeTimer = null;
            }
          }
        }, 65);
      })
      .catch(() => {
        this.startSynthMood(this.currentMood);
      });
  }

  public async setMood(mood: MusicMood) {
    if (!this.initialized) {
      this.currentMood = mood;
      return;
    }

    const resolvedUrl = this.resolveMoodMusic(mood);

    // Prevent restarting the exact same track when switching views!
    if (mood === this.currentMood && (this.htmlMusic || this.padOscillators.length > 0)) {
      return;
    }
    this.currentMood = mood;

    if (resolvedUrl && resolvedUrl === this.currentMusicUrl && this.htmlMusic && !this.htmlMusic.paused) {
      return;
    }

    if (!resolvedUrl) {
      if (this.htmlMusic) {
        this.htmlMusic.pause();
        this.htmlMusic = null;
        this.currentMusicUrl = null;
      }
      this.startSynthMood(mood);
      return;
    }

    this.crossfadeToAudio(resolvedUrl);
  }

  public async playVoiceClip(
    filePath: string,
    onEnded?: () => void
  ): Promise<'file' | 'fallback'> {
    this.stopVoice();
    this.unlock();
    const resolvedUrl = this.resolveAudioAsset(filePath);
    if (!resolvedUrl) {
      this.playSfx('call_connect');
      return 'fallback';
    }
    try {
      const audio = new Audio(resolvedUrl);
      audio.volume = this.muted ? 0 : Math.max(0, Math.min(1, this.volumes.master * this.volumes.voice));
      audio.onended = () => {
        this.voiceDuckFactor = 1.0;
        this.applyVolumes();
        onEnded?.();
      };
      this.voiceDuckFactor = 0.26;
      this.applyVolumes();
      await audio.play();
      this.htmlVoice = audio;
      return 'file';
    } catch {
      this.voiceDuckFactor = 1.0;
      this.applyVolumes();
      this.playSfx('call_connect');
      return 'fallback';
    }
  }

  public getVoicePlaybackState(): { currentTime: number; duration: number; playing: boolean } {
    if (!this.htmlVoice) {
      return { currentTime: 0, duration: 0, playing: false };
    }
    return {
      currentTime: this.htmlVoice.currentTime || 0,
      duration: Number.isFinite(this.htmlVoice.duration) ? this.htmlVoice.duration : 0,
      playing: !this.htmlVoice.paused && !this.htmlVoice.ended,
    };
  }

  public seekVoice(ratio: number) {
    if (!this.htmlVoice || !Number.isFinite(this.htmlVoice.duration) || this.htmlVoice.duration <= 0) {
      return;
    }
    const clamped = Math.max(0, Math.min(0.99, ratio));
    this.htmlVoice.currentTime = clamped * this.htmlVoice.duration;
  }

  public stopVoice() {
    if (this.htmlVoice) {
      this.htmlVoice.pause();
      this.htmlVoice.currentTime = 0;
      this.htmlVoice = null;
    }
    this.voiceDuckFactor = 1.0;
    this.applyVolumes();
  }

  public startRingtone() {
    this.stopRingtone();
    this.unlock();
    const ringBurst = () => {
      if (!this.ctx || !this.sfxGain || this.muted) return;
      const now = this.ctx.currentTime;
      [440, 480].forEach((freq) => {
        if (!this.ctx || !this.sfxGain) return;
        const osc = this.ctx.createOscillator();
        const g = this.ctx.createGain();
        osc.type = 'sine';
        osc.frequency.value = freq;
        g.gain.setValueAtTime(0.001, now);
        g.gain.linearRampToValueAtTime(0.08, now + 0.04);
        g.gain.setValueAtTime(0.08, now + 0.42);
        g.gain.exponentialRampToValueAtTime(0.001, now + 0.5);
        osc.connect(g);
        g.connect(this.sfxGain);
        osc.start(now);
        osc.stop(now + 0.52);
      });
    };
    ringBurst();
    this.ringtoneTimer = window.setInterval(ringBurst, 1900);
  }

  public stopRingtone() {
    if (this.ringtoneTimer !== null) {
      window.clearInterval(this.ringtoneTimer);
      this.ringtoneTimer = null;
    }
  }

  public playDtmf(digit: string) {
    this.unlock();
    if (!this.ctx || !this.sfxGain || this.muted) return;
    const pair = DTMF_FREQS[digit] || [520, 940];
    const now = this.ctx.currentTime;
    pair.forEach((f) => {
      if (!this.ctx || !this.sfxGain) return;
      const osc = this.ctx.createOscillator();
      const g = this.ctx.createGain();
      osc.type = 'sine';
      osc.frequency.value = f;
      g.gain.setValueAtTime(0.09, now);
      g.gain.exponentialRampToValueAtTime(0.001, now + 0.13);
      osc.connect(g);
      g.connect(this.sfxGain);
      osc.start(now);
      osc.stop(now + 0.14);
    });
  }

  public playTunerFeedback(clarityPct: number) {
    if (!this.ctx || !this.sfxGain || this.muted) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const g = this.ctx.createGain();
    osc.type = clarityPct >= 80 ? 'sine' : 'sawtooth';
    osc.frequency.setValueAtTime(180 + clarityPct * 4.5, now);
    g.gain.setValueAtTime(clarityPct >= 80 ? 0.07 : 0.025, now);
    g.gain.exponentialRampToValueAtTime(0.001, now + 0.08);
    osc.connect(g);
    g.connect(this.sfxGain);
    osc.start(now);
    osc.stop(now + 0.09);
  }

  // --- Procedural Physical Foley Helpers ---

  private spawnNoiseBurst(opts: {
    kind: 'white' | 'pink';
    startTime: number;
    duration: number;
    attack?: number;
    gain: number;
    filterType: BiquadFilterType;
    freqStart: number;
    freqEnd?: number;
    q?: number;
  }) {
    if (!this.ctx || !this.sfxGain) return;
    const buf = opts.kind === 'pink' ? this.pinkNoiseBuffer : this.whiteNoiseBuffer;
    if (!buf) return;

    const src = this.ctx.createBufferSource();
    src.buffer = buf;
    const offset = Math.random() * Math.max(0.04, buf.duration - opts.duration - 0.04);

    const filter = this.ctx.createBiquadFilter();
    filter.type = opts.filterType;
    filter.frequency.setValueAtTime(opts.freqStart, opts.startTime);
    if (opts.freqEnd !== undefined) {
      filter.frequency.exponentialRampToValueAtTime(
        Math.max(20, opts.freqEnd),
        opts.startTime + opts.duration
      );
    }
    filter.Q.value = opts.q ?? 1.2;

    const g = this.ctx.createGain();
    const atk = Math.min(opts.attack ?? 0.008, opts.duration * 0.45);
    g.gain.setValueAtTime(0.0001, opts.startTime);
    g.gain.linearRampToValueAtTime(opts.gain, opts.startTime + atk);
    g.gain.exponentialRampToValueAtTime(0.0001, opts.startTime + opts.duration);

    src.connect(filter);
    filter.connect(g);
    g.connect(this.sfxGain);

    src.start(opts.startTime, offset, opts.duration + 0.015);
  }

  private spawnBodyThud(opts: {
    startTime: number;
    duration: number;
    freqStart: number;
    freqEnd: number;
    gain: number;
    type?: OscillatorType;
  }) {
    if (!this.ctx || !this.sfxGain) return;
    const osc = this.ctx.createOscillator();
    const g = this.ctx.createGain();
    osc.type = opts.type ?? 'sine';
    osc.frequency.setValueAtTime(opts.freqStart, opts.startTime);
    osc.frequency.exponentialRampToValueAtTime(
      Math.max(24, opts.freqEnd),
      opts.startTime + opts.duration
    );
    g.gain.setValueAtTime(0.0001, opts.startTime);
    g.gain.linearRampToValueAtTime(opts.gain, opts.startTime + 0.004);
    g.gain.exponentialRampToValueAtTime(0.0001, opts.startTime + opts.duration);
    osc.connect(g);
    g.connect(this.sfxGain);
    osc.start(opts.startTime);
    osc.stop(opts.startTime + opts.duration + 0.01);
  }

  private playPaperFoley(now: number) {
    // Crisp two-stage cotton-paper page turn / field notebook flip
    this.spawnNoiseBurst({
      kind: 'pink',
      startTime: now,
      duration: 0.06,
      attack: 0.01,
      gain: 0.24,
      filterType: 'bandpass',
      freqStart: 1850,
      freqEnd: 3200,
      q: 1.4,
    });
    this.spawnNoiseBurst({
      kind: 'white',
      startTime: now + 0.042,
      duration: 0.095,
      attack: 0.014,
      gain: 0.11,
      filterType: 'bandpass',
      freqStart: 2450,
      freqEnd: 1250,
      q: 1.15,
    });
  }

  private playFolderFoley(now: number) {
    // Heavier cardstock manila folder slide + soft walnut desk settle thump
    this.spawnNoiseBurst({
      kind: 'pink',
      startTime: now,
      duration: 0.155,
      attack: 0.018,
      gain: 0.34,
      filterType: 'bandpass',
      freqStart: 920,
      freqEnd: 580,
      q: 0.9,
    });
    this.spawnBodyThud({
      startTime: now + 0.068,
      duration: 0.085,
      freqStart: 118,
      freqEnd: 54,
      gain: 0.16,
      type: 'triangle',
    });
    this.spawnNoiseBurst({
      kind: 'pink',
      startTime: now + 0.078,
      duration: 0.045,
      attack: 0.005,
      gain: 0.14,
      filterType: 'bandpass',
      freqStart: 1480,
      freqEnd: 950,
      q: 1.3,
    });
  }

  private playPinFoley(now: number) {
    // Crisp brass/plastic pushpin click + muted cork press
    this.spawnNoiseBurst({
      kind: 'white',
      startTime: now,
      duration: 0.018,
      attack: 0.002,
      gain: 0.14,
      filterType: 'highpass',
      freqStart: 2200,
      q: 0.9,
    });
    this.spawnBodyThud({
      startTime: now + 0.006,
      duration: 0.038,
      freqStart: 235,
      freqEnd: 102,
      gain: 0.13,
      type: 'sine',
    });
  }

  private playTwineFoley(now: number) {
    if (!this.ctx || !this.sfxGain) return;
    // Corkboard pushpin thud
    this.spawnBodyThud({
      startTime: now,
      duration: 0.048,
      freqStart: 185,
      freqEnd: 82,
      gain: 0.16,
      type: 'sine',
    });
    this.spawnNoiseBurst({
      kind: 'pink',
      startTime: now,
      duration: 0.028,
      attack: 0.003,
      gain: 0.18,
      filterType: 'bandpass',
      freqStart: 1650,
      freqEnd: 1100,
      q: 1.6,
    });

    // Taut cotton-twine pluck resonance at +28ms
    const t = now + 0.028;
    const lp = this.ctx.createBiquadFilter();
    lp.type = 'lowpass';
    lp.frequency.setValueAtTime(1450, t);
    lp.frequency.exponentialRampToValueAtTime(310, t + 0.18);
    lp.Q.value = 1.4;

    const pluckGain = this.ctx.createGain();
    pluckGain.gain.setValueAtTime(0.0001, t);
    pluckGain.gain.linearRampToValueAtTime(0.13, t + 0.006);
    pluckGain.gain.exponentialRampToValueAtTime(0.0001, t + 0.19);

    const osc1 = this.ctx.createOscillator();
    osc1.type = 'triangle';
    osc1.frequency.setValueAtTime(218, t);
    osc1.frequency.exponentialRampToValueAtTime(202, t + 0.18);

    const osc2 = this.ctx.createOscillator();
    osc2.type = 'sine';
    osc2.frequency.setValueAtTime(432, t);
    osc2.frequency.exponentialRampToValueAtTime(405, t + 0.16);

    osc1.connect(lp);
    osc2.connect(lp);
    lp.connect(pluckGain);
    pluckGain.connect(this.sfxGain);

    osc1.start(t);
    osc2.start(t);
    osc1.stop(t + 0.2);
    osc2.stop(t + 0.2);
  }

  private playVibrateFoley(now: number) {
    if (!this.ctx || !this.sfxGain) return;
    // Authentic muffled phone buzz on walnut desk: double pulse (145Hz + 180Hz)
    const pulses = [
      { start: now, dur: 0.155 },
      { start: now + 0.225, dur: 0.165 },
    ];
    for (const p of pulses) {
      const lp = this.ctx.createBiquadFilter();
      lp.type = 'lowpass';
      lp.frequency.value = 470;
      lp.Q.value = 0.8;

      const g = this.ctx.createGain();
      g.gain.setValueAtTime(0.0001, p.start);
      g.gain.linearRampToValueAtTime(0.135, p.start + 0.015);
      g.gain.setValueAtTime(0.135, p.start + p.dur - 0.025);
      g.gain.exponentialRampToValueAtTime(0.0001, p.start + p.dur);

      const oscA = this.ctx.createOscillator();
      oscA.type = 'triangle';
      oscA.frequency.value = 145;

      const oscB = this.ctx.createOscillator();
      oscB.type = 'sine';
      oscB.frequency.value = 180;

      oscA.connect(lp);
      oscB.connect(lp);
      lp.connect(g);
      g.connect(this.sfxGain);

      oscA.start(p.start);
      oscB.start(p.start);
      oscA.stop(p.start + p.dur + 0.01);
      oscB.stop(p.start + p.dur + 0.01);

      // Faint desk-contact vibration rattle
      this.spawnNoiseBurst({
        kind: 'pink',
        startTime: p.start,
        duration: p.dur,
        attack: 0.015,
        gain: 0.08,
        filterType: 'bandpass',
        freqStart: 310,
        q: 2.2,
      });
    }
  }

  private playSendFoley(now: number) {
    if (!this.ctx || !this.sfxGain) return;
    // Soft realistic iOS-inspired outgoing message airy whoosh + velvety pop
    this.spawnNoiseBurst({
      kind: 'white',
      startTime: now,
      duration: 0.068,
      attack: 0.012,
      gain: 0.065,
      filterType: 'bandpass',
      freqStart: 950,
      freqEnd: 3300,
      q: 2.0,
    });

    const t = now + 0.02;
    const osc = this.ctx.createOscillator();
    const lp = this.ctx.createBiquadFilter();
    const g = this.ctx.createGain();

    osc.type = 'sine';
    osc.frequency.setValueAtTime(420, t);
    osc.frequency.exponentialRampToValueAtTime(710, t + 0.052);

    lp.type = 'lowpass';
    lp.frequency.value = 1850;

    g.gain.setValueAtTime(0.0001, t);
    g.gain.linearRampToValueAtTime(0.095, t + 0.01);
    g.gain.exponentialRampToValueAtTime(0.0001, t + 0.085);

    osc.connect(lp);
    lp.connect(g);
    g.connect(this.sfxGain);

    osc.start(t);
    osc.stop(t + 0.095);
  }

  private playTapeClickFoley(now: number) {
    // Mechanical brushed-metal microcassette button clack on MR-40 Dictaphone
    // Stage 1: spring press detent
    this.spawnNoiseBurst({
      kind: 'white',
      startTime: now,
      duration: 0.018,
      attack: 0.002,
      gain: 0.16,
      filterType: 'bandpass',
      freqStart: 2850,
      freqEnd: 1900,
      q: 2.6,
    });
    this.spawnBodyThud({
      startTime: now,
      duration: 0.028,
      freqStart: 420,
      freqEnd: 210,
      gain: 0.09,
      type: 'triangle',
    });

    // Stage 2: metal transport latch clack
    const t2 = now + 0.036;
    this.spawnNoiseBurst({
      kind: 'white',
      startTime: t2,
      duration: 0.025,
      attack: 0.002,
      gain: 0.2,
      filterType: 'bandpass',
      freqStart: 1950,
      freqEnd: 1300,
      q: 3.1,
    });
    this.spawnBodyThud({
      startTime: t2,
      duration: 0.042,
      freqStart: 155,
      freqEnd: 74,
      gain: 0.13,
      type: 'sine',
    });
  }

  private playUvToggleFoley(now: number) {
    if (!this.ctx || !this.sfxGain) return;
    // Physical toggle switch snap
    this.spawnNoiseBurst({
      kind: 'white',
      startTime: now,
      duration: 0.016,
      attack: 0.002,
      gain: 0.16,
      filterType: 'bandpass',
      freqStart: 3400,
      freqEnd: 2400,
      q: 2.8,
    });
    this.spawnBodyThud({
      startTime: now + 0.004,
      duration: 0.024,
      freqStart: 510,
      freqEnd: 185,
      gain: 0.1,
      type: 'triangle',
    });

    // Subtle soft 365nm UV ballast/transformer hum bloom
    const t = now + 0.015;
    const lp = this.ctx.createBiquadFilter();
    lp.type = 'lowpass';
    lp.frequency.value = 340;

    const g = this.ctx.createGain();
    g.gain.setValueAtTime(0.0001, t);
    g.gain.linearRampToValueAtTime(0.038, t + 0.065);
    g.gain.exponentialRampToValueAtTime(0.0001, t + 0.36);

    const h1 = this.ctx.createOscillator();
    h1.type = 'sine';
    h1.frequency.value = 120;

    const h2 = this.ctx.createOscillator();
    h2.type = 'sine';
    h2.frequency.value = 240;

    h1.connect(lp);
    h2.connect(lp);
    lp.connect(g);
    g.connect(this.sfxGain);

    h1.start(t);
    h2.start(t);
    h1.stop(t + 0.38);
    h2.stop(t + 0.38);
  }

  private playDeadboltFoley(now: number) {
    if (!this.ctx || !this.sfxGain) return;
    // Heavy metallic bulkhead lock release thud (Pump Station 1012)
    // Stage 1: solenoid pin release clink
    this.spawnNoiseBurst({
      kind: 'white',
      startTime: now,
      duration: 0.036,
      attack: 0.003,
      gain: 0.18,
      filterType: 'bandpass',
      freqStart: 2400,
      freqEnd: 1650,
      q: 3.8,
    });
    this.spawnBodyThud({
      startTime: now,
      duration: 0.055,
      freqStart: 690,
      freqEnd: 410,
      gain: 0.1,
      type: 'triangle',
    });

    // Stage 2: iron bolt slide scrape
    this.spawnNoiseBurst({
      kind: 'pink',
      startTime: now + 0.068,
      duration: 0.092,
      attack: 0.012,
      gain: 0.24,
      filterType: 'bandpass',
      freqStart: 1220,
      freqEnd: 780,
      q: 2.0,
    });

    // Stage 3: heavy bulkhead iron thud + damped metallic ring
    const t3 = now + 0.132;
    this.spawnBodyThud({
      startTime: t3,
      duration: 0.25,
      freqStart: 98,
      freqEnd: 36,
      gain: 0.26,
      type: 'sine',
    });
    [308, 468].forEach((freq, i) => {
      if (!this.ctx || !this.sfxGain) return;
      const osc = this.ctx.createOscillator();
      const g = this.ctx.createGain();
      osc.type = 'sine';
      osc.frequency.value = freq;
      g.gain.setValueAtTime(0.0001, t3);
      g.gain.linearRampToValueAtTime(i === 0 ? 0.055 : 0.035, t3 + 0.006);
      g.gain.exponentialRampToValueAtTime(0.0001, t3 + 0.28);
      osc.connect(g);
      g.connect(this.sfxGain);
      osc.start(t3);
      osc.stop(t3 + 0.3);
    });
  }

  private playCarWiperFoley(now: number) {
    if (!this.ctx || !this.sfxGain || !this.pinkNoiseBuffer) return;
    // Subtle muffled windshield wiper sweep across wet glass (Prologue)
    const dur = 0.52;
    const src = this.ctx.createBufferSource();
    src.buffer = this.pinkNoiseBuffer;
    const offset = Math.random() * Math.max(0.05, this.pinkNoiseBuffer.duration - dur - 0.05);

    const bp = this.ctx.createBiquadFilter();
    bp.type = 'bandpass';
    bp.Q.value = 1.65;
    bp.frequency.setValueAtTime(510, now);
    bp.frequency.exponentialRampToValueAtTime(1060, now + dur * 0.48);
    bp.frequency.exponentialRampToValueAtTime(460, now + dur);

    const g = this.ctx.createGain();
    g.gain.setValueAtTime(0.0001, now);
    g.gain.linearRampToValueAtTime(0.16, now + dur * 0.42);
    g.gain.linearRampToValueAtTime(0.12, now + dur * 0.72);
    g.gain.exponentialRampToValueAtTime(0.0001, now + dur);

    src.connect(bp);
    bp.connect(g);
    g.connect(this.sfxGain);
    src.start(now, offset, dur + 0.02);

    // Gentle muted wiper-arm motor reversal thumps
    this.spawnBodyThud({
      startTime: now + 0.015,
      duration: 0.045,
      freqStart: 96,
      freqEnd: 54,
      gain: 0.06,
      type: 'sine',
    });
    this.spawnBodyThud({
      startTime: now + dur - 0.04,
      duration: 0.048,
      freqStart: 88,
      freqEnd: 50,
      gain: 0.055,
      type: 'sine',
    });
  }

  public playSfx(type: SfxType) {
    if (!this.ctx || !this.sfxGain || this.muted) return;
    if (this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    const now = this.ctx.currentTime;

    // Route new tactile physical foley synthesizers first
    switch (type) {
      case 'paper':
        this.playPaperFoley(now);
        return;
      case 'folder':
        this.playFolderFoley(now);
        return;
      case 'twine':
        this.playTwineFoley(now);
        return;
      case 'pin':
        this.playPinFoley(now);
        return;
      case 'vibrate':
        this.playVibrateFoley(now);
        return;
      case 'send':
        this.playSendFoley(now);
        return;
      case 'tape_click':
        this.playTapeClickFoley(now);
        return;
      case 'uv_toggle':
        this.playUvToggleFoley(now);
        return;
      case 'deadbolt':
        this.playDeadboltFoley(now);
        return;
      case 'car_wiper':
        this.playCarWiperFoley(now);
        return;
    }

    // Backwards-compatible legacy SFX keys
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.connect(gain);
    gain.connect(this.sfxGain);

    switch (type) {
      case 'message_in':
        osc.type = 'sine';
        osc.frequency.setValueAtTime(620, now);
        osc.frequency.exponentialRampToValueAtTime(880, now + 0.08);
        gain.gain.setValueAtTime(0.15, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.2);
        osc.start(now);
        osc.stop(now + 0.21);
        break;
      case 'message_out':
        osc.type = 'sine';
        osc.frequency.setValueAtTime(460, now);
        osc.frequency.exponentialRampToValueAtTime(580, now + 0.06);
        gain.gain.setValueAtTime(0.1, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.12);
        osc.start(now);
        osc.stop(now + 0.13);
        break;
      case 'click':
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(320, now);
        gain.gain.setValueAtTime(0.06, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.045);
        osc.start(now);
        osc.stop(now + 0.05);
        break;
      case 'evidence':
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(440, now);
        osc.frequency.setValueAtTime(554.37, now + 0.09);
        osc.frequency.setValueAtTime(659.25, now + 0.18);
        gain.gain.setValueAtTime(0.14, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.45);
        osc.start(now);
        osc.stop(now + 0.46);
        break;
      case 'string_snap':
        osc.type = 'sine';
        osc.frequency.setValueAtTime(240, now);
        osc.frequency.exponentialRampToValueAtTime(520, now + 0.12);
        gain.gain.setValueAtTime(0.18, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.26);
        osc.start(now);
        osc.stop(now + 0.27);
        break;
      case 'alert':
        osc.type = 'sawtooth';
        osc.frequency.setValueAtTime(220, now);
        osc.frequency.setValueAtTime(196, now + 0.14);
        gain.gain.setValueAtTime(0.08, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.36);
        osc.start(now);
        osc.stop(now + 0.37);
        break;
      case 'glitch':
        osc.type = 'square';
        osc.frequency.setValueAtTime(135, now);
        osc.frequency.setValueAtTime(520, now + 0.04);
        osc.frequency.setValueAtTime(92, now + 0.08);
        gain.gain.setValueAtTime(0.08, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.18);
        osc.start(now);
        osc.stop(now + 0.19);
        break;
      case 'unlock':
        osc.type = 'sine';
        osc.frequency.setValueAtTime(392, now);
        osc.frequency.setValueAtTime(587.33, now + 0.1);
        osc.frequency.setValueAtTime(783.99, now + 0.2);
        gain.gain.setValueAtTime(0.15, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.55);
        osc.start(now);
        osc.stop(now + 0.56);
        break;
      case 'call_connect':
        osc.type = 'sine';
        osc.frequency.setValueAtTime(480, now);
        osc.frequency.setValueAtTime(620, now + 0.08);
        gain.gain.setValueAtTime(0.12, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.25);
        osc.start(now);
        osc.stop(now + 0.26);
        break;
      case 'act_sting':
        osc.type = 'sine';
        osc.frequency.setValueAtTime(110, now);
        osc.frequency.exponentialRampToValueAtTime(55, now + 1.1);
        gain.gain.setValueAtTime(0.24, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 1.25);
        osc.start(now);
        osc.stop(now + 1.28);
        break;
    }
  }
}

export const audioEngine = new NoirAudioEngine();
