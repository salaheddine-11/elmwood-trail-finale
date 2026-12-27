import React, { useEffect, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import {
  Wifi,
  Battery,
  ShieldAlert,
  Lock,
  Unlock,
  MessageSquare,
  BookLock,
  CheckCircle2,
  AlertTriangle,
} from 'lucide-react';
import { useGameStore } from '../engine/store';
import { CHAT_THREADS, ZOEY_DIARY_PAGES } from '../data/chatsData';
import { EVIDENCE_ITEMS } from '../data/evidenceData';
import { CharacterAvatar } from './CharacterAvatar';
import { audioEngine } from '../engine/audioEngine';

export const PhoneDevice: React.FC = () => {
  const {
    flags,
    chatLogs,
    activeChatNodes,
    selectedAdamThread,
    selectedZoeyThread,
    selectThread,
    chooseChatOption,
    presentEvidenceInChat,
    typingThreadId,
    unreadThreads,
    unlockedEvidence,
    setFlag,
  } = useGameStore();

  const [zoeyTab, setZoeyTab] = useState<'chats' | 'diary'>('chats');
  const [diaryInputs, setDiaryInputs] = useState<Record<string, string>>({});
  const [diaryErrors, setDiaryErrors] = useState<Record<string, string>>({});
  const [proofFeedback, setProofFeedback] = useState<{ ok: boolean; msg: string } | null>(null);

  const adamBottomRef = useRef<HTMLDivElement | null>(null);

  const adamThreads = CHAT_THREADS.filter(
    (t) => t.phone === 'adam' && (!t.unlockedByFlag || Boolean(flags[t.unlockedByFlag]))
  );
  const zoeyThreads = CHAT_THREADS.filter((t) => t.phone === 'zoey');

  const currentAdamThread =
    adamThreads.find((t) => t.id === selectedAdamThread) ?? adamThreads[0];
  const currentZoeyThread =
    zoeyThreads.find((t) => t.id === selectedZoeyThread) ?? zoeyThreads[0];

  const adamMessages = chatLogs[currentAdamThread?.id] ?? [];
  const adamActiveNodeId = activeChatNodes[currentAdamThread?.id];
  const adamActiveNode =
    adamActiveNodeId && currentAdamThread ? currentAdamThread.nodes[adamActiveNodeId] : null;
  const isAdamTyping = typingThreadId === currentAdamThread?.id;

  useEffect(() => {
    adamBottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [adamMessages.length, isAdamTyping, selectedAdamThread]);

  const handleUnlockDiary = (pageId: string, expected: string, flag?: string) => {
    const val = (diaryInputs[pageId] || '').trim().toUpperCase();
    if (val === expected.toUpperCase()) {
      audioEngine.playSfx('unlock');
      if (flag) setFlag(flag, true);
      setDiaryErrors((e) => ({ ...e, [pageId]: '' }));
    } else {
      audioEngine.playSfx('alert');
      setDiaryErrors((e) => ({ ...e, [pageId]: 'Incorrect keyword. Re-read Zoey’s clues carefully.' }));
    }
  };

  return (
    <div className="w-full h-full grid grid-cols-1 lg:grid-cols-12 gap-5 p-5 overflow-hidden">
      {/* ============================================================
          LEFT DEVICE: ADAM LANE'S PHONE (PRIMARY INVESTIGATION PHONE)
         ============================================================ */}
      <div className="lg:col-span-7 h-full flex flex-col rounded-[26px] bg-[#0a1019]/95 border border-slate-700/70 shadow-[0_20px_60px_rgba(0,0,0,0.75)] overflow-hidden">
        {/* Phone Top Bezel */}
        <div className="px-5 py-2.5 bg-[#070b12] border-b border-slate-800/80 flex items-center justify-between text-[11px] text-slate-400">
          <span className="font-semibold text-amber-400 tracking-wider">ADAM LANE • PHONE</span>
          <div className="flex items-center gap-2.5">
            <span>RIVERSTONE 5G</span>
            <Wifi className="w-3.5 h-3.5 text-teal-400" />
            <Battery className="w-4 h-4 text-emerald-400" />
          </div>
        </div>

        <div className="flex-1 flex min-h-0 overflow-hidden">
          {/* Contact Sidebar */}
          <div className="w-56 shrink-0 border-r border-slate-800/80 bg-[#080d15] flex flex-col overflow-y-auto">
            <div className="px-3.5 py-2.5 text-[10px] font-bold uppercase tracking-widest text-slate-500 border-b border-slate-800/60">
              Active Threads ({adamThreads.length})
            </div>
            {adamThreads.map((t) => {
              const active = t.id === currentAdamThread?.id;
              const unread = unreadThreads.includes(t.id);
              const lastMsg = (chatLogs[t.id] || []).slice(-1)[0];
              return (
                <button
                  key={t.id}
                  onClick={() => {
                    setProofFeedback(null);
                    selectThread('adam', t.id);
                  }}
                  className={`w-full text-left px-3 py-3 border-b border-slate-800/50 flex items-center gap-2.5 transition cursor-pointer ${
                    active ? 'bg-slate-800/80 border-l-2 border-l-amber-400' : 'hover:bg-slate-900/70'
                  }`}
                >
                  <CharacterAvatar characterId={t.contactId} size="sm" ring={active} />
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center justify-between gap-1">
                      <span className="text-xs font-semibold text-slate-100 truncate">
                        {t.title}
                      </span>
                      {unread && <span className="w-2 h-2 rounded-full bg-rose-500 shrink-0" />}
                    </div>
                    <div className="text-[11px] text-slate-400 truncate mt-0.5">
                      {lastMsg?.text ?? t.subtitle}
                    </div>
                  </div>
                </button>
              );
            })}
          </div>

          {/* Active Chat Conversation */}
          <div className="flex-1 flex flex-col min-w-0 bg-[#0b111b]">
            {currentAdamThread && (
              <>
                <div className="px-4 py-3 border-b border-slate-800/80 bg-[#0a1019] flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <CharacterAvatar characterId={currentAdamThread.contactId} size="md" ring />
                    <div>
                      <div className="text-sm font-bold text-slate-100">
                        {currentAdamThread.title}
                      </div>
                      <div className="text-[11px] text-teal-400/90">
                        {currentAdamThread.subtitle}
                      </div>
                    </div>
                  </div>
                </div>

                {/* Message Feed */}
                <div className="flex-1 overflow-y-auto px-4 py-4 space-y-3">
                  {adamMessages.map((msg) => {
                    const isAdam = msg.sender === 'adam';
                    return (
                      <motion.div
                        key={msg.id}
                        initial={{ opacity: 0, y: 8 }}
                        animate={{ opacity: 1, y: 0 }}
                        className={`flex flex-col ${isAdam ? 'items-end' : 'items-start'}`}
                      >
                        <div
                          className={`max-w-[82%] rounded-2xl px-4 py-2.5 text-xs leading-relaxed shadow ${
                            isAdam
                              ? 'bg-gradient-to-br from-amber-500/25 to-amber-600/20 border border-amber-500/40 text-amber-50 rounded-br-sm'
                              : 'bg-slate-800/90 border border-slate-700/70 text-slate-100 rounded-bl-sm'
                          }`}
                        >
                          {!isAdam && (
                            <div className="text-[10px] font-bold uppercase tracking-wider text-teal-400 mb-1">
                              {msg.sender}
                            </div>
                          )}
                          {msg.image && (
                            <img
                              src={msg.image}
                              alt="Evidence attachment"
                              className="w-full max-w-[260px] rounded-xl mb-2 border border-slate-700/80"
                            />
                          )}
                          <p>{msg.text}</p>
                          <div className="text-[10px] text-slate-400/80 text-right mt-1">
                            {msg.timestamp}
                          </div>
                        </div>
                      </motion.div>
                    );
                  })}

                  {isAdamTyping && (
                    <div className="flex items-center gap-1.5 px-3 py-2 w-fit rounded-2xl bg-slate-800/80 border border-slate-700/60">
                      <span className="w-1.5 h-1.5 rounded-full bg-teal-400 animate-bounce" />
                      <span className="w-1.5 h-1.5 rounded-full bg-teal-400 animate-bounce [animation-delay:120ms]" />
                      <span className="w-1.5 h-1.5 rounded-full bg-teal-400 animate-bounce [animation-delay:240ms]" />
                    </div>
                  )}
                  <div ref={adamBottomRef} />
                </div>

                {/* Reply Choices OR Evidence Confrontation Bar */}
                <div className="p-3.5 bg-[#080d14] border-t border-slate-800/90 space-y-2">
                  {!isAdamTyping && adamActiveNode?.confrontation && (
                    <div className="space-y-2.5">
                      <div className="flex items-center gap-2 text-xs font-bold text-rose-400">
                        <ShieldAlert className="w-4 h-4 shrink-0" />
                        <span>{adamActiveNode.confrontation.prompt}</span>
                      </div>
                      {proofFeedback && (
                        <div
                          className={`text-xs px-3 py-1.5 rounded-lg border flex items-center gap-2 ${
                            proofFeedback.ok
                              ? 'bg-emerald-500/15 border-emerald-500/40 text-emerald-200'
                              : 'bg-rose-500/15 border-rose-500/40 text-rose-200'
                          }`}
                        >
                          <AlertTriangle className="w-3.5 h-3.5 shrink-0" />
                          {proofFeedback.msg}
                        </div>
                      )}
                      <div className="flex flex-wrap gap-2 max-h-28 overflow-y-auto">
                        {EVIDENCE_ITEMS.filter((e) => unlockedEvidence.includes(e.id)).map((ev) => (
                          <button
                            key={ev.id}
                            onClick={() => {
                              const res = presentEvidenceInChat(currentAdamThread.id, ev.id);
                              setProofFeedback({ ok: res.ok, msg: res.message });
                            }}
                            className="px-3 py-1.5 rounded-lg bg-rose-500/15 hover:bg-rose-500/30 border border-rose-500/40 text-rose-100 text-xs font-semibold transition cursor-pointer"
                          >
                            Present: {ev.title}
                          </button>
                        ))}
                      </div>
                    </div>
                  )}

                  {!isAdamTyping && adamActiveNode?.choices && (
                    <div className="space-y-1.5">
                      {adamActiveNode.choices.map((ch) => (
                        <button
                          key={ch.id}
                          onClick={() => chooseChatOption(currentAdamThread.id, ch)}
                          className="w-full text-left px-3.5 py-2.5 rounded-xl bg-slate-900 hover:bg-amber-500/15 border border-slate-700/80 hover:border-amber-400/60 text-xs text-slate-100 transition cursor-pointer"
                        >
                          <span className="text-amber-400 font-bold mr-2">▸</span>
                          {ch.label}
                        </button>
                      ))}
                    </div>
                  )}

                  {!isAdamTyping && !adamActiveNode?.choices && !adamActiveNode?.confrontation && (
                    <div className="text-[11px] text-slate-500 text-center py-1">
                      Thread up to date — check your active lead or inspect other tools.
                    </div>
                  )}
                </div>
              </>
            )}
          </div>
        </div>
      </div>

      {/* ============================================================
          RIGHT DEVICE: ZOEY LEONARD'S PHONE (RECOVERED EVIDENCE + DIARY)
         ============================================================ */}
      <div className="lg:col-span-5 h-full flex flex-col rounded-[26px] bg-[#0c101a]/95 border border-amber-500/25 shadow-[0_20px_60px_rgba(0,0,0,0.75)] overflow-hidden">
        <div className="px-5 py-2.5 bg-[#090c14] border-b border-slate-800/80 flex items-center justify-between text-[11px]">
          <span className="font-semibold text-rose-300 tracking-wider">
            ZOEY LEONARD • EVIDENCE PHONE
          </span>
          <div className="flex items-center gap-1 bg-slate-900 p-0.5 rounded-lg border border-slate-800">
            <button
              onClick={() => setZoeyTab('chats')}
              className={`flex items-center gap-1 px-2.5 py-1 rounded-md text-[11px] font-semibold cursor-pointer ${
                zoeyTab === 'chats' ? 'bg-rose-500/20 text-rose-200' : 'text-slate-400'
              }`}
            >
              <MessageSquare className="w-3 h-3" />
              Recovered
            </button>
            <button
              onClick={() => setZoeyTab('diary')}
              className={`flex items-center gap-1 px-2.5 py-1 rounded-md text-[11px] font-semibold cursor-pointer ${
                zoeyTab === 'diary' ? 'bg-amber-500/20 text-amber-200' : 'text-slate-400'
              }`}
            >
              <BookLock className="w-3 h-3" />
              Diary (11–12)
            </button>
          </div>
        </div>

        {zoeyTab === 'chats' ? (
          <div className="flex-1 flex flex-col min-h-0">
            <div className="flex border-b border-slate-800 bg-[#080c13] px-3 py-2 gap-2 overflow-x-auto">
              {zoeyThreads.map((t) => (
                <button
                  key={t.id}
                  onClick={() => selectThread('zoey', t.id)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-semibold shrink-0 border cursor-pointer transition ${
                    currentZoeyThread?.id === t.id
                      ? 'bg-rose-500/15 border-rose-400/50 text-rose-100'
                      : 'bg-slate-900/70 border-slate-800 text-slate-400 hover:text-slate-200'
                  }`}
                >
                  {t.title}
                </button>
              ))}
            </div>

            <div className="flex-1 overflow-y-auto p-4 space-y-3">
              {currentZoeyThread &&
                (chatLogs[currentZoeyThread.id] || []).map((msg) => {
                  const isZoey = msg.sender === 'zoey';
                  return (
                    <div
                      key={msg.id}
                      className={`flex flex-col ${isZoey ? 'items-end' : 'items-start'}`}
                    >
                      <div
                        className={`max-w-[85%] rounded-2xl px-3.5 py-2.5 text-xs leading-relaxed ${
                          isZoey
                            ? 'bg-rose-500/20 border border-rose-500/35 text-rose-50 rounded-br-sm'
                            : 'bg-slate-800/85 border border-slate-700/70 text-slate-200 rounded-bl-sm'
                        }`}
                      >
                        <div className="text-[10px] font-bold uppercase tracking-wider text-amber-300/90 mb-0.5">
                          {msg.sender}
                        </div>
                        <p>{msg.text}</p>
                        <div className="text-[10px] text-slate-400 text-right mt-1">
                          {msg.timestamp}
                        </div>
                      </div>
                    </div>
                  );
                })}
            </div>
          </div>
        ) : (
          <div className="flex-1 overflow-y-auto p-4 space-y-4">
            {ZOEY_DIARY_PAGES.map((page) => {
              const unlocked = Boolean(page.unlockFlag && flags[page.unlockFlag]);
              return (
                <div
                  key={page.id}
                  className="rounded-2xl bg-[#111521] border border-amber-500/25 p-4 space-y-2.5"
                >
                  <div className="flex items-center justify-between">
                    <div>
                      <div className="text-[10px] font-bold uppercase tracking-widest text-amber-400">
                        {page.date}
                      </div>
                      <h4 className="font-serif-noir text-sm font-bold text-slate-100">
                        {page.title}
                      </h4>
                    </div>
                    {unlocked ? (
                      <span className="flex items-center gap-1 text-[11px] font-semibold text-emerald-400">
                        <Unlock className="w-3.5 h-3.5" /> Unlocked
                      </span>
                    ) : (
                      <Lock className="w-4 h-4 text-amber-400/80" />
                    )}
                  </div>

                  {unlocked ? (
                    <div className="space-y-2 font-serif-noir text-xs text-amber-50/90 leading-relaxed border-t border-slate-800 pt-2.5">
                      {page.content.map((p, idx) => (
                        <p key={idx}>{p}</p>
                      ))}
                      <div className="flex items-center gap-1.5 text-[11px] text-emerald-300 font-sans pt-1">
                        <CheckCircle2 className="w-3.5 h-3.5" />
                        Logged in Detective Archive
                      </div>
                    </div>
                  ) : (
                    <div className="space-y-2 border-t border-slate-800 pt-2.5">
                      <p className="text-xs text-slate-300 italic">{page.riddle}</p>
                      <div className="flex gap-2">
                        <input
                          type="text"
                          value={diaryInputs[page.id] || ''}
                          onChange={(e) =>
                            setDiaryInputs((d) => ({ ...d, [page.id]: e.target.value }))
                          }
                          onKeyDown={(e) => {
                            if (e.key === 'Enter') {
                              handleUnlockDiary(page.id, page.answer, page.unlockFlag);
                            }
                          }}
                          placeholder="Enter keyword..."
                          className="flex-1 px-3 py-1.5 rounded-lg bg-slate-950 border border-slate-700 text-xs text-slate-100 uppercase tracking-widest focus:outline-none focus:border-amber-400"
                        />
                        <button
                          onClick={() => handleUnlockDiary(page.id, page.answer, page.unlockFlag)}
                          className="px-3.5 py-1.5 rounded-lg bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-xs cursor-pointer"
                        >
                          Unlock
                        </button>
                      </div>
                      {diaryErrors[page.id] && (
                        <p className="text-[11px] text-rose-400">{diaryErrors[page.id]}</p>
                      )}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};
