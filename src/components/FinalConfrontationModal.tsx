import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Lock, Flame, ShieldCheck, AlertTriangle, X } from 'lucide-react';
import { useGameStore } from '../engine/store';
import { audioEngine } from '../engine/audioEngine';

export const FinalConfrontationModal: React.FC = () => {
  const {
    showConfrontationModal,
    setShowConfrontationModal,
    flags,
    inspectedUvIds,
    triggerEnding,
  } = useGameStore();

  const [step, setStep] = useState<'keypad' | 'standoff'>('keypad');
  const [code, setCode] = useState('');
  const [codeError, setCodeError] = useState('');

  if (!showConfrontationModal) return null;

  const hasAmanda = Boolean(flags.amanda_reconciled);
  const hasVictoriaUv = inspectedUvIds.includes('ev_victoria_file');
  const hasFullTruth = hasAmanda && hasVictoriaUv;

  const handleKeypad = () => {
    if (code.trim() === '1012') {
      audioEngine.playSfx('unlock');
      setCodeError('');
      setStep('standoff');
    } else {
      audioEngine.playSfx('alert');
      setCodeError(
        'Incorrect 4-digit override. Clue: October 12 (the date Victoria Cooper drowned — also hidden in Amanda’s voicemail / Magazine UV note).'
      );
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/88 backdrop-blur-md flex items-center justify-center p-6">
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        className="w-full max-w-2xl rounded-2xl overflow-hidden bg-[#0a0f18] border border-rose-500/45 shadow-[0_0_60px_rgba(225,29,72,0.28)]"
      >
        <div className="relative h-44 w-full overflow-hidden">
          <img
            src="./assets/images/scenes/harbor_pump.jpg"
            alt="Harbor Pump Station Standoff"
            className="w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#0a0f18] via-[#0a0f18]/45 to-transparent" />
          <button
            onClick={() => setShowConfrontationModal(false)}
            className="absolute top-3 right-3 p-2 rounded-full bg-black/60 text-slate-200 hover:bg-black/80 cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
          <div className="absolute bottom-4 left-6">
            <div className="text-[10px] font-bold uppercase tracking-[0.3em] text-rose-400">
              ACT IV CLIMAX • SUBLEVEL B BENEATH PIER 4
            </div>
            <h2 className="text-2xl font-serif-noir font-bold text-white">
              Face Brian Cooper
            </h2>
          </div>
        </div>

        <div className="p-6 space-y-5">
          {step === 'keypad' ? (
            <div className="space-y-4">
              <div className="flex items-center gap-2 text-amber-300 text-xs font-bold uppercase tracking-wider">
                <Lock className="w-4 h-4" />
                Steel Safe-Room Door Override
              </div>
              <p className="text-sm text-slate-200 leading-relaxed">
                Zoey is knocking from behind the reinforced door. Above you on the catwalk, Brian
                Cooper’s voice echoes over the turbine hum:
                <span className="italic text-amber-200 block mt-1.5">
                  "If you truly remember my sister, Adam—punch in the date you broke your oath."
                </span>
              </p>

              <div className="flex gap-2">
                <input
                  value={code}
                  onChange={(e) => setCode(e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && handleKeypad()}
                  maxLength={4}
                  placeholder="4-digit date (MMDD)"
                  className="flex-1 px-4 py-3 rounded-xl bg-slate-950 border border-slate-700 font-mono-terminal text-center text-lg tracking-[0.45em] text-amber-200 focus:outline-none focus:border-amber-400"
                />
                <button
                  onClick={handleKeypad}
                  className="px-6 py-3 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-xs uppercase tracking-wider cursor-pointer"
                >
                  Unlock
                </button>
              </div>
              {codeError && (
                <p className="text-xs text-rose-400 flex items-center gap-1.5">
                  <AlertTriangle className="w-4 h-4 shrink-0" />
                  {codeError}
                </p>
              )}
            </div>
          ) : (
            <div className="space-y-4">
              <p className="text-sm text-slate-200 leading-relaxed">
                The magnetic lock snaps open—Zoey is safe inside, eyes wide behind the reinforced
                glass. Brian steps down to the wet floor, thumb hovering over the Vault8 broadcast
                trigger:
              </p>
              <blockquote className="p-4 rounded-xl bg-rose-950/35 border border-rose-500/35 text-xs italic text-rose-100 leading-relaxed">
                "Kyle’s hit-and-run. Mr. Davis’s bribes. Maxwell’s murder cover-up. And your
                signature on Victoria’s file, Adam. Tell me what you’re going to do right now—and
                don’t lie to me like you did eleven years ago."
              </blockquote>

              <div className="text-[11px] flex flex-wrap gap-2">
                <span
                  className={`px-2.5 py-1 rounded-full border ${
                    hasAmanda
                      ? 'bg-emerald-950/50 border-emerald-500/40 text-emerald-300'
                      : 'bg-slate-900 border-slate-700 text-slate-400'
                  }`}
                >
                  {hasAmanda ? '✓ Reconciled with Amanda' : '○ Amanda Unresolved'}
                </span>
                <span
                  className={`px-2.5 py-1 rounded-full border ${
                    hasVictoriaUv
                      ? 'bg-violet-950/50 border-violet-500/40 text-violet-300'
                      : 'bg-slate-900 border-slate-700 text-slate-400'
                  }`}
                >
                  {hasVictoriaUv ? '✓ Victoria UV Forgery Found' : '○ Victoria UV Clue Missed'}
                </span>
              </div>

              <div className="space-y-2.5 pt-1">
                <button
                  onClick={() => triggerEnding(hasFullTruth ? 'true_light' : 'ashes_vault8')}
                  className="w-full text-left p-4 rounded-xl bg-gradient-to-r from-amber-500/20 to-emerald-500/15 hover:from-amber-500/30 hover:to-emerald-500/25 border border-amber-400/60 transition cursor-pointer"
                >
                  <div className="flex items-center gap-2 text-xs font-bold text-amber-300">
                    <ShieldCheck className="w-4 h-4" />
                    Expose Maxwell’s Forgery & Own Your Past Honestly
                  </div>
                  <p className="text-[11px] text-slate-300 mt-1">
                    Broadcast the full truth—Kyle, Maxwell, and your own 2012 mistake—and ask Brian
                    to walk into the dawn with you.{' '}
                    {!hasFullTruth && '(Requires Amanda + Victoria UV secret for True Ending)'}
                  </p>
                </button>

                <button
                  onClick={() => triggerEnding('ashes_vault8')}
                  className="w-full text-left p-4 rounded-xl bg-slate-900 hover:bg-slate-800 border border-teal-500/40 transition cursor-pointer"
                >
                  <div className="flex items-center gap-2 text-xs font-bold text-teal-300">
                    <Flame className="w-4 h-4" />
                    Grab Zoey & Pull the Flood Alarm to Escape
                  </div>
                  <p className="text-[11px] text-slate-300 mt-1">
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
                  <p className="text-[11px] text-slate-300 mt-1">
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
