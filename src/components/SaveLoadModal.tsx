import React, { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  X,
  Save,
  FolderOpen,
  Check,
  Volume2,
  VolumeX,
  Music,
  Sparkles,
  Mic,
  CloudRain,
  Subtitles,
  Gauge,
} from 'lucide-react';
import { useGameStore } from '../engine/store';
import { audioEngine } from '../engine/audioEngine';
import { AudioVolumes, TypingSpeed } from '../engine/types';

const SLOTS: Array<{ id: 'autosave' | 'slot1' | 'slot2' | 'slot3'; label: string; desc: string }> = [
  { id: 'autosave', label: 'Auto-Save', desc: 'Updated automatically after key breakthroughs' },
  { id: 'slot1', label: 'Case Slot 1', desc: 'Manual investigation checkpoint' },
  { id: 'slot2', label: 'Case Slot 2', desc: 'Manual investigation checkpoint' },
  { id: 'slot3', label: 'Case Slot 3', desc: 'Manual investigation checkpoint' },
];

const AUDIO_CHANNELS: Array<{
  key: keyof AudioVolumes;
  label: string;
  icon: React.FC<{ className?: string }>;
  accent: string;
}> = [
  { key: 'master', label: 'Master Output', icon: Volume2, accent: 'accent-amber-400' },
  { key: 'music', label: 'Noir Score & Rain', icon: Music, accent: 'accent-teal-400' },
  { key: 'sfx', label: 'Workstation SFX', icon: Sparkles, accent: 'accent-sky-400' },
  { key: 'voice', label: 'Voice Recordings', icon: Mic, accent: 'accent-rose-400' },
];

const SPEED_OPTIONS: Array<{ id: TypingSpeed; label: string }> = [
  { id: 'realistic', label: 'Realistic' },
  { id: 'fast', label: 'Fast' },
  { id: 'instant', label: 'Instant' },
];

export const SaveLoadModal: React.FC = () => {
  const showSaveModal = useGameStore((s) => s.showSaveModal);
  const setShowSaveModal = useGameStore((s) => s.setShowSaveModal);
  const saveSlots = useGameStore((s) => s.saveSlots);
  const saveToSlot = useGameStore((s) => s.saveToSlot);
  const loadFromSlot = useGameStore((s) => s.loadFromSlot);
  const volumes = useGameStore((s) => s.volumes);
  const setVolume = useGameStore((s) => s.setVolume);
  const muted = useGameStore((s) => s.muted);
  const toggleMute = useGameStore((s) => s.toggleMute);
  const typingSpeed = useGameStore((s) => s.typingSpeed);
  const setTypingSpeed = useGameStore((s) => s.setTypingSpeed);
  const rainEnabled = useGameStore((s) => s.rainEnabled);
  const setRainEnabled = useGameStore((s) => s.setRainEnabled);
  const subtitlesEnabled = useGameStore((s) => s.subtitlesEnabled);
  const setSubtitlesEnabled = useGameStore((s) => s.setSubtitlesEnabled);

  const [savedSlotId, setSavedSlotId] = useState<string | null>(null);

  const handleSave = async (slotId: string) => {
    audioEngine.playSfx('unlock');
    await saveToSlot(slotId);
    setSavedSlotId(slotId);
    window.setTimeout(() => {
      setSavedSlotId((prev) => (prev === slotId ? null : prev));
    }, 1700);
  };

  const handleLoad = async (slotId: string) => {
    audioEngine.playSfx('click');
    await loadFromSlot(slotId);
  };

  return (
    <AnimatePresence>
      {showSaveModal && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2 }}
          onClick={() => setShowSaveModal(false)}
          className="fixed inset-0 z-50 bg-black/80 backdrop-blur-md flex items-center justify-center p-4 sm:p-6"
          role="dialog"
          aria-modal="true"
          aria-label="Case Saves & Audio Workstation"
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.96, y: 12 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.97, y: 8 }}
            transition={{ duration: 0.24, ease: 'easeOut' }}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-4xl max-h-[86vh] rounded-2xl bg-[#0a1019] border border-slate-700/75 shadow-[0_28px_80px_rgba(0,0,0,0.9)] flex flex-col overflow-hidden"
          >
            {/* Header */}
            <div className="px-6 py-4 bg-[#070c14] border-b border-slate-800/90 flex items-center justify-between shrink-0">
              <div>
                <div className="text-[10px] font-bold uppercase tracking-[0.28em] text-amber-400">
                  Workstation Archive & Mixer
                </div>
                <h2 className="text-xl font-serif-noir font-bold text-slate-50 leading-tight mt-0.5">
                  Save / Load & Audio Settings
                </h2>
              </div>

              <button
                type="button"
                onClick={() => setShowSaveModal(false)}
                className="p-2 rounded-lg bg-slate-900 hover:bg-slate-800 border border-slate-700/70 text-slate-300 hover:text-white transition cursor-pointer"
                aria-label="Close Save and Audio Modal"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Two-Column Body */}
            <div className="flex-1 overflow-y-auto p-6 grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* Left Column: Save & Load Slots */}
              <section className="space-y-3">
                <div className="flex items-center justify-between">
                  <h3 className="text-xs font-bold uppercase tracking-[0.22em] text-amber-300">
                    Case Save Slots
                  </h3>
                  <span className="text-[11px] text-slate-400">4 Slots Available</span>
                </div>

                <div className="space-y-2.5">
                  {SLOTS.map(({ id, label, desc }) => {
                    const slot = saveSlots[id];
                    const justSaved = savedSlotId === id;
                    return (
                      <div
                        key={id}
                        className="rounded-xl bg-[#0e1624]/90 border border-slate-800 hover:border-slate-700/90 p-3.5 transition space-y-2.5"
                      >
                        <div className="flex items-start justify-between gap-2">
                          <div className="min-w-0">
                            <div className="flex items-center gap-2">
                              <span className="text-xs font-bold uppercase tracking-wider text-amber-300">
                                {label}
                              </span>
                              {slot ? (
                                <span className="px-1.5 py-0.5 rounded bg-amber-500/15 border border-amber-500/30 text-[10px] font-bold text-amber-200">
                                  ACT {slot.act}
                                </span>
                              ) : (
                                <span className="text-[10px] uppercase tracking-wider text-slate-500">
                                  Empty
                                </span>
                              )}
                            </div>

                            {slot ? (
                              <>
                                <div className="text-sm font-serif-noir font-semibold text-slate-100 truncate mt-0.5">
                                  {slot.actTitle}
                                </div>
                                <div className="text-[11px] text-slate-400 truncate">
                                  {slot.objectiveTitle}
                                </div>
                                <div className="text-[10px] font-mono-terminal text-slate-500 mt-0.5">
                                  {slot.savedAt}
                                </div>
                              </>
                            ) : (
                              <div className="text-[11px] text-slate-500 mt-0.5">{desc}</div>
                            )}
                          </div>
                        </div>

                        <div className="grid grid-cols-2 gap-2">
                          <button
                            type="button"
                            onClick={() => handleSave(id)}
                            className={`flex items-center justify-center gap-1.5 py-1.5 px-3 rounded-lg text-xs font-semibold border transition cursor-pointer ${
                              justSaved
                                ? 'bg-emerald-500/20 border-emerald-400/60 text-emerald-200'
                                : 'bg-slate-900 hover:bg-amber-500/15 border-slate-700/80 hover:border-amber-400/50 text-slate-200 hover:text-amber-200'
                            }`}
                          >
                            {justSaved ? (
                              <>
                                <Check className="w-3.5 h-3.5 text-emerald-400" />
                                Saved
                              </>
                            ) : (
                              <>
                                <Save className="w-3.5 h-3.5 text-amber-400" />
                                Save
                              </>
                            )}
                          </button>

                          <button
                            type="button"
                            disabled={!slot}
                            onClick={() => slot && handleLoad(id)}
                            className="flex items-center justify-center gap-1.5 py-1.5 px-3 rounded-lg text-xs font-semibold border bg-slate-900 hover:bg-teal-500/15 border-slate-700/80 hover:border-teal-400/50 text-slate-200 hover:text-teal-200 disabled:opacity-35 disabled:hover:bg-slate-900 disabled:hover:border-slate-700/80 disabled:hover:text-slate-200 disabled:cursor-not-allowed transition cursor-pointer"
                          >
                            <FolderOpen className="w-3.5 h-3.5 text-teal-400" />
                            Load
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </section>

              {/* Right Column: Live Audio Mixer + Preferences */}
              <section className="space-y-5">
                {/* Audio Volume Sliders */}
                <div className="rounded-xl bg-[#0e1624]/90 border border-slate-800 p-4 space-y-4">
                  <div className="flex items-center justify-between">
                    <h3 className="text-xs font-bold uppercase tracking-[0.22em] text-teal-300">
                      Audio Mixer
                    </h3>
                    <button
                      type="button"
                      onClick={toggleMute}
                      className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-[11px] font-semibold border transition cursor-pointer ${
                        muted
                          ? 'bg-rose-500/20 border-rose-500/50 text-rose-200'
                          : 'bg-slate-900 hover:bg-slate-800 border-slate-700 text-slate-300'
                      }`}
                    >
                      {muted ? (
                        <>
                          <VolumeX className="w-3.5 h-3.5 text-rose-400" />
                          Muted
                        </>
                      ) : (
                        <>
                          <Volume2 className="w-3.5 h-3.5 text-teal-400" />
                          Audio Live
                        </>
                      )}
                    </button>
                  </div>

                  <div className="space-y-3.5">
                    {AUDIO_CHANNELS.map(({ key, label, icon: Icon, accent }) => {
                      const val = volumes[key] ?? 0.8;
                      const pct = Math.round(val * 100);
                      return (
                        <div key={key} className="space-y-1.5">
                          <div className="flex items-center justify-between text-xs">
                            <span className="flex items-center gap-2 text-slate-200 font-medium">
                              <Icon className="w-3.5 h-3.5 text-slate-400" />
                              {label}
                            </span>
                            <span className="font-mono-terminal text-[11px] text-slate-300">
                              {pct}%
                            </span>
                          </div>
                          <input
                            type="range"
                            min={0}
                            max={100}
                            value={pct}
                            onChange={(e) => setVolume(key, Number(e.target.value) / 100)}
                            className={`w-full h-1.5 rounded-lg bg-slate-800 cursor-pointer ${accent}`}
                            aria-label={`${label} Volume`}
                          />
                        </div>
                      );
                    })}
                  </div>
                </div>

                {/* Workstation Preferences */}
                <div className="rounded-xl bg-[#0e1624]/90 border border-slate-800 p-4 space-y-4">
                  <h3 className="text-xs font-bold uppercase tracking-[0.22em] text-amber-300">
                    Workstation Preferences
                  </h3>

                  {/* Typing Speed */}
                  <div className="space-y-2">
                    <div className="flex items-center gap-2 text-xs text-slate-200 font-medium">
                      <Gauge className="w-3.5 h-3.5 text-amber-400" />
                      Message Typing Speed
                    </div>
                    <div className="grid grid-cols-3 gap-2">
                      {SPEED_OPTIONS.map((opt) => {
                        const active = typingSpeed === opt.id;
                        return (
                          <button
                            key={opt.id}
                            type="button"
                            onClick={() => {
                              audioEngine.playSfx('click');
                              setTypingSpeed(opt.id);
                            }}
                            className={`py-2 rounded-lg text-xs font-semibold border transition cursor-pointer ${
                              active
                                ? 'bg-amber-500/20 border-amber-400/70 text-amber-200'
                                : 'bg-slate-900/90 hover:bg-slate-800 border-slate-700/80 text-slate-400 hover:text-slate-100'
                            }`}
                          >
                            {opt.label}
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {/* Rain FX Toggle */}
                  <div className="flex items-center justify-between pt-2 border-t border-slate-800/80">
                    <div className="flex items-center gap-2.5">
                      <CloudRain className="w-4 h-4 text-teal-400 shrink-0" />
                      <div>
                        <div className="text-xs font-medium text-slate-200">
                          Midnight Rain FX
                        </div>
                        <div className="text-[10px] text-slate-400">
                          Visual rain & ambient rainfall audio
                        </div>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        audioEngine.playSfx('click');
                        setRainEnabled(!rainEnabled);
                      }}
                      className={`px-3.5 py-1.5 rounded-full text-xs font-bold border transition cursor-pointer ${
                        rainEnabled
                          ? 'bg-teal-500/20 border-teal-400/60 text-teal-200'
                          : 'bg-slate-900 border-slate-700 text-slate-400'
                      }`}
                    >
                      {rainEnabled ? 'ON' : 'OFF'}
                    </button>
                  </div>

                  {/* Subtitles Toggle */}
                  <div className="flex items-center justify-between pt-2 border-t border-slate-800/80">
                    <div className="flex items-center gap-2.5">
                      <Subtitles className="w-4 h-4 text-amber-400 shrink-0" />
                      <div>
                        <div className="text-xs font-medium text-slate-200">
                          Audio Subtitles & Captions
                        </div>
                        <div className="text-[10px] text-slate-400">
                          Synchronized call captions & stage notes
                        </div>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        audioEngine.playSfx('click');
                        setSubtitlesEnabled(!subtitlesEnabled);
                      }}
                      className={`px-3.5 py-1.5 rounded-full text-xs font-bold border transition cursor-pointer ${
                        subtitlesEnabled
                          ? 'bg-amber-500/20 border-amber-400/60 text-amber-200'
                          : 'bg-slate-900 border-slate-700 text-slate-400'
                      }`}
                    >
                      {subtitlesEnabled ? 'ON' : 'OFF'}
                    </button>
                  </div>
                </div>
              </section>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
