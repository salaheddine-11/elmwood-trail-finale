import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ChevronLeft, ChevronRight, X } from 'lucide-react';
import { RECAP_SLIDES } from '../data/recapData';
import { useGameStore } from '../engine/store';
import { audioEngine } from '../engine/audioEngine';

export const RecapModal: React.FC = () => {
  const { showRecap, setShowRecap, startNewGame, screen } = useGameStore();
  const [idx, setIdx] = useState(0);

  if (!showRecap) return null;
  const slide = RECAP_SLIDES[idx];

  return (
    <div className="fixed inset-0 z-50 bg-black/85 backdrop-blur-md flex items-center justify-center p-6">
      <motion.div
        initial={{ opacity: 0, scale: 0.96 }}
        animate={{ opacity: 1, scale: 1 }}
        className="relative w-full max-w-4xl rounded-2xl overflow-hidden bg-[#0a1018] border border-slate-700/70 shadow-2xl"
      >
        <button
          onClick={() => setShowRecap(false)}
          className="absolute top-4 right-4 z-20 p-2 rounded-full bg-black/60 hover:bg-black/80 text-slate-200 cursor-pointer"
        >
          <X className="w-5 h-5" />
        </button>

        <AnimatePresence mode="wait">
          <motion.div
            key={slide.id}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.35 }}
          >
            <div className="relative h-72 w-full overflow-hidden">
              <img
                src={slide.image}
                alt={slide.title}
                className="w-full h-full object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#0a1018] via-[#0a1018]/35 to-transparent" />
              <div className="absolute bottom-5 left-8 right-8">
                <div className="text-[11px] font-bold uppercase tracking-[0.3em] text-amber-400">
                  {slide.episode} • {slide.date}
                </div>
                <h2 className="text-3xl font-serif-noir font-bold text-white mt-1">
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

        <div className="px-8 py-4 bg-slate-950/70 border-t border-slate-800 flex items-center justify-between">
          <div className="flex items-center gap-2">
            {RECAP_SLIDES.map((s, i) => (
              <button
                key={s.id}
                onClick={() => setIdx(i)}
                className={`h-2 rounded-full transition-all cursor-pointer ${
                  i === idx ? 'w-8 bg-amber-400' : 'w-2 bg-slate-700 hover:bg-slate-500'
                }`}
              />
            ))}
          </div>

          <div className="flex items-center gap-3">
            <button
              disabled={idx === 0}
              onClick={() => {
                audioEngine.playSfx('click');
                setIdx((n) => Math.max(0, n - 1));
              }}
              className="flex items-center gap-1.5 px-4 py-2 rounded-lg bg-slate-800 hover:bg-slate-700 disabled:opacity-35 text-xs font-semibold text-slate-100 cursor-pointer"
            >
              <ChevronLeft className="w-4 h-4" />
              Previous
            </button>

            {idx < RECAP_SLIDES.length - 1 ? (
              <button
                onClick={() => {
                  audioEngine.playSfx('click');
                  setIdx((n) => n + 1);
                }}
                className="flex items-center gap-1.5 px-5 py-2 rounded-lg bg-amber-500 hover:bg-amber-400 text-xs font-bold text-slate-950 cursor-pointer"
              >
                Next
                <ChevronRight className="w-4 h-4" />
              </button>
            ) : (
              <button
                onClick={() => {
                  setShowRecap(false);
                  if (screen === 'menu') startNewGame();
                }}
                className="px-5 py-2 rounded-lg bg-gradient-to-r from-amber-500 to-rose-500 hover:from-amber-400 hover:to-rose-400 text-xs font-bold text-white cursor-pointer"
              >
                Enter Episode 4
              </button>
            )}
          </div>
        </div>
      </motion.div>
    </div>
  );
};
