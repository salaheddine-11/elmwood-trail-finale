import React, { useEffect, useState } from 'react';
import { Play, Square, Sliders, Radio, CheckCircle2, Volume2 } from 'lucide-react';
import { AUDIO_RECORDINGS } from '../data/callsData';
import { useGameStore } from '../engine/store';
import { CharacterAvatar } from './CharacterAvatar';
import { audioEngine } from '../engine/audioEngine';

export const AudioForensicsLab: React.FC = () => {
  const { flags, solvedAudioClues, solveAudioFrequency } = useGameStore();
  const unlockedClips = AUDIO_RECORDINGS.filter(
    (c) => !c.unlockedByFlag || Boolean(flags[c.unlockedByFlag])
  );

  const [selectedId, setSelectedId] = useState(unlockedClips[0]?.id ?? AUDIO_RECORDINGS[0].id);
  const [isPlaying, setIsPlaying] = useState(false);
  const [playProgress, setPlayProgress] = useState(0);
  const [freqSlider, setFreqSlider] = useState(50);

  const activeClip = unlockedClips.find((c) => c.id === selectedId) ?? unlockedClips[0];

  useEffect(() => {
    if (!isPlaying || !activeClip) return;
    const timer = window.setInterval(() => {
      setPlayProgress((p) => {
        if (p >= 100) {
          setIsPlaying(false);
          return 0;
        }
        return p + 100 / Math.max(8, activeClip.durationSec * 2);
      });
    }, 500);
    return () => clearInterval(timer);
  }, [isPlaying, activeClip]);

  const handleTogglePlay = async () => {
    if (!activeClip) return;
    if (isPlaying) {
      audioEngine.stopVoice();
      setIsPlaying(false);
      return;
    }
    setPlayProgress(0);
    setIsPlaying(true);
    await audioEngine.playVoiceClip(activeClip.voiceFile, () => {
      setIsPlaying(false);
      setPlayProgress(100);
    });
  };

  const hidden = activeClip?.hasHiddenFrequency;
  const alreadySolved = activeClip ? solvedAudioClues.includes(activeClip.id) : false;
  const inSweetSpot =
    hidden && Math.abs(freqSlider - hidden.targetHz) <= hidden.tolerance;

  useEffect(() => {
    if (hidden && inSweetSpot && !alreadySolved && activeClip) {
      solveAudioFrequency(activeClip.id, hidden.unlockFlag, hidden.unlockEvidence);
    }
  }, [hidden, inSweetSpot, alreadySolved, activeClip, solveAudioFrequency]);

  // Deterministic stylized waveform bars
  const bars = Array.from({ length: 48 }, (_, i) => {
    const seed = (activeClip?.waveformSeed ?? 17) * (i + 3);
    const val = Math.abs(Math.sin(seed * 0.37) * Math.cos(seed * 0.19));
    return Math.max(18, Math.round(val * 100));
  });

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
            return (
              <button
                key={clip.id}
                onClick={() => {
                  audioEngine.stopVoice();
                  setIsPlaying(false);
                  setPlayProgress(0);
                  setFreqSlider(50);
                  setSelectedId(clip.id);
                }}
                className={`w-full text-left p-3 rounded-xl border transition cursor-pointer flex items-center gap-3 ${
                  selected
                    ? 'bg-teal-500/15 border-teal-400/60'
                    : 'bg-slate-900/70 hover:bg-slate-800/80 border-slate-800'
                }`}
              >
                <CharacterAvatar characterId={clip.callerId} size="sm" ring={selected} />
                <div className="min-w-0 flex-1">
                  <div className="text-xs font-bold text-slate-100 truncate">{clip.title}</div>
                  <div className="text-[11px] text-slate-400">{clip.dateLabel}</div>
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
      {activeClip && (
        <div className="flex-1 overflow-y-auto p-7 space-y-6">
          <div className="flex items-center justify-between gap-4">
            <div className="flex items-center gap-4">
              <CharacterAvatar characterId={activeClip.callerId} size="lg" ring />
              <div>
                <div className="text-[11px] uppercase tracking-widest text-teal-400 font-bold">
                  {activeClip.dateLabel} • {activeClip.durationSec}s
                </div>
                <h3 className="text-2xl font-serif-noir font-bold text-slate-50">
                  {activeClip.title}
                </h3>
              </div>
            </div>

            <button
              onClick={handleTogglePlay}
              className={`flex items-center gap-2 px-5 py-2.5 rounded-xl font-bold text-xs cursor-pointer transition ${
                isPlaying
                  ? 'bg-rose-600 hover:bg-rose-500 text-white'
                  : 'bg-teal-500 hover:bg-teal-400 text-slate-950'
              }`}
            >
              {isPlaying ? <Square className="w-4 h-4" /> : <Play className="w-4 h-4 fill-slate-950" />}
              {isPlaying ? 'Stop Playback' : 'Play Voice Recording'}
            </button>
          </div>

          {/* Animated Waveform Visualizer */}
          <div className="rounded-2xl bg-[#0b121e] border border-slate-800 p-6 space-y-4">
            <div className="flex items-end justify-between h-24 gap-1">
              {bars.map((h, i) => {
                const pct = (i / bars.length) * 100;
                const active = pct <= playProgress;
                return (
                  <div
                    key={i}
                    className={`flex-1 rounded-full transition-all duration-150 ${
                      active
                        ? 'bg-gradient-to-t from-teal-500 to-amber-300'
                        : 'bg-slate-700/60'
                    }`}
                    style={{
                      height: `${isPlaying ? Math.min(100, h + ((i * 7) % 18)) : h}%`,
                    }}
                  />
                );
              })}
            </div>

            <div className="flex items-center justify-between text-[11px] text-slate-400">
              <span className="flex items-center gap-1.5">
                <Volume2 className="w-3.5 h-3.5 text-teal-400" />
                Voice Track: <code className="text-slate-300">{activeClip.voiceFile}</code>
              </span>
              <span>{Math.round(playProgress)}%</span>
            </div>
          </div>

          {/* Bandpass Frequency Isolator (Audio Forensics Puzzle!) */}
          {hidden && (
            <div className="rounded-2xl bg-[#0c1421] border border-amber-500/35 p-5 space-y-3">
              <div className="flex items-center justify-between">
                <span className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-amber-300">
                  <Sliders className="w-4 h-4" />
                  Background Noise Filter — Bandpass Isolator
                </span>
                <span className="font-mono-terminal text-xs text-teal-300">
                  {(0.4 + freqSlider * 0.02).toFixed(2)} kHz
                </span>
              </div>

              <input
                type="range"
                min={0}
                max={100}
                value={freqSlider}
                onChange={(e) => setFreqSlider(Number(e.target.value))}
                className="w-full accent-amber-400 cursor-pointer"
              />

              <div className="flex items-center justify-between text-[11px] text-slate-400">
                <span>Low Rumble (0.4 kHz)</span>
                <span className="flex items-center gap-1 text-amber-300">
                  <Radio className="w-3.5 h-3.5" />
                  Signal Clarity:{' '}
                  {Math.max(0, 100 - Math.abs(freqSlider - hidden.targetHz) * 3)}%
                </span>
                <span>High Static (2.4 kHz)</span>
              </div>

              {alreadySolved || inSweetSpot ? (
                <div className="p-4 rounded-xl bg-emerald-950/60 border border-emerald-500/50 space-y-1.5 mt-2">
                  <div className="flex items-center gap-2 text-xs font-bold text-emerald-300">
                    <CheckCircle2 className="w-4 h-4" />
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

          {/* Synced Transcript */}
          <div className="rounded-2xl bg-[#0a1019] border border-slate-800 p-5 space-y-3">
            <div className="text-[11px] font-bold uppercase tracking-widest text-slate-400">
              Synchronized Transcript & Captions
            </div>
            <div className="space-y-3">
              {activeClip.transcript.map((row, idx) => (
                <div key={idx} className="flex gap-3 text-xs leading-relaxed">
                  <span className="font-mono-terminal text-slate-500 shrink-0">{row.time}</span>
                  <div>
                    <span className="font-bold text-amber-300 mr-2">{row.speaker}:</span>
                    <span className="text-slate-100">{row.line}</span>
                    {row.stageDirection && (
                      <div className="text-[11px] text-teal-400/80 italic mt-0.5">
                        [{row.stageDirection}]
                      </div>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
