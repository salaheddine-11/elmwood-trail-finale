import { AudioVolumes, MusicMood } from './types';
import { AVAILABLE_ASSET_SET } from '../generated/assetManifest';

/**
 * Studio-Grade Hybrid Noir Audio Engine:
 * - Guards against redundant same-mood restarts (switching tabs never restarts music!)
 * - Smooth 1-second music crossfading between Lyria 4 48kHz stereo tracks
 * - Automatic music ducking (to 28%) whenever a Gemini 3.8 Flash TTS voice call plays
 * - Real HTMLAudioElement playback timing & click-to-scrub seeking for Audio Forensics Lab
 * - Web Audio incoming call ringtone, DTMF keypad tones, Act title-card sting, and bandpass tuner feedback
 * - Rain bed synced to user's rainEnabled toggle
 */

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
  private rainGainNode: GainNode | null = null;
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
    if (this.rainGainNode && this.ctx) {
      this.rainGainNode.gain.setTargetAtTime(enabled ? 0.14 : 0.0, this.ctx.currentTime, 0.25);
    }
  }

  private targetMusicVolume(): number {
    if (this.muted) return 0;
    return Math.max(0, Math.min(1, this.volumes.master * this.volumes.music * this.voiceDuckFactor));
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
    if (this.htmlMusic) {
      this.htmlMusic.volume = this.targetMusicVolume();
    }
    if (this.htmlVoice) {
      this.htmlVoice.volume = Math.max(0, Math.min(1, m * this.volumes.voice));
    }
  }

  private startRainBed() {
    if (!this.ctx || !this.musicGain) return;
    const bufferSize = this.ctx.sampleRate * 3;
    const buffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
    const data = buffer.getChannelData(0);
    let b0 = 0,
      b1 = 0,
      b2 = 0;
    for (let i = 0; i < bufferSize; i++) {
      const white = Math.random() * 2 - 1;
      b0 = 0.997 * b0 + white * 0.029;
      b1 = 0.985 * b1 + white * 0.032;
      b2 = 0.95 * b2 + white * 0.048;
      data[i] = (b0 + b1 + b2) * 0.14;
    }

    const noise = this.ctx.createBufferSource();
    noise.buffer = buffer;
    noise.loop = true;

    const filter = this.ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.value = 820;
    filter.Q.value = 0.65;

    this.rainGainNode = this.ctx.createGain();
    this.rainGainNode.gain.value = this.rainEnabled ? 0.14 : 0.0;

    noise.connect(filter);
    filter.connect(this.rainGainNode);
    this.rainGainNode.connect(this.musicGain);
    noise.start();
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

    // Prevent restarting the exact same track when switching tabs!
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

  public playSfx(
    type:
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
  ) {
    if (!this.ctx || !this.sfxGain || this.muted) return;
    const now = this.ctx.currentTime;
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
