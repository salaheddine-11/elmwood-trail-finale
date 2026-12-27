import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Play,
  Square,
  Sliders,
  Radio,
  CheckCircle2,
  Volume2,
  Subtitles,
  Activity,
  Headphones,
} from 'lucide-react';
import { AUDIO_RECORDINGS } from '../data/callsData';
import { getCharacterDisplay } from '../data/characters';
import { useGameStore } from '../engine/store';
import { CharacterAvatar } from './CharacterAvatar';
import { audioEngine } from '../engine/audioEngine';

function formatTime(sec: number): string {
  const safe = Math.max(0, Math.floor(sec));
  const mins = Math.floor(safe / 60);
  const rem = safe % 60;
  return `${mins}:${rem.toString().padStart(2, '0')}`;
}

interface MaskedAvatarProps {
  callerId: string;
  flags: Record<string, boolean | string | number>;
  size: 'sm' | 'lg';
  ring?: boolean;
}

const MaskedCallerAvatar: React.FC<MaskedAvatarProps> = ({ callerId, flags, size, ring }) => {
  const display = getCharacterDisplay(callerId, flags);
  if (!display.hidePortrait) {
    return <CharacterAvatar characterId={callerId} size={size} ring={ring} />;
  }
  const dims = size === 'sm' ? 'w-8 h-8 text-xs' : 'w-14 h-14 text-lg';
  return (
    <div
      className={`${dims} relative rounded-full overflow-hidden shrink-0 flex items-center justify-center font-bold tracking-wider select-none`}
      style={{
        background: `radial-gradient(circle at 30% 25%, ${display.accentColor}45, #090d16 84%)`,
        border: `1.5px solid ${ring ? display.accentColor : `${display.accentColor}75`}`,
        boxShadow: ring ? `0 0 14px ${display.accentColor}55` : undefined,
      }}
      title={display.name}
    >
      <span className="font-mono-terminal text-slate-100 drop-shadow">{display.initials}</span>
      <span
        className="absolute inset-0.5 rounded-full border border-dashed opacity-35 pointer-events-none"
        style={{ borderColor: display.accentColor }}
      />
    </div>
  );
};

export const AudioForensicsLab: React.FC = () => {
  const {
    flags,
    solvedAudioClues,
    heardCalls,
    solveAudioFrequency,
    markCallHeard,
    activeAudioLabClipId,
    setActiveAudioLabClipId,
    subtitlesEnabled,
    setSubtitlesEnabled,
  } = useGameStore();

  const unlockedClips = useMemo(
    () => AUDIO_RECORDINGS.filter((c) => !c.unlockedByFlag || Boolean(flags[c.unlockedByFlag])),
    [flags]
  );

  const activeClip =
    unlockedClips.find((c) => c.id === activeAudioLabClipId) ?? unlockedClips[0];

  const [isPlaying, setIsPlaying] = useState(false);
  const [playbackMode, setPlaybackMode] = useState<'file' | 'fallback'>('file');
  const [currentSec, setCurrentSec] = useState(0);
  const [totalDuration, setTotalDuration] = useState(activeClip?.durationSec ?? 22);
  const [hoverRatio, setHoverRatio] = useState<number | null>(null);
  const [freqSlider, setFreqSlider] = useState(50);
  const [oscPhase, setOscPhase] = useState(0);

  const prevClipIdRef = useRef<string | null>(activeClip?.id ?? null);
  const lastTunerFeedbackRef = useRef<number>(0);

  // Sync cleanly whenever active clip changes (including Incoming Call jump!)
  useEffect(() => {
    if (!activeClip) return;
    if (prevClipIdRef.current !== activeClip.id) {
      prevClipIdRef.current = activeClip.id;
      audioEngine.stopVoice();
      setIsPlaying(false);
      setPlaybackMode('file');
      setCurrentSec(0);
      setTotalDuration(activeClip.durationSec);
      setFreqSlider(50);
    }
  }, [activeClip]);

  // 100ms real playback sync interval (HTMLAudioElement or fallback timer)
  useEffect(() => {
    if (!isPlaying || !activeClip) return;
    const timer = window.setInterval(() => {
      if (playbackMode === 'file') {
        const st = audioEngine.getVoicePlaybackState();
        if (st.duration > 0) {
          setTotalDuration(st.duration);
        }
        setCurrentSec(st.currentTime);
        if (!st.playing && st.duration > 0 && st.currentTime >= st.duration - 0.15) {
          setIsPlaying(false);
        }
      } else {
        setCurrentSec((prev) => {
          const next = prev + 0.1;
          if (next >= activeClip.durationSec) {
            setIsPlaying(false);
            return activeClip.durationSec;
          }
          return next;
        });
      }
    }, 100);
    return () => window.clearInterval(timer);
  }, [isPlaying, playbackMode, activeClip]);

  const hidden = activeClip?.hasHiddenFrequency;
  const alreadySolved = activeClip ? solvedAudioClues.includes(activeClip.id) : false;
  const clarity = hidden
    ? Math.max(0, Math.min(100, Math.round(100 - Math.abs(freqSlider - hidden.targetHz) * 3)))
    : 0;
  const inSweetSpot = Boolean(hidden && Math.abs(freqSlider - hidden.targetHz) <= hidden.tolerance);

  // Unlock hidden frequency forensic clue when tuned into sweet spot
  useEffect(() => {
    if (hidden && inSweetSpot && !alreadySolved && activeClip) {
      solveAudioFrequency(activeClip.id, hidden.unlockFlag, hidden.unlockEvidence);
    }
  }, [hidden, inSweetSpot, alreadySolved, activeClip, solveAudioFrequency]);

  // Lightweight oscilloscope phase animation whenever a recording with hidden frequency is active
  useEffect(() => {
    if (!hidden) return;
    const id = window.setInterval(() => {
      setOscPhase((p) => (p + 0.35) % (Math.PI * 20));
    }, 75);
    return () => window.clearInterval(id);
  }, [hidden]);

  const effectiveDuration = Math.max(1, totalDuration || activeClip?.durationSec || 1);
  const playProgress = Math.max(0, Math.min(100, (currentSec / effectiveDuration) * 100));

  const startPlaybackAtRatio = async (startRatio?: number) => {
    if (!activeClip) return;
    markCallHeard(activeClip.id);

    const targetRatio =
      startRatio !== undefined
        ? Math.max(0, Math.min(0.98, startRatio))
        : currentSec >= effectiveDuration - 0.25
        ? 0
        : currentSec / effectiveDuration;

    const mode = await audioEngine.playVoiceClip(activeClip.voiceFile, () => {
      setIsPlaying(false);
      setCurrentSec((prev) => Math.max(prev, activeClip.durationSec));
    });

    setPlaybackMode(mode);
    setIsPlaying(true);

    if (targetRatio > 0.005) {
      setCurrentSec(targetRatio * effectiveDuration);
      if (mode === 'file') {
        const st = audioEngine.getVoicePlaybackState();
        if (st.duration > 0) {
          audioEngine.seekVoice(targetRatio);
        } else {
          window.setTimeout(() => {
            audioEngine.seekVoice(targetRatio);
          }, 120);
        }
      }
    } else {
      setCurrentSec(0);
    }
  };

  const handleTogglePlay = async () => {
    if (!activeClip) return;
    if (isPlaying) {
      audioEngine.stopVoice();
      setIsPlaying(false);
      return;
    }
    await startPlaybackAtRatio();
  };

  const handleScrubToRatio = async (ratio: number) => {
    if (!activeClip) return;
    const clamped = Math.max(0, Math.min(0.98, ratio));
    const targetSec = clamped * effectiveDuration;
    setCurrentSec(targetSec);

    if (isPlaying) {
      if (playbackMode === 'file') {
        audioEngine.seekVoice(clamped);
      }
    } else {
      await startPlaybackAtRatio(clamped);
    }
  };

  const handleWaveformClick = (e: React.MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    if (rect.width <= 0) return;
    const ratio = (e.clientX - rect.left) / rect.width;
    void handleScrubToRatio(ratio);
  };

  const handleWaveformMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    if (rect.width <= 0) return;
    setHoverRatio(Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width)));
  };

  const handleTranscriptRowClick = (seconds: number) => {
    if (!activeClip) return;
    audioEngine.playSfx('click');
    const ratio = seconds / Math.max(1, effectiveDuration);
    void handleScrubToRatio(ratio);
  };

  const handleSliderChange = (nextVal: number) => {
    setFreqSlider(nextVal);
    if (!hidden) return;
    const nextClarity = Math.max(
      0,
      Math.min(100, Math.round(100 - Math.abs(nextVal - hidden.targetHz) * 3))
    );
    const now = performance.now();
    if (now - lastTunerFeedbackRef.current >= 80) {
      lastTunerFeedbackRef.current = now;
      audioEngine.unlock();
      audioEngine.playTunerFeedback(nextClarity);
    }
  };

  // Deterministic centered bi-directional waveform bars
  const bars = useMemo(() => {
    const seedBase = activeClip?.waveformSeed ?? 17;
    return Array.from({ length: 64 }, (_, i) => {
      const s = seedBase * (i + 3);
      const envelope = 0.45 + 0.55 * Math.sin(((i + 1) / 65) * Math.PI);
      const raw = Math.abs(Math.sin(s * 0.37) * Math.cos(s * 0.19) + Math.sin(i * 0.65) * 0.25);
      return Math.max(14, Math.min(96, Math.round(raw * envelope * 92)));
    });
  }, [activeClip?.waveformSeed]);

  // Active transcript row synced to current playback seconds
  const activeTranscriptIdx = useMemo(() => {
    if (!activeClip || (!isPlaying && currentSec <= 0.05)) return -1;
    let activeIdx = -1;
    for (let i = 0; i < activeClip.transcript.length; i++) {
      if (currentSec >= activeClip.transcript[i].seconds - 0.15) {
        activeIdx = i;
      }
    }
    return activeIdx;
  }, [activeClip, isPlaying, currentSec]);

  // Oscilloscope SVG polyline points driven by clarity & oscPhase
  const oscilloscopePoints = useMemo(() => {
    if (!hidden) return '';
    const samples = 72;
    const width = 420;
    const midY = 24;
    const noiseFactor = Math.max(0, 1 - clarity / 100);
    const signalAmp = 6 + (clarity / 100) * 11;
    const pts: string[] = [];
    for (let i = 0; i <= samples; i++) {
      const x = (i / samples) * width;
      const cleanWave = Math.sin(i * 0.34 + oscPhase) * signalAmp;
      const staticJitter =
        Math.sin(i * 2.9 + oscPhase * 3.7) * Math.cos(i * 1.7 - oscPhase * 2.1) * 16 * noiseFactor;
      const y = Math.max(3, Math.min(45, midY + cleanWave + staticJitter));
      pts.push(`${x.toFixed(1)},${y.toFixed(1)}`);
    }
    return pts.join(' ');
  }, [hidden, clarity, oscPhase]);

  const activeCallerDisplay = activeClip ? getCharacterDisplay(activeClip.callerId, flags) : null;
  const activeChannelNumber = activeClip
    ? Math.max(1, AUDIO_RECORDINGS.findIndex((c) => c.id === activeClip.id) + 1)
    : 1;

  return (
    <div className="w-full h-full flex min-h-0 bg-[#070b12] overflow-hidden">
      {/* Left Recordings List */}
      <aside className="w-80 shrink-0 bg-[#090f18] border-r border-slate-800 flex flex-col overflow-hidden">
        <div className="p-4 border-b border-slate-800">
          <div className="text-[10px] font-bold uppercase tracking-[0.26em] text-teal-400">
            Audio Forensics Lab
          </div>
          <h2 className="text-lg font-serif-noir font-bold text-slate-100 mt-0.5">
            Calls & Voicemails ({unlockedClips.length}/{AUDIO_RECORDINGS.length})
          </h2>
        </div>

        <div className="flex-1 overflow-y-auto p-3 space-y-2">
          {unlockedClips.map((clip) => {
            const selected = clip.id === activeClip?.id;
            const hasAnomaly = Boolean(clip.hasHiddenFrequency);
            const solved = solvedAudioClues.includes(clip.id);
            const heard = heardCalls.includes(clip.id);
            const callerInfo = getCharacterDisplay(clip.callerId, flags);
            return (
              <button
                key={clip.id}
                onClick={() => {
                  audioEngine.playSfx('click');
                  audioEngine.stopVoice();
                  setIsPlaying(false);
                  setCurrentSec(0);
                  setTotalDuration(clip.durationSec);
                  setFreqSlider(50);
                  setActiveAudioLabClipId(clip.id);
                }}
                className={`w-full text-left p-3 rounded-xl border transition cursor-pointer flex items-center gap-3 ${
                  selected
                    ? 'bg-teal-500/15 border-teal-400/65 shadow-[0_0_20px_rgba(45,212,191,0.12)]'
                    : 'bg-slate-900/70 hover:bg-slate-800/80 border-slate-800'
                }`}
              >
                <MaskedCallerAvatar callerId={clip.callerId} flags={flags} size="sm" ring={selected} />
                <div className="min-w-0 flex-1">
                  <div className="flex items-center justify-between gap-1.5">
                    <span className="text-[10px] font-mono-terminal uppercase tracking-wider text-teal-300/85 truncate">
                      {callerInfo.name}
                    </span>
                    <span
                      className={`text-[9px] font-mono-terminal uppercase px-1.5 py-0.5 rounded shrink-0 ${
                        heard
                          ? 'bg-slate-800 text-slate-400'
                          : 'bg-amber-500/20 text-amber-300 border border-amber-500/35'
                      }`}
                    >
                      {heard ? 'LOGGED' : 'NEW'}
                    </span>
                  </div>
                  <div className="text-xs font-bold text-slate-100 truncate mt-0.5">{clip.title}</div>
                  <div className="text-[11px] text-slate-400 truncate">{clip.dateLabel}</div>
                  {hasAnomaly && (
                    <div
                      className={`text-[10px] font-semibold mt-0.5 ${
                        solved ? 'text-emerald-400' : 'text-amber-400'
                      }`}
                    >
                      {solved ? '✓ Hidden Signal Isolated' : '• Background Anomaly Detected'}
                    </div>
                  )}
                </div>
              </button>
            );
          })}
        </div>
      </aside>

      {/* Main Waveform + Frequency Tuner + Transcript */}
      {activeClip && activeCallerDisplay && (
        <div className="flex-1 overflow-y-auto p-6 space-y-5 min-w-0">
          {/* Header Row */}
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-center gap-4 min-w-0">
              <MaskedCallerAvatar
                callerId={activeClip.callerId}
                flags={flags}
                size="lg"
                ring
              />
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-2 text-[11px] uppercase tracking-widest font-bold">
                  <span className="text-teal-400">{activeClip.dateLabel}</span>
                  <span className="text-slate-600">•</span>
                  <span className="text-amber-300">{activeCallerDisplay.name}</span>
                  <span className="px-2 py-0.5 rounded-full bg-slate-800/90 border border-slate-700 text-[9px] font-mono-terminal text-slate-300">
                    {activeCallerDisplay.statusTag}
                  </span>
                </div>
                <h3 className="text-2xl font-serif-noir font-bold text-slate-50 mt-0.5 truncate">
                  {activeClip.title}
                </h3>
              </div>
            </div>

            <button
              onClick={handleTogglePlay}
              className={`flex items-center gap-2 px-5 py-2.5 rounded-xl font-bold text-xs cursor-pointer transition shrink-0 shadow-lg ${
                isPlaying
                  ? 'bg-rose-600 hover:bg-rose-500 text-white shadow-rose-950/50'
                  : 'bg-teal-500 hover:bg-teal-400 text-slate-950 shadow-teal-950/50'
              }`}
            >
              {isPlaying ? (
                <Square className="w-4 h-4 fill-white" />
              ) : (
                <Play className="w-4 h-4 fill-slate-950" />
              )}
              {isPlaying ? 'Stop Playback' : 'Play Voice Recording'}
            </button>
          </div>

          {/* Centered Bi-Directional Click-to-Scrub Waveform Visualizer */}
          <div className="rounded-2xl bg-[#0b121e] border border-slate-800/95 p-5 space-y-3.5 shadow-xl">
            <div className="flex items-center justify-between text-[10px] font-mono-terminal uppercase tracking-[0.2em] text-slate-400">
              <span className="flex items-center gap-1.5 text-teal-300">
                <Headphones className="w-3.5 h-3.5" />
                Click anywhere on waveform to scrub
              </span>
              <span className="text-slate-200 font-bold">
                {formatTime(currentSec)} / {formatTime(effectiveDuration)}
              </span>
            </div>

            <div
              role="slider"
              tabIndex={0}
              aria-label="Audio playback scrub bar"
              aria-valuemin={0}
              aria-valuemax={Math.round(effectiveDuration)}
              aria-valuenow={Math.round(currentSec)}
              onClick={handleWaveformClick}
              onMouseMove={handleWaveformMove}
              onMouseLeave={() => setHoverRatio(null)}
              onKeyDown={(e) => {
                if (e.key === 'ArrowRight') {
                  void handleScrubToRatio(Math.min(0.98, (currentSec + 2) / effectiveDuration));
                } else if (e.key === 'ArrowLeft') {
                  void handleScrubToRatio(Math.max(0, (currentSec - 2) / effectiveDuration));
                }
              }}
              className="relative h-28 flex items-center gap-[3px] px-1 cursor-pointer select-none group rounded-xl bg-[#070c15] border border-slate-800/80 overflow-hidden"
            >
              {/* Center Zero-Crossing Axis Line */}
              <div className="absolute left-0 right-0 top-1/2 -translate-y-1/2 h-px bg-slate-700/70 pointer-events-none" />

              {/* Bi-Directional Mirrored Bars */}
              {bars.map((h, i) => {
                const barPct = ((i + 0.5) / bars.length) * 100;
                const played = barPct <= playProgress;
                const nearPlayhead = isPlaying && Math.abs(barPct - playProgress) < 6;
                const dynamicHeight = isPlaying
                  ? Math.min(96, h + (nearPlayhead ? 14 : ((i * 11 + Math.floor(currentSec * 10)) % 12) - 4))
                  : h;

                return (
                  <div
                    key={i}
                    className={`flex-1 rounded-full transition-all duration-100 ${
                      played
                        ? 'bg-gradient-to-b from-amber-300 via-teal-400 to-amber-300 shadow-[0_0_8px_rgba(45,212,191,0.35)]'
                        : 'bg-slate-700/65 group-hover:bg-slate-600/75'
                    }`}
                    style={{
                      height: `${Math.max(12, dynamicHeight)}%`,
                    }}
                  />
                );
              })}

              {/* Hover Scrubber Guide & Timestamp */}
              {hoverRatio !== null && (
                <div
                  className="absolute top-0 bottom-0 w-px bg-amber-300/60 pointer-events-none z-10"
                  style={{ left: `${hoverRatio * 100}%` }}
                >
                  <div className="absolute top-1.5 left-1.5 px-1.5 py-0.5 rounded bg-black/85 border border-amber-400/40 text-[9px] font-mono-terminal text-amber-200 whitespace-nowrap">
                    {formatTime(hoverRatio * effectiveDuration)}
                  </div>
                </div>
              )}

              {/* Active Playhead Needle */}
              <div
                className="absolute top-0 bottom-0 w-[2px] bg-amber-300 shadow-[0_0_12px_rgba(251,191,36,0.9)] pointer-events-none z-20 transition-[left] duration-100"
                style={{ left: `${playProgress}%` }}
              >
                <span className="absolute -top-0.5 -left-[4px] w-2.5 h-2.5 rounded-full bg-amber-300 shadow" />
              </div>
            </div>

            {/* Diegetic Telemetry Footer (No Raw File Paths!) */}
            <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] font-mono-terminal text-slate-400">
              <span className="flex items-center gap-1.5">
                <Volume2 className="w-3.5 h-3.5 text-teal-400 shrink-0" />
                <span className="text-slate-300">
                  CHANNEL {String(activeChannelNumber).padStart(2, '0')} • ENCRYPTED PCM • 24 kHz •
                  CAPTIONS {subtitlesEnabled ? 'ON' : 'OFF'}
                </span>
              </span>
              <span className="text-teal-300 font-bold">{Math.round(playProgress)}%</span>
            </div>
          </div>

          {/* Bandpass Frequency Isolator + Animated Oscilloscope Clarity Bar */}
          {hidden && (
            <div className="rounded-2xl bg-[#0c1421] border border-amber-500/35 p-5 space-y-3.5 shadow-xl">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-amber-300">
                  <Sliders className="w-4 h-4" />
                  Background Noise Filter — Bandpass Isolator
                </span>
                <div className="flex items-center gap-3 font-mono-terminal text-xs">
                  <span
                    className={`px-2 py-0.5 rounded border text-[10px] font-bold uppercase tracking-wider ${
                      clarity >= 80
                        ? 'bg-emerald-950/75 border-emerald-400/70 text-emerald-300'
                        : 'bg-slate-900 border-slate-700 text-amber-300'
                    }`}
                  >
                    {clarity >= 80 ? 'SIGNAL LOCKED' : 'SCANNING BAND'}
                  </span>
                  <span className="text-teal-300 font-bold">
                    {(0.4 + freqSlider * 0.02).toFixed(2)} kHz
                  </span>
                </div>
              </div>

              {/* Animated Oscilloscope Display + Clarity Meter */}
              <div className="rounded-xl bg-[#060a12] border border-slate-800 p-3 space-y-2.5">
                <div className="flex items-center justify-between text-[10px] font-mono-terminal uppercase tracking-wider text-slate-400">
                  <span className="flex items-center gap-1.5">
                    <Activity className="w-3.5 h-3.5 text-teal-400" />
                    Live Spectral Oscilloscope
                  </span>
                  <span
                    className={
                      clarity >= 80
                        ? 'text-emerald-300 font-bold'
                        : clarity >= 50
                        ? 'text-amber-300'
                        : 'text-rose-400'
                    }
                  >
                    CLARITY {clarity}%
                  </span>
                </div>

                <svg
                  viewBox="0 0 420 48"
                  className="w-full h-12 rounded-lg bg-[#04070d] border border-slate-800/80"
                  preserveAspectRatio="none"
                >
                  <line
                    x1="0"
                    y1="24"
                    x2="420"
                    y2="24"
                    stroke="rgba(148,163,184,0.16)"
                    strokeDasharray="4 4"
                  />
                  <polyline
                    fill="none"
                    stroke={clarity >= 80 ? '#34d399' : clarity >= 50 ? '#fbbf24' : '#f43f5e'}
                    strokeWidth={clarity >= 80 ? '2.2' : '1.6'}
                    strokeLinejoin="round"
                    strokeLinecap="round"
                    points={oscilloscopePoints}
                  />
                </svg>

                {/* Animated Clarity Bar */}
                <div className="w-full h-2 rounded-full bg-slate-900 overflow-hidden border border-slate-800">
                  <div
                    className={`h-full rounded-full transition-all duration-150 ${
                      clarity >= 80
                        ? 'bg-gradient-to-r from-teal-400 to-emerald-400 shadow-[0_0_12px_rgba(52,211,153,0.75)]'
                        : 'bg-gradient-to-r from-rose-500 via-amber-400 to-teal-400'
                    }`}
                    style={{ width: `${clarity}%` }}
                  />
                </div>
              </div>

              <input
                type="range"
                min={0}
                max={100}
                value={freqSlider}
                onChange={(e) => handleSliderChange(Number(e.target.value))}
                className="w-full accent-amber-400 cursor-pointer"
                aria-label="Bandpass frequency isolator slider"
              />

              <div className="flex items-center justify-between text-[11px] text-slate-400">
                <span>Low Rumble (0.4 kHz)</span>
                <span className="flex items-center gap-1 text-amber-300 font-semibold">
                  <Radio className="w-3.5 h-3.5" />
                  Signal Clarity: {clarity}%
                </span>
                <span>High Static (2.4 kHz)</span>
              </div>

              {alreadySolved || inSweetSpot ? (
                <div className="p-4 rounded-xl bg-emerald-950/60 border border-emerald-500/50 space-y-1.5 mt-1">
                  <div className="flex items-center gap-2 text-xs font-bold text-emerald-300">
                    <CheckCircle2 className="w-4 h-4 shrink-0" />
                    {hidden.hiddenLabel}
                  </div>
                  <p className="font-mono-terminal text-xs text-emerald-100 leading-relaxed">
                    {hidden.hiddenTranscript}
                  </p>
                </div>
              ) : (
                <p className="text-xs text-slate-400 italic">
                  Slide the bandpass tuner until Signal Clarity hits 80%+ to strip static and isolate
                  the buried background clue.
                </p>
              )}
            </div>
          )}

          {/* Synced Click-to-Seek Transcript (Respects store.subtitlesEnabled) */}
          <div className="rounded-2xl bg-[#0a1019] border border-slate-800 p-5 space-y-3.5 shadow-xl">
            <div className="flex items-center justify-between gap-3">
              <div className="text-[11px] font-bold uppercase tracking-widest text-slate-400 flex items-center gap-2">
                <Subtitles className="w-4 h-4 text-teal-400" />
                Synchronized Transcript & Captions
              </div>
              <button
                type="button"
                onClick={() => {
                  audioEngine.playSfx('click');
                  setSubtitlesEnabled(!subtitlesEnabled);
                }}
                className={`px-2.5 py-1 rounded-lg border text-[10px] font-mono-terminal font-bold uppercase tracking-wider transition cursor-pointer ${
                  subtitlesEnabled
                    ? 'bg-teal-500/15 border-teal-400/50 text-teal-300'
                    : 'bg-slate-900 border-slate-700 text-slate-400 hover:text-slate-200'
                }`}
              >
                Captions: {subtitlesEnabled ? 'ON' : 'OFF'}
              </button>
            </div>

            {subtitlesEnabled ? (
              <div className="space-y-2">
                {activeClip.transcript.map((row, idx) => {
                  const isActiveRow = idx === activeTranscriptIdx;
                  return (
                    <button
                      key={idx}
                      type="button"
                      onClick={() => handleTranscriptRowClick(row.seconds)}
                      className={`w-full text-left flex gap-3 p-3 rounded-xl border transition cursor-pointer text-xs leading-relaxed ${
                        isActiveRow
                          ? 'bg-teal-500/14 border-teal-400/60 shadow-[0_0_20px_rgba(45,212,191,0.12)]'
                          : 'bg-slate-950/45 hover:bg-slate-900/80 border-slate-800/70'
                      }`}
                    >
                      <span
                        className={`font-mono-terminal shrink-0 px-1.5 py-0.5 rounded h-fit text-[11px] ${
                          isActiveRow
                            ? 'bg-teal-400/20 text-teal-200 font-bold'
                            : 'bg-slate-900 text-slate-400'
                        }`}
                      >
                        {row.time}
                      </span>
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center gap-2">
                          <span
                            className={`font-bold ${
                              isActiveRow ? 'text-amber-200' : 'text-amber-300'
                            }`}
                          >
                            {row.speaker}:
                          </span>
                          {isActiveRow && isPlaying && (
                            <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded-full bg-teal-500/20 text-[9px] font-mono-terminal font-bold uppercase tracking-wider text-teal-300">
                              <span className="w-1.5 h-1.5 rounded-full bg-teal-300 animate-pulse" />
                              Playing
                            </span>
                          )}
                        </div>
                        <p className={isActiveRow ? 'text-white mt-0.5' : 'text-slate-200 mt-0.5'}>
                          {row.line}
                        </p>
                        {row.stageDirection && (
                          <div className="text-[11px] text-teal-400/85 italic mt-1">
                            [{row.stageDirection}]
                          </div>
                        )}
                      </div>
                    </button>
                  );
                })}
              </div>
            ) : (
              <div className="rounded-xl bg-slate-950/75 border border-slate-800/80 p-5 flex flex-wrap items-center justify-between gap-3">
                <div className="text-xs text-slate-400">
                  Live captions are currently turned off in accessibility settings.
                </div>
                <button
                  type="button"
                  onClick={() => {
                    audioEngine.playSfx('click');
                    setSubtitlesEnabled(true);
                  }}
                  className="px-3 py-1.5 rounded-lg bg-teal-500/15 hover:bg-teal-500/25 border border-teal-400/50 text-xs font-bold text-teal-300 transition cursor-pointer"
                >
                  Enable Live Captions
                </button>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
