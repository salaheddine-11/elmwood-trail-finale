import React, { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  Wifi,
  Battery,
  BatteryWarning,
  Signal,
  ShieldAlert,
  ShieldCheck,
  Lock,
  Unlock,
  MessageSquare,
  BookLock,
  CheckCircle2,
  AlertTriangle,
  Images,
  StickyNote,
  Pin,
  MapPin,
  Camera,
  ChevronLeft,
  ChevronRight,
  HelpCircle,
  Sparkles,
  Zap,
  Fingerprint,
  FileText,
  Cpu,
  Package,
  UserSearch,
  ScanSearch,
  Radio,
  Eye,
} from 'lucide-react';
import { useGameStore } from '../engine/store';
import { CHAT_THREADS, ZOEY_DIARY_PAGES } from '../data/chatsData';
import { ZOEY_GALLERY_PHOTOS, ZOEY_NOTES } from '../data/zoeyPhoneData';
import { EVIDENCE_ITEMS } from '../data/evidenceData';
import { getCharacterDisplay } from '../data/characters';
import { ChatThreadConfig, EvidenceItem, ZoeyPhotoItem } from '../engine/types';
import { CharacterAvatar } from './CharacterAvatar';
import { audioEngine } from '../engine/audioEngine';

type ZoeyAppTab = 'chats' | 'gallery' | 'notes' | 'diary';

const ACT_CLOCKS: Record<number, string> = {
  1: '11:52 PM',
  2: '12:36 AM',
  3: '01:58 AM',
  4: '02:51 AM',
};

function getThreadDisplay(
  thread: ChatThreadConfig,
  flags: Record<string, boolean | string | number>
): { title: string; subtitle: string } {
  if (thread.dynamicTitle && flags[thread.dynamicTitle.flag]) {
    return {
      title: thread.dynamicTitle.title,
      subtitle: thread.dynamicTitle.subtitle,
    };
  }
  return {
    title: thread.title,
    subtitle: thread.subtitle,
  };
}

function getCategoryIcon(category: EvidenceItem['category']) {
  switch (category) {
    case 'forensic':
      return Fingerprint;
    case 'digital':
      return Cpu;
    case 'document':
      return FileText;
    case 'photo':
      return Camera;
    case 'physical':
    default:
      return Package;
  }
}

const ContactAvatarSafe: React.FC<{
  characterId: string;
  size?: 'sm' | 'md' | 'lg';
  ring?: boolean;
  flags: Record<string, boolean | string | number>;
  overrideInitials?: string;
}> = ({ characterId, size = 'md', ring = false, flags, overrideInitials }) => {
  const display = getCharacterDisplay(characterId, flags);
  const dims =
    size === 'sm' ? 'w-8 h-8 text-xs' : size === 'lg' ? 'w-14 h-14 text-lg' : 'w-10 h-10 text-sm';

  if (display.hidePortrait) {
    return (
      <div
        className={`${dims} relative rounded-full overflow-hidden shrink-0 flex items-center justify-center font-bold tracking-wider select-none`}
        style={{
          background: `radial-gradient(circle at 30% 25%, ${display.accentColor}38, #090d16 82%)`,
          border: `1.5px solid ${ring ? display.accentColor : `${display.accentColor}66`}`,
          boxShadow: ring ? `0 0 12px ${display.accentColor}44` : undefined,
        }}
      >
        <span className="font-mono-terminal text-slate-100 drop-shadow">
          {overrideInitials ?? display.initials}
        </span>
      </div>
    );
  }

  return <CharacterAvatar characterId={characterId} size={size} ring={ring} />;
};

const ResilientPhoto: React.FC<{
  src?: string;
  alt: string;
  className?: string;
  fallbackLabel?: string;
  category?: EvidenceItem['category'];
  compact?: boolean;
}> = ({ src, alt, className = '', fallbackLabel, category = 'photo', compact = false }) => {
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    setFailed(false);
  }, [src]);

  const FallbackIcon = getCategoryIcon(category);

  if (!src || failed) {
    return (
      <div
        className={`${className} relative flex flex-col items-center justify-center bg-gradient-to-br from-slate-900 via-[#0e1524] to-slate-950 border border-slate-700/60 overflow-hidden select-none`}
      >
        <div
          className="absolute inset-0 opacity-20 pointer-events-none"
          style={{
            backgroundImage:
              'linear-gradient(rgba(148,163,184,0.18) 1px, transparent 1px), linear-gradient(90deg, rgba(148,163,184,0.18) 1px, transparent 1px)',
            backgroundSize: compact ? '10px 10px' : '18px 18px',
          }}
        />
        <FallbackIcon
          className={`${compact ? 'w-4 h-4' : 'w-6 h-6 mb-1.5'} text-amber-400/75 relative z-10`}
        />
        {!compact && (
          <span className="text-[10px] font-mono-terminal uppercase tracking-widest text-slate-400 px-2 text-center relative z-10 line-clamp-2">
            {fallbackLabel ?? 'Forensic Capture'}
          </span>
        )}
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      onError={() => setFailed(true)}
      className={className}
      loading="lazy"
    />
  );
};

const CrackedGlassOverlay: React.FC = () => (
  <svg
    viewBox="0 0 360 640"
    preserveAspectRatio="none"
    aria-hidden="true"
    className="pointer-events-none select-none absolute inset-0 w-full h-full z-30 opacity-80"
  >
    <defs>
      <linearGradient id="crackGlint" x1="1" y1="0" x2="0.4" y2="0.5">
        <stop offset="0%" stopColor="#fef3c7" stopOpacity="0.42" />
        <stop offset="45%" stopColor="#e2e8f0" stopOpacity="0.22" />
        <stop offset="100%" stopColor="#94a3b8" stopOpacity="0" />
      </linearGradient>
    </defs>

    {/* Top-right impact spiderweb fracture */}
    <g fill="none" strokeLinecap="round" strokeLinejoin="round">
      {/* Subtle dark refraction shadow */}
      <g stroke="rgba(2, 6, 23, 0.55)" strokeWidth="1.2" transform="translate(0.7, 0.9)">
        <path d="M358 14 L322 44 L292 61 L254 96" />
        <path d="M322 44 L310 92 L286 138" />
        <path d="M322 44 L356 76" />
        <path d="M339 29 L302 22 L274 6" />
        <path d="M292 61 L262 56" />
        <path d="M310 92 L344 114" />
      </g>

      {/* Primary bright hairline fracture */}
      <g stroke="url(#crackGlint)" strokeWidth="0.9">
        <path d="M358 14 L322 44 L292 61 L254 96" />
        <path d="M322 44 L310 92 L286 138" />
        <path d="M322 44 L356 76" />
        <path d="M339 29 L302 22 L274 6" />
        <path d="M292 61 L262 56" />
        <path d="M310 92 L344 114" />
      </g>

      {/* Fine micro-splinters */}
      <g stroke="rgba(255, 255, 255, 0.16)" strokeWidth="0.55">
        <path d="M342 36 L332 62 L352 94" />
        <path d="M322 44 L286 38" />
        <path d="M300 74 L276 82" />
        <path d="M316 70 L334 78" />
        {/* Tiny secondary corner chip near bottom-left bezel */}
        <path d="M4 608 L26 622 L42 638" />
        <path d="M26 622 L12 636" />
      </g>

      {/* Faint impact point glint */}
      <circle cx="322" cy="44" r="2.2" fill="rgba(254, 243, 199, 0.22)" />
    </g>
  </svg>
);

export const PhoneDevice: React.FC = () => {
  const {
    currentAct,
    flags,
    chatLogs,
    activeChatNodes,
    selectedAdamThread,
    selectedZoeyThread,
    selectThread,
    chooseChatOption,
    presentEvidenceInChat,
    typingThreads,
    unreadThreads,
    unlockedEvidence,
    inspectedZoeyPhotos,
    markZoeyPhotoInspected,
    openDossier,
    setFlag,
  } = useGameStore();

  const [zoeyTab, setZoeyTab] = useState<ZoeyAppTab>('chats');
  const [selectedGalleryPhoto, setSelectedGalleryPhoto] = useState<ZoeyPhotoItem | null>(null);
  const [diaryInputs, setDiaryInputs] = useState<Record<string, string>>({});
  const [diaryErrors, setDiaryErrors] = useState<Record<string, string>>({});
  const [diaryHintsOpen, setDiaryHintsOpen] = useState<Record<string, boolean>>({});
  const [proofError, setProofError] = useState<string | null>(null);
  const [shatterBanner, setShatterBanner] = useState<{ title: string; evidenceTitle: string } | null>(
    null
  );

  const adamBottomRef = useRef<HTMLDivElement | null>(null);

  const adamThreads = CHAT_THREADS.filter(
    (t) => t.phone === 'adam' && (!t.unlockedByFlag || Boolean(flags[t.unlockedByFlag]))
  );
  const zoeyThreads = CHAT_THREADS.filter((t) => t.phone === 'zoey');

  const currentAdamThread =
    adamThreads.find((t) => t.id === selectedAdamThread) ?? adamThreads[0];
  const currentZoeyThread =
    zoeyThreads.find((t) => t.id === selectedZoeyThread) ?? zoeyThreads[0];

  const adamMessages = currentAdamThread ? chatLogs[currentAdamThread.id] ?? [] : [];
  const adamActiveNodeId = currentAdamThread ? activeChatNodes[currentAdamThread.id] : null;
  const adamActiveNode =
    adamActiveNodeId && currentAdamThread ? currentAdamThread.nodes[adamActiveNodeId] : null;
  const isAdamTyping = Boolean(currentAdamThread && typingThreads.includes(currentAdamThread.id));

  const currentAdamHeader = currentAdamThread
    ? getThreadDisplay(currentAdamThread, flags)
    : { title: '', subtitle: '' };
  const currentAdamContactDisplay = currentAdamThread
    ? getCharacterDisplay(currentAdamThread.contactId, flags)
    : null;

  const unlockedDiaryCount = ZOEY_DIARY_PAGES.filter((p) =>
    Boolean(p.unlockFlag && flags[p.unlockFlag])
  ).length;

  useEffect(() => {
    adamBottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [adamMessages.length, isAdamTyping, selectedAdamThread]);

  useEffect(() => {
    if (!shatterBanner) return;
    const timer = window.setTimeout(() => setShatterBanner(null), 3000);
    return () => window.clearTimeout(timer);
  }, [shatterBanner]);

  const handleUnlockDiary = (pageId: string, expected: string, flag?: string) => {
    const val = (diaryInputs[pageId] || '').trim().toUpperCase();
    if (val === expected.toUpperCase()) {
      audioEngine.playSfx('unlock');
      if (flag) setFlag(flag, true);
      setDiaryErrors((e) => ({ ...e, [pageId]: '' }));
    } else {
      audioEngine.playSfx('alert');
      setDiaryErrors((e) => ({
        ...e,
        [pageId]: 'Incorrect keyword. Check Zoey’s recovered chats, notes, or hint.',
      }));
    }
  };

  const handleInspectZoeyPhoto = (photo: ZoeyPhotoItem) => {
    const alreadyInspected = inspectedZoeyPhotos.includes(photo.id);
    audioEngine.playSfx(alreadyInspected ? 'click' : 'evidence');
    markZoeyPhotoInspected(photo.id);
    setSelectedGalleryPhoto(photo);
  };

  const handlePresentProof = (ev: EvidenceItem) => {
    if (!currentAdamThread) return;
    const res = presentEvidenceInChat(currentAdamThread.id, ev.id);
    if (res.ok) {
      setProofError(null);
      setShatterBanner({
        title: res.message,
        evidenceTitle: ev.title,
      });
    } else {
      setProofError(res.message);
    }
  };

  const getChoiceToneClasses = (tone?: 'calm' | 'sharp' | 'empathetic' | 'confront') => {
    switch (tone) {
      case 'confront':
        return 'border-rose-500/40 hover:border-rose-400/80 hover:bg-rose-500/15';
      case 'empathetic':
        return 'border-teal-500/35 hover:border-teal-400/75 hover:bg-teal-500/12';
      case 'sharp':
        return 'border-sky-500/35 hover:border-sky-400/75 hover:bg-sky-500/12';
      case 'calm':
      default:
        return 'border-slate-700/80 hover:border-amber-400/65 hover:bg-amber-500/12';
    }
  };

  const getChoiceToneLabel = (tone?: 'calm' | 'sharp' | 'empathetic' | 'confront') => {
    switch (tone) {
      case 'confront':
        return { text: 'PRESS', color: 'text-rose-300 bg-rose-500/15 border-rose-500/30' };
      case 'empathetic':
        return { text: 'TRUST', color: 'text-teal-300 bg-teal-500/15 border-teal-500/30' };
      case 'sharp':
        return { text: 'SHARP', color: 'text-sky-300 bg-sky-500/15 border-sky-500/30' };
      case 'calm':
        return { text: 'CALM', color: 'text-amber-300 bg-amber-500/15 border-amber-500/30' };
      default:
        return null;
    }
  };

  return (
    <div className="w-full h-full grid grid-cols-1 lg:grid-cols-12 gap-5 p-4 lg:p-5 overflow-hidden">
      {/* =====================================================================
          LEFT DEVICE: ADAM LANE'S PHONE (7 COLS) — OBSIDIAN TITANIUM BEZEL
         ===================================================================== */}
      <div className="lg:col-span-7 h-full min-h-0 relative flex flex-col rounded-[32px] p-[5px] bg-gradient-to-b from-slate-600/75 via-slate-800/90 to-slate-900 shadow-[0_24px_65px_rgba(0,0,0,0.88),inset_0_1px_1px_rgba(255,255,255,0.18)]">
        {/* Side hardware button accents */}
        <div className="hidden lg:block absolute -left-[3px] top-24 w-[3px] h-10 rounded-l bg-slate-600/80" />
        <div className="hidden lg:block absolute -left-[3px] top-38 w-[3px] h-14 rounded-l bg-slate-600/80" />
        <div className="hidden lg:block absolute -right-[3px] top-32 w-[3px] h-16 rounded-r bg-slate-600/80" />

        {/* Inner OLED Chassis */}
        <div className="relative flex-1 min-h-0 flex flex-col rounded-[27px] bg-[#070b12] border border-slate-950 overflow-hidden">
          {/* Subtle Top Glass Specular Reflection */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 top-0 h-28 z-20"
            style={{
              background:
                'linear-gradient(168deg, rgba(255,255,255,0.085) 0%, rgba(148,163,184,0.03) 34%, rgba(255,255,255,0) 64%)',
            }}
          />

          {/* Smartphone Top Status Bar */}
          <div className="relative z-10 px-5 pt-2.5 pb-1.5 bg-[#05080e] flex items-center justify-between text-[11px] text-slate-300 select-none">
            <span className="font-semibold tracking-tight tabular-nums text-slate-200 w-24">
              {ACT_CLOCKS[currentAct] ?? '11:52 PM'}
            </span>
            {/* Dynamic Island / Earpiece Pill */}
            <div className="h-4 w-24 rounded-full bg-black border border-slate-800/90 flex items-center justify-between px-2.5 shadow-inner">
              <span className="w-8 h-1 rounded-full bg-slate-800" />
              <span className="w-2 h-2 rounded-full bg-slate-900 border border-slate-700/80 relative">
                <span className="absolute inset-0.5 rounded-full bg-sky-500/35" />
              </span>
            </div>
            <div className="flex items-center justify-end gap-1.5 w-24 text-slate-300">
              <Signal className="w-3.5 h-3.5 text-teal-400" />
              <span className="text-[10px] font-bold tracking-tight text-slate-400">5G</span>
              <Wifi className="w-3.5 h-3.5 text-teal-400" />
              <span className="text-[10px] font-semibold text-emerald-400/90 tabular-nums">78%</span>
              <Battery className="w-4 h-4 text-emerald-400" />
            </div>
          </div>

          {/* Device Identity Strip */}
          <div className="relative z-10 px-5 py-2 bg-[#080d16]/95 border-y border-slate-800/80 flex items-center justify-between text-[11px]">
            <div className="flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-amber-400 shadow-[0_0_8px_rgba(245,158,11,0.75)]" />
              <span className="font-bold text-amber-300 tracking-[0.14em] uppercase">
                Adam Lane • Case Phone
              </span>
            </div>
            <span className="text-[10px] font-mono-terminal text-slate-500 tracking-wider">
              RIVERSTONE ENCRYPTED LINE
            </span>
          </div>

          {/* Main Split View: Contacts + Active Thread */}
          <div className="flex-1 flex min-h-0 overflow-hidden">
            {/* Contact Sidebar */}
            <div className="w-52 xl:w-56 shrink-0 border-r border-slate-800/80 bg-[#070c14] flex flex-col overflow-y-auto">
              <div className="px-3.5 py-2.5 text-[10px] font-bold uppercase tracking-[0.16em] text-slate-500 border-b border-slate-800/60 flex items-center justify-between">
                <span>Messages</span>
                <span className="px-1.5 py-0.5 rounded bg-slate-800/80 text-slate-300 tabular-nums">
                  {adamThreads.length}
                </span>
              </div>
              {adamThreads.map((t) => {
                const active = t.id === currentAdamThread?.id;
                const unread = unreadThreads.includes(t.id);
                const isThreadTyping = typingThreads.includes(t.id);
                const lastMsg = (chatLogs[t.id] || []).slice(-1)[0];
                const tDisplay = getThreadDisplay(t, flags);

                return (
                  <button
                    key={t.id}
                    onClick={() => {
                      setProofError(null);
                      setShatterBanner(null);
                      selectThread('adam', t.id);
                    }}
                    className={`w-full text-left px-3 py-3 border-b border-slate-800/50 flex items-center gap-2.5 transition cursor-pointer ${
                      active
                        ? 'bg-slate-800/75 border-l-2 border-l-amber-400'
                        : 'hover:bg-slate-900/70 border-l-2 border-l-transparent'
                    }`}
                  >
                    <ContactAvatarSafe
                      characterId={t.contactId}
                      size="sm"
                      ring={active}
                      flags={flags}
                    />
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center justify-between gap-1.5">
                        <span
                          className={`text-xs font-semibold truncate ${
                            active ? 'text-amber-50' : 'text-slate-200'
                          }`}
                        >
                          {tDisplay.title}
                        </span>
                        {unread && (
                          <span className="w-2 h-2 rounded-full bg-rose-500 shrink-0 shadow-[0_0_8px_rgba(244,63,94,0.9)]" />
                        )}
                      </div>
                      <div className="text-[11px] truncate mt-0.5">
                        {isThreadTyping ? (
                          <span className="text-teal-400 font-medium italic">typing...</span>
                        ) : (
                          <span className="text-slate-400">
                            {lastMsg?.text ?? tDisplay.subtitle}
                          </span>
                        )}
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>

            {/* Active Chat Conversation Column */}
            <div className="flex-1 flex flex-col min-w-0 min-h-0 bg-[#0a1019] relative">
              {currentAdamThread && currentAdamContactDisplay && (
                <>
                  {/* Clickable Active Chat Header -> Opens Suspect/Contact Dossier in 1 click */}
                  <button
                    type="button"
                    onClick={() => openDossier(currentAdamThread.contactId)}
                    title="Click to inspect full character dossier"
                    className="w-full text-left px-4 py-3 border-b border-slate-800/85 bg-[#090e17] hover:bg-slate-900/90 transition flex items-center justify-between gap-3 cursor-pointer group shrink-0"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <ContactAvatarSafe
                        characterId={currentAdamThread.contactId}
                        size="md"
                        ring
                        flags={flags}
                      />
                      <div className="min-w-0">
                        <div className="flex items-center gap-2">
                          <span className="text-sm font-bold text-slate-100 truncate group-hover:text-amber-200 transition">
                            {currentAdamHeader.title}
                          </span>
                          <span
                            className="hidden sm:inline-flex items-center px-1.5 py-0.5 rounded text-[9px] font-bold tracking-wider uppercase border shrink-0"
                            style={{
                              color: currentAdamContactDisplay.accentColor,
                              borderColor: `${currentAdamContactDisplay.accentColor}45`,
                              backgroundColor: `${currentAdamContactDisplay.accentColor}15`,
                            }}
                          >
                            {currentAdamContactDisplay.statusTag}
                          </span>
                        </div>
                        <div className="text-[11px] text-teal-400/85 truncate mt-0.5">
                          {currentAdamHeader.subtitle}
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-slate-800/75 group-hover:bg-amber-500/15 border border-slate-700/70 group-hover:border-amber-400/50 text-[10px] font-semibold text-slate-300 group-hover:text-amber-200 transition shrink-0">
                      <UserSearch className="w-3.5 h-3.5" />
                      <span>Dossier</span>
                      <ChevronRight className="w-3 h-3 opacity-70 group-hover:translate-x-0.5 transition-transform" />
                    </div>
                  </button>

                  {/* Dramatic "CONTRADICTION SHATTERED!" Impact Banner */}
                  <AnimatePresence>
                    {shatterBanner && (
                      <motion.div
                        initial={{ opacity: 0, y: -24, scale: 0.92 }}
                        animate={{ opacity: 1, y: 0, scale: 1 }}
                        exit={{ opacity: 0, y: -16, scale: 0.96 }}
                        transition={{ type: 'spring', stiffness: 420, damping: 26 }}
                        className="absolute top-[70px] inset-x-4 z-30 pointer-events-none"
                      >
                        <div className="relative overflow-hidden rounded-2xl border border-amber-400/80 bg-gradient-to-r from-rose-950/95 via-[#2a0c15]/95 to-amber-950/95 px-4 py-3 shadow-[0_14px_40px_rgba(225,29,72,0.55)]">
                          <motion.div
                            initial={{ x: '-100%' }}
                            animate={{ x: '220%' }}
                            transition={{ duration: 0.85, ease: 'easeOut' }}
                            className="absolute inset-y-0 w-1/3 bg-gradient-to-r from-transparent via-amber-200/35 to-transparent skew-x-[-24deg]"
                          />
                          <div className="relative flex items-center justify-between gap-3">
                            <div className="flex items-center gap-2.5">
                              <div className="w-8 h-8 rounded-xl bg-amber-400/20 border border-amber-300/60 flex items-center justify-center shrink-0">
                                <Zap className="w-4 h-4 text-amber-300 fill-amber-300" />
                              </div>
                              <div>
                                <div className="text-xs sm:text-sm font-black tracking-[0.16em] text-amber-300 uppercase drop-shadow">
                                  {shatterBanner.title}
                                </div>
                                <div className="text-[11px] text-rose-100/90 font-medium">
                                  Proof Accepted: {shatterBanner.evidenceTitle}
                                </div>
                              </div>
                            </div>
                            <ShieldCheck className="w-5 h-5 text-emerald-400 shrink-0" />
                          </div>
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>

                  {/* Message Feed */}
                  <div className="flex-1 overflow-y-auto px-4 py-4 space-y-3 min-h-0">
                    {adamMessages.map((msg) => {
                      const isAdam = msg.sender === 'adam';
                      const senderDisplay = getCharacterDisplay(msg.sender, flags);

                      return (
                        <motion.div
                          key={msg.id}
                          initial={{ opacity: 0, y: 10 }}
                          animate={{ opacity: 1, y: 0 }}
                          transition={{ duration: 0.22 }}
                          className={`flex flex-col ${isAdam ? 'items-end' : 'items-start'}`}
                        >
                          <div
                            className={`max-w-[84%] rounded-2xl px-4 py-2.5 text-xs leading-relaxed shadow-md ${
                              isAdam
                                ? 'bg-gradient-to-br from-amber-500/25 via-amber-600/20 to-amber-700/15 border border-amber-500/40 text-amber-50 rounded-br-sm'
                                : 'bg-slate-800/90 border border-slate-700/75 text-slate-100 rounded-bl-sm'
                            }`}
                            style={
                              !isAdam
                                ? { borderLeft: `2px solid ${senderDisplay.accentColor}99` }
                                : undefined
                            }
                          >
                            {!isAdam && (
                              <div
                                className="text-[10px] font-bold uppercase tracking-wider mb-1 flex items-center gap-1.5"
                                style={{ color: senderDisplay.accentColor }}
                              >
                                <span
                                  className="w-1.5 h-1.5 rounded-full shrink-0"
                                  style={{ backgroundColor: senderDisplay.accentColor }}
                                />
                                {senderDisplay.name}
                              </div>
                            )}
                            {msg.image && (
                              <div className="mb-2 rounded-xl overflow-hidden border border-slate-700/80">
                                <ResilientPhoto
                                  src={msg.image}
                                  alt="Evidence attachment"
                                  fallbackLabel="Attached Exhibit Photo"
                                  className="w-full max-w-[260px] h-36 object-cover"
                                />
                              </div>
                            )}
                            <p className="whitespace-pre-line">{msg.text}</p>
                            <div className="text-[10px] text-slate-400/80 text-right mt-1.5 tabular-nums">
                              {msg.timestamp}
                            </div>
                          </div>
                        </motion.div>
                      );
                    })}

                    {/* Live Animated Typing Indicator */}
                    <AnimatePresence>
                      {isAdamTyping && (
                        <motion.div
                          initial={{ opacity: 0, y: 6 }}
                          animate={{ opacity: 1, y: 0 }}
                          exit={{ opacity: 0, y: 4 }}
                          className="flex flex-col items-start gap-1"
                        >
                          <span
                            className="text-[10px] font-semibold tracking-wide pl-1"
                            style={{ color: currentAdamContactDisplay.accentColor }}
                          >
                            {currentAdamContactDisplay.name} is typing...
                          </span>
                          <div className="flex items-center gap-1.5 px-3.5 py-2.5 w-fit rounded-2xl rounded-bl-sm bg-slate-800/85 border border-slate-700/70">
                            {[0, 1, 2].map((dot) => (
                              <motion.span
                                key={dot}
                                animate={{ y: [0, -4, 0], opacity: [0.45, 1, 0.45] }}
                                transition={{
                                  duration: 0.75,
                                  repeat: Infinity,
                                  delay: dot * 0.14,
                                  ease: 'easeInOut',
                                }}
                                className="w-1.5 h-1.5 rounded-full"
                                style={{ backgroundColor: currentAdamContactDisplay.accentColor }}
                              />
                            ))}
                          </div>
                        </motion.div>
                      )}
                    </AnimatePresence>
                    <div ref={adamBottomRef} />
                  </div>

                  {/* Reply Choices OR Dramatic Evidence Confrontation Drawer */}
                  <div className="p-3.5 bg-[#070c14] border-t border-slate-800/90 space-y-2 shrink-0">
                    {!isAdamTyping && adamActiveNode?.confrontation && (
                      <motion.div
                        initial={{ opacity: 0, y: 12 }}
                        animate={{ opacity: 1, y: 0 }}
                        className="rounded-2xl bg-gradient-to-b from-rose-950/45 to-[#0b0d14] border border-rose-500/45 p-3 space-y-2.5 shadow-[0_0_25px_rgba(225,29,72,0.16)]"
                      >
                        <div className="flex items-start gap-2">
                          <div className="w-7 h-7 rounded-lg bg-rose-500/20 border border-rose-500/40 flex items-center justify-center shrink-0 mt-0.5">
                            <ShieldAlert className="w-4 h-4 text-rose-400" />
                          </div>
                          <div className="min-w-0">
                            <div className="text-[10px] font-black uppercase tracking-[0.18em] text-rose-400">
                              Evidence Confrontation
                            </div>
                            <p className="text-xs font-semibold text-rose-50 leading-snug mt-0.5">
                              {adamActiveNode.confrontation.prompt}
                            </p>
                          </div>
                        </div>

                        {proofError && (
                          <motion.div
                            key={proofError}
                            initial={{ opacity: 0, x: -6 }}
                            animate={{ opacity: 1, x: [0, -5, 5, -3, 3, 0] }}
                            transition={{ duration: 0.35 }}
                            className="text-[11px] px-3 py-2 rounded-xl border bg-rose-500/15 border-rose-500/45 text-rose-200 flex items-center gap-2"
                          >
                            <AlertTriangle className="w-3.5 h-3.5 shrink-0 text-rose-400" />
                            <span>{proofError}</span>
                          </motion.div>
                        )}

                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 max-h-40 overflow-y-auto pr-0.5">
                          {EVIDENCE_ITEMS.filter((e) => unlockedEvidence.includes(e.id)).map(
                            (ev) => (
                              <button
                                key={ev.id}
                                onClick={() => handlePresentProof(ev)}
                                className="group flex items-center gap-2.5 p-2 rounded-xl bg-slate-900/90 hover:bg-rose-500/20 border border-slate-700/80 hover:border-rose-400/70 text-left transition cursor-pointer"
                              >
                                <ResilientPhoto
                                  src={ev.image}
                                  alt={ev.title}
                                  category={ev.category}
                                  compact
                                  className="w-11 h-11 rounded-lg object-cover shrink-0 border border-slate-700/80 group-hover:border-rose-400/60"
                                />
                                <div className="min-w-0 flex-1">
                                  <div className="text-[11px] font-bold text-slate-100 group-hover:text-rose-100 truncate">
                                    {ev.title}
                                  </div>
                                  <div className="text-[10px] text-slate-400 group-hover:text-rose-200/80 truncate mt-0.5">
                                    {ev.subtitle}
                                  </div>
                                  <div className="text-[9px] font-bold uppercase tracking-widest text-rose-400 mt-1">
                                    Present Proof ▸
                                  </div>
                                </div>
                              </button>
                            )
                          )}
                        </div>
                      </motion.div>
                    )}

                    {!isAdamTyping && adamActiveNode?.choices && (
                      <div className="space-y-1.5">
                        {adamActiveNode.choices.map((ch) => {
                          const toneBadge = getChoiceToneLabel(ch.tone);
                          return (
                            <button
                              key={ch.id}
                              onClick={() => chooseChatOption(currentAdamThread.id, ch)}
                              className={`w-full text-left px-3.5 py-2.5 rounded-xl bg-slate-900/95 border text-xs text-slate-100 transition cursor-pointer flex items-start justify-between gap-2.5 ${getChoiceToneClasses(
                                ch.tone
                              )}`}
                            >
                              <div className="flex items-start gap-2 min-w-0">
                                <span className="text-amber-400 font-bold mt-0.5 shrink-0">▸</span>
                                <span className="leading-snug">{ch.label}</span>
                              </div>
                              {toneBadge && (
                                <span
                                  className={`text-[9px] font-bold tracking-wider uppercase px-1.5 py-0.5 rounded border shrink-0 mt-0.5 ${toneBadge.color}`}
                                >
                                  {toneBadge.text}
                                </span>
                              )}
                            </button>
                          );
                        })}
                      </div>
                    )}

                    {!isAdamTyping &&
                      !adamActiveNode?.choices &&
                      !adamActiveNode?.confrontation && (
                        <div className="text-[11px] text-slate-500 text-center py-1 flex items-center justify-center gap-2">
                          <Radio className="w-3.5 h-3.5 text-slate-600" />
                          <span>
                            Thread up to date — check your active lead or inspect other tools.
                          </span>
                        </div>
                      )}
                  </div>
                </>
              )}
            </div>
          </div>

          {/* Smartphone Home Indicator */}
          <div className="py-1.5 bg-[#05080e] border-t border-slate-900/90 flex justify-center shrink-0">
            <div className="w-28 h-1 rounded-full bg-slate-600/45" />
          </div>
        </div>
      </div>

      {/* =====================================================================
          RIGHT DEVICE: ZOEY LEONARD'S EVIDENCE PHONE (5 COLS) — FORENSIC MODE
         ===================================================================== */}
      <div className="lg:col-span-5 h-full min-h-0 relative flex flex-col rounded-[32px] p-[5px] bg-gradient-to-b from-amber-500/45 via-slate-800/95 to-rose-950/60 shadow-[0_24px_65px_rgba(0,0,0,0.88),0_0_32px_rgba(245,158,11,0.08),inset_0_1px_1px_rgba(254,243,199,0.2)]">
        {/* Side hardware button accents */}
        <div className="hidden lg:block absolute -left-[3px] top-24 w-[3px] h-9 rounded-l bg-amber-500/40" />
        <div className="hidden lg:block absolute -right-[3px] top-30 w-[3px] h-14 rounded-r bg-amber-500/40" />

        {/* Inner Evidence Phone Chassis */}
        <div className="relative flex-1 min-h-0 flex flex-col rounded-[27px] bg-[#0a0d16] border border-amber-500/20 overflow-hidden">
          {/* Subtle Top Glass Reflection */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 top-0 h-28 z-20"
            style={{
              background:
                'linear-gradient(166deg, rgba(254,243,199,0.075) 0%, rgba(244,63,94,0.03) 34%, rgba(255,255,255,0) 64%)',
            }}
          />

          {/* Tactile Hairline Cracked-Glass Corner Overlay (pointer-events-none) */}
          <CrackedGlassOverlay />

          {/* Evidence Phone Status Bar */}
          <div className="relative z-10 px-5 pt-2.5 pb-1.5 bg-[#06080f] flex items-center justify-between text-[11px] select-none">
            <span className="font-mono-terminal text-[10px] font-semibold text-amber-200/80 tracking-tight">
              DEC 23 • 23:02
            </span>
            {/* Camera Notch Pill */}
            <div className="h-4 w-20 rounded-full bg-black border border-slate-800/90 flex items-center justify-between px-2 shadow-inner">
              <span className="w-6 h-1 rounded-full bg-slate-800" />
              <span className="w-2 h-2 rounded-full bg-slate-900 border border-slate-700/80" />
            </div>
            <div className="flex items-center gap-1.5 text-rose-400">
              <span className="text-[9px] font-mono-terminal uppercase tracking-wider text-amber-400/80">
                NO SIM
              </span>
              <span className="text-[10px] font-semibold tabular-nums text-rose-400">14%</span>
              <BatteryWarning className="w-4 h-4 text-rose-400" />
            </div>
          </div>

          {/* Forensic Recovery Mode Header */}
          <div className="relative z-10 px-4 py-2 bg-gradient-to-r from-[#130d12] via-[#110f19] to-[#16100d] border-y border-amber-500/25 flex items-center justify-between gap-2">
            <div className="min-w-0">
              <div className="text-[11px] font-bold text-rose-200 tracking-[0.13em] uppercase truncate">
                Zoey Leonard • Exhibit Phone
              </div>
            </div>
            <div className="flex items-center gap-1.5 px-2 py-0.5 rounded-full bg-gradient-to-r from-amber-500/20 to-rose-500/20 border border-amber-400/45 shrink-0">
              <span className="w-1.5 h-1.5 rounded-full bg-amber-400 animate-pulse" />
              <span className="text-[9px] font-mono-terminal font-bold tracking-widest text-amber-200 uppercase">
                FORENSIC RECOVERY MODE
              </span>
            </div>
          </div>

          {/* 4-App Segmented Navigation Bar */}
          <div className="relative z-10 px-3 py-2 bg-[#080b13] border-b border-slate-800/85 grid grid-cols-4 gap-1.5 shrink-0">
            {(
              [
                {
                  id: 'chats' as const,
                  label: 'Chats',
                  icon: MessageSquare,
                  badge: `${zoeyThreads.length}`,
                  activeClass:
                    'bg-rose-500/20 border-rose-400/50 text-rose-100 shadow-[0_0_12px_rgba(244,63,94,0.18)]',
                },
                {
                  id: 'gallery' as const,
                  label: 'Gallery',
                  icon: Images,
                  badge: `${inspectedZoeyPhotos.length}/${ZOEY_GALLERY_PHOTOS.length}`,
                  activeClass:
                    'bg-sky-500/20 border-sky-400/50 text-sky-100 shadow-[0_0_12px_rgba(56,189,248,0.18)]',
                },
                {
                  id: 'notes' as const,
                  label: 'Notes',
                  icon: StickyNote,
                  badge: `${ZOEY_NOTES.length}`,
                  activeClass:
                    'bg-amber-500/20 border-amber-400/55 text-amber-100 shadow-[0_0_12px_rgba(245,158,11,0.18)]',
                },
                {
                  id: 'diary' as const,
                  label: 'Diary',
                  icon: BookLock,
                  badge: `${unlockedDiaryCount}/${ZOEY_DIARY_PAGES.length}`,
                  activeClass:
                    'bg-amber-600/25 border-amber-400/60 text-amber-100 shadow-[0_0_12px_rgba(245,158,11,0.2)]',
                },
              ] as const
            ).map((tab) => {
              const Icon = tab.icon;
              const isActive = zoeyTab === tab.id;
              return (
                <button
                  key={tab.id}
                  onClick={() => {
                    audioEngine.playSfx('click');
                    setZoeyTab(tab.id);
                    if (tab.id !== 'gallery') setSelectedGalleryPhoto(null);
                  }}
                  className={`flex flex-col items-center justify-center gap-0.5 py-1.5 px-1 rounded-xl border text-[10px] font-semibold transition cursor-pointer ${
                    isActive
                      ? tab.activeClass
                      : 'bg-slate-900/70 border-slate-800/90 text-slate-400 hover:text-slate-200 hover:bg-slate-800/70'
                  }`}
                >
                  <div className="flex items-center gap-1">
                    <Icon className="w-3.5 h-3.5" />
                    <span>{tab.label}</span>
                  </div>
                  <span className="text-[9px] font-mono-terminal opacity-75">{tab.badge}</span>
                </button>
              );
            })}
          </div>

          {/* Zoey Phone Active App Content */}
          <div className="relative z-10 flex-1 min-h-0 flex flex-col overflow-hidden">
            <AnimatePresence mode="wait">
              {/* ===========================================================
                  APP 1: RECOVERED CHATS (DAMON & VALERIA)
                 =========================================================== */}
              {zoeyTab === 'chats' && (
                <motion.div
                  key="zoey-chats"
                  initial={{ opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -6 }}
                  transition={{ duration: 0.16 }}
                  className="flex-1 flex flex-col min-h-0"
                >
                  <div className="flex border-b border-slate-800/80 bg-[#080c14] px-3 py-2 gap-2 overflow-x-auto shrink-0">
                    {zoeyThreads.map((t) => {
                      const active = currentZoeyThread?.id === t.id;
                      const overrideInit =
                        t.contactId === 'damon' && !flags.damon_gave_map ? 'DM' : undefined;
                      return (
                        <button
                          key={t.id}
                          onClick={() => selectThread('zoey', t.id)}
                          className={`flex items-center gap-2 px-2.5 py-1.5 rounded-xl text-xs font-semibold shrink-0 border cursor-pointer transition ${
                            active
                              ? 'bg-rose-500/15 border-rose-400/55 text-rose-100'
                              : 'bg-slate-900/70 border-slate-800 text-slate-400 hover:text-slate-200'
                          }`}
                        >
                          <ContactAvatarSafe
                            characterId={t.contactId}
                            size="sm"
                            ring={active}
                            flags={flags}
                            overrideInitials={overrideInit}
                          />
                          <div className="text-left">
                            <div className="text-[11px] leading-tight">{t.title}</div>
                            <div className="text-[9px] text-slate-400 font-normal">
                              {t.subtitle}
                            </div>
                          </div>
                        </button>
                      );
                    })}
                  </div>

                  <div className="flex-1 overflow-y-auto p-4 space-y-3 min-h-0">
                    {currentZoeyThread &&
                      (chatLogs[currentZoeyThread.id] || []).map((msg) => {
                        const isZoey = msg.sender === 'zoey';
                        const senderDisplay = getCharacterDisplay(msg.sender, flags);
                        // Avoid spoiling Max = Damon in Zoey's Dec 2022 chat before unmasking
                        const displayName =
                          currentZoeyThread.id === 'zoey_chat_damon' &&
                          msg.sender === 'damon' &&
                          !flags.damon_gave_map
                            ? 'Damon'
                            : senderDisplay.name;

                        return (
                          <div
                            key={msg.id}
                            className={`flex flex-col ${isZoey ? 'items-end' : 'items-start'}`}
                          >
                            <div
                              className={`max-w-[86%] rounded-2xl px-3.5 py-2.5 text-xs leading-relaxed shadow ${
                                isZoey
                                  ? 'bg-gradient-to-br from-rose-500/22 to-amber-500/12 border border-rose-500/35 text-rose-50 rounded-br-sm'
                                  : 'bg-slate-800/85 border border-slate-700/75 text-slate-200 rounded-bl-sm'
                              }`}
                              style={
                                !isZoey
                                  ? { borderLeft: `2px solid ${senderDisplay.accentColor}99` }
                                  : undefined
                              }
                            >
                              <div
                                className="text-[10px] font-bold uppercase tracking-wider mb-1 flex items-center gap-1.5"
                                style={{ color: senderDisplay.accentColor }}
                              >
                                <span
                                  className="w-1.5 h-1.5 rounded-full shrink-0"
                                  style={{ backgroundColor: senderDisplay.accentColor }}
                                />
                                {displayName}
                              </div>
                              <p>{msg.text}</p>
                              <div className="text-[10px] text-slate-400 text-right mt-1 tabular-nums">
                                {msg.timestamp}
                              </div>
                            </div>
                          </div>
                        );
                      })}
                  </div>

                  <div className="px-4 py-2 bg-[#070a12] border-t border-slate-800/80 text-[10px] font-mono-terminal text-slate-500 flex items-center justify-between shrink-0">
                    <span>CARVED FROM DELETED SQLITE CACHE</span>
                    <span className="text-amber-400/80">READ-ONLY</span>
                  </div>
                </motion.div>
              )}

              {/* ===========================================================
                  APP 2: RECOVERED GALLERY + INLINE EXIF & GPS INSPECTOR
                 =========================================================== */}
              {zoeyTab === 'gallery' && (
                <motion.div
                  key="zoey-gallery"
                  initial={{ opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -6 }}
                  transition={{ duration: 0.16 }}
                  className="flex-1 flex flex-col min-h-0 overflow-hidden"
                >
                  {selectedGalleryPhoto ? (
                    /* Inline EXIF & GPS Forensic Inspector */
                    <div className="flex-1 flex flex-col min-h-0 overflow-y-auto p-3.5 space-y-3">
                      <div className="flex items-center justify-between gap-2">
                        <button
                          onClick={() => {
                            audioEngine.playSfx('click');
                            setSelectedGalleryPhoto(null);
                          }}
                          className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-slate-800/90 hover:bg-slate-700/90 border border-slate-700 text-[11px] font-semibold text-slate-200 cursor-pointer transition"
                        >
                          <ChevronLeft className="w-3.5 h-3.5" />
                          Gallery
                        </button>
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-emerald-500/15 border border-emerald-400/40 text-[10px] font-mono-terminal text-emerald-300">
                          <ScanSearch className="w-3 h-3" />
                          EXIF INSPECTED
                        </span>
                      </div>

                      {/* Forensic Photo Frame */}
                      <div className="relative rounded-2xl overflow-hidden border border-sky-400/35 bg-slate-950 shadow-lg">
                        <ResilientPhoto
                          src={selectedGalleryPhoto.image}
                          alt={selectedGalleryPhoto.title}
                          fallbackLabel={selectedGalleryPhoto.title}
                          className="w-full h-44 object-cover"
                        />
                        {/* Subtle viewfinder corner brackets */}
                        <div className="pointer-events-none absolute top-2 left-2 w-4 h-4 border-t-2 border-l-2 border-amber-400/70" />
                        <div className="pointer-events-none absolute top-2 right-2 w-4 h-4 border-t-2 border-r-2 border-amber-400/70" />
                        <div className="pointer-events-none absolute bottom-2 left-2 w-4 h-4 border-b-2 border-l-2 border-amber-400/70" />
                        <div className="pointer-events-none absolute bottom-2 right-2 w-4 h-4 border-b-2 border-r-2 border-amber-400/70" />
                        <div className="absolute bottom-0 inset-x-0 bg-gradient-to-t from-slate-950/95 via-slate-950/70 to-transparent px-3 py-2">
                          <div className="text-xs font-bold text-slate-100">
                            {selectedGalleryPhoto.title}
                          </div>
                          <div className="text-[10px] font-mono-terminal text-amber-300/90">
                            {selectedGalleryPhoto.date} • {selectedGalleryPhoto.location}
                          </div>
                        </div>
                      </div>

                      {/* EXIF Metadata Specs */}
                      <div className="grid grid-cols-1 gap-2">
                        <div className="rounded-xl bg-slate-900/90 border border-slate-800 px-3 py-2 flex items-start gap-2.5">
                          <Camera className="w-4 h-4 text-sky-400 shrink-0 mt-0.5" />
                          <div className="min-w-0">
                            <div className="text-[9px] font-mono-terminal uppercase tracking-widest text-slate-500">
                              Camera Hardware & Exposure
                            </div>
                            <div className="text-xs font-semibold text-slate-100 mt-0.5">
                              {selectedGalleryPhoto.camera}
                            </div>
                          </div>
                        </div>

                        <div
                          className={`rounded-xl border px-3 py-2 flex items-start gap-2.5 ${
                            selectedGalleryPhoto.gps.includes('BLOCKED')
                              ? 'bg-rose-950/35 border-rose-500/40'
                              : 'bg-slate-900/90 border-slate-800'
                          }`}
                        >
                          <MapPin
                            className={`w-4 h-4 shrink-0 mt-0.5 ${
                              selectedGalleryPhoto.gps.includes('BLOCKED')
                                ? 'text-rose-400'
                                : 'text-teal-400'
                            }`}
                          />
                          <div className="min-w-0">
                            <div className="text-[9px] font-mono-terminal uppercase tracking-widest text-slate-500">
                              GPS Geotag
                            </div>
                            <div
                              className={`text-xs font-mono-terminal font-semibold mt-0.5 ${
                                selectedGalleryPhoto.gps.includes('BLOCKED')
                                  ? 'text-rose-300'
                                  : 'text-teal-200'
                              }`}
                            >
                              {selectedGalleryPhoto.gps}
                            </div>
                          </div>
                        </div>

                        <div className="rounded-xl bg-slate-900/90 border border-slate-800 px-3 py-2">
                          <div className="text-[9px] font-mono-terminal uppercase tracking-widest text-slate-500">
                            EXIF Forensic Note
                          </div>
                          <p className="text-xs text-slate-300 leading-relaxed mt-0.5">
                            {selectedGalleryPhoto.exifNote}
                          </p>
                        </div>

                        {/* Highlighted Forensic Clue */}
                        <div className="rounded-xl bg-gradient-to-br from-amber-500/15 via-amber-500/10 to-rose-500/10 border border-amber-400/45 px-3 py-2.5 space-y-1">
                          <div className="flex items-center gap-1.5 text-[10px] font-black uppercase tracking-[0.16em] text-amber-300">
                            <Sparkles className="w-3.5 h-3.5" />
                            Forensic Clue Highlight
                          </div>
                          <p className="text-xs font-medium text-amber-50 leading-relaxed">
                            {selectedGalleryPhoto.clueHighlight}
                          </p>
                        </div>
                      </div>
                    </div>
                  ) : (
                    /* 2x2 Photo Grid */
                    <div className="flex-1 overflow-y-auto p-3.5 space-y-3 min-h-0">
                      <div className="flex items-center justify-between">
                        <div>
                          <div className="text-xs font-bold text-slate-100">
                            Recovered Camera Roll
                          </div>
                          <div className="text-[10px] text-slate-400">
                            Tap any capture to inspect EXIF & GPS telemetry
                          </div>
                        </div>
                        <span className="text-[10px] font-mono-terminal px-2 py-0.5 rounded-md bg-sky-500/15 border border-sky-400/35 text-sky-300">
                          {inspectedZoeyPhotos.length}/{ZOEY_GALLERY_PHOTOS.length} SCANNED
                        </span>
                      </div>

                      <div className="grid grid-cols-2 gap-2.5">
                        {ZOEY_GALLERY_PHOTOS.map((photo) => {
                          const inspected = inspectedZoeyPhotos.includes(photo.id);
                          return (
                            <button
                              key={photo.id}
                              onClick={() => handleInspectZoeyPhoto(photo)}
                              className={`group relative rounded-2xl overflow-hidden border text-left transition cursor-pointer bg-slate-950 ${
                                inspected
                                  ? 'border-emerald-500/45 hover:border-emerald-400/80'
                                  : 'border-slate-700/80 hover:border-amber-400/70'
                              }`}
                            >
                              <div className="relative h-28 w-full overflow-hidden">
                                <ResilientPhoto
                                  src={photo.image}
                                  alt={photo.title}
                                  fallbackLabel={photo.title}
                                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                                />
                                <div className="absolute inset-0 bg-gradient-to-t from-slate-950/90 via-slate-950/20 to-transparent" />
                                <div className="absolute top-1.5 right-1.5">
                                  {inspected ? (
                                    <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded-md bg-emerald-950/90 border border-emerald-400/60 text-[9px] font-bold text-emerald-300">
                                      <CheckCircle2 className="w-2.5 h-2.5" />
                                      EXIF
                                    </span>
                                  ) : (
                                    <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded-md bg-slate-950/85 border border-amber-400/50 text-[9px] font-bold text-amber-300">
                                      <Eye className="w-2.5 h-2.5" />
                                      SCAN
                                    </span>
                                  )}
                                </div>
                              </div>

                              <div className="p-2 bg-[#0c111c]">
                                <div className="text-[11px] font-semibold text-slate-100 truncate group-hover:text-amber-200 transition">
                                  {photo.title}
                                </div>
                                <div className="text-[9px] font-mono-terminal text-slate-400 truncate mt-0.5">
                                  {photo.date}
                                </div>
                              </div>
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  )}
                </motion.div>
              )}

              {/* ===========================================================
                  APP 3: NOTES (DARK YELLOW-ACCENTED PHONE NOTE CARDS)
                 =========================================================== */}
              {zoeyTab === 'notes' && (
                <motion.div
                  key="zoey-notes"
                  initial={{ opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -6 }}
                  transition={{ duration: 0.16 }}
                  className="flex-1 overflow-y-auto p-3.5 space-y-3 min-h-0"
                >
                  <div className="flex items-center justify-between px-0.5">
                    <div>
                      <div className="text-xs font-bold text-amber-200">Notes — iCloud Local</div>
                      <div className="text-[10px] text-slate-400">
                        Recovered drafts & reminders from Dec 23
                      </div>
                    </div>
                    <span className="text-[10px] font-mono-terminal text-amber-400/90 bg-amber-500/15 border border-amber-500/35 px-2 py-0.5 rounded-md">
                      {ZOEY_NOTES.length} NOTES
                    </span>
                  </div>

                  {ZOEY_NOTES.map((note) => (
                    <div
                      key={note.id}
                      className={`rounded-2xl overflow-hidden border transition ${
                        note.pinned
                          ? 'bg-gradient-to-b from-[#1f1a0f] to-[#14120c] border-amber-400/45 shadow-[0_8px_24px_rgba(245,158,11,0.08)]'
                          : 'bg-gradient-to-b from-[#181611] to-[#101116] border-amber-500/25'
                      }`}
                    >
                      {/* Warm yellow-gold top rule */}
                      <div
                        className={`h-1 w-full ${
                          note.pinned
                            ? 'bg-gradient-to-r from-amber-400 via-yellow-300 to-amber-500'
                            : 'bg-gradient-to-r from-amber-500/60 to-amber-700/20'
                        }`}
                      />
                      <div className="p-3.5 space-y-2">
                        <div className="flex items-start justify-between gap-2">
                          <div className="min-w-0">
                            <h4 className="text-xs font-bold text-amber-100 leading-snug">
                              {note.title}
                            </h4>
                            <div className="text-[10px] font-mono-terminal text-amber-400/75 mt-0.5">
                              {note.date}
                            </div>
                          </div>
                          {note.pinned && (
                            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-amber-400/20 border border-amber-400/50 text-[9px] font-bold uppercase tracking-wider text-amber-300 shrink-0">
                              <Pin className="w-2.5 h-2.5 fill-amber-300/40" />
                              Pinned
                            </span>
                          )}
                        </div>

                        <div className="space-y-1.5 border-t border-amber-500/15 pt-2">
                          {note.body.map((line, i) => (
                            <p
                              key={i}
                              className="text-xs text-amber-50/85 leading-relaxed"
                            >
                              {line}
                            </p>
                          ))}
                        </div>
                      </div>
                    </div>
                  ))}
                </motion.div>
              )}

              {/* ===========================================================
                  APP 4: LOCKED DIARY (PAGES 11 & 12 — SERIF JOURNAL PAPER)
                 =========================================================== */}
              {zoeyTab === 'diary' && (
                <motion.div
                  key="zoey-diary"
                  initial={{ opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -6 }}
                  transition={{ duration: 0.16 }}
                  className="flex-1 overflow-y-auto p-3.5 space-y-3.5 min-h-0"
                >
                  {/* Diary Progress Header */}
                  <div className="rounded-xl bg-[#131110] border border-amber-500/25 px-3.5 py-2.5 flex items-center justify-between gap-3">
                    <div>
                      <div className="font-serif-noir text-xs font-bold text-amber-100">
                        Zoey’s Private Journal
                      </div>
                      <div className="text-[10px] text-slate-400">
                        Encrypted Pages 11 & 12 • Keyword Lock
                      </div>
                    </div>
                    <div className="flex items-center gap-2 shrink-0">
                      <span
                        className={`text-[11px] font-mono-terminal font-bold px-2.5 py-1 rounded-lg border ${
                          unlockedDiaryCount === ZOEY_DIARY_PAGES.length
                            ? 'bg-emerald-500/15 border-emerald-400/45 text-emerald-300'
                            : 'bg-amber-500/15 border-amber-400/40 text-amber-300'
                        }`}
                      >
                        {unlockedDiaryCount}/{ZOEY_DIARY_PAGES.length} Unlocked
                      </span>
                    </div>
                  </div>

                  {ZOEY_DIARY_PAGES.map((page) => {
                    const unlocked = Boolean(page.unlockFlag && flags[page.unlockFlag]);
                    const hintVisible = Boolean(diaryHintsOpen[page.id]);

                    return (
                      <div
                        key={page.id}
                        className="relative rounded-2xl overflow-hidden border border-amber-500/30 shadow-lg"
                        style={{
                          backgroundColor: '#161310',
                          backgroundImage:
                            'repeating-linear-gradient(180deg, rgba(245,158,11,0.03) 0px, rgba(245,158,11,0.03) 1px, transparent 1px, transparent 24px)',
                        }}
                      >
                        {/* Antique book spine left edge */}
                        <div className="absolute inset-y-0 left-0 w-1.5 bg-gradient-to-b from-amber-500/70 via-amber-700/50 to-rose-900/60" />

                        <div className="pl-5 pr-4 py-4 space-y-2.5">
                          <div className="flex items-start justify-between gap-2">
                            <div>
                              <div className="text-[10px] font-mono-terminal uppercase tracking-[0.16em] text-amber-400/90">
                                Page {page.pageNumber} • {page.date}
                              </div>
                              <h4 className="font-serif-noir text-sm font-bold text-amber-50 mt-0.5">
                                {page.title}
                              </h4>
                            </div>
                            {unlocked ? (
                              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-emerald-500/15 border border-emerald-400/40 text-[10px] font-semibold text-emerald-300 shrink-0">
                                <Unlock className="w-3 h-3" />
                                Unlocked
                              </span>
                            ) : (
                              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-amber-500/15 border border-amber-400/35 text-[10px] font-semibold text-amber-300 shrink-0">
                                <Lock className="w-3 h-3" />
                                Locked
                              </span>
                            )}
                          </div>

                          {unlocked ? (
                            <motion.div
                              initial={{ opacity: 0 }}
                              animate={{ opacity: 1 }}
                              className="space-y-2.5 font-serif-noir text-[12.5px] text-amber-50/90 leading-[1.7] border-t border-amber-500/20 pt-3"
                            >
                              {page.content.map((p, idx) => (
                                <p key={idx} className={idx === 0 ? 'italic text-amber-100' : ''}>
                                  {p}
                                </p>
                              ))}
                              <div className="flex items-center gap-1.5 text-[11px] text-emerald-300 font-sans pt-1.5 border-t border-amber-500/15">
                                <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
                                Logged in Detective Archive
                              </div>
                            </motion.div>
                          ) : (
                            <div className="space-y-2.5 border-t border-amber-500/20 pt-3">
                              <p className="font-serif-noir text-xs text-amber-100/85 italic leading-relaxed">
                                {page.riddle}
                              </p>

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
                                  className="flex-1 min-w-0 px-3 py-1.5 rounded-lg bg-[#0b0a09] border border-amber-500/30 text-xs text-amber-50 font-mono-terminal uppercase tracking-widest placeholder:normal-case placeholder:tracking-normal placeholder:text-slate-500 focus:outline-none focus:border-amber-400"
                                />
                                <button
                                  onClick={() =>
                                    handleUnlockDiary(page.id, page.answer, page.unlockFlag)
                                  }
                                  className="px-3.5 py-1.5 rounded-lg bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-xs cursor-pointer transition shrink-0"
                                >
                                  Unlock
                                </button>
                              </div>

                              {/* Optional subtle hint toggle */}
                              <div className="flex items-center justify-between gap-2 pt-0.5">
                                <button
                                  type="button"
                                  onClick={() => {
                                    audioEngine.playSfx('click');
                                    setDiaryHintsOpen((h) => ({
                                      ...h,
                                      [page.id]: !h[page.id],
                                    }));
                                  }}
                                  className="inline-flex items-center gap-1 text-[11px] text-amber-300/80 hover:text-amber-200 transition cursor-pointer"
                                >
                                  <HelpCircle className="w-3.5 h-3.5" />
                                  <span>{hintVisible ? 'Hide hint' : 'Need a hint?'}</span>
                                </button>
                              </div>

                              <AnimatePresence>
                                {hintVisible && (
                                  <motion.div
                                    initial={{ opacity: 0, height: 0 }}
                                    animate={{ opacity: 1, height: 'auto' }}
                                    exit={{ opacity: 0, height: 0 }}
                                    className="overflow-hidden"
                                  >
                                    <div className="rounded-lg bg-amber-500/10 border border-amber-400/30 px-3 py-2 text-[11px] text-amber-200/95 leading-relaxed">
                                      <span className="font-bold text-amber-300 mr-1">Hint:</span>
                                      {page.hint}
                                    </div>
                                  </motion.div>
                                )}
                              </AnimatePresence>

                              {diaryErrors[page.id] && (
                                <p className="text-[11px] text-rose-400 flex items-center gap-1.5">
                                  <AlertTriangle className="w-3.5 h-3.5 shrink-0" />
                                  <span>{diaryErrors[page.id]}</span>
                                </p>
                              )}
                            </div>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          {/* Smartphone Home Indicator */}
          <div className="relative z-10 py-1.5 bg-[#06080f] border-t border-slate-900/90 flex justify-center shrink-0">
            <div className="w-24 h-1 rounded-full bg-amber-500/35" />
          </div>
        </div>
      </div>
    </div>
  );
};
