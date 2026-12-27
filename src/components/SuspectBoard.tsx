import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Pin, Sparkles, CheckCircle2, AlertCircle } from 'lucide-react';
import { BOARD_CONNECTIONS, EVIDENCE_ITEMS } from '../data/evidenceData';
import { useGameStore } from '../engine/store';
import { audioEngine } from '../engine/audioEngine';

export const SuspectBoard: React.FC = () => {
  const { unlockedEvidence, solvedConnections, tryBoardConnection } = useGameStore();
  const [selectedFirst, setSelectedFirst] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<{ ok: boolean; title: string; text: string } | null>(
    null
  );

  const pinnedItems = EVIDENCE_ITEMS.filter((e) => unlockedEvidence.includes(e.id));

  const handleCardClick = (evidenceId: string) => {
    if (!selectedFirst) {
      audioEngine.playSfx('click');
      setSelectedFirst(evidenceId);
      setFeedback(null);
      return;
    }
    if (selectedFirst === evidenceId) {
      setSelectedFirst(null);
      return;
    }
    const result = tryBoardConnection(selectedFirst, evidenceId);
    setFeedback(result);
    setSelectedFirst(null);
  };

  return (
    <div className="w-full h-full flex min-h-0 overflow-hidden">
      {/* Main Interactive Corkboard Canvas */}
      <div className="flex-1 relative corkboard-bg overflow-hidden">
        {/* Top Corkboard Banner */}
        <div className="absolute top-4 left-5 right-5 z-20 flex items-center justify-between pointer-events-none">
          <div className="px-4 py-2 rounded-xl bg-black/75 backdrop-blur border border-amber-500/35 pointer-events-auto">
            <div className="text-[10px] font-bold uppercase tracking-[0.28em] text-amber-400">
              Riverstone Case Board • Red-String Deduction
            </div>
            <div className="text-xs text-slate-200 mt-0.5">
              {selectedFirst
                ? 'Now click a second exhibit to stretch a red string and test the link.'
                : 'Click any two pinned exhibits to connect clues and unlock story breakthroughs.'}
            </div>
          </div>

          <div className="px-3.5 py-1.5 rounded-full bg-black/75 border border-rose-500/40 text-xs font-bold text-rose-300">
            Breakthroughs: {solvedConnections.length} / {BOARD_CONNECTIONS.length}
          </div>
        </div>

        {/* SVG Red String Layer */}
        <svg className="absolute inset-0 w-full h-full pointer-events-none z-10">
          {BOARD_CONNECTIONS.filter((c) => solvedConnections.includes(c.id)).map((conn) => {
            const from = EVIDENCE_ITEMS.find((e) => e.id === conn.fromId);
            const to = EVIDENCE_ITEMS.find((e) => e.id === conn.toId);
            if (!from || !to) return null;
            return (
              <g key={conn.id}>
                <line
                  x1={`${from.pinPosition.x + 8}%`}
                  y1={`${from.pinPosition.y + 8}%`}
                  x2={`${to.pinPosition.x + 8}%`}
                  y2={`${to.pinPosition.y + 8}%`}
                  stroke="rgba(225, 29, 72, 0.35)"
                  strokeWidth="7"
                  strokeLinecap="round"
                />
                <line
                  x1={`${from.pinPosition.x + 8}%`}
                  y1={`${from.pinPosition.y + 8}%`}
                  x2={`${to.pinPosition.x + 8}%`}
                  y2={`${to.pinPosition.y + 8}%`}
                  stroke="#fb7185"
                  strokeWidth="2.5"
                  strokeDasharray="6 4"
                  strokeLinecap="round"
                />
              </g>
            );
          })}
        </svg>

        {/* Pinned Evidence Polaroid Cards */}
        {pinnedItems.map((item) => {
          const isSelected = selectedFirst === item.id;
          const isSolved = BOARD_CONNECTIONS.some(
            (c) => solvedConnections.includes(c.id) && (c.fromId === item.id || c.toId === item.id)
          );
          return (
            <motion.button
              key={item.id}
              onClick={() => handleCardClick(item.id)}
              whileHover={{ scale: 1.04, zIndex: 30 }}
              style={{
                left: `${item.pinPosition.x}%`,
                top: `${item.pinPosition.y}%`,
              }}
              className={`absolute z-20 w-48 text-left rounded-xl p-2.5 bg-[#0e141f]/95 border-2 shadow-[0_14px_34px_rgba(0,0,0,0.72)] transition cursor-pointer ${
                isSelected
                  ? 'border-amber-400 ring-4 ring-amber-400/25'
                  : isSolved
                  ? 'border-rose-500/80'
                  : 'border-slate-700/80 hover:border-amber-400/70'
              }`}
            >
              <div className="flex justify-center -mt-4 mb-1.5">
                <span
                  className={`w-5 h-5 rounded-full flex items-center justify-center shadow ${
                    isSelected
                      ? 'bg-amber-400 text-slate-950'
                      : isSolved
                      ? 'bg-rose-500 text-white'
                      : 'bg-slate-600 text-slate-100'
                  }`}
                >
                  <Pin className="w-3 h-3" />
                </span>
              </div>
              {item.image && (
                <img
                  src={item.image}
                  alt={item.title}
                  className="w-full h-20 object-cover rounded-lg border border-slate-800 mb-2"
                />
              )}
              <div className="text-[11px] font-bold text-slate-100 leading-snug line-clamp-2">
                {item.title}
              </div>
              <div className="text-[10px] text-slate-400 truncate mt-0.5">{item.subtitle}</div>
            </motion.button>
          );
        })}
      </div>

      {/* Right Deductions Log */}
      <aside className="w-84 shrink-0 bg-[#090f18]/96 border-l border-slate-800 p-5 flex flex-col gap-4 overflow-y-auto">
        <div>
          <div className="text-[10px] font-bold uppercase tracking-[0.26em] text-rose-400">
            Case Deductions
          </div>
          <h3 className="text-lg font-serif-noir font-bold text-slate-100 mt-0.5">
            Connected Threads
          </h3>
        </div>

        {feedback && !feedback.ok && (
          <motion.div
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            className="p-3.5 rounded-xl border text-xs space-y-1 bg-rose-950/50 border-rose-500/40 text-rose-200"
          >
            <div className="font-bold flex items-center gap-1.5">
              <AlertCircle className="w-4 h-4 text-rose-400" />
              {feedback.title}
            </div>
            <p className="leading-relaxed opacity-90">{feedback.text}</p>
          </motion.div>
        )}

        <div className="space-y-3">
          {BOARD_CONNECTIONS.map((conn) => {
            const solved = solvedConnections.includes(conn.id);
            return (
              <div
                key={conn.id}
                className={`p-3.5 rounded-xl border text-xs space-y-1.5 ${
                  solved
                    ? 'bg-slate-900/90 border-rose-500/40 text-slate-200'
                    : 'bg-slate-950/60 border-slate-800/80 text-slate-500'
                }`}
              >
                <div className="flex items-center justify-between font-bold">
                  <span className={solved ? 'text-rose-300' : 'text-slate-500'}>
                    {solved ? conn.deductionTitle : `Act ${conn.act} Deduction — Unlinked`}
                  </span>
                  {solved && <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />}
                </div>
                <p className="leading-relaxed text-[11px]">
                  {solved
                    ? conn.deductionText
                    : 'Connect the matching pair of evidence exhibits on the board to prove this breakthrough.'}
                </p>
              </div>
            );
          })}
        </div>
      </aside>
    </div>
  );
};
