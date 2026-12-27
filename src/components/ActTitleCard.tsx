import React, { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ACT_TITLES } from '../data/storyActs';
import { useGameStore } from '../engine/store';
import { audioEngine } from '../engine/audioEngine';

const AUTO_DISMISS_MS = 4400;

export const ActTitleCard: React.FC = () => {
  const activeActBanner = useGameStore((s) => s.activeActBanner);
  const dismissActBanner = useGameStore((s) => s.dismissActBanner);
  const [imgFailed, setImgFailed] = useState(false);

  const actInfo = activeActBanner !== null ? ACT_TITLES[activeActBanner] ?? ACT_TITLES[1] : null;

  useEffect(() => {
    setImgFailed(false);
  }, [activeActBanner]);

  useEffect(() => {
    if (activeActBanner === null) return;
    const timer = window.setTimeout(() => {
      dismissActBanner();
    }, AUTO_DISMISS_MS);
    return () => window.clearTimeout(timer);
  }, [activeActBanner, dismissActBanner]);

  const handleDismiss = () => {
    audioEngine.playSfx('click');
    dismissActBanner();
  };

  return (
    <AnimatePresence>
      {activeActBanner !== null && actInfo && (
        <motion.div
          key={`act-banner-${activeActBanner}`}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.65, ease: 'easeOut' }}
          onClick={handleDismiss}
          className="fixed inset-0 z-[70] bg-[#0B0C0E] flex items-center justify-center overflow-hidden cursor-pointer select-none noir-film-grain"
          role="dialog"
          aria-modal="true"
          aria-label={`${actInfo.label}: ${actInfo.title}`}
        >
          {/* Desaturated atmospheric chapter still */}
          {!imgFailed ? (
            <motion.img
              src={actInfo.image}
              alt={actInfo.title}
              onError={() => setImgFailed(true)}
              initial={{ scale: 1.06, opacity: 0 }}
              animate={{ scale: 1.01, opacity: 0.28 }}
              transition={{ duration: 4.4, ease: 'easeOut' }}
              className="absolute inset-0 w-full h-full object-cover object-center grayscale-[30%]"
            />
          ) : (
            <div className="absolute inset-0 bg-[#0B0C0E]" />
          )}

          {/* Deep Neutral Charcoal Scrim & Film Letterboxing */}
          <div className="absolute inset-0 bg-gradient-to-b from-[#0B0C0E]/96 via-[#0B0C0E]/72 to-[#0B0C0E]/96" />
          <div className="absolute inset-0 noir-vignette" />
          <div className="absolute top-0 inset-x-0 h-14 bg-[#0B0C0E] pointer-events-none" />
          <div className="absolute bottom-0 inset-x-0 h-14 bg-[#0B0C0E] pointer-events-none" />

          {/* Minimal Filmic Title Plate */}
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.65, delay: 0.12, ease: 'easeOut' }}
            className="relative z-10 max-w-2xl w-full px-10 text-center flex flex-col items-center"
          >
            <div className="font-mono-terminal text-[11px] uppercase tracking-[0.36em] text-[#B8935A] mb-3">
              {actInfo.label}
            </div>

            <div className="font-mono-terminal text-[10px] uppercase tracking-[0.24em] text-[#6E685F] mb-5">
              {actInfo.dateLine}
            </div>

            <h1 className="text-4xl sm:text-5xl md:text-[54px] font-serif-noir font-normal tracking-tight text-[#EAE4D9] leading-[1.12]">
              {actInfo.title}
            </h1>

            <p className="text-sm text-[#A39B8F] tracking-wide mt-3">
              {actInfo.subtitle}
            </p>

            {/* Subtle Horizontal Antique Brass Hairline */}
            <motion.div
              initial={{ scaleX: 0, opacity: 0 }}
              animate={{ scaleX: 1, opacity: 1 }}
              transition={{ duration: 1.0, delay: 0.25, ease: 'easeOut' }}
              className="w-48 editorial-rule my-8 origin-center"
            />

            <motion.blockquote
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.8, delay: 0.45 }}
              className="font-serif-noir italic text-base sm:text-[17px] text-[#EAE4D9]/85 max-w-lg leading-relaxed"
            >
              {actInfo.epigraph}
            </motion.blockquote>

            {/* Whisper-Thin Progress Hairline + Click Cue */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.6, delay: 0.7 }}
              className="mt-12 flex flex-col items-center gap-3"
            >
              <div className="w-32 h-px bg-[#EAE4D9]/15 overflow-hidden">
                <motion.div
                  initial={{ width: '0%' }}
                  animate={{ width: '100%' }}
                  transition={{ duration: AUTO_DISMISS_MS / 1000, ease: 'linear' }}
                  className="h-full bg-[#B8935A]/80"
                />
              </div>
              <span className="font-mono-terminal text-[10px] uppercase tracking-[0.26em] text-[#6E685F]">
                Click anywhere to continue
              </span>
            </motion.div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
