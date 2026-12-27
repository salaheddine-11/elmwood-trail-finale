import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ChevronLeft, ChevronRight, X } from 'lucide-react';
import { RECAP_SLIDES } from '../data/recapData';
import { useGameStore } from '../engine/store';
import { audioEngine } from '../engine/audioEngine';

export const RecapModal: React.FC = () => {
  const { showRecap, setShowRecap, startNewGame, screen } = useGameStore();
  const [idx, setIdx] = useState(0);
  const [imgFailed, setImgFailed] = useState(false);

  // Always reset to slide 0 whenever the recap modal opens
  useEffect(() => {
    if (showRecap) {
      setIdx(0);
      setImgFailed(false);
    }
  }, [showRecap]);

  useEffect(() => {
    setImgFailed(false);
  }, [idx]);

  // Keyboard support: ArrowLeft, ArrowRight, Escape
  useEffect(() => {
    if (!showRecap) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        setShowRecap(false);
      } else if (e.key === 'ArrowRight') {
        e.preventDefault();
        setIdx((n) => {
          if (n < RECAP_SLIDES.length - 1) {
            audioEngine.playSfx('click');
            return n + 1;
          }
          return n;
        });
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault();
        setIdx((n) => {
          if (n > 0) {
            audioEngine.playSfx('click');
            return n - 1;
          }
          return n;
        });
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [showRecap, setShowRecap]);

  const slide = RECAP_SLIDES[idx] ?? RECAP_SLIDES[0];

  return (
    <AnimatePresence>
      {showRecap && slide && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.22 }}
          onClick={() => setShowRecap(false)}
          className="fixed inset-0 z-50 bg-black/85 backdrop-blur-md flex items-center justify-center p-6"
          role="dialog"
          aria-modal="true"
          aria-label="Previously on An Elmwood Trail"
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.96, y: 10 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.97, y: 6 }}
            transition={{ duration: 0.24, ease: 'easeOut' }}
            onClick={(e) => e.stopPropagation()}
            className="relative w-full max-w-4xl rounded-2xl overflow-hidden bg-[#0a1018] border border-slate-700/70 shadow-2xl"
          >
            <button
              type="button"
              onClick={() => setShowRecap(false)}
              className="absolute top-4 right-4 z-20 p-2 rounded-full bg-black/60 hover:bg-black/80 text-slate-200 cursor-pointer transition"
              aria-label="Close Recap"
            >
              <X className="w-5 h-5" />
            </button>

            <AnimatePresence mode="wait" initial={false}>
              <motion.div
                key={slide.id}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.22, ease: 'easeOut' }}
              >
                <div className="relative h-72 w-full overflow-hidden bg-[#060a10]">
                  {!imgFailed ? (
                    <img
                      src={slide.image}
                      alt={slide.title}
                      onError={() => setImgFailed(true)}
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <div className="w-full h-full bg-[radial-gradient(ellipse_at_center,rgba(245,158,11,0.14),#060a10_75%)]" />
                  )}
                  <div className="absolute inset-0 bg-gradient-to-t from-[#0a1018] via-[#0a1018]/35 to-transparent" />
                  <div className="absolute bottom-5 left-8 right-8">
                    <div className="text-[11px] font-bold uppercase tracking-[0.3em] text-amber-400">
                      {slide.episode} • {slide.date}
                    </div>
                    <h2 className="text-3xl font-serif-noir font-bold text-white mt-1 min-h-[2.25rem]">
                      {slide.title}
                    </h2>
                  </div>
                </div>

                <div className="p-8 space-y-3.5 min-h-[195px]">
                  {slide.lines.map((line, i) => (
                    <p key={i} className="text-slate-200/95 text-sm leading-relaxed">
                      {line}
                    </p>
                  ))}
                </div>
              </motion.div>
            </AnimatePresence>

            <div className="px-8 py-4 bg-slate-950/70 border-t border-slate-800 flex items-center justify-between gap-4">
              <div className="flex items-center gap-3">
                <div className="flex items-center gap-2">
                  {RECAP_SLIDES.map((s, i) => (
                    <button
                      type="button"
                      key={s.id}
                      onClick={() => {
                        audioEngine.playSfx('click');
                        setIdx(i);
                      }}
                      aria-label={`Slide ${i + 1}: ${s.title}`}
                      className={`h-2 rounded-full transition-all cursor-pointer ${
                        i === idx ? 'w-8 bg-amber-400' : 'w-2 bg-slate-700 hover:bg-slate-500'
                      }`}
                    />
                  ))}
                </div>
                <span className="hidden sm:inline text-[10px] uppercase tracking-widest text-slate-500">
                  ← / → Navigate • Esc Close
                </span>
              </div>

              <div className="flex items-center gap-3">
                <button
                  type="button"
                  disabled={idx === 0}
                  onClick={() => {
                    audioEngine.playSfx('click');
                    setIdx((n) => Math.max(0, n - 1));
                  }}
                  className="flex items-center gap-1.5 px-4 py-2 rounded-lg bg-slate-800 hover:bg-slate-700 disabled:opacity-35 disabled:cursor-not-allowed text-xs font-semibold text-slate-100 cursor-pointer transition"
                >
                  <ChevronLeft className="w-4 h-4" />
                  Previous
                </button>

                {idx < RECAP_SLIDES.length - 1 ? (
                  <button
                    type="button"
                    onClick={() => {
                      audioEngine.playSfx('click');
                      setIdx((n) => Math.min(RECAP_SLIDES.length - 1, n + 1));
                    }}
                    className="flex items-center gap-1.5 px-5 py-2 rounded-lg bg-amber-500 hover:bg-amber-400 text-xs font-bold text-slate-950 cursor-pointer transition"
                  >
                    Next
                    <ChevronRight className="w-4 h-4" />
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={() => {
                      setShowRecap(false);
                      if (screen === 'menu') startNewGame();
                    }}
                    className="px-5 py-2 rounded-lg bg-gradient-to-r from-amber-500 to-rose-500 hover:from-amber-400 hover:to-rose-400 text-xs font-bold text-white cursor-pointer transition"
                  >
                    Enter Episode 4
                  </button>
                )}
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};

