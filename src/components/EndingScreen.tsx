import React, { useState } from 'react';
import { motion } from 'framer-motion';
import {
  RotateCcw,
  Home,
  Trophy,
  Clock,
  FileCheck,
  Search,
  Award,
  BookOpen,
  HeartHandshake,
} from 'lucide-react';
import { ENDINGS } from '../data/storyActs';
import { EVIDENCE_ITEMS } from '../data/evidenceData';
import { ZOEY_DIARY_PAGES } from '../data/chatsData';
import { AUDIO_RECORDINGS } from '../data/callsData';
import { useGameStore } from '../engine/store';
import { audioEngine } from '../engine/audioEngine';

interface DetectiveRankInfo {
  grade: 'S' | 'A' | 'B';
  title: string;
  score: number;
  ringClass: string;
  textClass: string;
  bgClass: string;
}

function computeDetectiveRank(params: {
  hasTrueEnding: boolean;
  endingsCount: number;
  uvCount: number;
  uvTotal: number;
  diaryCount: number;
  diaryTotal: number;
  audioCount: number;
  audioTotal: number;
  totalTrust: number;
}): DetectiveRankInfo {
  const {
    hasTrueEnding,
    endingsCount,
    uvCount,
    uvTotal,
    diaryCount,
    diaryTotal,
    audioCount,
    audioTotal,
    totalTrust,
  } = params;

  const endingPts = (hasTrueEnding ? 32 : 14) + Math.min(8, Math.max(0, endingsCount - 1) * 4);
  const uvPts = uvTotal > 0 ? Math.round((uvCount / uvTotal) * 22) : 0;
  const diaryPts = diaryTotal > 0 ? Math.round((diaryCount / diaryTotal) * 14) : 0;
  const audioPts = audioTotal > 0 ? Math.round((audioCount / audioTotal) * 12) : 0;
  const trustPts = Math.min(12, Math.max(0, totalTrust) * 2);

  const score = Math.min(100, endingPts + uvPts + diaryPts + audioPts + trustPts);

  if (score >= 80 && hasTrueEnding) {
    return {
      grade: 'S',
      title: 'Master Detective',
      score,
      ringClass: 'border-amber-400/80 shadow-[0_0_28px_rgba(245,158,11,0.35)]',
      textClass: 'text-amber-300',
      bgClass: 'bg-gradient-to-br from-amber-500/25 via-amber-950/60 to-slate-950',
    };
  }
  if (score >= 56) {
    return {
      grade: 'A',
      title: 'Senior Investigator',
      score,
      ringClass: 'border-teal-400/75 shadow-[0_0_24px_rgba(45,212,191,0.28)]',
      textClass: 'text-teal-300',
      bgClass: 'bg-gradient-to-br from-teal-500/20 via-slate-900/80 to-slate-950',
    };
  }
  return {
    grade: 'B',
    title: 'Field Detective',
    score,
    ringClass: 'border-slate-500/70 shadow-[0_0_18px_rgba(148,163,184,0.18)]',
    textClass: 'text-slate-200',
    bgClass: 'bg-gradient-to-br from-slate-700/25 via-slate-900/85 to-slate-950',
  };
}

export const EndingScreen: React.FC = () => {
  const {
    activeEnding,
    unlockedEndings,
    unlockedEvidence,
    inspectedUvIds,
    solvedAudioClues,
    flags,
    trust,
    playtimeSeconds,
    setScreen,
    setShowConfrontationModal,
  } = useGameStore();

  const [bgFailed, setBgFailed] = useState(false);

  const ending = ENDINGS[activeEnding ?? 'true_light'];
  const mins = Math.max(1, Math.round(playtimeSeconds / 60));

  const uvTotal = EVIDENCE_ITEMS.filter((e) => Boolean(e.uvSecret)).length;
  const diaryTotal = ZOEY_DIARY_PAGES.length;
  const diaryCount = ZOEY_DIARY_PAGES.filter(
    (p) => p.unlockFlag && Boolean(flags[p.unlockFlag])
  ).length;
  const audioTotal = AUDIO_RECORDINGS.filter((r) => Boolean(r.hasHiddenFrequency)).length;
  const audioCount = solvedAudioClues.length;
  const totalTrust = Object.values(trust).reduce((acc, val) => acc + Math.max(0, val), 0);
  const hasTrueEnding =
    activeEnding === 'true_light' || unlockedEndings.includes('true_light');

  const rank = computeDetectiveRank({
    hasTrueEnding,
    endingsCount: unlockedEndings.length,
    uvCount: inspectedUvIds.length,
    uvTotal,
    diaryCount,
    diaryTotal,
    audioCount,
    audioTotal,
    totalTrust,
  });

  return (
    <div className="relative w-full h-full overflow-y-auto flex flex-col px-6 py-8 noir-film-grain">
      {!bgFailed ? (
        <img
          src={ending.image}
          alt={ending.title}
          onError={() => setBgFailed(true)}
          className="fixed inset-0 w-full h-full object-cover select-none"
          draggable={false}
        />
      ) : (
        <div className="fixed inset-0 bg-[radial-gradient(ellipse_at_top,#172032_0%,#060a11_65%,#030509_100%)]" />
      )}
      <div className="fixed inset-0 bg-gradient-to-t from-[#05080f] via-[#070b14]/84 to-[#05080f]/62 pointer-events-none" />
      <div className="fixed inset-0 noir-vignette pointer-events-none" />

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.75 }}
        className="relative z-30 my-auto mx-auto max-w-3xl w-full rounded-3xl bg-[#090f19]/92 backdrop-blur-xl border border-slate-700/70 p-7 md:p-9 shadow-2xl space-y-6"
      >
        {/* Header with Ending Title & Detective Rank Seal */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-800 pb-5">
          <div className="space-y-1.5">
            <div
              className="text-xs font-bold uppercase tracking-[0.32em]"
              style={{ color: ending.accent }}
            >
              {ending.badge}
            </div>
            <h1 className="text-3xl md:text-4xl font-serif-noir font-bold text-white leading-tight">
              {ending.title}
            </h1>
            <p className="text-sm text-slate-300">{ending.subtitle}</p>
          </div>

          {/* Detective Rank Badge (S / A / B) */}
          <div
            className={`shrink-0 rounded-2xl border px-4 py-3 flex items-center gap-3.5 ${rank.bgClass} ${rank.ringClass}`}
          >
            <div className="w-12 h-12 rounded-xl bg-black/50 border border-white/10 flex items-center justify-center">
              <span className={`font-serif-noir text-3xl font-bold leading-none ${rank.textClass}`}>
                {rank.grade}
              </span>
            </div>
            <div>
              <div className="flex items-center gap-1 text-[10px] font-bold uppercase tracking-[0.22em] text-slate-400">
                <Award className={`w-3.5 h-3.5 ${rank.textClass}`} />
                Detective Rank
              </div>
              <div className={`text-sm font-bold ${rank.textClass}`}>{rank.title}</div>
              <div className="text-[10px] font-mono-terminal text-slate-400 mt-0.5">
                CASE SCORE: {rank.score} / 100
              </div>
            </div>
          </div>
        </div>

        {/* Narrative Epilogue */}
        <div className="space-y-3.5 text-sm text-slate-200 leading-relaxed">
          {ending.paragraphs.map((p, idx) => (
            <p key={idx}>{p}</p>
          ))}
        </div>

        {/* Riverstone Case Closed Dispatch */}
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

        {/* Forensic Depth & Investigation Stats */}
        <div className="grid grid-cols-2 sm:grid-cols-5 gap-2.5 text-center">
          <div className="p-3 rounded-xl bg-slate-900/80 border border-slate-800">
            <Trophy className="w-4 h-4 text-amber-400 mx-auto mb-1" />
            <div className="text-sm font-bold text-white">{unlockedEndings.length} / 3</div>
            <div className="text-[10px] uppercase tracking-wider text-slate-400">Endings</div>
          </div>

          <div className="p-3 rounded-xl bg-slate-900/80 border border-slate-800">
            <FileCheck className="w-4 h-4 text-violet-400 mx-auto mb-1" />
            <div className="text-sm font-bold text-white">
              {inspectedUvIds.length} / {uvTotal}
            </div>
            <div className="text-[10px] uppercase tracking-wider text-slate-400">UV Secrets</div>
          </div>

          <div className="p-3 rounded-xl bg-slate-900/80 border border-slate-800">
            <BookOpen className="w-4 h-4 text-teal-400 mx-auto mb-1" />
            <div className="text-sm font-bold text-white">
              {diaryCount}/{diaryTotal} • {audioCount}/{audioTotal}
            </div>
            <div className="text-[10px] uppercase tracking-wider text-slate-400">
              Diary & Audio
            </div>
          </div>

          <div className="p-3 rounded-xl bg-slate-900/80 border border-slate-800">
            <HeartHandshake className="w-4 h-4 text-emerald-400 mx-auto mb-1" />
            <div className="text-sm font-bold text-white">+{totalTrust}</div>
            <div className="text-[10px] uppercase tracking-wider text-slate-400">Ally Trust</div>
          </div>

          <div className="p-3 rounded-xl bg-slate-900/80 border border-slate-800 col-span-2 sm:col-span-1">
            <Clock className="w-4 h-4 text-rose-400 mx-auto mb-1" />
            <div className="text-sm font-bold text-white">{mins} min</div>
            <div className="text-[10px] uppercase tracking-wider text-slate-400">
              {unlockedEvidence.length} Exhibits
            </div>
          </div>
        </div>

        {/* Footer Actions */}
        <div className="flex flex-wrap items-center justify-between gap-2.5 pt-2">
          <div className="flex flex-wrap items-center gap-2.5">
            <button
              onClick={() => {
                audioEngine.playSfx('click');
                setShowConfrontationModal(false);
                setScreen('playing');
              }}
              className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-teal-500/15 hover:bg-teal-500/25 border border-teal-400/45 text-xs font-bold text-teal-200 cursor-pointer transition"
            >
              <Search className="w-4 h-4 text-teal-300" />
              Return to Investigation
            </button>

            <button
              onClick={() => {
                audioEngine.playSfx('click');
                setScreen('playing');
                setShowConfrontationModal(true);
              }}
              className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 border border-slate-700 text-xs font-bold text-slate-100 cursor-pointer transition"
            >
              <RotateCcw className="w-4 h-4 text-amber-400" />
              Replay Final Standoff
            </button>
          </div>

          <button
            onClick={() => {
              audioEngine.playSfx('click');
              setScreen('menu');
            }}
            className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-xs font-bold text-slate-950 cursor-pointer transition shadow-lg shadow-amber-950/30"
          >
            <Home className="w-4 h-4" />
            Main Menu
          </button>
        </div>
      </motion.div>
    </div>
  );
};
