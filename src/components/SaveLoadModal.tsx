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
  Sliders,
  Mic,
  CloudRain,
  Subtitles,
  Gauge,
} from 'lucide-react';
import { useGameStore } from '../engine/store';
import { audioEngine } from '../engine/audioEngine';
import { AudioVolumes, TypingSpeed } from '../engine/types';

const SLOTS: Array<{ id: 'autosave' | 'slot1' | 'slot2' | 'slot3'; label: string; desc: string }> = [
  { id: 'autosave', label: 'Auto-Save', desc: 'Recorded automatically after key breakthroughs' },
  { id: 'slot1', label: 'Case File 01', desc: 'Manual investigation checkpoint' },
  { id: 'slot2', label: 'Case File 02', desc: 'Manual investigation checkpoint' },
  { id: 'slot3', label: 'Case File 03', desc: 'Manual investigation checkpoint' },
];

const AUDIO_CHANNELS: Array<{
  key: keyof AudioVolumes;
  label: string;
  icon: React.FC<{ className?: string }>;
}> = [
  { key: 'master', label: 'Master Output', icon: Volume2 },
  { key: 'music', label: 'Score & Rainfall', icon: Music },
  { key: 'sfx', label: 'Desk & Device SFX', icon: Sliders },
  { key: 'voice', label: 'Voice Recordings', icon: Mic },
];

const SPEED_OPTIONS: Array<{ id: TypingSpeed; label: string }> = [
  { id: 'realistic', label: 'Realistic' },
  { id: 'fast', label: 'Fast' },
  { id: 'instant', label: 'Instant' },
];

export const SaveLoadModal: React.FC = () => {
  const screen = useGameStore((s) => s.screen);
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
  const canSaveHere = screen !== 'menu';

  const handleSave = async (slotId: string) => {
    if (!canSaveHere) return;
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
          className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4 sm:p-6"
          role="dialog"
          aria-modal="true"
          aria-label="Case Files and Audio Settings"
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.97, y: 10 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.98, y: 6 }}
            transition={{ duration: 0.22, ease: 'easeOut' }}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-4xl max-h-[86vh] rounded-sm bg-[#141518] border border-[#EAE4D9]/15 shadow-[0_28px_80px_rgba(0,0,0,0.88)] flex flex-col overflow-hidden"
          >
            {/* Header */}
            <div className="px-6 py-4 bg-[#101114] border-b border-[#EAE4D9]/12 flex items-center justify-between shrink-0">
              <div>
                <div className="font-typewriter text-[10px] uppercase tracking-[0.26em] text-[#B8935A]">
                  Archive & Sound Console
                </div>
                <h2 className="text-xl font-serif-noir font-bold text-[#EAE4D9] leading-tight mt-0.5">
                  Case Files & Settings
                </h2>
              </div>

              <button
                type="button"
                onClick={() => setShowSaveModal(false)}
                className="p-1.5 text-[#A39B8F] hover:text-[#EAE4D9] transition cursor-pointer"
                aria-label="Close Case Files and Settings"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Two-Column Body */}
            <div className="flex-1 overflow-y-auto p-6 grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* Left Column: Physical Case File Slots */}
              <section className="space-y-3">
                <div className="flex items-center justify-between pb-1 border-b border-[#EAE4D9]/10">
                  <h3 className="font-typewriter text-[11px] uppercase tracking-[0.22em] text-[#B8935A]">
                    Saved Case Files
                  </h3>
                  <span className="font-typewriter text-[10px] text-[#6E685F]">4 Folders</span>
                </div>

                <div className="space-y-2.5">
                  {SLOTS.map(({ id, label, desc }) => {
                    const slot = saveSlots[id];
                    const justSaved = savedSlotId === id;
                    return (
                      <div
                        key={id}
                        className="rounded-sm bg-[#1C1D21] border border-[#EAE4D9]/10 hover:border-[#EAE4D9]/18 p-3.5 transition space-y-3"
                      >
                        <div className="flex items-start justify-between gap-2">
                          <div className="min-w-0">
                            <div className="flex items-center gap-2">
                              <span className="font-typewriter text-[11px] uppercase tracking-wider text-[#EAE4D9] font-semibold">
                                {label}
                              </span>
                              {slot ? (
                                <span className="font-typewriter text-[10px] uppercase tracking-wider text-[#B8935A]">
                                  · ACT {slot.act}
                                </span>
                              ) : (
                                <span className="font-typewriter text-[10px] uppercase tracking-wider text-[#6E685F]">
                                  · Empty
                                </span>
                              )}
                            </div>

                            {slot ? (
                              <>
                                <div className="text-sm font-serif-noir font-semibold text-[#EAE4D9] truncate mt-1">
                                  {slot.actTitle}
                                </div>
                                <div className="text-[11px] text-[#A39B8F] truncate mt-0.5">
                                  {slot.objectiveTitle}
                                </div>
                                <div className="font-mono-terminal text-[10px] text-[#6E685F] mt-1">
                                  {slot.savedAt}
                                </div>
                              </>
                            ) : (
                              <div className="text-[11px] text-[#6E685F] mt-1">{desc}</div>
                            )}
                          </div>
                        </div>

                        <div className="grid grid-cols-2 gap-2">
                          <button
                            type="button"
                            disabled={!canSaveHere}
                            onClick={() => handleSave(id)}
                            title={
                              canSaveHere
                                ? `Save current case to ${label}`
                                : 'Enter an investigation before saving'
                            }
                            className={`flex items-center justify-center gap-1.5 py-1.5 px-3 rounded-sm text-xs font-medium border transition ${
                              !canSaveHere
                                ? 'bg-[#141518] border-[#EAE4D9]/8 text-[#6E685F] opacity-45 cursor-not-allowed'
                                : justSaved
                                  ? 'bg-[#3D6B52]/25 border-[#3D6B52] text-[#EAE4D9] cursor-pointer'
                                  : 'bg-[#23252A] hover:bg-[#2B2E34] border-[#EAE4D9]/14 hover:border-[#B8935A]/55 text-[#EAE4D9] cursor-pointer'
                            }`}
                          >
                            {justSaved ? (
                              <>
                                <Check className="w-3.5 h-3.5 text-[#EAE4D9]" />
                                <span>Saved</span>
                              </>
                            ) : (
                              <>
                                <Save className="w-3.5 h-3.5 text-[#B8935A]" />
                                <span>Save</span>
                              </>
                            )}
                          </button>

                          <button
                            type="button"
                            disabled={!slot}
                            onClick={() => slot && handleLoad(id)}
                            className="flex items-center justify-center gap-1.5 py-1.5 px-3 rounded-sm text-xs font-medium border bg-[#141518] hover:bg-[#23252A] border-[#EAE4D9]/14 hover:border-[#EAE4D9]/30 text-[#EAE4D9] disabled:opacity-35 disabled:hover:bg-[#141518] disabled:hover:border-[#EAE4D9]/14 disabled:cursor-not-allowed transition cursor-pointer"
                          >
                            <FolderOpen className="w-3.5 h-3.5 text-[#A39B8F]" />
                            <span>Load</span>
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </section>

              {/* Right Column: Tactile Audio Console & Preferences */}
              <section className="space-y-5">
                {/* Audio Volume Sliders */}
                <div className="rounded-sm bg-[#1C1D21] border border-[#EAE4D9]/10 p-4 space-y-4">
                  <div className="flex items-center justify-between pb-2 border-b border-[#EAE4D9]/10">
                    <h3 className="font-typewriter text-[11px] uppercase tracking-[0.22em] text-[#B8935A]">
                      Audio Levels
                    </h3>
                    <button
                      type="button"
                      onClick={toggleMute}
                      className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-sm text-[11px] font-medium border transition cursor-pointer ${
                        muted
                          ? 'bg-[#9B2C2C]/25 border-[#9B2C2C]/70 text-[#EAE4D9]'
                          : 'bg-[#141518] hover:bg-[#23252A] border-[#EAE4D9]/14 text-[#A39B8F] hover:text-[#EAE4D9]'
                      }`}
                    >
                      {muted ? (
                        <>
                          <VolumeX className="w-3.5 h-3.5 text-[#9B2C2C]" />
                          <span>Muted</span>
                        </>
                      ) : (
                        <>
                          <Volume2 className="w-3.5 h-3.5 text-[#B8935A]" />
                          <span>Sound On</span>
                        </>
                      )}
                    </button>
                  </div>

                  <div className="space-y-4">
                    {AUDIO_CHANNELS.map(({ key, label, icon: Icon }) => {
                      const val = volumes[key] ?? 0.8;
                      const pct = Math.round(val * 100);
                      return (
                        <div key={key} className="space-y-1.5">
                          <div className="flex items-center justify-between text-xs">
                            <span className="flex items-center gap-2 text-[#EAE4D9] font-medium">
                              <Icon className="w-3.5 h-3.5 text-[#A39B8F]" />
                              {label}
                            </span>
                            <span className="font-mono-terminal text-[11px] text-[#A39B8F]">
                              {pct}%
                            </span>
                          </div>
                          <input
                            type="range"
                            min={0}
                            max={100}
                            value={pct}
                            onChange={(e) => setVolume(key, Number(e.target.value) / 100)}
                            className="noir-slider w-full cursor-pointer"
                            aria-label={`${label} Volume`}
                          />
                        </div>
                      );
                    })}
                  </div>
                </div>

                {/* Investigation Preferences */}
                <div className="rounded-sm bg-[#1C1D21] border border-[#EAE4D9]/10 p-4 space-y-4">
                  <h3 className="font-typewriter text-[11px] uppercase tracking-[0.22em] text-[#B8935A] pb-2 border-b border-[#EAE4D9]/10">
                    Preferences
                  </h3>

                  {/* Typing Speed */}
                  <div className="space-y-2">
                    <div className="flex items-center gap-2 text-xs text-[#EAE4D9] font-medium">
                      <Gauge className="w-3.5 h-3.5 text-[#A39B8F]" />
                      Message Pacing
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
                            className={`py-1.5 rounded-sm text-xs font-medium border transition cursor-pointer ${
                              active
                                ? 'bg-[#B8935A]/18 border-[#B8935A] text-[#EAE4D9]'
                                : 'bg-[#141518] hover:bg-[#23252A] border-[#EAE4D9]/12 text-[#A39B8F] hover:text-[#EAE4D9]'
                            }`}
                          >
                            {opt.label}
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {/* Rain FX Toggle */}
                  <div className="flex items-center justify-between pt-3 border-t border-[#EAE4D9]/10">
                    <div className="flex items-center gap-2.5">
                      <CloudRain className="w-4 h-4 text-[#A39B8F] shrink-0" />
                      <div>
                        <div className="text-xs font-medium text-[#EAE4D9]">
                          Midnight Rain Atmosphere
                        </div>
                        <div className="text-[11px] text-[#6E685F]">
                          Visual rainfall and ambient storm audio
                        </div>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        audioEngine.playSfx('click');
                        setRainEnabled(!rainEnabled);
                      }}
                      className={`px-3 py-1 rounded-sm font-typewriter text-[11px] uppercase tracking-wider border transition cursor-pointer ${
                        rainEnabled
                          ? 'bg-[#B8935A]/18 border-[#B8935A] text-[#EAE4D9]'
                          : 'bg-[#141518] border-[#EAE4D9]/14 text-[#6E685F]'
                      }`}
                    >
                      {rainEnabled ? 'On' : 'Off'}
                    </button>
                  </div>

                  {/* Subtitles Toggle */}
                  <div className="flex items-center justify-between pt-3 border-t border-[#EAE4D9]/10">
                    <div className="flex items-center gap-2.5">
                      <Subtitles className="w-4 h-4 text-[#A39B8F] shrink-0" />
                      <div>
                        <div className="text-xs font-medium text-[#EAE4D9]">
                          Call Subtitles & Transcripts
                        </div>
                        <div className="text-[11px] text-[#6E685F]">
                          Synchronized captions during voiced calls
                        </div>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        audioEngine.playSfx('click');
                        setSubtitlesEnabled(!subtitlesEnabled);
                      }}
                      className={`px-3 py-1 rounded-sm font-typewriter text-[11px] uppercase tracking-wider border transition cursor-pointer ${
                        subtitlesEnabled
                          ? 'bg-[#B8935A]/18 border-[#B8935A] text-[#EAE4D9]'
                          : 'bg-[#141518] border-[#EAE4D9]/14 text-[#6E685F]'
                      }`}
                    >
                      {subtitlesEnabled ? 'On' : 'Off'}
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
