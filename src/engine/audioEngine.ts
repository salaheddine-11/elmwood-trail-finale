import { MusicMood } from './types';
import { AVAILABLE_ASSET_SET } from '../generated/assetManifest';

/**
 * Hybrid Audio Engine:
 * - Automatically plays drop-in Lyria 4 music (.mp3/.wav in public/assets/audio/music/)
 *   and Gemini 3.8 Flash TTS voice clips (public/assets/audio/voices/) whenever present.
 * - Seamlessly falls back to a handcrafted Web Audio API Neo-Noir soundscape (rain,
 *   moody minor-key ambient pads, tactile phone chimes, typing ticks, pin snaps, CRT glitch)
 *   so the game sounds rich and atmospheric out of the box even before manual audio drops!
 */

const MUSIC_FILE_MAP: Record<MusicMood, string> = {
  menu: './assets/audio/music/riverstone_rain.mp3',
  investigation: './assets/audio/music/midnight_investigation.mp3',
  boathouse: './assets/audio/music/boathouse_stealth.mp3',
  vault8: './assets/audio/music/vault8_terminal.mp3',
  flashback: './assets/audio/music/ghost_of_victoria.mp3',
  tension: './assets/audio/music/harbor_confrontation.mp3',
  epilogue: './assets/audio/music/trails_end.mp3',
};

const MOOD_CHORDS: Record<MusicMood, number[]> = {
  menu: [110, 130.81, 164.81, 196.0],        // Am7 moody
  investigation: [98, 116.54, 146.83, 174.61], // Gm7 nocturnal
  boathouse: [82.41, 98.0, 123.47, 155.56],    // Em(maj7) suspense
  vault8: [73.42, 87.31, 110.0, 138.59],       // Dm/C# eerie
  flashback: [130.81, 155.56, 196.0, 233.08],  // Cm7 nostalgic
  tension: [87.31, 103.83, 130.81, 155.56],    // Fm7 urgent
  epilogue: [146.83, 185.0, 220.0, 277.18],    // Dmaj7 warm dawn
};

class NoirAudioEngine {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private musicGain: GainNode | null = null;
  private sfxGain: GainNode | null = null;
  private rainNode: AudioNode | null = null;
  private padOscillators: OscillatorNode[] = [];
  private htmlMusic: HTMLAudioElement | null = null;
  private htmlVoice: HTMLAudioElement | null = null;

  private currentMood: MusicMood = 'menu';
  private volumes = { master: 0.72, music: 0.52, sfx: 0.78, voice: 0.92 };
  private muted = false;
  private initialized = false;

  public unlock() {
    if (this.initialized) {
      if (this.ctx && this.ctx.state === 'suspended') {
        this.ctx.resume().catch(() => {});
      }
      return;
    }
    try {
      const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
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
      this.setMood(this.currentMood);
    } catch {
      // Headless or restricted audio environment
    }
  }

  public setVolumes(partial: Partial<typeof this.volumes>) {
    this.volumes = { ...this.volumes, ...partial };
    this.applyVolumes();
  }

  public setMuted(muted: boolean) {
    this.muted = muted;
    this.applyVolumes();
  }

  private applyVolumes() {
    const m = this.muted ? 0 : this.volumes.master;
    if (this.masterGain && this.ctx) {
      this.masterGain.gain.setTargetAtTime(m, this.ctx.currentTime, 0.08);
    }
    if (this.musicGain && this.ctx) {
      this.musicGain.gain.setTargetAtTime(this.volumes.music, this.ctx.currentTime, 0.12);
    }
    if (this.sfxGain && this.ctx) {
      this.sfxGain.gain.setTargetAtTime(this.volumes.sfx, this.ctx.currentTime, 0.05);
    }
    if (this.htmlMusic) {
      this.htmlMusic.volume = Math.max(0, Math.min(1, m * this.volumes.music));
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
    let b0 = 0, b1 = 0, b2 = 0;
    for (let i = 0; i < bufferSize; i++) {
      const white = Math.random() * 2 - 1;
      b0 = 0.997 * b0 + white * 0.029;
      b1 = 0.985 * b1 + white * 0.032;
      b2 = 0.950 * b2 + white * 0.048;
      data[i] = (b0 + b1 + b2) * 0.16;
    }

    const noise = this.ctx.createBufferSource();
    noise.buffer = buffer;
    noise.loop = true;

    const filter = this.ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.value = 850;
    filter.Q.value = 0.6;

    const rainGain = this.ctx.createGain();
    rainGain.gain.value = 0.22;

    noise.connect(filter);
    filter.connect(rainGain);
    rainGain.connect(this.musicGain);
    noise.start();
    this.rainNode = noise;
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
    padGain.gain.linearRampToValueAtTime(0.09, this.ctx.currentTime + 1.8);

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

  public async setMood(mood: MusicMood) {
    this.currentMood = mood;
    if (!this.initialized) return;

    const resolvedUrl = this.resolveAudioAsset(MUSIC_FILE_MAP[mood]);
    if (this.htmlMusic) {
      this.htmlMusic.pause();
      this.htmlMusic = null;
    }

    if (!resolvedUrl) {
      this.startSynthMood(mood);
      return;
    }

    // Play drop-in Lyria music file; fall back to Web Audio Noir pad if decode fails
    try {
      const audio = new Audio(resolvedUrl);
      audio.loop = true;
      audio.volume = this.muted ? 0 : this.volumes.master * this.volumes.music;
      await audio.play();
      this.stopSynthPads();
      this.htmlMusic = audio;
    } catch {
      this.startSynthMood(mood);
    }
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
      audio.volume = this.muted ? 0 : this.volumes.master * this.volumes.voice;
      audio.onended = () => onEnded?.();
      await audio.play();
      this.htmlVoice = audio;
      return 'file';
    } catch {
      this.playSfx('call_connect');
      return 'fallback';
    }
  }

  public stopVoice() {
    if (this.htmlVoice) {
      this.htmlVoice.pause();
      this.htmlVoice.currentTime = 0;
      this.htmlVoice = null;
    }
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
        gain.gain.setValueAtTime(0.16, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.2);
        osc.start(now);
        osc.stop(now + 0.21);
        break;
      case 'message_out':
        osc.type = 'sine';
        osc.frequency.setValueAtTime(460, now);
        osc.frequency.exponentialRampToValueAtTime(580, now + 0.06);
        gain.gain.setValueAtTime(0.11, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.12);
        osc.start(now);
        osc.stop(now + 0.13);
        break;
      case 'click':
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(320, now);
        gain.gain.setValueAtTime(0.07, now);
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
        gain.gain.setValueAtTime(0.09, now);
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
    }
  }
}

export const audioEngine = new NoirAudioEngine();
