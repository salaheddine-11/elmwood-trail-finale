import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Phone, PhoneOff, ArrowRight } from 'lucide-react';
import { useGameStore } from '../engine/store';
import { audioEngine } from '../engine/audioEngine';
import { AUDIO_RECORDINGS } from '../data/callsData';
import { PrologueChoice } from '../engine/types';
import { CinematicMedia, hasCinematicVideo } from './CinematicMedia';

type Beat = 1 | 2 | 3 | 4;

const CAR_WINDSHIELD_IMG = './assets/images/scenes/car_windshield_gates.jpg';
const KYLE_MANSION_IMG = './assets/images/scenes/kyle_mansion.jpg';

const BEAT_1_LINES = [
  'Three days ago, eighteen-year-old Zoey Leonard vanished on Elmwood Trail after a party at Kyle’s hillside estate.',
  'Every witness closed ranks behind a wall of silence — until her swapped friendship bracelet began transmitting a faint GPS signal.',
  'Tonight, the signal stopped here. Midnight rain hammers your windshield outside Kyle’s wrought-iron gates.',
];

export const PrologueIntro: React.FC = () => {
  const completePrologue = useGameStore((s) => s.completePrologue);
  const markCallHeard = useGameStore((s) => s.markCallHeard);
  const subtitlesEnabled = useGameStore((s) => s.subtitlesEnabled);

  const [beat, setBeat] = useState<Beat>(1);
  const [captionStep, setCaptionStep] = useState(0);
  const [callState, setCallState] = useState<'ringing' | 'active' | 'ended'>('ringing');
  const [callElapsed, setCallElapsed] = useState(0);
  const [selectedChoice, setSelectedChoice] = useState<PrologueChoice | undefined>(undefined);
  const [mansionImgFailed, setMansionImgFailed] = useState(false);
  const [lilyImgFailed, setLilyImgFailed] = useState(false);

  const fallbackTimerRef = useRef<number | null>(null);
  const pollTimerRef = useRef<number | null>(null);

  const maxCall = useMemo(
    () => AUDIO_RECORDINGS.find((r) => r.id === 'call_max_arrival') ?? AUDIO_RECORDINGS[0],
    []
  );

  // Clean up timers & audio on unmount
  useEffect(() => {
    return () => {
      audioEngine.stopRingtone();
      audioEngine.stopVoice();
      if (fallbackTimerRef.current) window.clearInterval(fallbackTimerRef.current);
      if (pollTimerRef.current) window.clearInterval(pollTimerRef.current);
    };
  }, []);

  // Subtle periodic rain wiper sweep while seated inside Adam's car (Beats 1 & 2 before stepping out)
  useEffect(() => {
    if (beat !== 1 && beat !== 2) return;
    if (beat === 2 && callState === 'active') return;
    const initialWiper = window.setTimeout(() => {
      audioEngine.playSfx('car_wiper');
    }, 900);
    const interval = window.setInterval(() => {
      audioEngine.playSfx('car_wiper');
    }, 6400);
    return () => {
      window.clearTimeout(initialWiper);
      window.clearInterval(interval);
    };
  }, [beat, callState]);

  // Beat 1 gentle progressive caption reveal
  useEffect(() => {
    if (beat !== 1) return;
    if (captionStep >= BEAT_1_LINES.length - 1) return;
    const t = window.setTimeout(
      () => setCaptionStep((s) => Math.min(BEAT_1_LINES.length - 1, s + 1)),
      2400
    );
    return () => window.clearTimeout(t);
  }, [beat, captionStep]);

  // Beat 2 incoming ringtone trigger
  useEffect(() => {
    if (beat !== 2) {
      audioEngine.stopRingtone();
      return;
    }
    if (callState === 'ringing') {
      audioEngine.unlock();
      audioEngine.startRingtone();
    }
    return () => {
      audioEngine.stopRingtone();
    };
  }, [beat, callState]);

  const stopCallTimers = useCallback(() => {
    if (fallbackTimerRef.current) {
      window.clearInterval(fallbackTimerRef.current);
      fallbackTimerRef.current = null;
    }
    if (pollTimerRef.current) {
      window.clearInterval(pollTimerRef.current);
      pollTimerRef.current = null;
    }
  }, []);

  const handleAdvanceBeat1 = useCallback(() => {
    audioEngine.unlock();
    if (captionStep < BEAT_1_LINES.length - 1) {
      audioEngine.playSfx('car_wiper');
      setCaptionStep((s) => Math.min(BEAT_1_LINES.length - 1, s + 1));
    } else {
      audioEngine.playSfx('click');
      setBeat(2);
    }
  }, [captionStep]);

  const handleAnswerMaxCall = useCallback(async () => {
    audioEngine.unlock();
    audioEngine.stopRingtone();
    audioEngine.playSfx('call_connect');
    markCallHeard(maxCall.id);
    setCallState('active');
    setCallElapsed(0);
    stopCallTimers();

    const mode = await audioEngine.playVoiceClip(maxCall.voiceFile, () => {
      stopCallTimers();
      setCallElapsed(maxCall.durationSec);
      setCallState('ended');
    });

    if (mode === 'file') {
      pollTimerRef.current = window.setInterval(() => {
        const st = audioEngine.getVoicePlaybackState();
        if (st.playing) {
          setCallElapsed(st.currentTime);
        }
      }, 150);
    } else {
      // Graceful fallback timer if audio playback is blocked or unavailable
      const startedAt = Date.now();
      fallbackTimerRef.current = window.setInterval(() => {
        const elapsed = (Date.now() - startedAt) / 1000;
        if (elapsed >= maxCall.durationSec) {
          stopCallTimers();
          setCallElapsed(maxCall.durationSec);
          setCallState('ended');
        } else {
          setCallElapsed(elapsed);
        }
      }, 200);
    }
  }, [markCallHeard, maxCall.durationSec, maxCall.id, maxCall.voiceFile, stopCallTimers]);

  const handleProceedFromCall = useCallback(() => {
    stopCallTimers();
    audioEngine.stopRingtone();
    audioEngine.stopVoice();
    audioEngine.playSfx('click');
    setBeat(3);
  }, [stopCallTimers]);

  const handleSelectLilyChoice = (choice: PrologueChoice) => {
    audioEngine.playSfx('click');
    setSelectedChoice(choice);
    setBeat(4);
  };

  const handleFinishPrologue = useCallback(() => {
    stopCallTimers();
    audioEngine.stopRingtone();
    audioEngine.stopVoice();
    audioEngine.playSfx('paper');
    completePrologue(selectedChoice);
  }, [completePrologue, selectedChoice, stopCallTimers]);

  // Effortless Space / Enter keyboard advance across linear prologue beats
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      if (e.key !== ' ' && e.key !== 'Enter') return;

      const target = e.target as HTMLElement | null;
      if (
        target &&
        (target.tagName === 'BUTTON' ||
          target.tagName === 'INPUT' ||
          target.tagName === 'TEXTAREA')
      ) {
        return;
      }

      if (beat === 1) {
        e.preventDefault();
        handleAdvanceBeat1();
      } else if (beat === 2 && callState === 'ringing') {
        e.preventDefault();
        handleAnswerMaxCall();
      } else if (beat === 2 && callState === 'ended') {
        e.preventDefault();
        handleProceedFromCall();
      } else if (beat === 4) {
        e.preventDefault();
        handleFinishPrologue();
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [
    beat,
    callState,
    handleAdvanceBeat1,
    handleAnswerMaxCall,
    handleFinishPrologue,
    handleProceedFromCall,
  ]);

  const activeTranscriptLine = useMemo(() => {
    if (callState === 'ringing') return null;
    const lines = maxCall.transcript;
    let current = lines[0];
    for (const line of lines) {
      if (callElapsed >= line.seconds) {
        current = line;
      }
    }
    return current;
  }, [callElapsed, callState, maxCall.transcript]);

  const formatTimer = (sec: number) => {
    const s = Math.max(0, Math.floor(sec));
    const mins = Math.floor(s / 60);
    const rem = s % 60;
    return `${String(mins).padStart(2, '0')}:${String(rem).padStart(2, '0')}`;
  };

  const isInsideCar = beat === 1 || beat === 2;
  const activeBgKey = isInsideCar
    ? 'car_windshield'
    : !mansionImgFailed
      ? 'kyle_mansion'
      : 'fallback';
  const activeBgSrc =
    activeBgKey === 'car_windshield'
      ? CAR_WINDSHIELD_IMG
      : activeBgKey === 'kyle_mansion'
        ? KYLE_MANSION_IMG
        : null;

  return (
    <div
      onClick={() => {
        if (beat === 1) handleAdvanceBeat1();
      }}
      className="relative w-full h-full overflow-hidden bg-[#0B0C0E] text-[#EAE4D9] select-none noir-film-grain"
    >
      {/* Full-bleed atmospheric backdrop: Beats 1-2 inside Adam's car (or prologue_drive video) -> Beat 3-4 crossfade to Kyle's gates */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <AnimatePresence mode="sync">
          {activeBgSrc ? (
            <motion.div
              key={activeBgKey}
              initial={{ opacity: 0 }}
              animate={{ opacity: beat === 2 ? 0.52 : 0.7 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 1.45, ease: 'easeOut' }}
              className="absolute inset-0 w-full h-full"
            >
              {activeBgKey === 'car_windshield' ? (
                <CinematicMedia
                  videoKey="prologue_drive"
                  posterSrc={CAR_WINDSHIELD_IMG}
                  fallbackSrc={KYLE_MANSION_IMG}
                  alt="Midnight rain on Adam’s windshield outside Kyle’s gates"
                  className="w-full h-full relative overflow-hidden"
                  imgClassName={`object-center ${hasCinematicVideo('prologue_drive') ? '' : 'ken-burns-drift'}`}
                  videoClassName="object-center"
                />
              ) : (
                <img
                  src={activeBgSrc}
                  alt="Kyle’s Estate Gates in the Midnight Rain"
                  onError={() => setMansionImgFailed(true)}
                  className="w-full h-full object-cover object-center ken-burns-drift"
                  draggable={false}
                />
              )}
            </motion.div>
          ) : (
            <motion.div
              key="fallback-bg"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="absolute inset-0 bg-[radial-gradient(ellipse_at_top,#1D1814_0%,#0E0F11_65%,#0B0C0E_100%)]"
            />
          )}
        </AnimatePresence>
      </div>

      {/* Subtle warm headlight sweep on Beat 3 */}
      <AnimatePresence>
        {beat === 3 && (
          <motion.div
            key="headlight-sweep"
            initial={{ opacity: 0, x: -160 }}
            animate={{ opacity: [0, 0.28, 0.12], x: 0 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 1.6, ease: 'easeOut' }}
            className="absolute inset-0 pointer-events-none"
            style={{
              background:
                'linear-gradient(112deg, transparent 15%, rgba(234, 228, 217, 0.14) 44%, rgba(184, 147, 90, 0.08) 54%, transparent 72%)',
            }}
          />
        )}
      </AnimatePresence>

      {/* Deep Cinematic Scrims & Letterbox Bars */}
      <div className="absolute inset-0 bg-gradient-to-t from-[#0B0C0E] via-[#0B0C0E]/52 to-[#0B0C0E]/82 pointer-events-none" />
      <div className="absolute inset-0 noir-vignette pointer-events-none" />
      <div className="absolute top-0 inset-x-0 h-12 bg-[#0B0C0E] z-20 pointer-events-none" />
      <div className="absolute bottom-0 inset-x-0 h-12 bg-[#0B0C0E] z-20 pointer-events-none" />

      {/* Quiet Top Bar: Beat Progress & Skip Prologue */}
      <div
        onClick={(e) => e.stopPropagation()}
        className="absolute top-3.5 inset-x-10 z-30 flex items-center justify-between"
      >
        <div className="flex items-center gap-3">
          <span className="font-mono-terminal text-[10px] uppercase tracking-[0.28em] text-[#B8935A]">
            Prologue
          </span>
          <div className="flex items-center gap-1.5">
            {([1, 2, 3, 4] as Beat[]).map((b) => (
              <span
                key={b}
                className={`h-px transition-all duration-300 ${
                  b <= beat ? 'w-6 bg-[#B8935A]' : 'w-3 bg-[#EAE4D9]/20'
                }`}
              />
            ))}
          </div>
        </div>

        <button
          type="button"
          onClick={handleFinishPrologue}
          className="font-mono-terminal text-[10px] uppercase tracking-[0.24em] text-[#6E685F] hover:text-[#EAE4D9] transition-colors cursor-pointer"
        >
          Skip Prologue
        </button>
      </div>

      {/* Main Stage */}
      <div className="relative z-10 w-full h-full flex flex-col justify-end px-8 md:px-20 pb-20 pt-20 max-w-5xl mx-auto">
        <AnimatePresence mode="wait">
          {/* BEAT 1: Arrival & Atmospheric Recap */}
          {beat === 1 && (
            <motion.div
              key="prologue-beat-1"
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.65, ease: 'easeOut' }}
              className="space-y-6 max-w-2xl"
            >
              <div className="space-y-1.5">
                <div className="font-mono-terminal text-[11px] uppercase tracking-[0.3em] text-[#B8935A]">
                  February 26, 2023 · 11:46 PM
                </div>
                <div className="font-mono-terminal text-[11px] uppercase tracking-[0.22em] text-[#A39B8F]">
                  North Ridge Estate · Inside Adam’s Sedan
                </div>
              </div>

              <div className="space-y-4 border-l border-[#B8935A]/45 pl-6">
                {BEAT_1_LINES.map((line, idx) => (
                  <motion.p
                    key={idx}
                    initial={{ opacity: 0, y: 8 }}
                    animate={{
                      opacity: idx <= captionStep ? 1 : 0,
                      y: idx <= captionStep ? 0 : 8,
                    }}
                    transition={{ duration: 0.7, ease: 'easeOut' }}
                    className={`font-serif-noir leading-relaxed ${
                      idx === captionStep
                        ? 'text-lg md:text-[20px] text-[#EAE4D9]'
                        : 'text-base md:text-[17px] text-[#A39B8F]'
                    }`}
                  >
                    {line}
                  </motion.p>
                ))}
              </div>

              <div
                onClick={(e) => e.stopPropagation()}
                className="pt-3 flex flex-wrap items-center gap-6"
              >
                {captionStep < BEAT_1_LINES.length - 1 ? (
                  <button
                    type="button"
                    onClick={handleAdvanceBeat1}
                    className="group inline-flex items-center gap-2.5 text-sm font-serif-noir tracking-wide text-[#EAE4D9] hover:text-[#B8935A] transition-colors cursor-pointer"
                  >
                    Continue
                    <ArrowRight className="w-4 h-4 text-[#B8935A] group-hover:translate-x-1 transition-transform" />
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={handleAdvanceBeat1}
                    className="group inline-flex items-center gap-3 px-5 py-2.5 bg-[#141518]/90 hover:bg-[#1C1D21] border border-[#EAE4D9]/15 hover:border-[#B8935A]/60 rounded-sm text-sm font-serif-noir tracking-wide text-[#EAE4D9] transition-all cursor-pointer"
                  >
                    Kill the engine
                    <ArrowRight className="w-4 h-4 text-[#B8935A] group-hover:translate-x-1 transition-transform" />
                  </button>
                )}

                <span className="font-mono-terminal text-[10px] uppercase tracking-[0.2em] text-[#6E685F]">
                  Click or press Space
                </span>
              </div>
            </motion.div>
          )}

          {/* BEAT 2: Incoming Call from Max (Real Voiced Audio + Synced Subtitles) */}
          {beat === 2 && (
            <motion.div
              key="prologue-beat-2"
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.55, ease: 'easeOut' }}
              onClick={(e) => e.stopPropagation()}
              className="w-full flex flex-col items-center justify-between gap-8 my-auto"
            >
              {/* Authentic Dark-Mode Smartphone Incoming Call Card */}
              <div className="w-[320px] rounded-[28px] bg-[#0E0F11]/96 border border-[#EAE4D9]/14 shadow-[0_28px_64px_rgba(0,0,0,0.88)] px-6 py-7 flex flex-col items-center text-center">
                <div className="w-12 h-1 rounded-full bg-[#23252A] mb-6" />

                <div className="font-mono-terminal text-[10px] uppercase tracking-[0.26em] text-[#A39B8F]">
                  {callState === 'ringing'
                    ? 'Incoming Call'
                    : callState === 'active'
                      ? formatTimer(callElapsed)
                      : 'Call Disconnected'}
                </div>

                <div className="w-16 h-16 rounded-full bg-[#1C1D21] border border-[#EAE4D9]/15 flex items-center justify-center mt-4 mb-3 font-serif-noir text-xl text-[#EAE4D9]">
                  M
                </div>

                <h2 className="font-serif-noir text-2xl text-[#EAE4D9] tracking-tight">Max</h2>
                <p className="text-xs text-[#7A756D] mt-1">Blocked Number · Riverstone</p>

                {/* Minimalist Monochrome Voice Level Bars while Active */}
                <div className="h-9 flex items-center justify-center gap-1.5 my-5">
                  {callState === 'active' ? (
                    [0.45, 0.85, 0.6, 1.0, 0.7, 0.5, 0.8].map((h, i) => (
                      <motion.span
                        key={i}
                        animate={{ scaleY: [0.3, h, 0.4] }}
                        transition={{
                          duration: 0.7 + i * 0.08,
                          repeat: Infinity,
                          ease: 'easeInOut',
                        }}
                        className="w-0.5 h-6 bg-[#B8935A]/80 origin-center rounded-full"
                      />
                    ))
                  ) : callState === 'ringing' ? (
                    <span className="font-mono-terminal text-[10px] uppercase tracking-[0.22em] text-[#6E685F]">
                      Phone vibrating on passenger seat
                    </span>
                  ) : (
                    <span className="font-mono-terminal text-[10px] uppercase tracking-[0.22em] text-[#6E685F]">
                      Line dead · 00:{String(maxCall.durationSec).padStart(2, '0')}
                    </span>
                  )}
                </div>

                {/* Call Controls */}
                {callState === 'ringing' && (
                  <div className="flex flex-col items-center gap-3 pt-2">
                    <div className="flex items-center justify-center gap-10">
                      <div className="flex flex-col items-center gap-1.5">
                        <button
                          type="button"
                          onClick={handleProceedFromCall}
                          className="w-13 h-13 rounded-full bg-[#7F1D1D] hover:bg-[#9B2C2C] text-[#EAE4D9] flex items-center justify-center transition-colors cursor-pointer"
                          aria-label="Decline Call"
                        >
                          <PhoneOff className="w-5 h-5" />
                        </button>
                        <span className="text-[11px] text-[#7A756D]">Ignore</span>
                      </div>

                      <div className="flex flex-col items-center gap-1.5">
                        <button
                          type="button"
                          onClick={handleAnswerMaxCall}
                          className="w-13 h-13 rounded-full bg-[#3D6B52] hover:bg-[#497E61] text-[#EAE4D9] flex items-center justify-center transition-colors cursor-pointer"
                          aria-label="Answer Call"
                        >
                          <Phone className="w-5 h-5" />
                        </button>
                        <span className="text-[11px] text-[#EAE4D9]">Answer</span>
                      </div>
                    </div>
                    <span className="font-mono-terminal text-[9.5px] uppercase tracking-[0.2em] text-[#6E685F]">
                      Press Space to answer
                    </span>
                  </div>
                )}

                {callState === 'active' && (
                  <button
                    type="button"
                    onClick={handleProceedFromCall}
                    className="mt-1 px-4 py-1.5 rounded-sm border border-[#EAE4D9]/15 hover:border-[#B8935A]/50 text-[11px] font-mono-terminal uppercase tracking-[0.2em] text-[#A39B8F] hover:text-[#EAE4D9] transition-colors cursor-pointer"
                  >
                    Step out of car →
                  </button>
                )}

                {callState === 'ended' && (
                  <div className="flex flex-col items-center gap-2 mt-1">
                    <button
                      type="button"
                      onClick={handleProceedFromCall}
                      className="inline-flex items-center gap-2 px-5 py-2 rounded-sm bg-[#1C1D21] hover:bg-[#23252A] border border-[#B8935A]/60 text-xs font-serif-noir tracking-wide text-[#EAE4D9] transition-colors cursor-pointer"
                    >
                      Step out into the rain
                      <ArrowRight className="w-3.5 h-3.5 text-[#B8935A]" />
                    </button>
                    <span className="font-mono-terminal text-[9.5px] uppercase tracking-[0.2em] text-[#6E685F]">
                      Click or press Space
                    </span>
                  </div>
                )}
              </div>

              {/* Filmic Subtitle Bar */}
              <div className="min-h-[84px] w-full max-w-2xl flex items-center justify-center">
                {subtitlesEnabled && activeTranscriptLine && (
                  <motion.div
                    key={activeTranscriptLine.time}
                    initial={{ opacity: 0, y: 6 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.28 }}
                    className="w-full px-6 py-4 bg-[#0B0C0E]/88 border-t border-b border-[#EAE4D9]/10 text-center space-y-1"
                  >
                    <div className="font-mono-terminal text-[10px] uppercase tracking-[0.24em] text-[#B8935A]">
                      {activeTranscriptLine.speaker}
                    </div>
                    <p className="font-serif-noir text-[16px] text-[#EAE4D9] leading-relaxed">
                      {activeTranscriptLine.line}
                    </p>
                    {activeTranscriptLine.stageDirection && (
                      <p className="text-[11px] italic text-[#6E685F]">
                        {activeTranscriptLine.stageDirection}
                      </p>
                    )}
                  </motion.div>
                )}
              </div>
            </motion.div>
          )}

          {/* BEAT 3: Headlights & Lily at the Iron Gate */}
          {beat === 3 && (
            <motion.div
              key="prologue-beat-3"
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.55, ease: 'easeOut' }}
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-3xl space-y-6"
            >
              <p className="font-serif-noir italic text-sm text-[#A39B8F]">
                You push the car door open into the cold downpour. A sweep of rain-blurred light
                cuts across the pine hedge, and someone steps out from behind the iron gate.
              </p>

              {/* Grounded Portrait + Dialogue Plate */}
              <div className="flex flex-col sm:flex-row items-start gap-6 bg-[#141518]/92 border border-[#EAE4D9]/12 p-6 rounded-sm shadow-[0_24px_48px_rgba(0,0,0,0.82)]">
                <div className="w-24 h-28 shrink-0 overflow-hidden bg-[#1C1D21] border border-[#EAE4D9]/15">
                  {!lilyImgFailed ? (
                    <img
                      src="./assets/images/portraits/lily.jpg"
                      alt="Lily"
                      onError={() => setLilyImgFailed(true)}
                      className="w-full h-full object-cover object-top"
                      draggable={false}
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center font-serif-noir text-2xl text-[#A39B8F]">
                      L
                    </div>
                  )}
                </div>

                <div className="space-y-2.5 flex-1">
                  <div className="flex items-baseline justify-between border-b border-[#EAE4D9]/10 pb-2">
                    <span className="font-serif-noir text-lg text-[#EAE4D9]">Lily</span>
                    <span className="font-mono-terminal text-[10px] uppercase tracking-[0.22em] text-[#B8935A]">
                      Zoey’s Best Friend
                    </span>
                  </div>
                  <p className="font-serif-noir text-[16px] text-[#EAE4D9]/95 leading-relaxed">
                    “Adam — kill your dome light. I wasn’t lying to you before, I just didn’t have
                    proof until tonight. Zoey and I swapped bracelets two days before the party… and
                    Max’s tracker is pinging straight from Kyle’s lakeside boathouse.”
                  </p>
                </div>
              </div>

              {/* Two Grounded Editorial Choices (Zero Gamer Badges) */}
              <div className="space-y-2.5 pt-1">
                <div className="font-mono-terminal text-[10px] uppercase tracking-[0.26em] text-[#6E685F]">
                  Respond to Lily
                </div>

                <button
                  type="button"
                  onClick={() => handleSelectLilyChoice('trust_lily')}
                  className="group w-full text-left px-5 py-3.5 bg-[#141518]/88 hover:bg-[#1C1D21] border border-[#EAE4D9]/10 hover:border-[#EAE4D9]/20 border-l-2 hover:border-l-[#B8935A] rounded-sm transition-all cursor-pointer flex items-center justify-between gap-4"
                >
                  <span className="font-serif-noir text-[15px] text-[#EAE4D9]">
                    “Stay close to me, Lily. We check the boathouse together.”
                  </span>
                  <ArrowRight className="w-4 h-4 text-[#6E685F] group-hover:text-[#B8935A] shrink-0 transition-colors" />
                </button>

                <button
                  type="button"
                  onClick={() => handleSelectLilyChoice('cautious_lily')}
                  className="group w-full text-left px-5 py-3.5 bg-[#141518]/88 hover:bg-[#1C1D21] border border-[#EAE4D9]/10 hover:border-[#EAE4D9]/20 border-l-2 hover:border-l-[#B8935A] rounded-sm transition-all cursor-pointer flex items-center justify-between gap-4"
                >
                  <span className="font-serif-noir text-[15px] text-[#EAE4D9]">
                    “Slow down. How did you know I was driving out to Kyle’s estate tonight?”
                  </span>
                  <ArrowRight className="w-4 h-4 text-[#6E685F] group-hover:text-[#B8935A] shrink-0 transition-colors" />
                </button>
              </div>
            </motion.div>
          )}

          {/* BEAT 4: Handoff into the Detective's Desk Hub */}
          {beat === 4 && (
            <motion.div
              key="prologue-beat-4"
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.6, ease: 'easeOut' }}
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-2xl space-y-6"
            >
              <div className="bg-[#141518]/92 border border-[#EAE4D9]/12 border-l-2 border-l-[#B8935A] p-6 rounded-sm space-y-3 shadow-[0_24px_48px_rgba(0,0,0,0.82)]">
                <div className="font-mono-terminal text-[10px] uppercase tracking-[0.26em] text-[#B8935A]">
                  Lily
                </div>
                <p className="font-serif-noir text-[17px] text-[#EAE4D9] leading-relaxed">
                  {selectedChoice === 'cautious_lily'
                    ? '“Because Max wasn’t the only one watching Kyle’s gate. Keep your phone close — I’m texting you the back path to the boathouse before Kyle’s porch light comes on.”'
                    : '“Thank you for finally believing me. Check your messages once you’re set — I’ll guide you past the rusted padlock down by the water.”'}
                </p>
              </div>

              <p className="text-sm text-[#A39B8F] leading-relaxed">
                Your phone vibrates against your palm. Everything you need — Adam’s phone, Zoey’s
                recovered backup, the Riverstone case file, and your corkboard — is laid out across
                your desk.
              </p>

              <div className="pt-2 flex flex-wrap items-center gap-6">
                <button
                  type="button"
                  onClick={handleFinishPrologue}
                  className="group inline-flex items-center gap-3 px-6 py-3 bg-[#1C1D21] hover:bg-[#23252A] border border-[#B8935A]/70 rounded-sm font-serif-noir text-base tracking-wide text-[#EAE4D9] transition-all cursor-pointer"
                >
                  Open Detective’s Desk
                  <ArrowRight className="w-4 h-4 text-[#B8935A] group-hover:translate-x-1 transition-transform" />
                </button>
                <span className="font-mono-terminal text-[10px] uppercase tracking-[0.2em] text-[#6E685F]">
                  Click or press Space
                </span>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
};

