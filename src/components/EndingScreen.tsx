import React from 'react';
import { motion } from 'framer-motion';
import { RotateCcw, Home, Trophy, Clock, FileCheck } from 'lucide-react';
import { ENDINGS } from '../data/storyActs';
import { useGameStore } from '../engine/store';

export const EndingScreen: React.FC = () => {
  const {
    activeEnding,
    unlockedEndings,
    unlockedEvidence,
    inspectedUvIds,
    playtimeSeconds,
    setScreen,
    setShowConfrontationModal,
  } = useGameStore();

  const ending = ENDINGS[activeEnding ?? 'true_light'];
  const mins = Math.max(1, Math.round(playtimeSeconds / 60));

  return (
    <div className="relative w-full h-full overflow-y-auto flex items-center justify-center p-8">
      <img
        src={ending.image}
        alt={ending.title}
        className="fixed inset-0 w-full h-full object-cover"
      />
      <div className="fixed inset-0 bg-gradient-to-t from-[#05080f] via-[#070b14]/82 to-[#05080f]/60" />

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.9 }}
        className="relative z-30 max-w-3xl w-full rounded-3xl bg-[#090f19]/92 backdrop-blur-xl border border-slate-700/70 p-9 shadow-2xl space-y-6"
      >
        <div className="space-y-1.5 border-b border-slate-800 pb-5">
          <div
            className="text-xs font-bold uppercase tracking-[0.32em]"
            style={{ color: ending.accent }}
          >
            {ending.badge}
          </div>
          <h1 className="text-4xl font-serif-noir font-bold text-white">{ending.title}</h1>
          <p className="text-sm text-slate-300">{ending.subtitle}</p>
        </div>

        <div className="space-y-3.5 text-sm text-slate-200 leading-relaxed">
          {ending.paragraphs.map((p, idx) => (
            <p key={idx}>{p}</p>
          ))}
        </div>

        <div className="rounded-2xl bg-slate-950/75 border border-amber-500/25 p-5 space-y-2">
          <div className="text-[11px] font-bold uppercase tracking-[0.26em] text-amber-400">
            Epilogue — Riverstone Case Closed
          </div>
          {ending.epilogueLines.map((line, i) => (
            <p key={i} className="text-xs text-slate-300 leading-relaxed">
              • {line}
            </p>
          ))}
        </div>

        {/* Investigation Summary Stats */}
        <div className="grid grid-cols-3 gap-3 text-center">
          <div className="p-3 rounded-xl bg-slate-900/80 border border-slate-800">
            <Trophy className="w-4 h-4 text-amber-400 mx-auto mb-1" />
            <div className="text-sm font-bold text-white">{unlockedEndings.length} / 3</div>
            <div className="text-[10px] uppercase tracking-wider text-slate-400">
              Endings Unlocked
            </div>
          </div>
          <div className="p-3 rounded-xl bg-slate-900/80 border border-slate-800">
            <FileCheck className="w-4 h-4 text-teal-400 mx-auto mb-1" />
            <div className="text-sm font-bold text-white">
              {unlockedEvidence.length} Clues • {inspectedUvIds.length} UV
            </div>
            <div className="text-[10px] uppercase tracking-wider text-slate-400">
              Forensic Depth
            </div>
          </div>
          <div className="p-3 rounded-xl bg-slate-900/80 border border-slate-800">
            <Clock className="w-4 h-4 text-rose-400 mx-auto mb-1" />
            <div className="text-sm font-bold text-white">{mins} min</div>
            <div className="text-[10px] uppercase tracking-wider text-slate-400">Case Time</div>
          </div>
        </div>

        <div className="flex items-center justify-between gap-3 pt-2">
          <button
            onClick={() => {
              setScreen('playing');
              setShowConfrontationModal(true);
            }}
            className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-xs font-bold text-slate-100 cursor-pointer"
          >
            <RotateCcw className="w-4 h-4 text-amber-400" />
            Replay Final Standoff
          </button>

          <button
            onClick={() => setScreen('menu')}
            className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-xs font-bold text-slate-950 cursor-pointer"
          >
            <Home className="w-4 h-4" />
            Return to Main Menu
          </button>
        </div>
      </motion.div>
    </div>
  );
};
