import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Play,
  Square,
  RotateCcw,
  RotateCw,
  Sliders,
  Radio,
  CheckCircle2,
  Bookmark,
  Subtitles,
  Activity,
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
  const dims = size === 'sm' ? 'w-8 h-8 text-[11px]' : 'w-12 h-12 text-sm';
  return (
    <div
      className={`${dims} relative rounded-full overflow-hidden shrink-0 flex items-center justify-center font-mono-terminal font-semibold tracking-wider select-none bg-[#141518] border ${
        ring ? 'border-[#B8935A]' : 'border-white/15'
      } text-[#EAE4D9]`}
      title={display.name}
    >
      <span>{display.initials}</span>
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
  const [flaggedLines, setFlaggedLines] = useState<Record<string, boolean>>({});

  const prevClipIdRef = useRef<string | null>(activeClip?.id ?? null);
  const lastTunerFeedbackRef = useRef<number>(0);

  // Sync cleanly whenever active clip changes (including Incoming Call jump)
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

  // 100ms real playback sync interval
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

  // Lightweight oscilloscope phase animation when clip has a hidden frequency
  useEffect(() => {
    if (!hidden) return;
    const id = window.setInterval(() => {
      setOscPhase((p) => (p + 0.32) % (Math.PI * 20));
    }, 80);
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

  const handleToggleFlagLine = (e: React.MouseEvent, clipId: string, idx: number) => {
    e.stopPropagation();
    audioEngine.playSfx('click');
    const key = `${clipId}:${idx}`;
    setFlaggedLines((prev) => ({ ...prev, [key]: !prev[key] }));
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
    return Array.from({ length: 56 }, (_, i) => {
      const s = seedBase * (i + 3);
      const envelope = 0.44 + 0.56 * Math.sin(((i + 1) / 57) * Math.PI);
      const raw = Math.abs(Math.sin(s * 0.37) * Math.cos(s * 0.19) + Math.sin(i * 0.65) * 0.25);
      return Math.max(14, Math.min(94, Math.round(raw * envelope * 90)));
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
    const signalAmp = 5 + (clarity / 100) * 11;
    const pts: string[] = [];
    for (let i = 0; i <= samples; i++) {
      const x = (i / samples) * width;
      const cleanWave = Math.sin(i * 0.34 + oscPhase) * signalAmp;
      const staticJitter =
        Math.sin(i * 2.9 + oscPhase * 3.7) * Math.cos(i * 1.7 - oscPhase * 2.1) * 15 * noiseFactor;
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
    <div className="w-full h-full flex min-h-0 desk-wood-bg overflow-hidden text-[#EAE4D9]">
      {/* Left Cassette / Tape Archive Drawer */}
      <aside className="w-72 shrink-0 bg-[#12100E]/96 border-r border-white/10 flex flex-col overflow-hidden">
        <div className="px-5 py-4 border-b border-white/10 bg-[#161310]">
          <div className="text-[10px] font-mono-terminal uppercase tracking-[0.26em] text-[#B8935A]">
            Microcassette Archive
          </div>
          <div className="flex items-baseline justify-between gap-2 mt-1">
            <h2 className="text-lg font-serif-noir font-semibold text-[#EAE4D9]">
              Recorded Calls
            </h2>
            <span className="text-[11px] font-mono-terminal text-[#A39B8F]">
              {unlockedClips.length}/{AUDIO_RECORDINGS.length}
            </span>
          </div>
        </div>

        <div className="flex-1 overflow-y-auto p-3 space-y-2">
          {unlockedClips.map((clip) => {
            const tapeIdx = Math.max(1, AUDIO_RECORDINGS.findIndex((c) => c.id === clip.id) + 1);
            const selected = clip.id === activeClip?.id;
            const hasAnomaly = Boolean(clip.hasHiddenFrequency);
            const solved = solvedAudioClues.includes(clip.id);
            const heard = heardCalls.includes(clip.id);
            const callerInfo = getCharacterDisplay(clip.callerId, flags);

            return (
              <button
                key={clip.id}
                type="button"
                onClick={() => {
                  audioEngine.playSfx('click');
                  audioEngine.stopVoice();
                  setIsPlaying(false);
                  setCurrentSec(0);
                  setTotalDuration(clip.durationSec);
                  setFreqSlider(50);
                  setActiveAudioLabClipId(clip.id);
                }}
                className={`w-full text-left p-3 rounded-[2px] border transition cursor-pointer flex items-start gap-3 ${
                  selected
                    ? 'bg-[#222428] border-[#B8935A]/65'
                    : 'bg-[#171615] hover:bg-[#1E1D1B] border-white/8'
                }`}
              >
                <div className="pt-0.5">
                  <MaskedCallerAvatar
                    callerId={clip.callerId}
                    flags={flags}
                    size="sm"
                    ring={selected}
                  />
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex items-center justify-between gap-1.5">
                    <span className="text-[10px] font-mono-terminal uppercase tracking-wider text-[#B8935A] truncate">
                      TAPE 0{tapeIdx} · {callerInfo.name}
                    </span>
                    {!heard && (
                      <span
                        className="w-2 h-2 rounded-full bg-[#9B2C2C] shrink-0"
                        title="Unplayed recording"
                      />
                    )}
                  </div>
                  <div className="text-xs font-medium text-[#EAE4D9] truncate mt-0.5">
                    {clip.title}
                  </div>
                  <div className="text-[10px] font-mono-terminal text-[#6E685F] truncate mt-0.5">
                    {clip.dateLabel}
                  </div>
                  {hasAnomaly && (
                    <div
                      className={`text-[10px] font-mono-terminal mt-1 ${
                        solved ? 'text-[#88A88A]' : 'text-[#C28B4E]'
                      }`}
                    >
                      {solved ? '✓ Signal Isolated' : '• Background Anomaly'}
                    </div>
                  )}
                </div>
              </button>
            );
          })}
        </div>
      </aside>

      {/* Main Split Workspace: Brushed-Gunmetal Dictaphone + Aged-Paper Transcript */}
      {activeClip && activeCallerDisplay && (
        <div className="flex-1 overflow-y-auto p-6 min-w-0">
          <div className="max-w-6xl mx-auto grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
            {/* Left 7 cols: Physical Brushed-Gunmetal Detective Dictaphone */}
            <div className="xl:col-span-7 space-y-5">
              {/* Dictaphone Chassis */}
              <div
                className="rounded-md border border-[#EAE4D9]/14 shadow-[0_24px_55px_rgba(0,0,0,0.72)] overflow-hidden"
                style={{
                  background:
                    'linear-gradient(180deg, #23252A 0%, #1A1B1E 18%, #151619 88%, #101114 100%)',
                }}
              >
                {/* Brushed Metal Top Bezel + Nameplate */}
                <div className="px-5 py-3.5 border-b border-black/50 flex items-center justify-between gap-3 bg-[#1D1E22]">
                  <div className="flex items-center gap-3 min-w-0">
                    <MaskedCallerAvatar
                      callerId={activeClip.callerId}
                      flags={flags}
                      size="lg"
                      ring
                    />
                    <div className="min-w-0">
                      <div className="text-[10px] font-mono-terminal uppercase tracking-[0.24em] text-[#A39B8F]">
                        MR-40 Field Recorder · Tape 0{activeChannelNumber}
                      </div>
                      <h3 className="font-serif-noir text-lg font-semibold text-[#EAE4D9] truncate mt-0.5">
                        {activeClip.title}
                      </h3>
                      <div className="text-[11px] font-mono-terminal text-[#B8935A] truncate">
                        {activeCallerDisplay.name} · {activeClip.dateLabel}
                      </div>
                    </div>
                  </div>

                  {/* Physical Status LED */}
                  <div className="flex items-center gap-2 shrink-0 px-2.5 py-1 rounded-sm bg-[#121316] border border-white/8">
                    <span
                      className={`w-2 h-2 rounded-full ${
                        isPlaying ? 'bg-[#9B2C2C]' : 'bg-[#46423B]'
                      }`}
                    />
                    <span className="text-[10px] font-mono-terminal uppercase tracking-widest text-[#A39B8F]">
                      {isPlaying ? 'PLAY' : 'STBY'}
                    </span>
                  </div>
                </div>

                {/* Recessed Warm-Amber LCD & Analog VU Waveform Window */}
                <div className="p-5 space-y-4">
                  <div className="rounded-sm bg-[#110F0B] border border-[#2F2920] shadow-[inset_0_4px_14px_rgba(0,0,0,0.9)] p-4 space-y-3">
                    <div className="flex items-center justify-between text-[10px] font-mono-terminal uppercase tracking-[0.18em] text-[#9A7843]">
                      <span>CH 0{activeChannelNumber} · PCM 24KHZ · CLICK WAVEFORM TO SCRUB</span>
                      <span className="text-[#D4A36A] font-semibold">
                        {formatTime(currentSec)} / {formatTime(effectiveDuration)}
                      </span>
                    </div>

                    {/* Interactive Waveform Scrubber */}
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
                          void handleScrubToRatio(
                            Math.min(0.98, (currentSec + 2) / effectiveDuration)
                          );
                        } else if (e.key === 'ArrowLeft') {
                          void handleScrubToRatio(Math.max(0, (currentSec - 2) / effectiveDuration));
                        }
                      }}
                      className="relative h-24 flex items-center gap-[3px] px-1.5 cursor-pointer select-none bg-[#0B0A08] border border-[#242019] overflow-hidden"
                    >
                      {/* Center Zero-Line */}
                      <div className="absolute left-0 right-0 top-1/2 -translate-y-1/2 h-px bg-[#C28B4E]/20 pointer-events-none" />

                      {/* Warm-Amber LCD Bars */}
                      {bars.map((h, i) => {
                        const barPct = ((i + 0.5) / bars.length) * 100;
                        const played = barPct <= playProgress;
                        const nearPlayhead = isPlaying && Math.abs(barPct - playProgress) < 6;
                        const dynamicHeight = isPlaying
                          ? Math.min(
                              94,
                              h +
                                (nearPlayhead
                                  ? 12
                                  : ((i * 11 + Math.floor(currentSec * 10)) % 10) - 4)
                            )
                          : h;

                        return (
                          <div
                            key={i}
                            className="flex-1 rounded-[1px] transition-all duration-100"
                            style={{
                              height: `${Math.max(12, dynamicHeight)}%`,
                              backgroundColor: played ? '#C28B4E' : '#332C22',
                            }}
                          />
                        );
                      })}

                      {/* Hover Time Guide */}
                      {hoverRatio !== null && (
                        <div
                          className="absolute top-0 bottom-0 w-px bg-[#D4A36A]/55 pointer-events-none z-10"
                          style={{ left: `${hoverRatio * 100}%` }}
                        >
                          <div className="absolute top-1 left-1.5 px-1.5 py-0.5 bg-[#12100C] border border-[#C28B4E]/40 text-[9px] font-mono-terminal text-[#D4A36A] whitespace-nowrap">
                            {formatTime(hoverRatio * effectiveDuration)}
                          </div>
                        </div>
                      )}

                      {/* Crisp Brass Playhead Line */}
                      <div
                        className="absolute top-0 bottom-0 w-[2px] bg-[#E8C58E] pointer-events-none z-20 transition-[left] duration-100"
                        style={{ left: `${playProgress}%` }}
                      />
                    </div>

                    {/* Bottom LCD Status Row */}
                    <div className="flex items-center justify-between text-[10px] font-mono-terminal text-[#8A7558]">
                      <span>TAPE POSITION {Math.round(playProgress)}%</span>
                      <span>TRANSCRIPT {subtitlesEnabled ? 'ACTIVE' : 'HIDDEN'}</span>
                    </div>
                  </div>

                  {/* Tactile Physical Transport Controls */}
                  <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => {
                          audioEngine.playSfx('click');
                          void handleScrubToRatio(Math.max(0, (currentSec - 5) / effectiveDuration));
                        }}
                        className="h-10 px-3 rounded-sm bg-[#23252A] hover:bg-[#2C2F36] active:translate-y-px border border-white/12 text-xs font-mono-terminal text-[#EAE4D9] flex items-center gap-1.5 transition cursor-pointer shadow-[inset_0_1px_0_rgba(255,255,255,0.06)]"
                        title="Rewind 5 seconds"
                      >
                        <RotateCcw className="w-3.5 h-3.5 text-[#A39B8F]" />
                        -5s
                      </button>

                      <button
                        type="button"
                        onClick={handleTogglePlay}
                        className={`h-10 px-5 rounded-sm active:translate-y-px border text-xs font-mono-terminal uppercase tracking-wider font-semibold flex items-center gap-2 transition cursor-pointer shadow-[inset_0_1px_0_rgba(255,255,255,0.08)] ${
                          isPlaying
                            ? 'bg-[#7F1D1D] hover:bg-[#9B2C2C] border-[#B34B4B]/50 text-[#EAE4D9]'
                            : 'bg-[#2A2620] hover:bg-[#352F26] border-[#B8935A]/60 text-[#EAE4D9]'
                        }`}
                      >
                        {isPlaying ? (
                          <>
                            <Square className="w-3.5 h-3.5 fill-current" />
                            Stop
                          </>
                        ) : (
                          <>
                            <Play className="w-3.5 h-3.5 fill-current text-[#B8935A]" />
                            Play Tape
                          </>
                        )}
                      </button>

                      <button
                        type="button"
                        onClick={() => {
                          audioEngine.playSfx('click');
                          void handleScrubToRatio(
                            Math.min(0.98, (currentSec + 5) / effectiveDuration)
                          );
                        }}
                        className="h-10 px-3 rounded-sm bg-[#23252A] hover:bg-[#2C2F36] active:translate-y-px border border-white/12 text-xs font-mono-terminal text-[#EAE4D9] flex items-center gap-1.5 transition cursor-pointer shadow-[inset_0_1px_0_rgba(255,255,255,0.06)]"
                        title="Forward 5 seconds"
                      >
                        +5s
                        <RotateCw className="w-3.5 h-3.5 text-[#A39B8F]" />
                      </button>
                    </div>

                    {/* Machined Speaker Grille Detail */}
                    <div
                      className="hidden sm:grid grid-cols-6 gap-1 opacity-40 px-2"
                      aria-hidden="true"
                    >
                      {Array.from({ length: 18 }).map((_, i) => (
                        <span key={i} className="w-1 h-1 rounded-full bg-black" />
                      ))}
                    </div>
                  </div>
                </div>
              </div>

              {/* Attached Analog Bandpass Frequency Isolator Module (when clip has hidden signal) */}
              {hidden && (
                <div className="rounded-md bg-[#18191C] border border-white/12 p-5 space-y-4 shadow-[0_18px_40px_rgba(0,0,0,0.6)]">
                  <div className="flex flex-wrap items-center justify-between gap-2 pb-2.5 border-b border-white/8">
                    <span className="flex items-center gap-2 text-[11px] font-mono-terminal uppercase tracking-[0.2em] text-[#B8935A]">
                      <Sliders className="w-3.5 h-3.5" />
                      Analog Bandpass Filter
                    </span>
                    <div className="flex items-center gap-3 font-mono-terminal text-xs">
                      <span
                        className={`px-2 py-0.5 rounded-[2px] border text-[10px] uppercase tracking-wider ${
                          clarity >= 80
                            ? 'bg-[#19241B] border-[#6B8E6B]/60 text-[#A8C9A8]'
                            : 'bg-[#141518] border-white/10 text-[#C28B4E]'
                        }`}
                      >
                        {clarity >= 80 ? 'Signal Locked' : 'Scanning Band'}
                      </span>
                      <span className="text-[#EAE4D9] font-semibold">
                        {(0.4 + freqSlider * 0.02).toFixed(2)} kHz
                      </span>
                    </div>
                  </div>

                  {/* Recessed Analog Oscilloscope */}
                  <div className="rounded-sm bg-[#0E0E0D] border border-[#2A261E] p-3 space-y-2.5 shadow-[inset_0_3px_10px_rgba(0,0,0,0.85)]">
                    <div className="flex items-center justify-between text-[10px] font-mono-terminal uppercase tracking-wider text-[#8F8578]">
                      <span className="flex items-center gap-1.5">
                        <Activity className="w-3 h-3 text-[#C28B4E]" />
                        Spectral Monitor
                      </span>
                      <span
                        className={
                          clarity >= 80
                            ? 'text-[#88A88A] font-semibold'
                            : clarity >= 50
                            ? 'text-[#C28B4E]'
                            : 'text-[#A85555]'
                        }
                      >
                        Clarity {clarity}%
                      </span>
                    </div>

                    <svg
                      viewBox="0 0 420 48"
                      className="w-full h-12 bg-[#090908] border border-white/6"
                      preserveAspectRatio="none"
                    >
                      <line
                        x1="0"
                        y1="24"
                        x2="420"
                        y2="24"
                        stroke="rgba(234,228,217,0.10)"
                        strokeDasharray="4 4"
                      />
                      <polyline
                        fill="none"
                        stroke={clarity >= 80 ? '#88A88A' : clarity >= 50 ? '#C28B4E' : '#9B2C2C'}
                        strokeWidth={clarity >= 80 ? '2' : '1.5'}
                        strokeLinejoin="round"
                        strokeLinecap="round"
                        points={oscilloscopePoints}
                      />
                    </svg>

                    <div className="w-full h-1.5 bg-[#1B1915] overflow-hidden">
                      <div
                        className="h-full transition-all duration-150"
                        style={{
                          width: `${clarity}%`,
                          backgroundColor:
                            clarity >= 80 ? '#6B8E6B' : clarity >= 50 ? '#C28B4E' : '#9B2C2C',
                        }}
                      />
                    </div>
                  </div>

                  <div className="space-y-1.5">
                    <input
                      type="range"
                      min={0}
                      max={100}
                      value={freqSlider}
                      onChange={(e) => handleSliderChange(Number(e.target.value))}
                      className="w-full noir-slider cursor-pointer"
                      aria-label="Bandpass frequency isolator slider"
                    />
                    <div className="flex items-center justify-between text-[10px] font-mono-terminal text-[#A39B8F]">
                      <span>0.40 kHz (Low)</span>
                      <span className="flex items-center gap-1 text-[#C28B4E]">
                        <Radio className="w-3 h-3" />
                        Clarity {clarity}%
                      </span>
                      <span>2.40 kHz (High)</span>
                    </div>
                  </div>

                  {alreadySolved || inSweetSpot ? (
                    <div className="p-3.5 rounded-[2px] bg-[#161F18] border border-[#6B8E6B]/50 space-y-1.5">
                      <div className="flex items-center gap-2 text-xs font-mono-terminal font-semibold text-[#A8C9A8]">
                        <CheckCircle2 className="w-4 h-4 shrink-0" />
                        {hidden.hiddenLabel}
                      </div>
                      <p className="font-mono-terminal text-xs text-[#DDE6DC] leading-relaxed">
                        {hidden.hiddenTranscript}
                      </p>
                    </div>
                  ) : (
                    <p className="text-xs text-[#A39B8F] italic">
                      Sweep the frequency fader until Clarity reaches 80%+ to strip line static and
                      isolate the background audio cue.
                    </p>
                  )}
                </div>
              )}
            </div>

            {/* Right 5 cols: Aged-Paper Case Transcript Sheet */}
            <div className="xl:col-span-5">
              <div className="paper-surface rounded-[2px] border border-[#C6B797] shadow-[0_18px_42px_rgba(0,0,0,0.6)] p-6 space-y-4">
                <div className="pb-3 border-b-2 border-double border-[#1F1B18]/25 flex items-start justify-between gap-3">
                  <div>
                    <div className="text-[10px] font-mono-terminal uppercase tracking-[0.22em] text-[#524940] flex items-center gap-1.5">
                      <Subtitles className="w-3.5 h-3.5" />
                      Case Transcript · Tape 0{activeChannelNumber}
                    </div>
                    <h4 className="font-serif-noir text-lg font-bold text-[#1F1B18] mt-0.5">
                      {activeCallerDisplay.name}
                    </h4>
                  </div>

                  <button
                    type="button"
                    onClick={() => {
                      audioEngine.playSfx('click');
                      setSubtitlesEnabled(!subtitlesEnabled);
                    }}
                    className="px-2.5 py-1 rounded-[2px] border border-[#1F1B18]/25 bg-[#D9CEB2] hover:bg-[#CFC1A0] text-[10px] font-mono-terminal uppercase tracking-wider text-[#1F1B18] cursor-pointer transition shrink-0"
                  >
                    {subtitlesEnabled ? 'Hide Text' : 'Show Text'}
                  </button>
                </div>

                {subtitlesEnabled ? (
                  <div className="space-y-2">
                    <div className="text-[10px] font-mono-terminal text-[#6B6153] pb-1">
                      Click any timestamp to scrub tape · Click bookmark to flag key lines.
                    </div>
                    {activeClip.transcript.map((row, idx) => {
                      const isActiveRow = idx === activeTranscriptIdx;
                      const isFlagged = Boolean(flaggedLines[`${activeClip.id}:${idx}`]);
                      return (
                        <div
                          key={idx}
                          role="button"
                          tabIndex={0}
                          onClick={() => handleTranscriptRowClick(row.seconds)}
                          onKeyDown={(e) => {
                            if (e.key === 'Enter' || e.key === ' ') {
                              e.preventDefault();
                              handleTranscriptRowClick(row.seconds);
                            }
                          }}
                          className={`w-full text-left flex gap-3 p-2.5 rounded-[2px] border-l-2 transition cursor-pointer text-xs leading-relaxed ${
                            isActiveRow
                              ? 'bg-[#D6C7A3]/80 border-[#9B2C2C]'
                              : isFlagged
                              ? 'bg-[#DDD2B6] border-[#9A7843]'
                              : 'hover:bg-[#DDD3B8]/65 border-transparent'
                          }`}
                        >
                          <span className="font-typewriter text-[11px] font-bold text-[#7F1D1D] shrink-0 pt-0.5">
                            {row.time}
                          </span>
                          <div className="min-w-0 flex-1">
                            <div className="flex items-center justify-between gap-2">
                              <span className="font-serif-noir font-bold text-[#1F1B18]">
                                {row.speaker}
                              </span>
                              <button
                                type="button"
                                onClick={(e) => handleToggleFlagLine(e, activeClip.id, idx)}
                                className={`p-0.5 transition cursor-pointer ${
                                  isFlagged
                                    ? 'text-[#7F1D1D]'
                                    : 'text-[#8C7F6B] hover:text-[#1F1B18]'
                                }`}
                                title={isFlagged ? 'Remove transcript flag' : 'Flag timestamp note'}
                                aria-label="Flag transcript timestamp"
                              >
                                <Bookmark
                                  className={`w-3.5 h-3.5 ${isFlagged ? 'fill-current' : ''}`}
                                />
                              </button>
                            </div>
                            <p className="text-[#26211D] mt-0.5">{row.line}</p>
                            {row.stageDirection && (
                              <div className="text-[11px] text-[#5C5346] italic mt-1 font-serif-noir">
                                [{row.stageDirection}]
                              </div>
                            )}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                ) : (
                  <div className="p-4 bg-[#DDD3B8] border border-[#1F1B18]/15 space-y-2.5 text-xs text-[#524940]">
                    <p>Written transcript is currently hidden in accessibility settings.</p>
                    <button
                      type="button"
                      onClick={() => {
                        audioEngine.playSfx('click');
                        setSubtitlesEnabled(true);
                      }}
                      className="px-3 py-1.5 bg-[#1F1B18] text-[#EAE4D9] font-mono-terminal text-[11px] uppercase tracking-wider cursor-pointer"
                    >
                      Show Transcript
                    </button>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
