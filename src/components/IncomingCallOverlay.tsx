import React, { useEffect, useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Battery, Phone, PhoneOff, Signal, Wifi, Disc3 } from 'lucide-react';
import { useGameStore } from '../engine/store';
import { AUDIO_RECORDINGS } from '../data/callsData';
import { AudioRecording } from '../engine/types';
import { audioEngine } from '../engine/audioEngine';
import { CharacterAvatar } from './CharacterAvatar';

const ACT_CLOCKS: Record<number, string> = {
  1: '11:52 PM',
  2: '12:36 AM',
  3: '1:58 AM',
  4: '2:51 AM',
};

interface ActiveCallSession {
  recording: AudioRecording;
  callerId: string;
  callerName: string;
  subtitle: string;
}

function formatCallTimer(totalSec: number): string {
  const safe = Math.max(0, Math.floor(totalSec));
  const mins = Math.floor(safe / 60);
  const secs = safe % 60;
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

function getGroundedCallSubtitle(callerId: string, rawSubtitle: string): string {
  if (callerId === 'valeria') return 'Private Number · Riverstone Mobile';
  if (callerId === 'amanda') return 'Mobile · Riverstone';
  if (callerId === 'damon') return 'Unlisted Number · Riverstone Mobile';
  return rawSubtitle.replace(/Encrypted\s+Vault8\s+VoIP\s*[•·]?\s*/i, '').trim() || 'Riverstone Mobile';
}

export const IncomingCallOverlay: React.FC = () => {
  const screen = useGameStore((s) => s.screen);
  const currentAct = useGameStore((s) => s.currentAct);
  const subtitlesEnabled = useGameStore((s) => s.subtitlesEnabled);
  const activeIncomingCall = useGameStore((s) => s.activeIncomingCall);
  const acceptIncomingCall = useGameStore((s) => s.acceptIncomingCall);
  const dismissIncomingCall = useGameStore((s) => s.dismissIncomingCall);
  const setActiveView = useGameStore((s) => s.setActiveView);

  const [activeCall, setActiveCall] = useState<ActiveCallSession | null>(null);
  const [elapsedSec, setElapsedSec] = useState(0);
  const [isVoicePlaying, setIsVoicePlaying] = useState(false);
  const [callEnded, setCallEnded] = useState(false);

  // Tear down active call cleanly if player exits gameplay
  useEffect(() => {
    if (screen !== 'playing' && activeCall) {
      audioEngine.stopVoice();
      setActiveCall(null);
      setElapsedSec(0);
      setIsVoicePlaying(false);
      setCallEnded(false);
    }
  }, [screen, activeCall]);

  // Live timer & voice playback sync while call is active
  useEffect(() => {
    if (!activeCall || callEnded) return;

    const startedAt = Date.now();
    const interval = window.setInterval(() => {
      const playback = audioEngine.getVoicePlaybackState();
      if (playback.duration > 0) {
        setElapsedSec(playback.currentTime);
        setIsVoicePlaying(playback.playing);
        if (!playback.playing && playback.currentTime >= playback.duration - 0.15) {
          setCallEnded(true);
        }
      } else {
        const fallbackElapsed = (Date.now() - startedAt) / 1000;
        setElapsedSec(fallbackElapsed);
        setIsVoicePlaying(true);
        if (fallbackElapsed >= activeCall.recording.durationSec + 1) {
          setIsVoicePlaying(false);
          setCallEnded(true);
        }
      }
    }, 180);

    return () => window.clearInterval(interval);
  }, [activeCall, callEnded]);

  const activeTranscriptLine = useMemo(() => {
    if (!activeCall) return null;
    const lines = activeCall.recording.transcript;
    if (!lines.length) return null;
    let current = lines[0];
    for (const entry of lines) {
      if (elapsedSec >= entry.seconds) {
        current = entry;
      }
    }
    return current;
  }, [activeCall, elapsedSec]);

  const handleAnswer = () => {
    if (!activeIncomingCall) return;
    const rec = AUDIO_RECORDINGS.find((r) => r.id === activeIncomingCall.recordingId);
    const incomingSnapshot = { ...activeIncomingCall };
    acceptIncomingCall(incomingSnapshot.recordingId);

    if (!rec) {
      setActiveView('audio');
      return;
    }

    setElapsedSec(0);
    setCallEnded(false);
    setIsVoicePlaying(true);
    setActiveCall({
      recording: rec,
      callerId: incomingSnapshot.callerId,
      callerName: incomingSnapshot.callerName,
      subtitle: getGroundedCallSubtitle(incomingSnapshot.callerId, incomingSnapshot.subtitle),
    });

    void audioEngine.playVoiceClip(rec.voiceFile, () => {
      setIsVoicePlaying(false);
      setCallEnded(true);
    });
  };

  const handleDecline = () => {
    audioEngine.playSfx('click');
    dismissIncomingCall();
  };

  const handleHangUp = () => {
    audioEngine.stopVoice();
    audioEngine.playSfx('click');
    setActiveCall(null);
    setElapsedSec(0);
    setIsVoicePlaying(false);
    setCallEnded(false);
  };

  const handleOpenRecorder = () => {
    audioEngine.playSfx('click');
    setActiveCall(null);
    setElapsedSec(0);
    setIsVoicePlaying(false);
    setCallEnded(false);
    setActiveView('audio');
  };

  const isVisible = Boolean(activeIncomingCall || activeCall);
  const clockLabel = ACT_CLOCKS[currentAct] ?? '11:52 PM';

  return (
    <AnimatePresence>
      {isVisible && (
        <motion.div
          key="call-backdrop"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.25, ease: 'easeOut' }}
          className="fixed inset-0 z-[65] bg-[#0B0C0E]/82 backdrop-blur-md flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-label={
            activeCall
              ? `Active call with ${activeCall.callerName}`
              : `Incoming call from ${activeIncomingCall?.callerName ?? 'Unknown'}`
          }
        >
          {/* Matte Obsidian Smartphone Frame */}
          <motion.div
            initial={{ opacity: 0, y: 18, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 12, scale: 0.97 }}
            transition={{ duration: 0.28, ease: 'easeOut' }}
            className="w-full max-w-[368px] rounded-[38px] bg-[#0E0F11] border border-white/10 p-[5px] shadow-[0_32px_80px_rgba(0,0,0,0.92)]"
          >
            <div className="relative rounded-[33px] bg-[#121316] overflow-hidden flex flex-col justify-between min-h-[560px] max-h-[88vh]">
              {/* Subtle monochrome glass sheen */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-x-0 top-0 h-32"
                style={{
                  background:
                    'linear-gradient(170deg, rgba(255,255,255,0.045) 0%, rgba(255,255,255,0) 65%)',
                }}
              />

              {/* Monochrome Status Bar */}
              <div className="relative z-10 px-6 pt-3 pb-2 flex items-center justify-between text-[11px] text-[#EAE4D9]/80 select-none">
                <span className="font-medium tabular-nums tracking-tight w-20">{clockLabel}</span>
                <div className="h-[18px] w-[76px] rounded-full bg-[#08090B] border border-white/[0.06]" />
                <div className="flex items-center justify-end gap-1.5 w-20 text-[#A39B8F]">
                  <Signal className="w-3 h-3" />
                  <Wifi className="w-3 h-3" />
                  <Battery className="w-3.5 h-3.5" />
                </div>
              </div>

              {/* =============================================================
                  STATE 1: INCOMING CALL RINGING
                 ============================================================= */}
              {!activeCall && activeIncomingCall && (
                <div className="relative z-10 flex-1 flex flex-col justify-between px-7 pt-10 pb-8">
                  <div className="flex flex-col items-center text-center">
                    <span className="text-[11px] uppercase tracking-[0.22em] text-[#A39B8F] mb-5">
                      Incoming Call
                    </span>

                    <div className="mb-5">
                      <CharacterAvatar
                        characterId={activeIncomingCall.callerId}
                        size="2xl"
                      />
                    </div>

                    <h3 className="font-serif-noir text-2xl font-semibold text-[#EAE4D9] tracking-tight">
                      {activeIncomingCall.callerName}
                    </h3>
                    <p className="text-xs text-[#A39B8F] mt-1.5">
                      {getGroundedCallSubtitle(
                        activeIncomingCall.callerId,
                        activeIncomingCall.subtitle
                      )}
                    </p>

                    {/* Restrained quiet ringing indicator */}
                    <div className="mt-6 flex items-center gap-1.5 text-[11px] text-[#7A756D]">
                      <motion.span
                        animate={{ opacity: [0.35, 1, 0.35] }}
                        transition={{ duration: 1.5, repeat: Infinity, ease: 'easeInOut' }}
                        className="w-1.5 h-1.5 rounded-full bg-[#B8935A]"
                      />
                      <span>Riverstone Mobile · Ringing</span>
                    </div>
                  </div>

                  {/* Authentic Circular Decline & Answer Controls */}
                  <div className="pt-8">
                    <div className="flex items-center justify-around px-2">
                      <div className="flex flex-col items-center gap-2">
                        <button
                          type="button"
                          onClick={handleDecline}
                          className="w-16 h-16 rounded-full bg-[#9B2C2C] hover:bg-[#7F1D1D] active:scale-95 text-[#EAE4D9] flex items-center justify-center transition cursor-pointer shadow-[0_8px_20px_rgba(0,0,0,0.45)]"
                          aria-label="Decline call and send to voicemail"
                        >
                          <PhoneOff className="w-6 h-6" />
                        </button>
                        <span className="text-xs text-[#A39B8F]">Decline</span>
                      </div>

                      <div className="flex flex-col items-center gap-2">
                        <button
                          type="button"
                          onClick={handleAnswer}
                          className="w-16 h-16 rounded-full bg-[#3D6B52] hover:bg-[#497E61] active:scale-95 text-[#EAE4D9] flex items-center justify-center transition cursor-pointer shadow-[0_8px_20px_rgba(0,0,0,0.45)]"
                          aria-label="Answer call"
                        >
                          <Phone className="w-6 h-6" />
                        </button>
                        <span className="text-xs text-[#A39B8F]">Answer</span>
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {/* =============================================================
                  STATE 2: ACTIVE CONNECTED CALL + LIVE CAPTIONS
                 ============================================================= */}
              {activeCall && (
                <div className="relative z-10 flex-1 flex flex-col justify-between px-6 pt-6 pb-7 gap-5">
                  {/* Caller Header + Live Timer */}
                  <div className="flex flex-col items-center text-center">
                    <CharacterAvatar
                      characterId={activeCall.callerId}
                      size="xl"
                    />
                    <h3 className="font-serif-noir text-xl font-semibold text-[#EAE4D9] mt-3.5 tracking-tight">
                      {activeCall.callerName}
                    </h3>
                    <p className="text-[11px] text-[#7A756D] mt-0.5">{activeCall.subtitle}</p>

                    <div className="mt-2.5 flex items-center gap-2 text-xs font-mono-terminal tabular-nums text-[#A39B8F]">
                      <span>{callEnded ? 'Call Ended' : formatCallTimer(elapsedSec)}</span>
                      {!callEnded && (
                        <>
                          <span className="text-[#6E685F]">·</span>
                          <span>Recording</span>
                        </>
                      )}
                    </div>

                    {/* Minimalist Voice-Level Bar */}
                    <div
                      className="mt-4 h-5 flex items-center justify-center gap-1"
                      aria-hidden="true"
                    >
                      {[0, 1, 2, 3, 4, 5, 6].map((idx) => (
                        <motion.span
                          key={idx}
                          animate={
                            isVoicePlaying && !callEnded
                              ? {
                                  height: [
                                    '4px',
                                    `${8 + ((idx * 5) % 11)}px`,
                                    '5px',
                                    `${10 + ((idx * 3) % 9)}px`,
                                    '4px',
                                  ],
                                }
                              : { height: '3px' }
                          }
                          transition={
                            isVoicePlaying && !callEnded
                              ? {
                                  duration: 1.1 + (idx % 3) * 0.2,
                                  repeat: Infinity,
                                  delay: idx * 0.09,
                                  ease: 'easeInOut',
                                }
                              : { duration: 0.2 }
                          }
                          className={`w-[2.5px] rounded-full ${
                            callEnded ? 'bg-[#6E685F]/45' : 'bg-[#EAE4D9]/65'
                          }`}
                        />
                      ))}
                    </div>
                  </div>

                  {/* Filmic Live Subtitle Caption Box */}
                  {subtitlesEnabled && activeTranscriptLine && (
                    <div className="rounded-2xl bg-[#18191D] border border-white/[0.08] px-4 py-3.5 text-left min-h-[116px] flex flex-col justify-center">
                      <div className="flex items-center justify-between gap-2 mb-1.5">
                        <span className="text-[10px] font-medium uppercase tracking-[0.16em] text-[#B8935A]">
                          {activeTranscriptLine.speaker}
                        </span>
                        <span className="text-[10px] font-mono-terminal text-[#7A756D] tabular-nums">
                          {activeTranscriptLine.time}
                        </span>
                      </div>
                      <p className="text-[13px] text-[#EAE4D9] leading-relaxed">
                        {activeTranscriptLine.line}
                      </p>
                      {activeTranscriptLine.stageDirection && (
                        <p className="text-[11px] italic text-[#A39B8F] mt-1.5 leading-snug">
                          {activeTranscriptLine.stageDirection}
                        </p>
                      )}
                    </div>
                  )}

                  {/* Bottom Active Call Actions */}
                  <div className="flex flex-col items-center gap-3 pt-1">
                    {!callEnded ? (
                      <>
                        <div className="flex flex-col items-center gap-1.5">
                          <button
                            type="button"
                            onClick={handleHangUp}
                            className="w-14 h-14 rounded-full bg-[#9B2C2C] hover:bg-[#7F1D1D] active:scale-95 text-[#EAE4D9] flex items-center justify-center transition cursor-pointer shadow-[0_8px_20px_rgba(0,0,0,0.45)]"
                            aria-label="End call"
                          >
                            <PhoneOff className="w-5 h-5" />
                          </button>
                          <span className="text-[11px] text-[#A39B8F]">End Call</span>
                        </div>

                        <button
                          type="button"
                          onClick={handleOpenRecorder}
                          className="inline-flex items-center gap-1.5 text-[11px] text-[#A39B8F] hover:text-[#EAE4D9] transition cursor-pointer"
                        >
                          <Disc3 className="w-3.5 h-3.5 text-[#B8935A]" />
                          <span>Inspect in Voice Recorder</span>
                        </button>
                      </>
                    ) : (
                      <div className="w-full space-y-2.5">
                        <p className="text-[11px] text-center text-[#A39B8F]">
                          Call saved to Voice Recorder transcript archive.
                        </p>
                        <div className="grid grid-cols-2 gap-2.5">
                          <button
                            type="button"
                            onClick={handleOpenRecorder}
                            className="py-2.5 px-3 rounded-xl bg-[#23252A] hover:bg-[#2B2E35] border border-white/10 text-xs font-medium text-[#EAE4D9] transition cursor-pointer"
                          >
                            Voice Recorder
                          </button>
                          <button
                            type="button"
                            onClick={handleHangUp}
                            className="py-2.5 px-3 rounded-xl bg-[#1C1D21] hover:bg-[#23252A] border border-white/10 text-xs font-medium text-[#A39B8F] hover:text-[#EAE4D9] transition cursor-pointer"
                          >
                            Close
                          </button>
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              )}

              {/* Subtle Home Bar */}
              <div className="relative z-10 pb-2 pt-1 flex justify-center shrink-0">
                <div className="w-28 h-1 rounded-full bg-white/20" />
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
