import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { RotateCcw, Home, Search } from 'lucide-react';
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
    return { grade: 'S', title: 'Master Detective', score };
  }
  if (score >= 56) {
    return { grade: 'A', title: 'Senior Investigator', score };
  }
  return { grade: 'B', title: 'Field Detective', score };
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

  const isBlackRose = activeEnding === 'black_rose';

  return (
    <div className="relative w-full h-full overflow-y-auto flex flex-col px-6 py-10 noir-film-grain text-[#EAE4D9] bg-[#0B0C0E]">
      {/* Full-Bleed Dawn / Epilogue Painting */}
      {!bgFailed ? (
        <img
          src={ending.image}
          alt={ending.title}
          onError={() => setBgFailed(true)}
          className="fixed inset-0 w-full h-full object-cover select-none brightness-[0.52] saturate-[0.88]"
          draggable={false}
        />
      ) : (
        <div className="fixed inset-0 bg-[#0B0C0E]" />
      )}
      <div className="fixed inset-0 bg-gradient-to-t from-[#0B0C0E] via-[#0B0C0E]/78 to-[#0B0C0E]/50 pointer-events-none" />
      <div className="fixed inset-0 noir-vignette pointer-events-none" />

      {/* Prestige Editorial Film Epilogue */}
      <motion.div
        initial={{ opacity: 0, y: 18 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.7, ease: 'easeOut' }}
        className="relative z-30 my-auto mx-auto max-w-3xl w-full bg-[#0B0C0E]/72 backdrop-blur-md border border-white/10 px-8 py-9 md:px-11 md:py-10 shadow-[0_32px_90px_rgba(0,0,0,0.8)] space-y-7"
      >
        {/* Chapter Closing Header + Quiet Stamped Rank */}
        <header className="flex flex-col sm:flex-row sm:items-end justify-between gap-5 pb-6 border-b border-white/12">
          <div className="space-y-2">
            <div
              className={`text-[10px] font-mono-terminal uppercase tracking-[0.32em] ${
                isBlackRose ? 'text-[#C25454]' : 'text-[#B8935A]'
              }`}
            >
              An Elmwood Trail · Episode IV · {ending.badge}
            </div>
            <h1 className="text-3xl md:text-4xl font-serif-noir font-semibold text-[#EAE4D9] tracking-tight leading-tight">
              {ending.title}
            </h1>
            <p className="font-serif-noir italic text-sm text-[#A39B8F]">{ending.subtitle}</p>
          </div>

          {/* Grounded Brass Case Seal */}
          <div className="shrink-0 flex items-center gap-3.5 pl-4 border-l border-[#B8935A]/35">
            <div className="w-11 h-11 rounded-[2px] border border-[#B8935A]/60 bg-[#141518] flex items-center justify-center">
              <span className="font-serif-noir text-2xl font-semibold text-[#B8935A] leading-none">
                {rank.grade}
              </span>
            </div>
            <div>
              <div className="text-[10px] font-mono-terminal uppercase tracking-[0.22em] text-[#A39B8F]">
                Case Rating
              </div>
              <div className="text-sm font-serif-noir text-[#EAE4D9]">{rank.title}</div>
              <div className="text-[10px] font-mono-terminal text-[#6E685F]">
                Score {rank.score} / 100
              </div>
            </div>
          </div>
        </header>

        {/* Narrative Epilogue Prose */}
        <div className="space-y-4 font-serif-noir text-[15px] text-[#E5DFD3] leading-[1.78]">
          {ending.paragraphs.map((p, idx) => (
            <p key={idx}>{p}</p>
          ))}
        </div>

        {/* Riverstone Morning After Dispatch */}
        <div className="pt-5 border-t border-white/10 space-y-2.5">
          <div className="text-[10px] font-mono-terminal uppercase tracking-[0.28em] text-[#B8935A]">
            Epilogue — Riverstone Case Closed
          </div>
          <div className="space-y-2">
            {ending.epilogueLines.map((line, i) => (
              <p key={i} className="text-xs text-[#BFB8AC] leading-relaxed pl-3 border-l border-white/15">
                {line}
              </p>
            ))}
          </div>
        </div>

        {/* Quiet Case Ledger Stats Strip */}
        <div className="grid grid-cols-2 sm:grid-cols-5 gap-3 py-4 border-y border-white/10 text-left">
          <div>
            <div className="text-[10px] font-mono-terminal uppercase tracking-wider text-[#6E685F]">
              Endings
            </div>
            <div className="text-sm font-mono-terminal text-[#EAE4D9] mt-0.5">
              {unlockedEndings.length} / 3
            </div>
          </div>
          <div>
            <div className="text-[10px] font-mono-terminal uppercase tracking-wider text-[#6E685F]">
              UV Traces
            </div>
            <div className="text-sm font-mono-terminal text-[#EAE4D9] mt-0.5">
              {inspectedUvIds.length} / {uvTotal}
            </div>
          </div>
          <div>
            <div className="text-[10px] font-mono-terminal uppercase tracking-wider text-[#6E685F]">
              Diary · Audio
            </div>
            <div className="text-sm font-mono-terminal text-[#EAE4D9] mt-0.5">
              {diaryCount}/{diaryTotal} · {audioCount}/{audioTotal}
            </div>
          </div>
          <div>
            <div className="text-[10px] font-mono-terminal uppercase tracking-wider text-[#6E685F]">
              Ally Trust
            </div>
            <div className="text-sm font-mono-terminal text-[#EAE4D9] mt-0.5">+{totalTrust}</div>
          </div>
          <div>
            <div className="text-[10px] font-mono-terminal uppercase tracking-wider text-[#6E685F]">
              Time · Exhibits
            </div>
            <div className="text-sm font-mono-terminal text-[#EAE4D9] mt-0.5">
              {mins}m · {unlockedEvidence.length}
            </div>
          </div>
        </div>

        {/* Clean Borderless Editorial Footer Actions */}
        <footer className="flex flex-wrap items-center justify-between gap-4 pt-1">
          <div className="flex flex-wrap items-center gap-6">
            <button
              type="button"
              onClick={() => {
                audioEngine.playSfx('click');
                setShowConfrontationModal(false);
                setScreen('playing');
              }}
              className="group flex items-center gap-2 py-1 pl-3 border-l-2 border-transparent hover:border-[#B8935A] text-xs font-mono-terminal uppercase tracking-[0.18em] text-[#A39B8F] hover:text-[#EAE4D9] transition cursor-pointer"
            >
              <Search className="w-3.5 h-3.5 text-[#B8935A]" />
              Return to Investigation
            </button>

            <button
              type="button"
              onClick={() => {
                audioEngine.playSfx('click');
                setScreen('playing');
                setShowConfrontationModal(true);
              }}
              className="group flex items-center gap-2 py-1 pl-3 border-l-2 border-transparent hover:border-[#B8935A] text-xs font-mono-terminal uppercase tracking-[0.18em] text-[#A39B8F] hover:text-[#EAE4D9] transition cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5 text-[#B8935A]" />
              Replay Standoff
            </button>
          </div>

          <button
            type="button"
            onClick={() => {
              audioEngine.playSfx('click');
              setScreen('menu');
            }}
            className="flex items-center gap-2 py-1 pl-3 border-l-2 border-[#B8935A] text-xs font-mono-terminal uppercase tracking-[0.2em] text-[#EAE4D9] hover:text-[#F5EFE4] transition cursor-pointer"
          >
            <Home className="w-3.5 h-3.5 text-[#B8935A]" />
            Return to Menu
          </button>
        </footer>
      </motion.div>
    </div>
  );
};
