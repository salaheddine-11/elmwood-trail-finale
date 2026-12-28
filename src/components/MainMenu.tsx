import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Volume2,
  VolumeX,
  Maximize2,
  X,
} from 'lucide-react';
import { useGameStore } from '../engine/store';
import { audioEngine } from '../engine/audioEngine';
import { CinematicMedia } from './CinematicMedia';
import { AudioVolumes } from '../engine/types';

export const MainMenu: React.FC = () => {
  const {
    saveSlots,
    refreshSaveSlots,
    hasAutosave,
    loadAutosave,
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
    dlcCompleted,
    enterDlcCama,
  } = useGameStore();

  const [panel, setPanel] = useState<'none' | 'saves' | 'options'>('none');

  useEffect(() => {
    refreshSaveSlots();
  }, [refreshSaveSlots]);

  const canContinue = hasAutosave();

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

  const volumeChannels: Array<{ key: keyof AudioVolumes; label: string }> = [
    { key: 'master', label: 'Master' },
    { key: 'music', label: 'Score & Rain' },
    { key: 'voice', label: 'Voice Calls' },
  ];

  const menuLinkClass =
    'group relative flex items-baseline justify-between gap-4 w-full text-left py-2 pl-4 -ml-4 border-l-2 border-transparent hover:border-[#B8935A] text-[#A39B8F] hover:text-[#EAE4D9] transition-all duration-200 cursor-pointer';

  const primaryMenuLinkClass =
    'group relative flex items-baseline justify-between gap-4 w-full text-left py-2 pl-4 -ml-4 border-l-2 border-[#B8935A]/80 hover:border-[#EAE4D9] text-[#EAE4D9] transition-all duration-200 cursor-pointer';

  return (
    <div className="relative w-full h-full overflow-hidden flex items-center justify-between px-12 md:px-20 py-12 bg-[#0B0C0E] noir-film-grain">
      {/* Full-bleed Riverstone Harbor Key Art / Optional Living Veo Loop */}
      <motion.div
        initial={{ scale: 1.06, opacity: 0 }}
        animate={{ scale: 1.01, opacity: 1 }}
        transition={{ duration: 1.8, ease: 'easeOut' }}
        className="absolute inset-0 w-full h-full select-none bg-[radial-gradient(ellipse_at_top_right,#1D1814_0%,#0E0F11_62%,#0B0C0E_100%)]"
      >
        <CinematicMedia
          videoKey="main_menu_loop"
          posterSrc="./assets/images/scenes/main_menu.jpg"
          alt="Riverstone Harbor at Midnight"
          className="w-full h-full relative overflow-hidden"
          imgClassName="object-center"
          videoClassName="object-center"
        />
      </motion.div>

      {/* Subtle Editorial Left Scrim — lets the harbor art breathe on the right */}
      <div className="absolute inset-0 bg-gradient-to-r from-[#0B0C0E]/92 via-[#0B0C0E]/58 to-[#0B0C0E]/18 pointer-events-none" />
      <div className="absolute inset-0 bg-gradient-to-t from-[#0B0C0E]/75 via-transparent to-[#0B0C0E]/40 pointer-events-none" />
      <div className="absolute inset-0 noir-vignette pointer-events-none" />

      {/* Minimal Bare Utility Icons Top-Right */}
      <div className="absolute top-7 right-9 z-40 flex items-center gap-5">
        <button
          type="button"
          onClick={() => {
            audioEngine.unlock();
            toggleMute();
          }}
          className="text-[#A39B8F]/80 hover:text-[#EAE4D9] transition-colors cursor-pointer p-1"
          title={muted ? 'Unmute Audio' : 'Mute Audio'}
          aria-label={muted ? 'Unmute Audio' : 'Mute Audio'}
        >
          {muted ? (
            <VolumeX className="w-4 h-4 text-[#9B2C2C]" />
          ) : (
            <Volume2 className="w-4 h-4" />
          )}
        </button>

        <button
          type="button"
          onClick={handleToggleFullscreen}
          className="text-[#A39B8F]/80 hover:text-[#EAE4D9] transition-colors cursor-pointer p-1"
          title="Toggle Fullscreen"
          aria-label="Toggle Fullscreen"
        >
          <Maximize2 className="w-4 h-4" />
        </button>
      </div>

      {/* Left Column: Prestige Title & Borderless Editorial Menu */}
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.9, delay: 0.15, ease: 'easeOut' }}
        className="relative z-30 max-w-lg flex flex-col justify-between h-full py-6"
      >
        {/* Top Metadata Whisper */}
        <div className="text-[11px] font-mono-terminal uppercase tracking-[0.28em] text-[#A39B8F]/75">
          Riverstone Case File #04
        </div>

        {/* Title Block + Editorial Menu */}
        <div className="space-y-8 my-auto">
          <div className="space-y-3">
            <p className="text-[11px] uppercase tracking-[0.34em] text-[#B8935A] font-medium">
              An Elmwood Trail · Episode IV
            </p>
            <h1 className="text-5xl md:text-[62px] font-serif-noir font-normal tracking-tight text-[#EAE4D9] leading-[1.04] drop-shadow-[0_6px_28px_rgba(0,0,0,0.85)]">
              Shadows of
              <span className="block">Riverstone</span>
            </h1>
            <div className="w-24 h-px bg-[#B8935A]/55 pt-0 mt-4" />
            <p className="text-[#A39B8F] text-[13px] leading-relaxed max-w-sm pt-2">
              Three days after Zoey Leonard vanished on Elmwood Trail, a swapped bracelet
              leads Detective Adam Lane to Kyle’s gates in the midnight rain.
            </p>
          </div>

          {/* Borderless Editorial Menu Links */}
          <nav className="flex flex-col max-w-[395px] space-y-0.5" aria-label="Main Menu">
            {canContinue && (
              <button
                type="button"
                onClick={() => {
                  audioEngine.unlock();
                  loadAutosave();
                }}
                className={primaryMenuLinkClass}
              >
                <span className="font-serif-noir text-[19px] tracking-wide group-hover:translate-x-1 transition-transform">
                  Continue Investigation
                </span>
                {saveSlots.autosave && (
                  <span className="font-mono-terminal text-[10px] uppercase tracking-[0.2em] text-[#B8935A] shrink-0">
                    Act {saveSlots.autosave.act}
                  </span>
                )}
              </button>
            )}

            <button
              type="button"
              onClick={() => startNewGame()}
              className={canContinue ? menuLinkClass : primaryMenuLinkClass}
            >
              <span className="font-serif-noir text-[19px] tracking-wide group-hover:translate-x-1 transition-transform">
                New Investigation
              </span>
              {!canContinue && (
                <span className="font-mono-terminal text-[10px] uppercase tracking-[0.2em] text-[#B8935A] shrink-0">
                  Begin
                </span>
              )}
            </button>

            <button
              type="button"
              onClick={() => {
                audioEngine.unlock();
                audioEngine.playSfx('click');
                enterDlcCama();
              }}
              className={menuLinkClass}
            >
              <span className="font-serif-noir text-[17px] tracking-wide text-[#EAE4D9]/92 group-hover:text-[#EAE4D9] group-hover:translate-x-1 transition-transform">
                Bonus Case: The Midnight Whisker
              </span>
              <span className="font-mono-terminal text-[10px] uppercase tracking-[0.2em] text-[#B8935A] shrink-0">
                {dlcCompleted ? 'COMPLETED' : 'CAMA DLC'}
              </span>
            </button>

            <button
              type="button"
              onClick={() => {
                audioEngine.unlock();
                audioEngine.playSfx('click');
                setShowRecap(true);
              }}
              className={menuLinkClass}
            >
              <span className="font-serif-noir text-[17px] tracking-wide group-hover:translate-x-1 transition-transform">
                Previously on Elmwood (Ep. 1–3)
              </span>
            </button>

            <button
              type="button"
              onClick={() => {
                audioEngine.unlock();
                audioEngine.playSfx('click');
                setPanel(panel === 'saves' ? 'none' : 'saves');
              }}
              className={`${menuLinkClass} ${
                panel === 'saves' ? '!border-[#B8935A] !text-[#EAE4D9]' : ''
              }`}
            >
              <span className="font-serif-noir text-[17px] tracking-wide group-hover:translate-x-1 transition-transform">
                Load Case File
              </span>
            </button>

            <button
              type="button"
              onClick={() => {
                audioEngine.unlock();
                audioEngine.playSfx('click');
                setPanel(panel === 'options' ? 'none' : 'options');
              }}
              className={`${menuLinkClass} ${
                panel === 'options' ? '!border-[#B8935A] !text-[#EAE4D9]' : ''
              }`}
            >
              <span className="font-serif-noir text-[17px] tracking-wide group-hover:translate-x-1 transition-transform">
                Options
              </span>
            </button>

            {window.elmwoodDesktop && (
              <button
                type="button"
                onClick={() => window.elmwoodDesktop?.quit()}
                className="group relative flex items-baseline justify-between w-full text-left py-2.5 pl-4 -ml-4 border-l-2 border-transparent hover:border-[#9B2C2C] text-[#6E685F] hover:text-[#EAE4D9] transition-all duration-200 cursor-pointer mt-2"
              >
                <span className="font-serif-noir text-[16px] tracking-wide group-hover:translate-x-1 transition-transform">
                  Exit
                </span>
              </button>
            )}
          </nav>
        </div>

        {/* Bottom Subtle Credit Whisper */}
        <div className="text-[11px] text-[#6E685F] tracking-wide">
          Private Fan Finale · Best experienced with headphones
        </div>
      </motion.div>

      {/* Right Column: Quiet Matte Contextual Drawer (Load Case File / Options) */}
      <div className="relative z-30 w-[370px] max-w-full flex flex-col items-end justify-center">
        <AnimatePresence mode="wait">
          {panel === 'saves' && (
            <motion.div
              key="saves-drawer"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 6 }}
              transition={{ duration: 0.22, ease: 'easeOut' }}
              className="w-full rounded-md bg-[#141518]/94 backdrop-blur-md border border-[#EAE4D9]/12 p-6 shadow-[0_24px_54px_rgba(0,0,0,0.8)] space-y-4"
            >
              <div className="flex items-center justify-between border-b border-[#EAE4D9]/10 pb-3">
                <h3 className="font-serif-noir text-base tracking-wide text-[#EAE4D9]">
                  Case Files
                </h3>
                <button
                  type="button"
                  onClick={() => setPanel('none')}
                  className="text-[#6E685F] hover:text-[#EAE4D9] transition-colors cursor-pointer"
                  aria-label="Close Case Files"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div className="space-y-2">
                {(['autosave', 'slot1', 'slot2', 'slot3'] as const).map((slotId) => {
                  const slot = saveSlots[slotId];
                  return (
                    <button
                      type="button"
                      key={slotId}
                      disabled={!slot}
                      onClick={() => slot && loadFromSlot(slotId)}
                      className={`w-full text-left px-4 py-3 rounded-sm border transition-colors ${
                        slot
                          ? 'bg-[#1C1D21]/85 hover:bg-[#23252A] border-[#EAE4D9]/10 hover:border-[#B8935A]/50 cursor-pointer'
                          : 'bg-[#0E0F11]/55 border-[#EAE4D9]/6 opacity-45 cursor-not-allowed'
                      }`}
                    >
                      <div className="flex items-center justify-between font-mono-terminal text-[10px] uppercase tracking-[0.18em]">
                        <span className="text-[#B8935A]">
                          {slotId === 'autosave' ? 'Auto-Save' : slotId.replace('slot', 'File 0')}
                        </span>
                        <span className="text-[#A39B8F]">{slot ? `Act ${slot.act}` : 'Empty'}</span>
                      </div>
                      {slot && (
                        <>
                          <div className="font-serif-noir text-sm text-[#EAE4D9] mt-1 truncate">
                            {slot.actTitle}
                          </div>
                          <div className="text-[11px] text-[#6E685F] truncate mt-0.5">
                            {slot.objectiveTitle} · {slot.savedAt}
                          </div>
                        </>
                      )}
                    </button>
                  );
                })}
              </div>
            </motion.div>
          )}

          {panel === 'options' && (
            <motion.div
              key="options-drawer"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 6 }}
              transition={{ duration: 0.22, ease: 'easeOut' }}
              className="w-full rounded-md bg-[#141518]/94 backdrop-blur-md border border-[#EAE4D9]/12 p-6 shadow-[0_24px_54px_rgba(0,0,0,0.8)] space-y-5"
            >
              <div className="flex items-center justify-between border-b border-[#EAE4D9]/10 pb-3">
                <h3 className="font-serif-noir text-base tracking-wide text-[#EAE4D9]">
                  Options
                </h3>
                <button
                  type="button"
                  onClick={() => setPanel('none')}
                  className="text-[#6E685F] hover:text-[#EAE4D9] transition-colors cursor-pointer"
                  aria-label="Close Options"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              {/* Message Pacing */}
              <div className="space-y-2">
                <div className="text-[11px] uppercase tracking-[0.2em] text-[#A39B8F]">
                  Message Pacing
                </div>
                <div className="grid grid-cols-3 gap-1.5">
                  {(['realistic', 'fast', 'instant'] as const).map((spd) => (
                    <button
                      type="button"
                      key={spd}
                      onClick={() => {
                        audioEngine.playSfx('click');
                        setTypingSpeed(spd);
                      }}
                      className={`py-2 rounded-sm text-xs capitalize border cursor-pointer transition-colors ${
                        typingSpeed === spd
                          ? 'bg-[#23252A] border-[#B8935A]/70 text-[#EAE4D9]'
                          : 'bg-[#1C1D21]/60 border-[#EAE4D9]/10 text-[#6E685F] hover:text-[#A39B8F]'
                      }`}
                    >
                      {spd}
                    </button>
                  ))}
                </div>
              </div>

              {/* Audio Mixer */}
              <div className="space-y-3.5 pt-3 border-t border-[#EAE4D9]/10">
                <div className="flex items-center justify-between">
                  <span className="text-[11px] uppercase tracking-[0.2em] text-[#A39B8F]">
                    Audio Levels
                  </span>
                  {muted && (
                    <span className="font-mono-terminal text-[10px] uppercase tracking-wider text-[#9B2C2C]">
                      Muted
                    </span>
                  )}
                </div>
                {volumeChannels.map((ch) => {
                  const pct = Math.round((volumes[ch.key] ?? 0.8) * 100);
                  return (
                    <div key={ch.key} className="space-y-1.5">
                      <div className="flex items-center justify-between text-xs">
                        <span className="text-[#EAE4D9]/85">{ch.label}</span>
                        <span className="font-mono-terminal text-[11px] text-[#A39B8F]">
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
                        className="w-full noir-slider cursor-pointer"
                      />
                    </div>
                  );
                })}
              </div>

              {/* Atmosphere & Subtitles */}
              <div className="space-y-3 pt-3 border-t border-[#EAE4D9]/10">
                <div className="flex items-center justify-between text-xs">
                  <span className="text-[#EAE4D9]/85">Midnight Rain</span>
                  <button
                    type="button"
                    onClick={() => {
                      audioEngine.playSfx('click');
                      setRainEnabled(!rainEnabled);
                    }}
                    className={`px-3 py-1 rounded-sm font-mono-terminal text-[11px] uppercase tracking-wider border cursor-pointer transition-colors ${
                      rainEnabled
                        ? 'bg-[#23252A] border-[#B8935A]/60 text-[#EAE4D9]'
                        : 'bg-[#141518] border-[#EAE4D9]/10 text-[#6E685F]'
                    }`}
                  >
                    {rainEnabled ? 'On' : 'Off'}
                  </button>
                </div>

                <div className="flex items-center justify-between text-xs">
                  <span className="text-[#EAE4D9]/85">Call Subtitles</span>
                  <button
                    type="button"
                    onClick={() => {
                      audioEngine.playSfx('click');
                      setSubtitlesEnabled(!subtitlesEnabled);
                    }}
                    className={`px-3 py-1 rounded-sm font-mono-terminal text-[11px] uppercase tracking-wider border cursor-pointer transition-colors ${
                      subtitlesEnabled
                        ? 'bg-[#23252A] border-[#B8935A]/60 text-[#EAE4D9]'
                        : 'bg-[#141518] border-[#EAE4D9]/10 text-[#6E685F]'
                    }`}
                  >
                    {subtitlesEnabled ? 'On' : 'Off'}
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
