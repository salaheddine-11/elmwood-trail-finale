import React, { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ChevronRight } from 'lucide-react';
import { ACT_TITLES } from '../data/storyActs';
import { useGameStore } from '../engine/store';
import { audioEngine } from '../engine/audioEngine';

const AUTO_DISMISS_MS = 4200;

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
          transition={{ duration: 0.45, ease: 'easeOut' }}
          onClick={handleDismiss}
          className="fixed inset-0 z-[70] bg-[#04070c] flex items-center justify-center overflow-hidden cursor-pointer select-none"
          role="dialog"
          aria-modal="true"
          aria-label={`${actInfo.label}: ${actInfo.title}`}
        >
          {/* Full-bleed atmospheric backdrop with slow Ken Burns drift */}
          {!imgFailed ? (
            <motion.img
              src={actInfo.image}
              alt={actInfo.title}
              onError={() => setImgFailed(true)}
              initial={{ scale: 1.09, opacity: 0 }}
              animate={{ scale: 1.02, opacity: 0.42 }}
              transition={{ duration: 4.2, ease: 'easeOut' }}
              className="absolute inset-0 w-full h-full object-cover object-center"
            />
          ) : (
            <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,rgba(245,158,11,0.14),#04070c_72%)]" />
          )}

          {/* Deep Prestige-Noir Vignette & Letterbox Framing */}
          <div className="absolute inset-0 bg-gradient-to-b from-[#03060a]/95 via-[#050910]/65 to-[#03060a]/95" />
          <div className="absolute inset-0 noir-vignette" />
          <div className="absolute top-0 inset-x-0 h-14 bg-gradient-to-b from-black to-transparent pointer-events-none" />
          <div className="absolute bottom-0 inset-x-0 h-14 bg-gradient-to-t from-black to-transparent pointer-events-none" />

          {/* Center Editorial Title Plate */}
          <motion.div
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -12 }}
            transition={{ duration: 0.55, delay: 0.08, ease: 'easeOut' }}
            className="relative z-10 max-w-3xl w-full px-8 text-center flex flex-col items-center"
          >
            <div className="inline-flex items-center gap-2.5 px-4 py-1.5 rounded-full bg-amber-500/12 border border-amber-500/35 mb-4">
              <span className="w-1.5 h-1.5 rounded-full bg-amber-400 shadow-[0_0_8px_rgba(251,191,36,0.9)]" />
              <span className="text-[11px] font-bold uppercase tracking-[0.38em] text-amber-300">
                {actInfo.label}
              </span>
            </div>

            <div className="text-[11px] font-mono-terminal uppercase tracking-[0.28em] text-slate-400/90 mb-3">
              {actInfo.dateLine}
            </div>

            <h1 className="text-4xl sm:text-5xl md:text-6xl font-serif-noir font-bold tracking-tight text-slate-50 leading-tight drop-shadow-[0_10px_34px_rgba(0,0,0,0.92)]">
              {actInfo.title}
            </h1>

            <p className="text-sm sm:text-base text-slate-300/90 tracking-wide mt-2.5">
              {actInfo.subtitle}
            </p>

            {/* Animated Gold Divider Rule */}
            <motion.div
              initial={{ scaleX: 0, opacity: 0 }}
              animate={{ scaleX: 1, opacity: 1 }}
              transition={{ duration: 0.9, delay: 0.25, ease: 'easeOut' }}
              className="w-56 h-[1px] my-7 bg-gradient-to-r from-transparent via-amber-400/80 to-transparent origin-center"
            />

            <motion.blockquote
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.7, delay: 0.4 }}
              className="font-serif-noir italic text-base sm:text-lg text-amber-100/90 max-w-xl leading-relaxed"
            >
              {actInfo.epigraph}
            </motion.blockquote>

            {/* Continue CTA + Auto-Dismiss Timeline */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.5, delay: 0.6 }}
              className="mt-10 flex flex-col items-center gap-3"
            >
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  handleDismiss();
                }}
                className="group inline-flex items-center gap-2 px-5 py-2 rounded-full bg-slate-900/75 hover:bg-amber-500/20 border border-slate-700/80 hover:border-amber-400/60 text-xs font-semibold uppercase tracking-[0.22em] text-slate-200 hover:text-amber-200 transition cursor-pointer"
              >
                Continue
                <ChevronRight className="w-3.5 h-3.5 text-amber-400 group-hover:translate-x-0.5 transition-transform" />
              </button>

              <div className="w-40 h-0.5 rounded-full bg-slate-800/80 overflow-hidden">
                <motion.div
                  initial={{ width: '0%' }}
                  animate={{ width: '100%' }}
                  transition={{ duration: AUTO_DISMISS_MS / 1000, ease: 'linear' }}
                  className="h-full bg-gradient-to-r from-amber-500/70 via-amber-300 to-teal-300"
                />
              </div>

              <span className="text-[10px] uppercase tracking-[0.22em] text-slate-500">
                Click anywhere or press Esc
              </span>
            </motion.div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
