import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ChevronLeft, ChevronRight, X } from 'lucide-react';
import { RECAP_SLIDES } from '../data/recapData';
import { useGameStore } from '../engine/store';
import { audioEngine } from '../engine/audioEngine';

const CHAPTER_LABELS = ['Episode I', 'Episode II', 'Episode III', 'Tonight'];

const CHAPTER_THREADS: Record<string, string[]> = {
  'recap-1': [
    'Zoey Leonard vanished after a secluded party in Riverstone on Dec 23.',
    'Unknown threatened Adam with one name from his past: Victoria.',
    'DNA code 2X4L81 on a bloodied bicycle handlebar matched no one on file.',
  ],
  'recap-2': [
    'Vault8 divides Riverstone into White Roses (witnesses) and Black Roses (the guilty).',
    'Four hidden school magazines waited in Lily’s Elmwood Forest treehouse.',
    'Kevin traced coordinates to a windowless house and was left in a coma.',
  ],
  'recap-3': [
    'Valeria Alvarez hosted Vault8 and sent Zoey coordinates: 1.1 N, 52.2 W.',
    'Adam’s wife Amanda left with their son Jim as old ADA secrets resurfaced.',
    'An intruder calling himself “Max” stole Zoey’s bracelet and tracked its GPS.',
  ],
  'recap-4': [
    'The GPS beacon leads straight inside Kyle’s hillside estate.',
    'Lily stepped out of the treeline claiming she knows what happened to Zoey.',
    'Episode 4 begins in the rain outside Kyle’s iron gates.',
  ],
};

export const RecapModal: React.FC = () => {
  const { showRecap, setShowRecap, startNewGame, screen } = useGameStore();
  const [idx, setIdx] = useState(0);
  const [imgFailed, setImgFailed] = useState(false);

  // Reset to chapter 1 whenever the recap dossier opens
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
  const keyThreads = CHAPTER_THREADS[slide.id] ?? [];

  return (
    <AnimatePresence>
      {showRecap && slide && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.22 }}
          onClick={() => setShowRecap(false)}
          className="fixed inset-0 z-50 bg-black/85 backdrop-blur-sm flex items-center justify-center p-4 sm:p-6"
          role="dialog"
          aria-modal="true"
          aria-label="Previously on An Elmwood Trail"
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.97, y: 10 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.98, y: 6 }}
            transition={{ duration: 0.24, ease: 'easeOut' }}
            onClick={(e) => e.stopPropagation()}
            className="relative w-full max-w-4xl max-h-[90vh] rounded-sm overflow-hidden bg-[#141518] border border-[#EAE4D9]/15 shadow-[0_28px_80px_rgba(0,0,0,0.9)] flex flex-col"
          >
            {/* Top Editorial Chapter Strip */}
            <div className="px-6 py-3 bg-[#101114] border-b border-[#EAE4D9]/12 flex items-center justify-between gap-4 shrink-0">
              <div className="flex items-center gap-5 overflow-x-auto">
                <span className="font-typewriter text-[10px] uppercase tracking-[0.26em] text-[#6E685F] shrink-0 hidden sm:inline">
                  Previously on Elmwood
                </span>
                <div className="flex items-center gap-4">
                  {RECAP_SLIDES.map((s, i) => {
                    const active = i === idx;
                    return (
                      <button
                        key={s.id}
                        type="button"
                        onClick={() => {
                          audioEngine.playSfx('click');
                          setIdx(i);
                        }}
                        className={`pb-0.5 text-xs font-medium border-b transition cursor-pointer shrink-0 ${
                          active
                            ? 'border-[#B8935A] text-[#EAE4D9]'
                            : 'border-transparent text-[#6E685F] hover:text-[#A39B8F]'
                        }`}
                      >
                        {CHAPTER_LABELS[i] ?? `Part ${i + 1}`}
                      </button>
                    );
                  })}
                </div>
              </div>

              <button
                type="button"
                onClick={() => setShowRecap(false)}
                className="p-1.5 text-[#A39B8F] hover:text-[#EAE4D9] cursor-pointer transition shrink-0"
                aria-label="Close Recap"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Scrollable Story Plate & Narrative */}
            <div className="flex-1 overflow-y-auto">
              <AnimatePresence mode="wait" initial={false}>
                <motion.div
                  key={slide.id}
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.22, ease: 'easeOut' }}
                >
                  {/* Photographic Scene Plate */}
                  <div className="relative h-60 sm:h-68 w-full overflow-hidden bg-[#0B0C0E]">
                    {!imgFailed ? (
                      <img
                        src={slide.image}
                        alt={slide.title}
                        onError={() => setImgFailed(true)}
                        className="w-full h-full object-cover opacity-85"
                      />
                    ) : (
                      <div className="w-full h-full bg-[#111215]" />
                    )}
                    <div className="absolute inset-0 bg-gradient-to-t from-[#141518] via-[#141518]/45 to-black/25" />
                    <div className="absolute bottom-5 left-6 right-6 sm:left-8 sm:right-8">
                      <div className="font-typewriter text-[10px] uppercase tracking-[0.28em] text-[#B8935A]">
                        {slide.episode} · {slide.date}
                      </div>
                      <h2 className="text-2xl sm:text-3xl font-serif-noir font-bold text-[#EAE4D9] mt-1.5 leading-snug">
                        {slide.title}
                      </h2>
                    </div>
                  </div>

                  {/* Narrative Copy + Case Summary Note */}
                  <div className="px-6 sm:px-8 py-6 grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
                    <div className="lg:col-span-8 space-y-3.5">
                      {slide.lines.map((line, i) => (
                        <p
                          key={i}
                          className="text-[#EAE4D9]/90 text-sm sm:text-[15px] leading-relaxed"
                        >
                          {line}
                        </p>
                      ))}
                    </div>

                    {keyThreads.length > 0 && (
                      <aside className="lg:col-span-4 paper-surface rounded-sm border border-[#1F1B18]/20 p-4 space-y-2.5">
                        <div className="font-typewriter text-[10px] uppercase tracking-[0.2em] text-[#9B2C2C] border-b border-[#1F1B18]/15 pb-1.5">
                          Case File Summary
                        </div>
                        <ul className="space-y-2">
                          {keyThreads.map((note, i) => (
                            <li
                              key={i}
                              className="text-[11px] text-[#1F1B18] leading-relaxed pl-2.5 border-l border-[#9A7843]/60"
                            >
                              {note}
                            </li>
                          ))}
                        </ul>
                      </aside>
                    )}
                  </div>
                </motion.div>
              </AnimatePresence>
            </div>

            {/* Quiet Editorial Footer */}
            <div className="px-6 sm:px-8 py-4 bg-[#101114] border-t border-[#EAE4D9]/12 flex items-center justify-between gap-4 shrink-0">
              <div className="flex items-center gap-3">
                <span className="font-typewriter text-[10px] uppercase tracking-[0.22em] text-[#6E685F]">
                  Chapter 0{idx + 1} / 0{RECAP_SLIDES.length}
                </span>
                <span className="hidden sm:inline text-[11px] text-[#6E685F]">
                  · Arrow keys to turn pages
                </span>
              </div>

              <div className="flex items-center gap-2.5">
                <button
                  type="button"
                  disabled={idx === 0}
                  onClick={() => {
                    audioEngine.playSfx('click');
                    setIdx((n) => Math.max(0, n - 1));
                  }}
                  className="flex items-center gap-1.5 px-3.5 py-2 rounded-sm bg-[#1C1D21] hover:bg-[#23252A] border border-[#EAE4D9]/12 disabled:opacity-35 disabled:cursor-not-allowed text-xs font-medium text-[#EAE4D9] cursor-pointer transition"
                >
                  <ChevronLeft className="w-3.5 h-3.5" />
                  <span>Previous</span>
                </button>

                {idx < RECAP_SLIDES.length - 1 ? (
                  <button
                    type="button"
                    onClick={() => {
                      audioEngine.playSfx('click');
                      setIdx((n) => Math.min(RECAP_SLIDES.length - 1, n + 1));
                    }}
                    className="flex items-center gap-1.5 px-4 py-2 rounded-sm bg-[#23252A] hover:bg-[#B8935A]/20 border border-[#B8935A]/55 text-xs font-medium text-[#EAE4D9] cursor-pointer transition"
                  >
                    <span>Next Chapter</span>
                    <ChevronRight className="w-3.5 h-3.5 text-[#B8935A]" />
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={() => {
                      setShowRecap(false);
                      if (screen === 'menu') startNewGame();
                    }}
                    className="px-5 py-2 rounded-sm bg-[#7F1D1D] hover:bg-[#9B2C2C] border border-[#EAE4D9]/18 text-xs font-medium tracking-wide text-[#EAE4D9] cursor-pointer transition"
                  >
                    {screen === 'menu' ? 'Begin Episode 4' : 'Return to Case'}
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
