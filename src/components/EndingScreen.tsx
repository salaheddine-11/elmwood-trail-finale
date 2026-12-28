import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { RotateCcw, Home, Search, ArrowRight } from 'lucide-react';
import { ENDINGS } from '../data/storyActs';
import { BOARD_CONNECTIONS, EVIDENCE_ITEMS } from '../data/evidenceData';
import { ZOEY_DIARY_PAGES } from '../data/chatsData';
import { AUDIO_RECORDINGS } from '../data/callsData';
import { useGameStore } from '../engine/store';
import { audioEngine } from '../engine/audioEngine';
import { CinematicMedia, hasCinematicVideo } from './CinematicMedia';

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

const DAWN_FALLBACK_IMAGE = './assets/images/scenes/epilogue_dawn.jpg';
const DARK_TRUTH_IMAGE = './assets/images/scenes/ending_dark_truth.jpg';

export const EndingScreen: React.FC = () => {
  const {
    activeEnding,
    unlockedEndings,
    unlockedEvidence,
    inspectedUvIds,
    solvedConnections,
    solvedAudioClues,
    flags,
    trust,
    playtimeSeconds,
    setScreen,
    setShowConfrontationModal,
    dlcCompleted,
    enterDlcCama,
  } = useGameStore();
  const [camaImgFailed, setCamaImgFailed] = useState(false);

  const resolvedEndingId = activeEnding ?? 'true_light';
  const ending = ENDINGS[resolvedEndingId];
  const isDarkOrBittersweet = resolvedEndingId !== 'true_light';

  const primaryImage = isDarkOrBittersweet ? DARK_TRUTH_IMAGE : DAWN_FALLBACK_IMAGE;
  const endingVideoKey = isDarkOrBittersweet ? 'ending_dark_truth' : 'epilogue_dawn';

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
    resolvedEndingId === 'true_light' || unlockedEndings.includes('true_light');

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

  const isBlackRose = resolvedEndingId === 'black_rose';
  const hasAmandaReconciled = Boolean(flags.amanda_reconciled || (trust.amanda || 0) >= 2);
  const hasVictoriaUv = inspectedUvIds.includes('ev_victoria_file');
  const lilyTrust = trust.lily || 0;
  const damonTrust = trust.damon || 0;

  const relationshipOutcomes = [
    {
      name: 'Lily',
      status: lilyTrust >= 2 ? 'Trusted Ally' : 'Guarded Partnership',
      detail:
        lilyTrust >= 2
          ? 'You lowered your guard outside Kyle’s gates and kept faith with her until Zoey walked out of Pier 4.'
          : 'You kept a detective’s distance at the gate, relying on hard proof over instinct to carry the night.',
      resolvedPositive: lilyTrust >= 2,
    },
    {
      name: 'Amanda',
      status: hasAmandaReconciled ? 'Reconciled' : 'Unspoken Distance',
      detail:
        hasAmandaReconciled
          ? 'You owned the silence around 2012 honestly—clearing the shadow that stood between your family.'
          : 'The weight of the old ADA case lingered unspoken between you as the harbor rain cleared.',
      resolvedPositive: hasAmandaReconciled,
    },
    {
      name: 'Max (Damon Reeves)',
      status: flags.damon_gave_map || damonTrust >= 1 ? 'Unmasked & Allied' : 'Shadowed Informant',
      detail:
        flags.damon_gave_map || damonTrust >= 1
          ? 'You saw past the burner alias, earned his harbor map, and pulled him back from Brian’s crosshairs.'
          : 'His hand in the trail remained only half-spoken beneath the Riverstone storm.',
      resolvedPositive: Boolean(flags.damon_gave_map || damonTrust >= 1),
    },
    {
      name: 'Brian Cooper',
      status:
        resolvedEndingId === 'true_light'
          ? 'Witness Honored'
          : resolvedEndingId === 'ashes_vault8'
            ? 'Lost to Harbor Fog'
            : 'Vow Exacted',
      detail:
        resolvedEndingId === 'true_light'
          ? 'Confronted with Victoria’s forged coroner sheet and your own confession, he lowered the kill-switch.'
          : resolvedEndingId === 'ashes_vault8'
            ? 'Vault8 burned before sirens reached Pier 4—leaving a single white rose on your desk.'
            : 'You paid the 2012 promise with your own name so Zoey could walk into the dawn.',
      resolvedPositive: resolvedEndingId === 'true_light',
    },
  ];

  return (
    <div className="relative w-full h-full overflow-y-auto flex flex-col px-6 py-9 noir-film-grain text-[#EAE4D9] bg-[#0B0C0E]">
      {/* Full-Bleed Dawn / Dark Truth Epilogue Painting or Optional Living Veo Loop */}
      <CinematicMedia
        videoKey={endingVideoKey}
        posterSrc={primaryImage}
        fallbackSrc={DAWN_FALLBACK_IMAGE}
        alt={ending.title}
        className="fixed inset-0 w-full h-full select-none overflow-hidden bg-[#0B0C0E]"
        imgClassName={`brightness-[0.52] saturate-[0.88] ${
          hasCinematicVideo(endingVideoKey) ? '' : 'ken-burns-drift'
        }`}
        videoClassName="brightness-[0.54] saturate-[0.9]"
      />
      <div className="fixed inset-0 bg-gradient-to-t from-[#0B0C0E] via-[#0B0C0E]/78 to-[#0B0C0E]/50 pointer-events-none" />
      <div className="fixed inset-0 noir-vignette pointer-events-none" />

      {/* Prestige Editorial Film Epilogue */}
      <motion.div
        initial={{ opacity: 0, y: 18 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.7, ease: 'easeOut' }}
        className="relative z-30 my-auto mx-auto max-w-3xl w-full bg-[#0B0C0E]/78 backdrop-blur-md border border-white/10 px-7 py-8 md:px-10 md:py-9 shadow-[0_32px_90px_rgba(0,0,0,0.82)] space-y-6"
      >
        {/* Chapter Closing Header + Quiet Stamped Rank */}
        <header className="flex flex-col sm:flex-row sm:items-end justify-between gap-5 pb-5 border-b border-white/12">
          <div className="space-y-1.5">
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
        <div className="space-y-3.5 font-serif-noir text-[14.5px] text-[#E5DFD3] leading-[1.75]">
          {ending.paragraphs.map((p, idx) => (
            <p key={idx}>{p}</p>
          ))}
        </div>

        {/* Riverstone Morning After Dispatch */}
        <div className="pt-4 border-t border-white/10 space-y-2">
          <div className="text-[10px] font-mono-terminal uppercase tracking-[0.28em] text-[#B8935A]">
            Epilogue — Riverstone Case Closed
          </div>
          <div className="space-y-1.5">
            {ending.epilogueLines.map((line, i) => (
              <p key={i} className="text-xs text-[#BFB8AC] leading-relaxed pl-3 border-l border-white/15">
                {line}
              </p>
            ))}
          </div>
        </div>

        {/* Reflective "Choices That Shaped Riverstone" Summary Card */}
        <section className="rounded-[2px] bg-[#141518]/85 border border-white/10 p-5 space-y-4">
          <div className="flex flex-wrap items-baseline justify-between gap-2 pb-2.5 border-b border-white/10">
            <div>
              <div className="text-[10px] font-mono-terminal uppercase tracking-[0.26em] text-[#B8935A]">
                Case Reflection
              </div>
              <h2 className="font-serif-noir text-base font-semibold text-[#EAE4D9] mt-0.5">
                Choices That Shaped Riverstone
              </h2>
            </div>
            <span className="text-[10px] font-mono-terminal uppercase tracking-[0.18em] text-[#6E685F]">
              {solvedConnections.length}/{BOARD_CONNECTIONS.length} Deductions ·{' '}
              {hasVictoriaUv ? '2012 UV Uncovered' : '2012 UV Sealed'}
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            {relationshipOutcomes.map((rel) => (
              <div
                key={rel.name}
                className="rounded-[2px] bg-[#111215]/90 border border-white/[0.07] border-l-2 px-3.5 py-2.5 space-y-1"
                style={{
                  borderLeftColor: rel.resolvedPositive ? '#B8935A' : '#6E685F',
                }}
              >
                <div className="flex items-baseline justify-between gap-2">
                  <span className="font-serif-noir text-xs font-semibold text-[#EAE4D9]">
                    {rel.name}
                  </span>
                  <span
                    className={`text-[9.5px] font-mono-terminal uppercase tracking-[0.16em] ${
                      rel.resolvedPositive ? 'text-[#B8935A]' : 'text-[#A39B8F]'
                    }`}
                  >
                    {rel.status}
                  </span>
                </div>
                <p className="text-[11px] text-[#A39B8F] leading-relaxed">{rel.detail}</p>
              </div>
            ))}
          </div>

          <div className="pt-2.5 border-t border-white/[0.08] flex flex-wrap items-center justify-between gap-x-4 gap-y-1 text-[10.5px] font-mono-terminal text-[#A39B8F]">
            <span>
              Corkboard Links:{' '}
              <strong className="text-[#EAE4D9] font-normal">
                {solvedConnections.length}/{BOARD_CONNECTIONS.length}
              </strong>
            </span>
            <span>
              Victoria’s Coroner Sheet:{' '}
              <strong className="text-[#EAE4D9] font-normal">
                {hasVictoriaUv ? 'Exposed via 365nm UV' : 'Uninspected'}
              </strong>
            </span>
            <span>
              1.8 kHz Audio Trace:{' '}
              <strong className="text-[#EAE4D9] font-normal">
                {audioCount > 0 ? 'Isolated' : 'Not Isolated'}
              </strong>
            </span>
          </div>
        </section>

        {/* Quiet Case Ledger Stats Strip */}
        <div className="grid grid-cols-2 sm:grid-cols-5 gap-3 py-3.5 border-y border-white/10 text-left">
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

        {/* Grounded Bonus Case #05 Invitation Strip (Starring Cama) */}
        <section className="rounded-[2px] bg-[#141518]/92 border border-white/10 border-l-2 border-l-[#B8935A] p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center gap-4 min-w-0">
            <div className="w-14 h-14 shrink-0 rounded-[2px] overflow-hidden border border-[#B8935A]/45 bg-[#0E0F11]">
              {!camaImgFailed ? (
                <img
                  src="./assets/images/portraits/cama.jpg"
                  alt="Cama the black cat"
                  onError={() => setCamaImgFailed(true)}
                  className="w-full h-full object-cover"
                />
              ) : (
                <div className="w-full h-full flex items-center justify-center font-serif-noir text-lg text-[#B8935A]">
                  C
                </div>
              )}
            </div>
            <div className="min-w-0 space-y-1">
              <div className="flex items-center gap-2 text-[10px] font-mono-terminal uppercase tracking-[0.24em] text-[#B8935A]">
                <span>Bonus Case #05 · Starring Cama</span>
                {dlcCompleted && (
                  <span className="text-[#A39B8F]">· Completed</span>
                )}
              </div>
              <h3 className="font-serif-noir text-base font-semibold text-[#EAE4D9] leading-snug">
                The Midnight Whisker
              </h3>
              <p className="text-xs text-[#A39B8F] leading-relaxed">
                High above Riverstone Harbor, one final wax-sealed keepsake has slipped beneath an
                attic door — and a black cat with amber-green eyes is already on the trail.
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => {
              audioEngine.playSfx('click');
              enterDlcCama();
            }}
            className="shrink-0 flex items-center justify-center gap-2 px-4 py-2.5 rounded-[2px] bg-[#241E16] hover:bg-[#2F271C] border border-[#B8935A]/60 text-[#EAE4D9] font-mono-terminal text-[11px] uppercase tracking-[0.18em] transition cursor-pointer"
          >
            <span>{dlcCompleted ? 'Replay Bonus Case' : 'Play Bonus Case'}</span>
            <ArrowRight className="w-3.5 h-3.5 text-[#B8935A]" />
          </button>
        </section>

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

