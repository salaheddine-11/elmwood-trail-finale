import React, { useCallback, useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import {
  Lock,
  Flame,
  ShieldCheck,
  AlertTriangle,
  X,
  Delete,
  CornerDownLeft,
  CheckCircle2,
  Circle,
  BookOpen,
  Radio,
  Flashlight,
  HeartHandshake,
} from 'lucide-react';
import { useGameStore } from '../engine/store';
import { audioEngine } from '../engine/audioEngine';
import { CinematicMedia } from './CinematicMedia';
import { ZOEY_DIARY_PAGES } from '../data/chatsData';
import { AUDIO_RECORDINGS } from '../data/callsData';

const KEYPAD_ROWS: Array<Array<string>> = [
  ['1', '2', '3'],
  ['4', '5', '6'],
  ['7', '8', '9'],
  ['CLR', '0', 'ENT'],
];

export const FinalConfrontationModal: React.FC = () => {
  const {
    showConfrontationModal,
    setShowConfrontationModal,
    flags,
    inspectedUvIds,
    solvedAudioClues,
    triggerEnding,
  } = useGameStore();

  const [step, setStep] = useState<'keypad' | 'standoff'>('keypad');
  const [code, setCode] = useState('');
  const [codeError, setCodeError] = useState('');

  // Reset modal state cleanly every time FinalConfrontationModal opens
  useEffect(() => {
    if (showConfrontationModal) {
      setStep('keypad');
      setCode('');
      setCodeError('');
    }
  }, [showConfrontationModal]);

  const submitCode = useCallback((candidate: string) => {
    if (candidate.trim() === '1012') {
      audioEngine.playSfx('unlock');
      setCodeError('');
      setStep('standoff');
    } else {
      audioEngine.playSfx('alert');
      setCodeError(
        'Override rejected — Clue: October 12 (the date Victoria Cooper drowned, also hidden in Amanda’s voicemail and the Treehouse Magazine UV mark).'
      );
    }
  }, []);

  const pressDigit = useCallback((digit: string) => {
    audioEngine.playDtmf(digit);
    setCodeError('');
    setCode((prev) => (prev.length >= 4 ? prev : prev + digit));
  }, []);

  const clearCode = useCallback(() => {
    audioEngine.playSfx('click');
    setCode('');
    setCodeError('');
  }, []);

  const backspaceCode = useCallback(() => {
    audioEngine.playSfx('click');
    setCodeError('');
    setCode((prev) => prev.slice(0, -1));
  }, []);

  // Keyboard support for tactile 0-9 keypad
  useEffect(() => {
    if (!showConfrontationModal || step !== 'keypad') return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key >= '0' && e.key <= '9') {
        e.preventDefault();
        pressDigit(e.key);
      } else if (e.key === 'Backspace') {
        e.preventDefault();
        backspaceCode();
      } else if (e.key === 'Delete') {
        e.preventDefault();
        clearCode();
      } else if (e.key === 'Enter') {
        e.preventDefault();
        submitCode(code);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [showConfrontationModal, step, code, pressDigit, backspaceCode, clearCode, submitCode]);

  if (!showConfrontationModal) return null;

  const hasAmanda = Boolean(flags.amanda_reconciled);
  const hasVictoriaUv = inspectedUvIds.includes('ev_victoria_file');
  const hasFullTruth = hasAmanda && hasVictoriaUv;

  const totalDiaryPages = ZOEY_DIARY_PAGES.length;
  const unlockedDiaryCount = ZOEY_DIARY_PAGES.filter(
    (p) => p.unlockFlag && Boolean(flags[p.unlockFlag])
  ).length;

  const totalAudioClues = AUDIO_RECORDINGS.filter((r) => Boolean(r.hasHiddenFrequency)).length;
  const foundAudioClues = solvedAudioClues.length;

  return (
    <div className="fixed inset-0 z-50 bg-[#0B0C0E]/92 backdrop-blur-sm flex items-center justify-center p-4 md:p-6">
      <motion.div
        initial={{ opacity: 0, scale: 0.97 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.28, ease: 'easeOut' }}
        className="w-full max-w-2xl max-h-[92vh] flex flex-col rounded-sm overflow-hidden bg-[#141518] border border-[#EAE4D9]/18 shadow-[0_32px_90px_rgba(0,0,0,0.88)] text-[#EAE4D9]"
      >
        {/* Noir Thriller Cinematic Banner */}
        <div className="relative h-28 w-full overflow-hidden shrink-0 border-b border-white/10 bg-[#151210]">
          <CinematicMedia
            videoKey="harbor_breach"
            posterSrc="./assets/images/scenes/bulkhead_door.jpg"
            fallbackSrc="./assets/images/scenes/harbor_pump.jpg"
            alt="Sublevel B Riveted Steel Bulkhead Door"
            className="w-full h-full relative overflow-hidden"
            imgClassName="brightness-[0.76] contrast-[1.06]"
            videoClassName="brightness-[0.76] contrast-[1.06]"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#141518] via-[#141518]/55 to-transparent" />
          <button
            type="button"
            onClick={() => {
              audioEngine.playSfx('click');
              setShowConfrontationModal(false);
            }}
            className="absolute top-3 right-3 p-2 rounded-sm bg-[#0B0C0E]/75 hover:bg-[#1C1D21] text-[#A39B8F] hover:text-[#EAE4D9] border border-white/12 cursor-pointer transition"
            aria-label="Close Confrontation"
          >
            <X className="w-4 h-4" />
          </button>
          <div className="absolute bottom-3 left-6 right-6">
            <div className="text-[10px] font-mono-terminal uppercase tracking-[0.28em] text-[#B8935A]">
              Act IV Climax · Sublevel B Beneath Pier 4
            </div>
            <h2 className="text-xl font-serif-noir font-semibold text-[#EAE4D9] mt-0.5">
              Face Brian Cooper
            </h2>
          </div>
        </div>

        {/* Scrollable Modal Body */}
        <div className="p-5 overflow-y-auto space-y-4">
          {step === 'keypad' ? (
            <div className="space-y-4">
              <div className="flex items-center justify-between gap-2 pb-2 border-b border-white/8">
                <div className="flex items-center gap-2 text-[#B8935A] text-[11px] font-mono-terminal uppercase tracking-[0.2em]">
                  <Lock className="w-3.5 h-3.5" />
                  Bulkhead Safe-Room Override
                </div>
                <span className="text-[10px] font-mono-terminal text-[#6E685F]">
                  4-DIGIT DATE (MMDD)
                </span>
              </div>

              <p className="text-sm text-[#EAE4D9] leading-relaxed">
                Zoey is knocking from behind the reinforced bulkhead. Above you on the iron catwalk,
                Brian Cooper’s voice carries over the turbine hum:
                <span className="font-serif-noir italic text-[#D9CEB2] block mt-2 pl-3 border-l-2 border-[#B8935A]/60">
                  “If you truly remember my sister, Adam—punch in the date you broke your oath.”
                </span>
              </p>

              {/* Weathered Industrial Brushed-Steel Keypad */}
              <div
                className="max-w-xs mx-auto rounded-sm p-4 border border-white/15 shadow-[inset_0_1px_0_rgba(255,255,255,0.06),0_18px_36px_rgba(0,0,0,0.75)] space-y-3.5"
                style={{
                  background: 'linear-gradient(180deg, #25272B 0%, #1A1B1E 50%, #141518 100%)',
                }}
              >
                {/* Recessed Physical Readout */}
                <div className="rounded-[2px] bg-[#0B0C0E] border border-[#2C2D32] px-3.5 py-2.5 flex items-center justify-between gap-2 shadow-[inset_0_3px_10px_rgba(0,0,0,0.9)]">
                  <div className="flex items-center gap-2">
                    <span
                      className="w-2 h-2 rounded-full shrink-0"
                      style={{
                        backgroundColor: codeError
                          ? '#9B2C2C'
                          : code.length === 4
                          ? '#C28B4E'
                          : '#4C4840',
                      }}
                    />
                    <span className="text-[9px] font-mono-terminal uppercase tracking-widest text-[#6E685F]">
                      BLK-04
                    </span>
                  </div>

                  <div className="flex items-center gap-1.5">
                    {[0, 1, 2, 3].map((slotIdx) => {
                      const char = code[slotIdx];
                      return (
                        <div
                          key={slotIdx}
                          className={`w-8 h-9 rounded-[2px] border font-mono-terminal text-base font-bold flex items-center justify-center ${
                            char
                              ? 'bg-[#17140F] border-[#B8935A]/55 text-[#D4A36A]'
                              : 'bg-[#101113] border-white/8 text-[#3E3C38]'
                          }`}
                        >
                          {char ?? '·'}
                        </div>
                      );
                    })}
                  </div>

                  <button
                    type="button"
                    onClick={backspaceCode}
                    disabled={code.length === 0}
                    className="p-1 text-[#A39B8F] hover:text-[#EAE4D9] disabled:opacity-30 cursor-pointer disabled:cursor-not-allowed transition"
                    title="Backspace"
                  >
                    <Delete className="w-4 h-4" />
                  </button>
                </div>

                {/* Tactile Brushed-Metal Keys */}
                <div className="grid grid-cols-3 gap-2">
                  {KEYPAD_ROWS.flat().map((keyLabel) => {
                    if (keyLabel === 'CLR') {
                      return (
                        <button
                          key="CLR"
                          type="button"
                          onClick={clearCode}
                          className="h-11 rounded-[2px] bg-[#261B1B] hover:bg-[#332222] active:translate-y-px border border-[#9B2C2C]/45 text-[#EAE4D9] font-mono-terminal text-xs tracking-wider transition cursor-pointer"
                        >
                          CLR
                        </button>
                      );
                    }
                    if (keyLabel === 'ENT') {
                      return (
                        <button
                          key="ENT"
                          type="button"
                          onClick={() => submitCode(code)}
                          className="h-11 rounded-[2px] bg-[#2C251B] hover:bg-[#3A3022] active:translate-y-px border border-[#B8935A]/65 text-[#EAE4D9] font-mono-terminal text-xs tracking-wider flex items-center justify-center gap-1 transition cursor-pointer"
                        >
                          <CornerDownLeft className="w-3.5 h-3.5 text-[#B8935A]" />
                          ENT
                        </button>
                      );
                    }
                    return (
                      <button
                        key={keyLabel}
                        type="button"
                        onClick={() => pressDigit(keyLabel)}
                        className="h-11 rounded-[2px] bg-[#23252A] hover:bg-[#2E3138] active:translate-y-px border border-white/12 text-[#EAE4D9] font-mono-terminal text-base font-semibold transition cursor-pointer shadow-[inset_0_1px_0_rgba(255,255,255,0.06)]"
                      >
                        {keyLabel}
                      </button>
                    );
                  })}
                </div>
              </div>

              {codeError && (
                <div className="p-3 rounded-[2px] bg-[#211515] border border-[#9B2C2C]/55 text-xs text-[#E8D5D5] flex items-start gap-2.5">
                  <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5 text-[#C25454]" />
                  <span>{codeError}</span>
                </div>
              )}
            </div>
          ) : (
            <div className="space-y-3.5">
              <p className="text-[13px] text-[#EAE4D9] leading-relaxed">
                The magnetic bolt snaps open—Zoey stands alive behind the reinforced glass. Brian
                descends to the wet concrete, thumb poised over the Vault8 broadcast switch:
              </p>

              <blockquote className="px-3.5 py-2.5 bg-[#1A1614] border-l-2 border-[#9B2C2C] font-serif-noir text-[13px] italic text-[#EAE4D9] leading-relaxed">
                “Kyle’s hit-and-run. Mr. Davis’s bribes. Maxwell’s murder cover-up. And your
                signature on Victoria’s file, Adam. Tell me what you’re going to do right now—and
                don’t lie to me like you did eleven years ago.”
              </blockquote>

              {/* Grounded Case Readiness Ledger */}
              <div className="space-y-1.5">
                <div className="text-[10px] font-mono-terminal uppercase tracking-[0.22em] text-[#A39B8F]">
                  Evidence &amp; Case Readiness
                </div>
                <div className="grid grid-cols-2 gap-1.5 text-[11px]">
                  <div
                    className={`px-2.5 py-1.5 rounded-[2px] border flex items-center justify-between gap-2 ${
                      hasAmanda
                        ? 'bg-[#18211A] border-[#6B8E6B]/45 text-[#EAE4D9]'
                        : 'bg-[#191A1E] border-white/8 text-[#6E685F]'
                    }`}
                  >
                    <span className="flex items-center gap-1.5 truncate">
                      <HeartHandshake className="w-3.5 h-3.5 shrink-0 text-[#B8935A]" />
                      Amanda Reconciled
                    </span>
                    {hasAmanda ? (
                      <CheckCircle2 className="w-3.5 h-3.5 text-[#88A88A] shrink-0" />
                    ) : (
                      <Circle className="w-3.5 h-3.5 text-[#524E48] shrink-0" />
                    )}
                  </div>

                  <div
                    className={`px-2.5 py-1.5 rounded-[2px] border flex items-center justify-between gap-2 ${
                      hasVictoriaUv
                        ? 'bg-[#18211A] border-[#6B8E6B]/45 text-[#EAE4D9]'
                        : 'bg-[#191A1E] border-white/8 text-[#6E685F]'
                    }`}
                  >
                    <span className="flex items-center gap-1.5 truncate">
                      <Flashlight className="w-3.5 h-3.5 shrink-0 text-[#B8935A]" />
                      Victoria UV Forgery
                    </span>
                    {hasVictoriaUv ? (
                      <CheckCircle2 className="w-3.5 h-3.5 text-[#88A88A] shrink-0" />
                    ) : (
                      <Circle className="w-3.5 h-3.5 text-[#524E48] shrink-0" />
                    )}
                  </div>

                  <div className="px-2.5 py-1.5 rounded-[2px] border bg-[#191A1E] border-white/8 text-[#EAE4D9] flex items-center justify-between gap-2">
                    <span className="flex items-center gap-1.5 truncate text-[#A39B8F]">
                      <BookOpen className="w-3.5 h-3.5 shrink-0 text-[#B8935A]" />
                      Zoey Diary Pages
                    </span>
                    <span className="font-mono-terminal text-[#EAE4D9] shrink-0">
                      {unlockedDiaryCount}/{totalDiaryPages}
                    </span>
                  </div>

                  <div className="px-2.5 py-1.5 rounded-[2px] border bg-[#191A1E] border-white/8 text-[#EAE4D9] flex items-center justify-between gap-2">
                    <span className="flex items-center gap-1.5 truncate text-[#A39B8F]">
                      <Radio className="w-3.5 h-3.5 shrink-0 text-[#B8935A]" />
                      Audio Clues
                    </span>
                    <span className="font-mono-terminal text-[#EAE4D9] shrink-0">
                      {foundAudioClues}/{totalAudioClues}
                    </span>
                  </div>
                </div>
              </div>

              {/* Three Stark Prestige Verdict Choices */}
              <div className="space-y-2 pt-2 border-t border-white/10">
                <button
                  type="button"
                  onClick={() => triggerEnding(hasFullTruth ? 'true_light' : 'ashes_vault8')}
                  className="w-full text-left px-3.5 py-2.5 rounded-[2px] bg-[#1C1D21] hover:bg-[#23252A] border border-white/12 border-l-2 border-l-[#B8935A] transition cursor-pointer group"
                >
                  <div className="flex items-center gap-2 text-[13px] font-serif-noir font-semibold text-[#EAE4D9] group-hover:text-[#F5F0E6]">
                    <ShieldCheck className="w-3.5 h-3.5 shrink-0 text-[#B8935A]" />
                    Expose Maxwell’s Forgery &amp; Own Your Past Honestly
                  </div>
                  <p className="text-[11px] text-[#A39B8F] mt-0.5 leading-snug">
                    Broadcast the full truth—Kyle, Maxwell, and your own 2012 signature—and ask
                    Brian to step into the dawn with you.{' '}
                    {!hasFullTruth && (
                      <span className="text-[#B8935A]">
                        (Requires Amanda Reconciled + Victoria UV Forgery for True Ending)
                      </span>
                    )}
                  </p>
                </button>

                <button
                  type="button"
                  onClick={() => triggerEnding('ashes_vault8')}
                  className="w-full text-left px-3.5 py-2.5 rounded-[2px] bg-[#1C1D21] hover:bg-[#23252A] border border-white/12 border-l-2 border-l-[#A39B8F] transition cursor-pointer"
                >
                  <div className="flex items-center gap-2 text-[13px] font-serif-noir font-semibold text-[#EAE4D9]">
                    <Flame className="w-3.5 h-3.5 shrink-0 text-[#A39B8F]" />
                    Grab Zoey &amp; Pull the Flood Alarm to Escape
                  </div>
                  <p className="text-[11px] text-[#A39B8F] mt-0.5 leading-snug">
                    Get Zoey out immediately before high tide floods Pier 4—letting Brian disappear
                    into the harbor fog.
                  </p>
                </button>

                <button
                  type="button"
                  onClick={() => triggerEnding('black_rose')}
                  className="w-full text-left px-3.5 py-2.5 rounded-[2px] bg-[#1B1516] hover:bg-[#241A1B] border border-white/10 border-l-2 border-l-[#9B2C2C] transition cursor-pointer"
                >
                  <div className="text-[13px] font-serif-noir font-semibold text-[#EAE4D9]">
                    Take the Full Fall Alone to Buy Zoey’s Freedom
                  </div>
                  <p className="text-[11px] text-[#A39B8F] mt-0.5 leading-snug">
                    Accept Brian’s Black Rose verdict on yourself so nobody in Riverstone can ever
                    touch Zoey or your family.
                  </p>
                </button>
              </div>
            </div>
          )}
        </div>
      </motion.div>
    </div>
  );
};
