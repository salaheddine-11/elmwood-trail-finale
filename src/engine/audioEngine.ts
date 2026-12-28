import { AudioVolumes, MusicMood } from './types';
import { AVAILABLE_ASSET_SET } from '../generated/assetManifest';

/**
 * Studio-Grade Hybrid Noir Audio Engine (v3.0):
 * - Guards against redundant same-mood restarts (switching views never restarts music!)
 * - Smooth 1-second music crossfading between Lyria 4 48kHz stereo tracks
 * - Automatic music, rain & purr ducking whenever a voiced phone call plays
 * - Real HTMLAudioElement playback timing & click-to-scrub seeking for Audio Forensics Lab
 * - View-aware procedural rain soundscape (stereo pink/brown bed + droplet patina + distant thunder)
 *   with smooth 'outdoor' (~2200Hz) <-> 'indoor' (~550Hz muffled windowpane) <-> 'off' transitions
 * - Grounded tactile physical foley SFX (paper, folder, twine, pin, vibrate, send, tape_click, uv_toggle, deadbolt, car_wiper)
 * - Cama DLC feline & atmospheric foley (cat_meow, cat_mrrp, paw_step, foil_crinkle, collar_bell, thunder_distant)
 *   plus continuous 26Hz+52Hz breathing cat purr synthesizer via setCatPurr(active)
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
  | 'car_wiper'
  // Feline & Pacific Northwest atmospheric foley (v3.0)
  | 'cat_meow'
  | 'cat_mrrp'
  | 'paw_step'
  | 'foil_crinkle'
  | 'collar_bell'
  | 'thunder_distant';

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
  private lastThunderAt = 0;

  // Continuous 26Hz + 52Hz breathing cat purr synthesizer graph
  private purrDesired = false;
  private purrActive = false;
  private purrBusGain: GainNode | null = null;
  private purrStopTimer: number | null = null;
  private purrNodes: AudioNode[] = [];
  private purrStoppables: AudioScheduledSourceNode[] = [];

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
      if (this.purrDesired && !this.purrActive) {
        this.startCatPurrGraph();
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
      if (this.purrDesired) {
        this.startCatPurrGraph();
      }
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

  public isCatPurrActive(): boolean {
    return this.purrDesired;
  }

  /**
   * Continuous soothing cat purr synthesizer:
   * - Warm 26Hz fundamental + 52Hz & 78Hz chest/throat overtones (audible on laptop speakers & headphones)
   * - Subtle bandpassed vocal-cord breath flutter modulated at 26Hz
   * - Organic ~2.2s inhale/exhale breathing envelope + gentle lowpass ceiling
   * - Automatically respects mute, master/sfx volume, and voice call ducking
   */
  public setCatPurr(active: boolean): void {
    this.purrDesired = active;
    if (!active) {
      this.stopCatPurrGraph();
      return;
    }
    if (!this.initialized) {
      this.unlock();
      return;
    }
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    if (this.purrActive && this.purrBusGain && this.ctx) {
      if (this.purrStopTimer !== null) {
        window.clearTimeout(this.purrStopTimer);
        this.purrStopTimer = null;
      }
      this.updatePurrBusGain(0.24);
      return;
    }
    this.startCatPurrGraph();
  }

  private updatePurrBusGain(timeConstant = 0.25) {
    if (!this.ctx || !this.purrBusGain || !this.purrActive) return;
    const target = this.purrDesired && !this.muted
      ? 0.22 * (this.voiceDuckFactor < 0.99 ? 0.3 : 1.0)
      : 0.0001;
    this.purrBusGain.gain.setTargetAtTime(target, this.ctx.currentTime, timeConstant);
  }

  private startCatPurrGraph() {
    if (!this.ctx || !this.sfxGain) return;
    if (this.purrStopTimer !== null) {
      window.clearTimeout(this.purrStopTimer);
      this.purrStopTimer = null;
    }
    if (this.purrActive) {
      this.teardownPurrNodesImmediate();
    }

    const now = this.ctx.currentTime;
    const nodes: AudioNode[] = [];
    const stoppables: AudioScheduledSourceNode[] = [];

    // Master purr bus routed into sfxGain so mute & sfxVolume apply automatically
    const busGain = this.ctx.createGain();
    busGain.gain.setValueAtTime(0.0001, now);
    busGain.connect(this.sfxGain);
    nodes.push(busGain);

    // Warm lowpass filter shaping the purr into a velvety chest rumble
    const warmLp = this.ctx.createBiquadFilter();
    warmLp.type = 'lowpass';
    warmLp.frequency.setValueAtTime(225, now);
    warmLp.Q.value = 0.72;

    // Breathing gain envelope modulated smoothly over a ~2.2s inhale/exhale cycle
    const breathGain = this.ctx.createGain();
    breathGain.gain.setValueAtTime(0.66, now);

    // 26Hz rhythmic amplitude flutter gate
    const flutterGain = this.ctx.createGain();
    flutterGain.gain.setValueAtTime(0.72, now);

    flutterGain.connect(warmLp);
    warmLp.connect(breathGain);
    breathGain.connect(busGain);
    nodes.push(warmLp, breathGain, flutterGain);

    // Carrier 1: 26Hz warm fundamental chest rumble
    const osc26 = this.ctx.createOscillator();
    osc26.type = 'triangle';
    osc26.frequency.setValueAtTime(26, now);
    const g26 = this.ctx.createGain();
    g26.gain.value = 0.56;
    osc26.connect(g26);
    g26.connect(flutterGain);
    osc26.start(now);
    nodes.push(osc26, g26);
    stoppables.push(osc26);

    // Carrier 2: 52Hz warm octave body (critical for soothing warmth on laptop speakers)
    const osc52 = this.ctx.createOscillator();
    osc52.type = 'sine';
    osc52.frequency.setValueAtTime(52, now);
    const g52 = this.ctx.createGain();
    g52.gain.value = 0.34;
    osc52.connect(g52);
    g52.connect(flutterGain);
    osc52.start(now);
    nodes.push(osc52, g52);
    stoppables.push(osc52);

    // Carrier 3: subtle 78Hz throat overtone
    const osc78 = this.ctx.createOscillator();
    osc78.type = 'sine';
    osc78.frequency.setValueAtTime(78, now);
    const g78 = this.ctx.createGain();
    g78.gain.value = 0.12;
    osc78.connect(g78);
    g78.connect(flutterGain);
    osc78.start(now);
    nodes.push(osc78, g78);
    stoppables.push(osc78);

    // Soft velvety breath texture layered from cached pink noise
    if (this.pinkNoiseBuffer) {
      const noise = this.ctx.createBufferSource();
      noise.buffer = this.pinkNoiseBuffer;
      noise.loop = true;

      const noiseBp = this.ctx.createBiquadFilter();
      noiseBp.type = 'bandpass';
      noiseBp.frequency.value = 165;
      noiseBp.Q.value = 1.4;

      const noiseGain = this.ctx.createGain();
      noiseGain.gain.value = 0.22;

      noise.connect(noiseBp);
      noiseBp.connect(noiseGain);
      noiseGain.connect(flutterGain);
      noise.start(now);
      nodes.push(noise, noiseBp, noiseGain);
      stoppables.push(noise);
    }

    // 26Hz organic purr flutter LFO modulating amplitude gently
    const flutterLfo = this.ctx.createOscillator();
    flutterLfo.type = 'sine';
    flutterLfo.frequency.setValueAtTime(26, now);
    const flutterDepth = this.ctx.createGain();
    flutterDepth.gain.value = 0.24;
    flutterLfo.connect(flutterDepth);
    flutterDepth.connect(flutterGain.gain);
    flutterLfo.start(now);
    nodes.push(flutterLfo, flutterDepth);
    stoppables.push(flutterLfo);

    // ~2.2s breathing inhale/exhale cycle (1 / 2.2s ≈ 0.4545 Hz)
    const breathLfo = this.ctx.createOscillator();
    breathLfo.type = 'sine';
    breathLfo.frequency.setValueAtTime(1 / 2.2, now);

    const breathAmpDepth = this.ctx.createGain();
    breathAmpDepth.gain.value = 0.30;
    breathLfo.connect(breathAmpDepth);
    breathAmpDepth.connect(breathGain.gain);

    // Subtle filter breath openness on inhale vs soft exhale
    const breathFilterDepth = this.ctx.createGain();
    breathFilterDepth.gain.value = 44;
    breathLfo.connect(breathFilterDepth);
    breathFilterDepth.connect(warmLp.frequency);

    breathLfo.start(now);
    nodes.push(breathLfo, breathAmpDepth, breathFilterDepth);
    stoppables.push(breathLfo);

    this.purrBusGain = busGain;
    this.purrNodes = nodes;
    this.purrStoppables = stoppables;
    this.purrActive = true;
    this.updatePurrBusGain(0.35);
  }

  private teardownPurrNodesImmediate() {
    for (const src of this.purrStoppables) {
      try {
        src.stop();
      } catch {
        // already stopped
      }
    }
    for (const node of this.purrNodes) {
      try {
        node.disconnect();
      } catch {
        // ignore
      }
    }
    this.purrStoppables = [];
    this.purrNodes = [];
    this.purrBusGain = null;
    this.purrActive = false;
  }

  private stopCatPurrGraph() {
    if (this.purrStopTimer !== null) {
      window.clearTimeout(this.purrStopTimer);
      this.purrStopTimer = null;
    }
    if (!this.purrActive) return;

    if (this.ctx && this.purrBusGain) {
      const now = this.ctx.currentTime;
      this.purrBusGain.gain.cancelScheduledValues(now);
      this.purrBusGain.gain.setTargetAtTime(0.0001, now, 0.08);
      this.purrStopTimer = window.setTimeout(() => {
        this.purrStopTimer = null;
        if (!this.purrDesired) {
          this.teardownPurrNodesImmediate();
        }
      }, 320);
    } else {
      this.teardownPurrNodesImmediate();
    }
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
    this.updatePurrBusGain(0.18);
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

    const nowMs = Date.now();
    if (nowMs - this.lastThunderAt < 14000) return;
    this.lastThunderAt = nowMs;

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

  private playCatMeowFoley(now: number) {
    if (!this.ctx || !this.sfxGain) return;
    // Organic soft melodic feline vocalization: formant-swept dual triangle/sine with gentle vibrato
    const jitter = 0.96 + Math.random() * 0.08;
    const dur = 0.54;

    const fund = this.ctx.createOscillator();
    fund.type = 'triangle';
    fund.frequency.setValueAtTime(495 * jitter, now);
    fund.frequency.exponentialRampToValueAtTime(695 * jitter, now + 0.13);
    fund.frequency.exponentialRampToValueAtTime(650 * jitter, now + 0.25);
    fund.frequency.exponentialRampToValueAtTime(430 * jitter, now + dur);

    const overtone = this.ctx.createOscillator();
    overtone.type = 'sine';
    overtone.frequency.setValueAtTime(990 * jitter, now);
    overtone.frequency.exponentialRampToValueAtTime(1390 * jitter, now + 0.13);
    overtone.frequency.exponentialRampToValueAtTime(1300 * jitter, now + 0.25);
    overtone.frequency.exponentialRampToValueAtTime(860 * jitter, now + dur);

    // Subtle organic vocal vibrato (~5.6Hz)
    const vib = this.ctx.createOscillator();
    vib.type = 'sine';
    vib.frequency.setValueAtTime(5.6, now);
    const vibDepth = this.ctx.createGain();
    vibDepth.gain.setValueAtTime(2, now);
    vibDepth.gain.linearRampToValueAtTime(9.5, now + 0.18);
    vibDepth.gain.linearRampToValueAtTime(3.5, now + dur);
    vib.connect(vibDepth);
    vibDepth.connect(fund.frequency);

    const mix = this.ctx.createGain();
    mix.gain.value = 1;
    const gFund = this.ctx.createGain();
    gFund.gain.value = 0.72;
    const gOver = this.ctx.createGain();
    gOver.gain.value = 0.24;

    fund.connect(gFund);
    overtone.connect(gOver);
    gFund.connect(mix);
    gOver.connect(mix);

    // Formant 1 ("m-e-a-o-w" vowel sweep)
    const f1 = this.ctx.createBiquadFilter();
    f1.type = 'bandpass';
    f1.Q.value = 2.1;
    f1.frequency.setValueAtTime(760, now);
    f1.frequency.exponentialRampToValueAtTime(1120, now + 0.16);
    f1.frequency.exponentialRampToValueAtTime(680, now + dur);

    // Formant 2 (warm upper harmonic vowel shape)
    const f2 = this.ctx.createBiquadFilter();
    f2.type = 'bandpass';
    f2.Q.value = 2.8;
    f2.frequency.setValueAtTime(1680, now);
    f2.frequency.exponentialRampToValueAtTime(2150, now + 0.16);
    f2.frequency.exponentialRampToValueAtTime(1280, now + dur);

    const f1Gain = this.ctx.createGain();
    f1Gain.gain.value = 0.76;
    const f2Gain = this.ctx.createGain();
    f2Gain.gain.value = 0.34;

    // Gentle lowpass warmth ceiling so it is never shrill or harsh
    const warmCeiling = this.ctx.createBiquadFilter();
    warmCeiling.type = 'lowpass';
    warmCeiling.frequency.value = 2500;
    warmCeiling.Q.value = 0.6;

    const env = this.ctx.createGain();
    env.gain.setValueAtTime(0.0001, now);
    env.gain.linearRampToValueAtTime(0.145, now + 0.065);
    env.gain.linearRampToValueAtTime(0.125, now + 0.27);
    env.gain.exponentialRampToValueAtTime(0.0001, now + dur);

    mix.connect(f1);
    mix.connect(f2);
    f1.connect(f1Gain);
    f2.connect(f2Gain);
    f1Gain.connect(warmCeiling);
    f2Gain.connect(warmCeiling);
    warmCeiling.connect(env);
    env.connect(this.sfxGain);

    fund.start(now);
    overtone.start(now);
    vib.start(now);
    fund.stop(now + dur + 0.02);
    overtone.stop(now + dur + 0.02);
    vib.stop(now + dur + 0.02);

    // Soft breathy onset whisper
    this.spawnNoiseBurst({
      kind: 'pink',
      startTime: now,
      duration: 0.09,
      attack: 0.02,
      gain: 0.036,
      filterType: 'bandpass',
      freqStart: 1200,
      freqEnd: 1700,
      q: 2.2,
    });
  }

  private playCatMrrpFoley(now: number) {
    if (!this.ctx || !this.sfxGain) return;
    // Playful short rising feline trill/chirp ("mrrp!") when Cama spots a clue
    const jitter = 0.96 + Math.random() * 0.08;
    const dur = 0.24;

    const osc = this.ctx.createOscillator();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(355 * jitter, now);
    osc.frequency.exponentialRampToValueAtTime(510 * jitter, now + 0.11);
    osc.frequency.exponentialRampToValueAtTime(790 * jitter, now + 0.20);
    osc.frequency.exponentialRampToValueAtTime(725 * jitter, now + dur);

    // Rapid soft 28Hz feline purr-trill modulation on the opening "mrr-"
    const trillLfo = this.ctx.createOscillator();
    trillLfo.type = 'sine';
    trillLfo.frequency.setValueAtTime(28, now);

    const trillFreqDepth = this.ctx.createGain();
    trillFreqDepth.gain.setValueAtTime(34, now);
    trillFreqDepth.gain.exponentialRampToValueAtTime(2.5, now + 0.15);
    trillLfo.connect(trillFreqDepth);
    trillFreqDepth.connect(osc.frequency);

    const lp = this.ctx.createBiquadFilter();
    lp.type = 'lowpass';
    lp.frequency.setValueAtTime(1150, now);
    lp.frequency.exponentialRampToValueAtTime(2350, now + 0.18);
    lp.Q.value = 1.2;

    const env = this.ctx.createGain();
    env.gain.setValueAtTime(0.0001, now);
    env.gain.linearRampToValueAtTime(0.115, now + 0.032);
    env.gain.linearRampToValueAtTime(0.135, now + 0.17);
    env.gain.exponentialRampToValueAtTime(0.0001, now + dur);

    osc.connect(lp);
    lp.connect(env);
    env.connect(this.sfxGain);

    osc.start(now);
    trillLfo.start(now);
    osc.stop(now + dur + 0.02);
    trillLfo.stop(now + dur + 0.02);

    // Tiny airy chirp puff at the rising tail
    this.spawnNoiseBurst({
      kind: 'pink',
      startTime: now + 0.09,
      duration: 0.08,
      attack: 0.015,
      gain: 0.032,
      filterType: 'bandpass',
      freqStart: 1550,
      freqEnd: 2400,
      q: 2.4,
    });
  }

  private playPawStepFoley(now: number) {
    // Ultra-soft velvety muted thump on wood/slate tiles
    const jitter = 0.92 + Math.random() * 0.16;
    this.spawnBodyThud({
      startTime: now,
      duration: 0.058,
      freqStart: 118 * jitter,
      freqEnd: 50 * jitter,
      gain: 0.075,
      type: 'sine',
    });
    this.spawnNoiseBurst({
      kind: 'pink',
      startTime: now,
      duration: 0.045,
      attack: 0.008,
      gain: 0.06,
      filterType: 'bandpass',
      freqStart: 780 * jitter,
      freqEnd: 460 * jitter,
      q: 1.5,
    });
    // Whisper-soft dry pad/slate brush
    this.spawnNoiseBurst({
      kind: 'white',
      startTime: now + 0.004,
      duration: 0.016,
      attack: 0.003,
      gain: 0.018,
      filterType: 'bandpass',
      freqStart: 2900,
      freqEnd: 2100,
      q: 2.2,
    });
  }

  private playFoilCrinkleFoley(now: number) {
    // Crisp high-passed micro-bursts evoking dark chocolate gold foil & Cama's crinkly black bag
    const bursts = [
      { dt: 0.0, dur: 0.028, f1: 3800, f2: 5600, g: 0.11 },
      { dt: 0.024, dur: 0.038, f1: 2700, f2: 4400, g: 0.135 },
      { dt: 0.062, dur: 0.026, f1: 4500, f2: 6200, g: 0.095 },
      { dt: 0.095, dur: 0.044, f1: 3100, f2: 4900, g: 0.12 },
      { dt: 0.148, dur: 0.036, f1: 3600, f2: 2400, g: 0.085 },
    ];

    for (const b of bursts) {
      const jitter = 0.92 + Math.random() * 0.16;
      this.spawnNoiseBurst({
        kind: 'white',
        startTime: now + b.dt,
        duration: b.dur,
        attack: 0.0025,
        gain: b.g,
        filterType: 'bandpass',
        freqStart: b.f1 * jitter,
        freqEnd: b.f2 * jitter,
        q: 2.4,
      });
    }

    // Crisp underlying crinkle body
    this.spawnNoiseBurst({
      kind: 'pink',
      startTime: now + 0.012,
      duration: 0.16,
      attack: 0.015,
      gain: 0.075,
      filterType: 'highpass',
      freqStart: 2100,
      q: 0.85,
    });
  }

  private playCollarBellFoley(now: number) {
    if (!this.ctx || !this.sfxGain) return;
    // Delicate muted antique-brass metallic shimmer chime (also great for brass paw-lock tumblers)
    const jitter = 0.985 + Math.random() * 0.03;
    const strikes = [
      { dt: 0, gainScale: 1.0 },
      { dt: 0.042, gainScale: 0.44 },
    ];
    // Spherical small antique brass bell inharmonic partials
    const partials = [
      { freq: 1960 * jitter, amp: 0.058, dur: 0.38 },
      { freq: 3110 * jitter, amp: 0.036, dur: 0.28 },
      { freq: 4560 * jitter, amp: 0.022, dur: 0.19 },
    ];

    const warmth = this.ctx.createBiquadFilter();
    warmth.type = 'lowpass';
    warmth.frequency.value = 5200;
    warmth.Q.value = 0.5;
    warmth.connect(this.sfxGain);

    for (const s of strikes) {
      const t = now + s.dt;
      for (const p of partials) {
        const osc = this.ctx.createOscillator();
        const g = this.ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(p.freq, t);
        g.gain.setValueAtTime(0.0001, t);
        g.gain.linearRampToValueAtTime(p.amp * s.gainScale, t + 0.003);
        g.gain.exponentialRampToValueAtTime(0.0001, t + p.dur);
        osc.connect(g);
        g.connect(warmth);
        osc.start(t);
        osc.stop(t + p.dur + 0.02);
      }

      // Microscopic metallic clapper contact click
      this.spawnNoiseBurst({
        kind: 'white',
        startTime: t,
        duration: 0.012,
        attack: 0.0015,
        gain: 0.045 * s.gainScale,
        filterType: 'bandpass',
        freqStart: 4200,
        freqEnd: 3200,
        q: 3.4,
      });
    }
  }

  private playThunderDistantFoley(now: number) {
    if (!this.ctx || !this.sfxGain || !this.brownNoiseBuffer) return;
    // Soft deep rolling sub-bass distant storm thunder (ducks cleanly during calls & indoor mode)
    this.lastThunderAt = Date.now();
    const callDuck = this.voiceDuckFactor < 0.99 ? 0.22 : 1.0;
    const isIndoor = this.rainMode === 'indoor';
    const totalDur = 3.8 + Math.random() * 1.1;

    const src = this.ctx.createBufferSource();
    src.buffer = this.brownNoiseBuffer;

    const lp = this.ctx.createBiquadFilter();
    lp.type = 'lowpass';
    lp.frequency.setValueAtTime(isIndoor ? 102 : 142, now);
    lp.frequency.exponentialRampToValueAtTime(48, now + totalDur);
    lp.Q.value = 0.8;

    const g = this.ctx.createGain();
    const peak = (isIndoor ? 0.11 : 0.17) * callDuck;
    g.gain.setValueAtTime(0.0001, now);
    g.gain.linearRampToValueAtTime(peak, now + 0.45);
    g.gain.linearRampToValueAtTime(peak * 0.56, now + 1.2);
    g.gain.linearRampToValueAtTime(peak * 0.82, now + 1.75);
    g.gain.exponentialRampToValueAtTime(0.0001, now + totalDur);

    src.connect(lp);
    lp.connect(g);
    g.connect(this.sfxGain);
    src.start(now, 0, totalDur + 0.05);

    // Subtle sub-bass atmospheric pressure swell
    const sub = this.ctx.createOscillator();
    const subGain = this.ctx.createGain();
    sub.type = 'sine';
    sub.frequency.setValueAtTime(54, now);
    sub.frequency.exponentialRampToValueAtTime(36, now + 2.2);
    subGain.gain.setValueAtTime(0.0001, now);
    subGain.gain.linearRampToValueAtTime((isIndoor ? 0.045 : 0.075) * callDuck, now + 0.42);
    subGain.gain.exponentialRampToValueAtTime(0.0001, now + 2.4);
    sub.connect(subGain);
    subGain.connect(this.sfxGain);
    sub.start(now);
    sub.stop(now + 2.45);
  }

  public playSfx(type: SfxType) {
    if (!this.ctx || !this.sfxGain || this.muted) return;
    if (this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    const now = this.ctx.currentTime;

    // Route physical & feline foley synthesizers first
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
      case 'cat_meow':
        this.playCatMeowFoley(now);
        return;
      case 'cat_mrrp':
        this.playCatMrrpFoley(now);
        return;
      case 'paw_step':
        this.playPawStepFoley(now);
        return;
      case 'foil_crinkle':
        this.playFoilCrinkleFoley(now);
        return;
      case 'collar_bell':
        this.playCollarBellFoley(now);
        return;
      case 'thunder_distant':
        this.playThunderDistantFoley(now);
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
