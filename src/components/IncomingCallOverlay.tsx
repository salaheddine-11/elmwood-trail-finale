import React from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Phone, PhoneOff, Radio } from 'lucide-react';
import { useGameStore } from '../engine/store';
import { AUDIO_RECORDINGS } from '../data/callsData';
import { audioEngine } from '../engine/audioEngine';
import { CharacterAvatar } from './CharacterAvatar';

export const IncomingCallOverlay: React.FC = () => {
  const activeIncomingCall = useGameStore((s) => s.activeIncomingCall);
  const acceptIncomingCall = useGameStore((s) => s.acceptIncomingCall);
  const dismissIncomingCall = useGameStore((s) => s.dismissIncomingCall);
  const setActiveTab = useGameStore((s) => s.setActiveTab);

  const handleAnswer = () => {
    if (!activeIncomingCall) return;
    const rec = AUDIO_RECORDINGS.find((r) => r.id === activeIncomingCall.recordingId);
    acceptIncomingCall(activeIncomingCall.recordingId);
    setActiveTab('audio');
    if (rec) {
      void audioEngine.playVoiceClip(rec.voiceFile);
    }
  };

  const handleVoicemail = () => {
    audioEngine.playSfx('click');
    dismissIncomingCall();
  };

  return (
    <AnimatePresence>
      {activeIncomingCall && (
        <motion.div
          key={activeIncomingCall.recordingId}
          initial={{ opacity: 0, y: -24, scale: 0.94 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: -18, scale: 0.95 }}
          transition={{ duration: 0.32, ease: 'easeOut' }}
          className="fixed top-16 right-5 left-5 sm:left-auto z-[60] sm:w-[375px] rounded-2xl bg-[#09111c]/95 backdrop-blur-xl border border-emerald-500/40 shadow-[0_24px_64px_rgba(0,0,0,0.85)] overflow-hidden"
          role="alertdialog"
          aria-label={`Incoming call from ${activeIncomingCall.callerName}`}
        >
          {/* Subtle animated top signal bar */}
          <div className="h-1 w-full bg-gradient-to-r from-emerald-500 via-teal-300 to-amber-400 animate-pulse" />

          <div className="p-5 space-y-4">
            {/* Header badge */}
            <div className="flex items-center justify-between">
              <div className="inline-flex items-center gap-2 px-2.5 py-1 rounded-full bg-emerald-500/15 border border-emerald-500/35">
                <span className="relative flex h-2 w-2">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75" />
                  <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-400" />
                </span>
                <span className="text-[10px] font-bold uppercase tracking-[0.22em] text-emerald-300">
                  Incoming Call
                </span>
              </div>

              <span className="inline-flex items-center gap-1 text-[10px] font-mono-terminal text-slate-400">
                <Radio className="w-3 h-3 text-teal-400 animate-pulse" />
                ENCRYPTED LINE
              </span>
            </div>

            {/* Caller Identity + Pulsing Concentric Ring Waves */}
            <div className="flex items-center gap-4">
              <div className="relative flex items-center justify-center shrink-0">
                <motion.span
                  animate={{ scale: [1, 1.48], opacity: [0.65, 0] }}
                  transition={{ duration: 1.8, repeat: Infinity, ease: 'easeOut' }}
                  className="absolute inset-0 rounded-full border-2 border-emerald-400/60 pointer-events-none"
                />
                <motion.span
                  animate={{ scale: [1, 1.75], opacity: [0.45, 0] }}
                  transition={{ duration: 1.8, repeat: Infinity, delay: 0.6, ease: 'easeOut' }}
                  className="absolute inset-0 rounded-full border border-teal-400/45 pointer-events-none"
                />
                <CharacterAvatar
                  characterId={activeIncomingCall.callerId}
                  size="lg"
                  ring
                />
              </div>

              <div className="min-w-0 flex-1">
                <h3 className="text-lg font-serif-noir font-bold text-slate-50 truncate">
                  {activeIncomingCall.callerName}
                </h3>
                <p className="text-xs text-slate-300/90 mt-0.5 leading-snug">
                  {activeIncomingCall.subtitle}
                </p>

                {/* Live ringing cadence dots */}
                <div className="flex items-center gap-1.5 mt-2">
                  {[0, 1, 2, 3, 4].map((bar) => (
                    <motion.span
                      key={bar}
                      animate={{ height: ['4px', '12px', '4px'] }}
                      transition={{
                        duration: 0.9,
                        repeat: Infinity,
                        delay: bar * 0.14,
                        ease: 'easeInOut',
                      }}
                      className="w-1 rounded-full bg-emerald-400/80"
                    />
                  ))}
                  <span className="text-[10px] uppercase tracking-widest text-emerald-300/80 ml-1">
                    Ringing...
                  </span>
                </div>
              </div>
            </div>

            {/* Action Buttons */}
            <div className="grid grid-cols-2 gap-2.5 pt-1">
              <button
                type="button"
                onClick={handleAnswer}
                className="flex items-center justify-center gap-2 py-2.5 px-3 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-500 hover:from-emerald-400 hover:to-teal-400 text-slate-950 font-bold text-xs shadow-lg shadow-emerald-950/50 transition cursor-pointer"
              >
                <Phone className="w-3.5 h-3.5 fill-slate-950" />
                Answer Call
              </button>

              <button
                type="button"
                onClick={handleVoicemail}
                className="flex items-center justify-center gap-2 py-2.5 px-3 rounded-xl bg-rose-950/75 hover:bg-rose-900/85 border border-rose-500/45 text-rose-200 font-semibold text-xs transition cursor-pointer"
              >
                <PhoneOff className="w-3.5 h-3.5 text-rose-400" />
                Send to Voicemail
              </button>
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
