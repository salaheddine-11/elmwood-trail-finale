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
  Sparkles,
  HeartHandshake,
} from 'lucide-react';
import { useGameStore } from '../engine/store';
import { audioEngine } from '../engine/audioEngine';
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
  const [bannerImgFailed, setBannerImgFailed] = useState(false);

  // Reset modal state cleanly every time FinalConfrontationModal opens
  useEffect(() => {
    if (showConfrontationModal) {
      setStep('keypad');
      setCode('');
      setCodeError('');
      setBannerImgFailed(false);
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
        'OVERRIDE REJECTED — Clue: October 12 (the date Victoria Cooper drowned — also hidden in Amanda’s voicemail & the Treehouse Magazine UV mark).'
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
    <div className="fixed inset-0 z-50 bg-black/88 backdrop-blur-md flex items-center justify-center p-4 md:p-6">
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        className="w-full max-w-2xl max-h-[92vh] flex flex-col rounded-2xl overflow-hidden bg-[#0a0f18] border border-rose-500/45 shadow-[0_0_65px_rgba(225,29,72,0.3)]"
      >
        {/* Cinematic Top Banner */}
        <div className="relative h-36 md:h-40 w-full overflow-hidden shrink-0">
          {!bannerImgFailed ? (
            <img
              src="./assets/images/scenes/harbor_pump.jpg"
              alt="Harbor Pump Station Standoff"
              onError={() => setBannerImgFailed(true)}
              className="w-full h-full object-cover"
            />
          ) : (
            <div className="w-full h-full bg-gradient-to-br from-rose-950/80 via-[#0a0f18] to-slate-950" />
          )}
          <div className="absolute inset-0 bg-gradient-to-t from-[#0a0f18] via-[#0a0f18]/50 to-transparent" />
          <button
            onClick={() => {
              audioEngine.playSfx('click');
              setShowConfrontationModal(false);
            }}
            className="absolute top-3 right-3 p-2 rounded-full bg-black/65 text-slate-200 hover:bg-black/85 border border-slate-700/60 cursor-pointer transition"
            aria-label="Close Confrontation"
          >
            <X className="w-4 h-4" />
          </button>
          <div className="absolute bottom-3.5 left-6">
            <div className="text-[10px] font-bold uppercase tracking-[0.3em] text-rose-400">
              ACT IV CLIMAX • SUBLEVEL B BENEATH PIER 4
            </div>
            <h2 className="text-2xl font-serif-noir font-bold text-white drop-shadow">
              Face Brian Cooper
            </h2>
          </div>
        </div>

        {/* Scrollable Modal Body */}
        <div className="p-6 overflow-y-auto space-y-5">
          {step === 'keypad' ? (
            <div className="space-y-4">
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2 text-amber-300 text-xs font-bold uppercase tracking-wider">
                  <Lock className="w-4 h-4" />
                  Steel Safe-Room Door Override
                </div>
                <span className="text-[10px] font-mono-terminal text-slate-500">
                  TYPE OR TAP 4-DIGIT DATE (MMDD)
                </span>
              </div>

              <p className="text-sm text-slate-200 leading-relaxed">
                Zoey is knocking from behind the reinforced bulkhead. Above you on the catwalk,
                Brian Cooper’s voice echoes over the turbine hum:
                <span className="italic text-amber-200 block mt-1.5">
                  "If you truly remember my sister, Adam—punch in the date you broke your oath."
                </span>
              </p>

              {/* Tactile 0–9 Brushed Steel Keypad */}
              <div className="max-w-sm mx-auto rounded-2xl p-4 bg-gradient-to-b from-[#161e2b] to-[#0c1119] border border-slate-700/80 shadow-[inset_0_1px_0_rgba(255,255,255,0.08),0_16px_40px_rgba(0,0,0,0.65)] space-y-3.5">
                {/* 4-Digit LED Readout Screen */}
                <div className="rounded-xl bg-[#05080d] border border-slate-800 px-4 py-3 flex items-center justify-between gap-3 shadow-inner">
                  <div className="flex items-center gap-2">
                    <span
                      className={`w-2.5 h-2.5 rounded-full ${
                        codeError
                          ? 'bg-rose-500 shadow-[0_0_10px_#f43f5e]'
                          : code.length === 4
                          ? 'bg-amber-400 shadow-[0_0_10px_#fbbf24]'
                          : 'bg-teal-500/70 animate-pulse'
                      }`}
                    />
                    <span className="text-[10px] font-mono-terminal uppercase tracking-widest text-slate-500">
                      BULKHEAD-04
                    </span>
                  </div>

                  <div className="flex items-center gap-2">
                    {[0, 1, 2, 3].map((slotIdx) => {
                      const char = code[slotIdx];
                      return (
                        <div
                          key={slotIdx}
                          className={`w-9 h-10 rounded-lg border font-mono-terminal text-lg font-bold flex items-center justify-center transition ${
                            char
                              ? 'bg-amber-500/12 border-amber-400/65 text-amber-200 shadow-[0_0_12px_rgba(245,158,11,0.18)]'
                              : 'bg-slate-950 border-slate-800 text-slate-700'
                          }`}
                        >
                          {char ?? '•'}
                        </div>
                      );
                    })}
                  </div>

                  <button
                    type="button"
                    onClick={backspaceCode}
                    disabled={code.length === 0}
                    className="p-1.5 rounded-lg text-slate-400 hover:text-slate-100 hover:bg-slate-800/80 disabled:opacity-30 cursor-pointer disabled:cursor-not-allowed transition"
                    title="Backspace"
                  >
                    <Delete className="w-4 h-4" />
                  </button>
                </div>

                {/* 3x4 Steel Buttons */}
                <div className="grid grid-cols-3 gap-2">
                  {KEYPAD_ROWS.flat().map((keyLabel) => {
                    if (keyLabel === 'CLR') {
                      return (
                        <button
                          key="CLR"
                          type="button"
                          onClick={clearCode}
                          className="h-11 rounded-xl bg-rose-950/55 hover:bg-rose-900/65 active:scale-95 border border-rose-500/35 text-rose-200 font-mono-terminal text-xs font-bold tracking-wider transition cursor-pointer shadow"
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
                          className="h-11 rounded-xl bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-400 hover:to-amber-500 active:scale-95 text-slate-950 font-mono-terminal text-xs font-bold tracking-wider flex items-center justify-center gap-1 transition cursor-pointer shadow-lg shadow-amber-950/40"
                        >
                          <CornerDownLeft className="w-3.5 h-3.5" />
                          ENTER
                        </button>
                      );
                    }
                    return (
                      <button
                        key={keyLabel}
                        type="button"
                        onClick={() => pressDigit(keyLabel)}
                        className="h-11 rounded-xl bg-gradient-to-b from-slate-800/95 to-slate-900 hover:from-slate-700 hover:to-slate-800 active:scale-95 border border-slate-600/50 text-slate-100 font-mono-terminal text-base font-bold transition cursor-pointer shadow-[inset_0_1px_0_rgba(255,255,255,0.12),0_3px_8px_rgba(0,0,0,0.5)]"
                      >
                        {keyLabel}
                      </button>
                    );
                  })}
                </div>
              </div>

              {codeError && (
                <div className="p-3 rounded-xl bg-rose-950/45 border border-rose-500/40 text-xs text-rose-300 flex items-start gap-2">
                  <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5 text-rose-400" />
                  <span>{codeError}</span>
                </div>
              )}
            </div>
          ) : (
            <div className="space-y-4">
              <p className="text-sm text-slate-200 leading-relaxed">
                The magnetic lock snaps open—Zoey is safe inside, eyes wide behind the reinforced
                glass. Brian steps down to the wet concrete, thumb hovering over the Vault8
                broadcast kill-switch:
              </p>

              <blockquote className="p-4 rounded-xl bg-rose-950/35 border border-rose-500/35 text-xs italic text-rose-100 leading-relaxed">
                "Kyle’s hit-and-run. Mr. Davis’s bribes. Maxwell’s murder cover-up. And your
                signature on Victoria’s file, Adam. Tell me what you’re going to do right now—and
                don’t lie to me like you did eleven years ago."
              </blockquote>

              {/* Structured Case Readiness Chips */}
              <div className="space-y-2">
                <div className="text-[10px] font-bold uppercase tracking-[0.22em] text-slate-400">
                  Case Readiness Assessment
                </div>
                <div className="grid grid-cols-2 gap-2 text-[11px]">
                  <div
                    className={`px-3 py-2 rounded-xl border flex items-center justify-between gap-2 ${
                      hasAmanda
                        ? 'bg-emerald-950/45 border-emerald-500/40 text-emerald-200'
                        : 'bg-slate-900/80 border-slate-800 text-slate-400'
                    }`}
                  >
                    <span className="flex items-center gap-1.5 font-medium truncate">
                      <HeartHandshake className="w-3.5 h-3.5 shrink-0 text-emerald-400" />
                      Amanda Reconciled
                    </span>
                    {hasAmanda ? (
                      <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                    ) : (
                      <Circle className="w-3.5 h-3.5 text-slate-600 shrink-0" />
                    )}
                  </div>

                  <div
                    className={`px-3 py-2 rounded-xl border flex items-center justify-between gap-2 ${
                      hasVictoriaUv
                        ? 'bg-violet-950/45 border-violet-500/45 text-violet-200'
                        : 'bg-slate-900/80 border-slate-800 text-slate-400'
                    }`}
                  >
                    <span className="flex items-center gap-1.5 font-medium truncate">
                      <Sparkles className="w-3.5 h-3.5 shrink-0 text-violet-400" />
                      Victoria UV Forgery
                    </span>
                    {hasVictoriaUv ? (
                      <CheckCircle2 className="w-3.5 h-3.5 text-violet-300 shrink-0" />
                    ) : (
                      <Circle className="w-3.5 h-3.5 text-slate-600 shrink-0" />
                    )}
                  </div>

                  <div
                    className={`px-3 py-2 rounded-xl border flex items-center justify-between gap-2 ${
                      unlockedDiaryCount === totalDiaryPages
                        ? 'bg-amber-950/40 border-amber-500/40 text-amber-200'
                        : 'bg-slate-900/80 border-slate-800 text-slate-400'
                    }`}
                  >
                    <span className="flex items-center gap-1.5 font-medium truncate">
                      <BookOpen className="w-3.5 h-3.5 shrink-0 text-amber-400" />
                      Zoey Diary Pages
                    </span>
                    <span className="font-mono-terminal font-bold shrink-0">
                      {unlockedDiaryCount}/{totalDiaryPages}
                    </span>
                  </div>

                  <div
                    className={`px-3 py-2 rounded-xl border flex items-center justify-between gap-2 ${
                      foundAudioClues === totalAudioClues
                        ? 'bg-teal-950/40 border-teal-500/40 text-teal-200'
                        : 'bg-slate-900/80 border-slate-800 text-slate-400'
                    }`}
                  >
                    <span className="flex items-center gap-1.5 font-medium truncate">
                      <Radio className="w-3.5 h-3.5 shrink-0 text-teal-400" />
                      Audio Clues
                    </span>
                    <span className="font-mono-terminal font-bold shrink-0">
                      {foundAudioClues}/{totalAudioClues}
                    </span>
                  </div>
                </div>
              </div>

              {/* Three Ending Choice Buttons */}
              <div className="space-y-2.5 pt-1">
                <button
                  onClick={() => triggerEnding(hasFullTruth ? 'true_light' : 'ashes_vault8')}
                  className="w-full text-left p-4 rounded-xl bg-gradient-to-r from-amber-500/20 to-emerald-500/15 hover:from-amber-500/30 hover:to-emerald-500/25 border border-amber-400/60 transition cursor-pointer"
                >
                  <div className="flex items-center gap-2 text-xs font-bold text-amber-300">
                    <ShieldCheck className="w-4 h-4 shrink-0" />
                    Expose Maxwell’s Forgery & Own Your Past Honestly
                  </div>
                  <p className="text-[11px] text-slate-300 mt-1 leading-relaxed">
                    Broadcast the full truth—Kyle, Maxwell, and your own 2012 mistake—and ask Brian
                    to walk into the dawn with you.{' '}
                    {!hasFullTruth && (
                      <span className="text-amber-300/90 font-medium">
                        (Requires Amanda Reconciled + Victoria UV Forgery for True Ending)
                      </span>
                    )}
                  </p>
                </button>

                <button
                  onClick={() => triggerEnding('ashes_vault8')}
                  className="w-full text-left p-4 rounded-xl bg-slate-900 hover:bg-slate-800 border border-teal-500/40 transition cursor-pointer"
                >
                  <div className="flex items-center gap-2 text-xs font-bold text-teal-300">
                    <Flame className="w-4 h-4 shrink-0" />
                    Grab Zoey & Pull the Flood Alarm to Escape
                  </div>
                  <p className="text-[11px] text-slate-300 mt-1 leading-relaxed">
                    Prioritize getting Zoey out immediately before the storm floods Pier 4—letting
                    Brian vanish back into the mist.
                  </p>
                </button>

                <button
                  onClick={() => triggerEnding('black_rose')}
                  className="w-full text-left p-4 rounded-xl bg-rose-950/40 hover:bg-rose-900/50 border border-rose-500/45 transition cursor-pointer"
                >
                  <div className="text-xs font-bold text-rose-300">
                    Take the Full Fall Alone to Buy Zoey’s Freedom
                  </div>
                  <p className="text-[11px] text-slate-300 mt-1 leading-relaxed">
                    Accept Brian’s Black Rose verdict on yourself so nobody else in Riverstone can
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
