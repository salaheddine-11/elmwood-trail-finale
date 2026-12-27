import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Play,
  RotateCcw,
  BookOpen,
  FolderOpen,
  Settings,
  Power,
  Volume2,
  VolumeX,
  Maximize2,
  CloudRain,
  Captions,
  Music,
  Mic,
  SlidersHorizontal,
} from 'lucide-react';
import { useGameStore } from '../engine/store';
import { audioEngine } from '../engine/audioEngine';
import { AudioVolumes } from '../engine/types';

export const MainMenu: React.FC = () => {
  const {
    saveSlots,
    refreshSaveSlots,
    startNewGame,
    loadFromSlot,
    setShowRecap,
    typingSpeed,
    setTypingSpeed,
    rainEnabled,
    setRainEnabled,
    subtitlesEnabled,
    setSubtitlesEnabled,
    volumes,
    setVolume,
    muted,
    toggleMute,
  } = useGameStore();

  const [panel, setPanel] = useState<'none' | 'saves' | 'settings'>('none');
  const [heroFailed, setHeroFailed] = useState(false);
  const [iconFailed, setIconFailed] = useState(false);

  useEffect(() => {
    refreshSaveSlots();
  }, [refreshSaveSlots]);

  const hasAutosave = Boolean(saveSlots.autosave);

  const handleToggleFullscreen = () => {
    audioEngine.playSfx('click');
    if (window.elmwoodDesktop) {
      window.elmwoodDesktop.toggleFullscreen();
      return;
    }
    if (!document.fullscreenElement) {
      document.documentElement.requestFullscreen?.().catch(() => {});
    } else {
      document.exitFullscreen?.().catch(() => {});
    }
  };

  const volumeChannels: Array<{
    key: keyof AudioVolumes;
    label: string;
    icon: React.ReactNode;
  }> = [
    { key: 'master', label: 'Master Volume', icon: <Volume2 className="w-3.5 h-3.5 text-amber-400" /> },
    { key: 'music', label: 'Noir Score & Rain', icon: <Music className="w-3.5 h-3.5 text-teal-400" /> },
    { key: 'voice', label: 'Voice Calls', icon: <Mic className="w-3.5 h-3.5 text-rose-400" /> },
  ];

  return (
    <div className="relative w-full h-full overflow-hidden flex items-center justify-between px-10 md:px-14 py-10 noir-film-grain">
      {/* Full-bleed Riverstone Rain Key Art */}
      {!heroFailed ? (
        <motion.img
          src="./assets/images/scenes/main_menu.jpg"
          alt="Riverstone Harbor at Midnight"
          onError={() => setHeroFailed(true)}
          initial={{ scale: 1.08, opacity: 0 }}
          animate={{ scale: 1.02, opacity: 1 }}
          transition={{ duration: 1.6, ease: 'easeOut' }}
          className="absolute inset-0 w-full h-full object-cover object-center select-none"
          draggable={false}
        />
      ) : (
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top_right,#17253a_0%,#080d16_58%,#04070c_100%)]" />
      )}

      {/* Layered Cinematic Scrims */}
      <div className="absolute inset-0 bg-gradient-to-r from-[#05080d]/95 via-[#070b12]/72 to-[#05080d]/35 pointer-events-none" />
      <div className="absolute inset-0 noir-vignette pointer-events-none" />

      {/* Top-Right Anchored Utility Controls */}
      <div className="absolute top-6 right-8 z-40 flex items-center gap-2">
        <button
          onClick={() => {
            audioEngine.unlock();
            toggleMute();
          }}
          className="p-2.5 rounded-xl bg-slate-950/80 hover:bg-slate-900 backdrop-blur-md border border-slate-700/70 text-slate-300 shadow-lg transition cursor-pointer"
          title={muted ? 'Unmute Audio' : 'Mute Audio'}
          aria-label={muted ? 'Unmute Audio' : 'Mute Audio'}
        >
          {muted ? (
            <VolumeX className="w-4 h-4 text-rose-400" />
          ) : (
            <Volume2 className="w-4 h-4 text-teal-400" />
          )}
        </button>

        <button
          onClick={handleToggleFullscreen}
          className="p-2.5 rounded-xl bg-slate-950/80 hover:bg-slate-900 backdrop-blur-md border border-slate-700/70 text-slate-300 shadow-lg transition cursor-pointer"
          title="Toggle Fullscreen"
          aria-label="Toggle Fullscreen"
        >
          <Maximize2 className="w-4 h-4" />
        </button>
      </div>

      {/* Left Column: Title & Actions */}
      <motion.div
        initial={{ opacity: 0, x: -24 }}
        animate={{ opacity: 1, x: 0 }}
        transition={{ duration: 0.9, delay: 0.15 }}
        className="relative z-30 max-w-xl flex flex-col gap-7"
      >
        <div className="flex items-center gap-3">
          {!iconFailed ? (
            <img
              src="./assets/images/app_icon.jpg"
              alt="White & Black Rose Emblem"
              onError={() => setIconFailed(true)}
              className="w-12 h-12 rounded-xl border border-amber-500/40 shadow-lg shadow-rose-950/50 object-cover"
            />
          ) : (
            <div className="w-12 h-12 rounded-xl border border-amber-500/40 bg-rose-950/60 flex items-center justify-center font-serif-noir font-bold text-amber-300">
              IV
            </div>
          )}
          <div>
            <div className="text-[11px] uppercase tracking-[0.32em] text-amber-400/90 font-semibold">
              Private PC Collector’s Edition
            </div>
            <div className="text-xs text-slate-400 tracking-wide">
              Riverstone Case File #04 • Fan Finale
            </div>
          </div>
        </div>

        <div className="space-y-2">
          <p className="text-xs uppercase tracking-[0.38em] text-rose-400/90 font-semibold">
            An Elmwood Trail — Episode 4
          </p>
          <h1 className="text-5xl md:text-6xl font-serif-noir font-bold tracking-tight text-slate-50 leading-[1.06] drop-shadow-[0_6px_28px_rgba(0,0,0,0.85)]">
            Shadows of
            <span className="block text-transparent bg-clip-text bg-gradient-to-r from-amber-300 via-amber-100 to-teal-200">
              Riverstone
            </span>
          </h1>
          <p className="text-slate-300/90 text-sm leading-relaxed max-w-md pt-2">
            Picking up one second after Kyle’s mansion gates. Uncover the hidden hit-and-run,
            breach Vault8’s final gate, face the ghost of Victoria Cooper, and bring Zoey Leonard
            home.
          </p>
        </div>

        {/* Primary Menu Buttons */}
        <div className="flex flex-col gap-2.5 max-w-xs">
          {hasAutosave && (
            <button
              onClick={() => {
                audioEngine.unlock();
                loadFromSlot('autosave');
              }}
              className="group flex items-center justify-between px-5 py-3.5 rounded-xl bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-400 hover:to-amber-500 text-slate-950 font-semibold shadow-lg shadow-amber-900/35 transition cursor-pointer"
            >
              <span className="flex items-center gap-3">
                <Play className="w-4 h-4 fill-slate-950" />
                Continue Investigation
              </span>
              <span className="text-[11px] font-bold opacity-80">
                ACT {saveSlots.autosave.act}
              </span>
            </button>
          )}

          <button
            onClick={() => startNewGame()}
            className={`group flex items-center justify-between px-5 py-3.5 rounded-xl font-semibold transition cursor-pointer ${
              hasAutosave
                ? 'bg-slate-900/80 hover:bg-slate-800/90 border border-slate-700/70 text-slate-100'
                : 'bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-400 hover:to-amber-500 text-slate-950 shadow-lg shadow-amber-900/35'
            }`}
          >
            <span className="flex items-center gap-3">
              {hasAutosave ? (
                <RotateCcw className="w-4 h-4 text-amber-400" />
              ) : (
                <Play className="w-4 h-4 fill-slate-950" />
              )}
              {hasAutosave ? 'New Investigation' : 'Begin Episode 4'}
            </span>
            <span className="text-[11px] opacity-75">4 ACTS</span>
          </button>

          <button
            onClick={() => {
              audioEngine.unlock();
              audioEngine.playSfx('click');
              setShowRecap(true);
            }}
            className="flex items-center justify-between px-5 py-3 rounded-xl bg-slate-900/75 hover:bg-slate-800/90 border border-teal-500/30 text-teal-200 text-sm font-medium transition cursor-pointer"
          >
            <span className="flex items-center gap-3">
              <BookOpen className="w-4 h-4 text-teal-400" />
              Previously on Elmwood (Ep. 1–3)
            </span>
            <span className="text-[10px] uppercase tracking-wider text-teal-400/80">Recap</span>
          </button>

          <div className="grid grid-cols-2 gap-2.5">
            <button
              onClick={() => {
                audioEngine.unlock();
                audioEngine.playSfx('click');
                setPanel(panel === 'saves' ? 'none' : 'saves');
              }}
              className={`flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl border text-sm font-medium transition cursor-pointer ${
                panel === 'saves'
                  ? 'bg-amber-500/15 border-amber-400/50 text-amber-200'
                  : 'bg-slate-900/70 hover:bg-slate-800/80 border-slate-700/60 text-slate-200'
              }`}
            >
              <FolderOpen className="w-4 h-4" />
              Load Slot
            </button>

            <button
              onClick={() => {
                audioEngine.unlock();
                audioEngine.playSfx('click');
                setPanel(panel === 'settings' ? 'none' : 'settings');
              }}
              className={`flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl border text-sm font-medium transition cursor-pointer ${
                panel === 'settings'
                  ? 'bg-amber-500/15 border-amber-400/50 text-amber-200'
                  : 'bg-slate-900/70 hover:bg-slate-800/80 border-slate-700/60 text-slate-200'
              }`}
            >
              <Settings className="w-4 h-4" />
              Settings
            </button>
          </div>

          {window.elmwoodDesktop && (
            <button
              onClick={() => window.elmwoodDesktop?.quit()}
              className="flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-rose-950/40 hover:bg-rose-900/50 border border-rose-500/25 text-rose-200/85 text-xs font-medium transition cursor-pointer mt-1"
            >
              <Power className="w-3.5 h-3.5" />
              Exit to Windows
            </button>
          )}
        </div>
      </motion.div>

      {/* Right Column: Contextual Drawer (Save Slots or Settings) */}
      <div className="relative z-30 w-[400px] max-w-full flex flex-col items-end justify-center">
        <AnimatePresence mode="wait">
          {panel === 'saves' && (
            <motion.div
              key="saves-drawer"
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 8 }}
              transition={{ duration: 0.22 }}
              className="w-full rounded-2xl bg-[#0a1019]/92 backdrop-blur-xl border border-slate-700/60 p-5 shadow-2xl space-y-3"
            >
              <h3 className="text-sm font-semibold uppercase tracking-widest text-amber-400">
                Case Save Slots
              </h3>
              {(['autosave', 'slot1', 'slot2', 'slot3'] as const).map((slotId) => {
                const slot = saveSlots[slotId];
                return (
                  <button
                    key={slotId}
                    disabled={!slot}
                    onClick={() => slot && loadFromSlot(slotId)}
                    className={`w-full text-left p-3.5 rounded-xl border transition ${
                      slot
                        ? 'bg-slate-900/80 hover:bg-slate-800 border-slate-700/70 cursor-pointer'
                        : 'bg-slate-950/40 border-slate-800/60 opacity-50 cursor-not-allowed'
                    }`}
                  >
                    <div className="flex items-center justify-between text-xs font-semibold">
                      <span className="uppercase tracking-wider text-amber-300">
                        {slotId === 'autosave' ? 'Auto-Save' : slotId.replace('slot', 'Slot ')}
                      </span>
                      <span className="text-slate-400">{slot ? `ACT ${slot.act}` : 'Empty'}</span>
                    </div>
                    {slot && (
                      <>
                        <div className="text-sm text-slate-100 mt-1 truncate">{slot.actTitle}</div>
                        <div className="text-[11px] text-slate-400 truncate mt-0.5">
                          {slot.objectiveTitle} • {slot.savedAt}
                        </div>
                      </>
                    )}
                  </button>
                );
              })}
            </motion.div>
          )}

          {panel === 'settings' && (
            <motion.div
              key="settings-drawer"
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 8 }}
              transition={{ duration: 0.22 }}
              className="w-full rounded-2xl bg-[#0a1019]/92 backdrop-blur-xl border border-slate-700/60 p-5 shadow-2xl space-y-4"
            >
              <div className="flex items-center justify-between border-b border-slate-800/90 pb-3">
                <h3 className="text-sm font-semibold uppercase tracking-widest text-amber-400 flex items-center gap-2">
                  <SlidersHorizontal className="w-4 h-4" />
                  Workstation Preferences
                </h3>
                {muted && (
                  <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded bg-rose-950/60 border border-rose-500/40 text-rose-300">
                    Muted
                  </span>
                )}
              </div>

              {/* Message Typing Speed */}
              <div className="space-y-1.5">
                <label className="text-xs text-slate-300 font-medium">Message Typing Speed</label>
                <div className="grid grid-cols-3 gap-2">
                  {(['realistic', 'fast', 'instant'] as const).map((spd) => (
                    <button
                      key={spd}
                      onClick={() => {
                        audioEngine.playSfx('click');
                        setTypingSpeed(spd);
                      }}
                      className={`py-2 rounded-lg text-xs font-semibold capitalize border cursor-pointer transition ${
                        typingSpeed === spd
                          ? 'bg-amber-500/20 border-amber-400 text-amber-200'
                          : 'bg-slate-900 border-slate-700 text-slate-400 hover:text-slate-200'
                      }`}
                    >
                      {spd}
                    </button>
                  ))}
                </div>
              </div>

              {/* Live Audio Mixer Sliders (Master, Music, Voice) */}
              <div className="space-y-3 pt-1 border-t border-slate-800/80">
                <div className="text-[10px] font-bold uppercase tracking-[0.22em] text-slate-400">
                  Audio Mixer
                </div>
                {volumeChannels.map((ch) => {
                  const pct = Math.round((volumes[ch.key] ?? 0.8) * 100);
                  return (
                    <div key={ch.key} className="space-y-1">
                      <div className="flex items-center justify-between text-xs">
                        <span className="flex items-center gap-2 text-slate-300">
                          {ch.icon}
                          {ch.label}
                        </span>
                        <span className="font-mono-terminal text-[11px] text-amber-300 font-semibold">
                          {pct}%
                        </span>
                      </div>
                      <input
                        type="range"
                        min={0}
                        max={100}
                        value={pct}
                        onChange={(e) => {
                          audioEngine.unlock();
                          setVolume(ch.key, Number(e.target.value) / 100);
                        }}
                        className="w-full h-1.5 rounded-lg appearance-none bg-slate-800 accent-amber-400 cursor-pointer"
                      />
                    </div>
                  );
                })}
              </div>

              {/* Visual & Accessibility Toggles */}
              <div className="space-y-2.5 pt-2 border-t border-slate-800/80">
                <div className="flex items-center justify-between">
                  <span className="flex items-center gap-2 text-xs text-slate-300">
                    <CloudRain className="w-4 h-4 text-teal-400" />
                    Animated Midnight Rain FX
                  </span>
                  <button
                    onClick={() => {
                      audioEngine.playSfx('click');
                      setRainEnabled(!rainEnabled);
                    }}
                    className={`px-3 py-1 rounded-full text-xs font-semibold border cursor-pointer transition ${
                      rainEnabled
                        ? 'bg-teal-500/25 text-teal-300 border-teal-400/50'
                        : 'bg-slate-800 text-slate-400 border-slate-700'
                    }`}
                  >
                    {rainEnabled ? 'ON' : 'OFF'}
                  </button>
                </div>

                <div className="flex items-center justify-between">
                  <span className="flex items-center gap-2 text-xs text-slate-300">
                    <Captions className="w-4 h-4 text-amber-400" />
                    Live Call Transcripts & Subtitles
                  </span>
                  <button
                    onClick={() => {
                      audioEngine.playSfx('click');
                      setSubtitlesEnabled(!subtitlesEnabled);
                    }}
                    className={`px-3 py-1 rounded-full text-xs font-semibold border cursor-pointer transition ${
                      subtitlesEnabled
                        ? 'bg-amber-500/20 text-amber-200 border-amber-400/50'
                        : 'bg-slate-800 text-slate-400 border-slate-700'
                    }`}
                  >
                    {subtitlesEnabled ? 'ON' : 'OFF'}
                  </button>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
};
