import React, { useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  AlertCircle,
  ArrowUp,
  Battery,
  BatteryLow,
  BookOpen,
  Camera,
  Check,
  ChevronLeft,
  ChevronRight,
  Columns2,
  Cpu,
  FileText,
  Fingerprint,
  HelpCircle,
  Image as ImageIcon,
  Lock,
  MapPin,
  Maximize2,
  MessageCircle,
  Package,
  Paperclip,
  Pin,
  Signal,
  Smartphone,
  StickyNote,
  Wifi,
  X,
  ZoomIn,
  ZoomOut,
} from 'lucide-react';
import { useGameStore } from '../engine/store';
import { CHAT_THREADS, ZOEY_DIARY_PAGES } from '../data/chatsData';
import { ZOEY_GALLERY_PHOTOS, ZOEY_NOTES } from '../data/zoeyPhoneData';
import { EVIDENCE_ITEMS } from '../data/evidenceData';
import { CHARACTERS, getCharacterDisplay } from '../data/characters';
import { ChatChoice, ChatThreadConfig, EvidenceItem, ZoeyPhotoItem } from '../engine/types';
import { CharacterAvatar } from './CharacterAvatar';
import { audioEngine } from '../engine/audioEngine';

type ZoeyAppTab = 'chats' | 'gallery' | 'notes' | 'diary';

const ACT_CLOCKS: Record<number, string> = {
  1: '11:52 PM',
  2: '12:36 AM',
  3: '1:58 AM',
  4: '2:51 AM',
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

function getCleanSubtitle(raw: string): string {
  return raw
    .replace(/Encrypted Line\s*[•·]\s*/i, '')
    .replace(/Zoey’s Phone\s*[•·]\s*/i, '')
    .replace(/\s*[•·]\s*Active Now/i, '')
    .trim();
}

function getShortFirstName(name: string): string {
  const first = name.split(' ')[0];
  return first.length > 9 ? `${first.slice(0, 8)}…` : first;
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
        className={`${className} relative flex flex-col items-center justify-center bg-[#18191D] border border-white/[0.08] overflow-hidden select-none`}
      >
        <FallbackIcon
          className={`${compact ? 'w-4 h-4' : 'w-5 h-5 mb-1.5'} text-[#A39B8F]/70`}
        />
        {!compact && (
          <span className="text-[10px] font-mono-terminal uppercase tracking-wider text-[#7A756D] px-2 text-center line-clamp-2">
            {fallbackLabel ?? 'Exhibit Photo'}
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

/**
 * Delicate hairline cracked-glass corner fracture for Zoey's recovered phone.
 * Neutral glass glint only — never obscures readability.
 */
const CrackedGlassOverlay: React.FC = () => (
  <svg
    viewBox="0 0 360 720"
    preserveAspectRatio="none"
    aria-hidden="true"
    className="pointer-events-none select-none absolute inset-0 w-full h-full z-30 opacity-45"
  >
    <defs>
      <linearGradient id="zoeyCrackNeutral" x1="1" y1="0" x2="0.45" y2="0.45">
        <stop offset="0%" stopColor="#EAE4D9" stopOpacity="0.48" />
        <stop offset="50%" stopColor="#FFFFFF" stopOpacity="0.18" />
        <stop offset="100%" stopColor="#A39B8F" stopOpacity="0" />
      </linearGradient>
    </defs>

    <g fill="none" strokeLinecap="round" strokeLinejoin="round">
      <g stroke="rgba(0, 0, 0, 0.45)" strokeWidth="1" transform="translate(0.6, 0.8)">
        <path d="M358 18 L328 46 L300 60 L268 88" />
        <path d="M328 46 L318 88 L298 128" />
        <path d="M328 46 L356 72" />
        <path d="M342 32 L310 24 L286 10" />
      </g>

      <g stroke="url(#zoeyCrackNeutral)" strokeWidth="0.75">
        <path d="M358 18 L328 46 L300 60 L268 88" />
        <path d="M328 46 L318 88 L298 128" />
        <path d="M328 46 L356 72" />
        <path d="M342 32 L310 24 L286 10" />
      </g>

      <g stroke="rgba(255, 255, 255, 0.14)" strokeWidth="0.45">
        <path d="M344 38 L336 62 L352 88" />
        <path d="M308 72 L286 78" />
        <path d="M4 686 L22 700 L36 716" />
      </g>
    </g>
  </svg>
);

export const PhoneDevice: React.FC = () => {
  const {
    activeView,
    setActiveView,
    phoneCompareMode,
    togglePhoneCompareMode,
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

  const heldPhone: 'adam' | 'zoey' = activeView === 'zoey_phone' ? 'zoey' : 'adam';

  const [adamScreen, setAdamScreen] = useState<'list' | 'thread'>('thread');
  const [zoeyTab, setZoeyTab] = useState<ZoeyAppTab>('chats');
  const [selectedGalleryPhoto, setSelectedGalleryPhoto] = useState<ZoeyPhotoItem | null>(null);
  const [galleryLightboxPhoto, setGalleryLightboxPhoto] = useState<ZoeyPhotoItem | null>(null);
  const [chatPhotoLightbox, setChatPhotoLightbox] = useState<{
    src: string;
    title: string;
    timestamp?: string;
    caption?: string;
  } | null>(null);
  const [lightboxZoomed, setLightboxZoomed] = useState(false);
  const [diaryInputs, setDiaryInputs] = useState<Record<string, string>>({});
  const [diaryErrors, setDiaryErrors] = useState<Record<string, string>>({});
  const [diaryHintsOpen, setDiaryHintsOpen] = useState<Record<string, boolean>>({});
  const [diaryShakeId, setDiaryShakeId] = useState<string | null>(null);
  const [evidencePickerOpen, setEvidencePickerOpen] = useState(true);
  const [proofError, setProofError] = useState<string | null>(null);
  const [acceptedToast, setAcceptedToast] = useState<{
    title: string;
    evidenceTitle: string;
  } | null>(null);

  const adamBottomRef = useRef<HTMLDivElement | null>(null);

  const adamThreads = useMemo(
    () =>
      CHAT_THREADS.filter(
        (t) => t.phone === 'adam' && (!t.unlockedByFlag || Boolean(flags[t.unlockedByFlag]))
      ),
    [flags]
  );

  const zoeyThreads = useMemo(
    () => CHAT_THREADS.filter((t) => t.phone === 'zoey'),
    []
  );

  const currentAdamThread =
    adamThreads.find((t) => t.id === selectedAdamThread) ?? adamThreads[0];
  const currentZoeyThread =
    zoeyThreads.find((t) => t.id === selectedZoeyThread) ?? zoeyThreads[0];

  const adamMessages = currentAdamThread ? chatLogs[currentAdamThread.id] ?? [] : [];
  const adamActiveNodeId = currentAdamThread ? activeChatNodes[currentAdamThread.id] : null;
  const adamActiveNode =
    adamActiveNodeId && currentAdamThread ? currentAdamThread.nodes[adamActiveNodeId] : null;
  const isAdamTyping = Boolean(
    currentAdamThread && typingThreads.includes(currentAdamThread.id)
  );

  const adamUnreadCount = adamThreads.filter((t) => unreadThreads.includes(t.id)).length;
  const otherAdamUnreadCount = adamThreads.filter(
    (t) => t.id !== currentAdamThread?.id && unreadThreads.includes(t.id)
  ).length;

  const currentAdamHeader = currentAdamThread
    ? getThreadDisplay(currentAdamThread, flags)
    : { title: '', subtitle: '' };
  const currentAdamContactDisplay = currentAdamThread
    ? getCharacterDisplay(currentAdamThread.contactId, flags)
    : null;
  const currentAdamProfile = currentAdamThread
    ? CHARACTERS[currentAdamThread.contactId]
    : null;

  const unlockedDiaryCount = ZOEY_DIARY_PAGES.filter((p) =>
    Boolean(p.unlockFlag && flags[p.unlockFlag])
  ).length;
  const uninspectedPhotoCount = ZOEY_GALLERY_PHOTOS.length - inspectedZoeyPhotos.length;

  // Auto-scroll Adam's message feed smoothly
  useEffect(() => {
    if (adamScreen === 'thread') {
      adamBottomRef.current?.scrollIntoView({ behavior: 'smooth' });
    }
  }, [adamMessages.length, isAdamTyping, selectedAdamThread, adamScreen]);

  // Open photo-picker automatically whenever a confrontation activates
  useEffect(() => {
    if (adamActiveNode?.confrontation) {
      setEvidencePickerOpen(true);
      setProofError(null);
    }
  }, [adamActiveNode?.id, adamActiveNode?.confrontation]);

  // Clear accepted evidence toast after 3s
  useEffect(() => {
    if (!acceptedToast) return;
    const timer = window.setTimeout(() => setAcceptedToast(null), 3000);
    return () => window.clearTimeout(timer);
  }, [acceptedToast]);

  // Capture-phase Escape & Arrow navigation for Photo Lightboxes
  useEffect(() => {
    if (!galleryLightboxPhoto && !chatPhotoLightbox) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        e.stopPropagation();
        audioEngine.playSfx('click');
        setGalleryLightboxPhoto(null);
        setChatPhotoLightbox(null);
        setLightboxZoomed(false);
        return;
      }
      if (galleryLightboxPhoto && (e.key === 'ArrowRight' || e.key === 'ArrowLeft')) {
        e.preventDefault();
        const curIdx = ZOEY_GALLERY_PHOTOS.findIndex((p) => p.id === galleryLightboxPhoto.id);
        if (curIdx < 0) return;
        const nextIdx =
          e.key === 'ArrowRight'
            ? (curIdx + 1) % ZOEY_GALLERY_PHOTOS.length
            : (curIdx - 1 + ZOEY_GALLERY_PHOTOS.length) % ZOEY_GALLERY_PHOTOS.length;
        const nextPhoto = ZOEY_GALLERY_PHOTOS[nextIdx];
        audioEngine.playSfx('click');
        markZoeyPhotoInspected(nextPhoto.id);
        setSelectedGalleryPhoto(nextPhoto);
        setGalleryLightboxPhoto(nextPhoto);
        setLightboxZoomed(false);
      }
    };
    window.addEventListener('keydown', onKeyDown, { capture: true });
    return () => window.removeEventListener('keydown', onKeyDown, { capture: true });
  }, [galleryLightboxPhoto, chatPhotoLightbox, markZoeyPhotoInspected]);

  const handleSelectAdamThread = (threadId: string) => {
    setProofError(null);
    setAcceptedToast(null);
    selectThread('adam', threadId);
    setAdamScreen('thread');
  };

  const handleChooseOption = (choice: ChatChoice) => {
    if (!currentAdamThread) return;
    audioEngine.playSfx('send');
    chooseChatOption(currentAdamThread.id, choice);
  };

  const handleUnlockDiary = (pageId: string, expected: string, flag?: string) => {
    const val = (diaryInputs[pageId] || '').trim().toUpperCase();
    if (val === expected.toUpperCase()) {
      audioEngine.playSfx('unlock');
      audioEngine.playSfx('paper');
      if (flag) setFlag(flag, true);
      setDiaryErrors((e) => ({ ...e, [pageId]: '' }));
    } else {
      audioEngine.playSfx('alert');
      setDiaryShakeId(pageId);
      window.setTimeout(() => setDiaryShakeId(null), 420);
      setDiaryErrors((e) => ({
        ...e,
        [pageId]: 'Passcode does not match. Check Zoey’s messages, notes, or hint.',
      }));
    }
  };

  const handleInspectZoeyPhoto = (photo: ZoeyPhotoItem) => {
    const alreadyInspected = inspectedZoeyPhotos.includes(photo.id);
    audioEngine.playSfx(alreadyInspected ? 'click' : 'evidence');
    markZoeyPhotoInspected(photo.id);
    setSelectedGalleryPhoto(photo);
    setLightboxZoomed(false);
    setGalleryLightboxPhoto(photo);
  };

  const handlePresentProof = (ev: EvidenceItem) => {
    if (!currentAdamThread) return;
    const res = presentEvidenceInChat(currentAdamThread.id, ev.id);
    if (res.ok) {
      audioEngine.playSfx('send');
      setProofError(null);
      setEvidencePickerOpen(false);
      setAcceptedToast({
        title: 'Contradiction Exposed',
        evidenceTitle: ev.title,
      });
    } else {
      setProofError(res.message);
    }
  };

  // =========================================================================
  // RENDER HELPER: ADAM LANE'S DARK-MODE SMARTPHONE
  // =========================================================================
  const renderAdamPhone = (compactWidth = false) => (
    <div
      className={`relative flex flex-col w-full ${
        compactWidth ? 'max-w-[416px]' : 'max-w-[438px]'
      } h-full max-h-[820px] min-h-0 rounded-[38px] p-[5px] bg-[#0E0F11] border border-white/10 shadow-[0_28px_72px_rgba(0,0,0,0.88)]`}
    >
      {/* Subtle matte metallic side hardware buttons */}
      <div className="hidden sm:block absolute -left-[3px] top-24 w-[2.5px] h-8 rounded-l bg-[#26282D]" />
      <div className="hidden sm:block absolute -left-[3px] top-36 w-[2.5px] h-12 rounded-l bg-[#26282D]" />
      <div className="hidden sm:block absolute -right-[3px] top-32 w-[2.5px] h-14 rounded-r bg-[#26282D]" />

      {/* Inner OLED Display */}
      <div className="relative flex-1 min-h-0 flex flex-col rounded-[33px] bg-[#121316] overflow-hidden">
        {/* Subtle glass specular reflection */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 top-0 h-24 z-20"
          style={{
            background:
              'linear-gradient(170deg, rgba(255,255,255,0.04) 0%, rgba(255,255,255,0) 65%)',
          }}
        />

        {/* Monochrome iOS/Android Status Bar */}
        <div className="relative z-10 px-6 pt-3 pb-2 bg-[#121316] flex items-center justify-between text-[11px] text-[#EAE4D9]/85 select-none shrink-0">
          <span className="font-medium tabular-nums tracking-tight w-20">
            {ACT_CLOCKS[currentAct] ?? '11:52 PM'}
          </span>
          <div className="h-[18px] w-[76px] rounded-full bg-[#07080A] border border-white/[0.06]" />
          <div className="flex items-center justify-end gap-1.5 w-20 text-[#A39B8F]">
            <Signal className="w-3 h-3" />
            <Wifi className="w-3 h-3" />
            <span className="text-[10px] tabular-nums">78%</span>
            <Battery className="w-3.5 h-3.5" />
          </div>
        </div>

        {/* =================================================================
            VIEW A: MESSAGES INBOX LIST
           ================================================================= */}
        {adamScreen === 'list' && (
          <div className="flex-1 min-h-0 flex flex-col">
            <div className="px-5 pt-2 pb-3 border-b border-white/[0.07] bg-[#141518] shrink-0">
              <div className="flex items-baseline justify-between">
                <h2 className="text-xl font-semibold text-[#EAE4D9] tracking-tight">Messages</h2>
                <span className="text-[11px] text-[#7A756D]">
                  {adamThreads.length} {adamThreads.length === 1 ? 'thread' : 'threads'}
                </span>
              </div>
            </div>

            <div className="flex-1 overflow-y-auto divide-y divide-white/[0.06]">
              {adamThreads.map((t) => {
                const unread = unreadThreads.includes(t.id);
                const isThreadTyping = typingThreads.includes(t.id);
                const lastMsg = (chatLogs[t.id] || []).slice(-1)[0];
                const tDisplay = getThreadDisplay(t, flags);

                return (
                  <button
                    key={t.id}
                    type="button"
                    onClick={() => handleSelectAdamThread(t.id)}
                    className="w-full text-left px-4 py-3.5 hover:bg-[#1B1C20] active:bg-[#222428] transition flex items-center gap-3 cursor-pointer"
                  >
                    <div className="relative flex items-center shrink-0">
                      {unread && (
                        <span
                          className="w-2 h-2 rounded-full bg-[#9B2C2C] mr-2 shrink-0"
                          aria-label="Unread messages"
                        />
                      )}
                      <CharacterAvatar characterId={t.contactId} size="md" />
                    </div>

                    <div className="min-w-0 flex-1">
                      <div className="flex items-center justify-between gap-2">
                        <span
                          className={`text-[13.5px] truncate ${
                            unread
                              ? 'font-semibold text-[#EAE4D9]'
                              : 'font-medium text-[#EAE4D9]/90'
                          }`}
                        >
                          {tDisplay.title}
                        </span>
                        <span className="text-[11px] text-[#7A756D] tabular-nums shrink-0">
                          {lastMsg?.timestamp ?? ''}
                        </span>
                      </div>
                      <p className="text-xs text-[#A39B8F] line-clamp-2 mt-0.5 leading-snug">
                        {isThreadTyping ? (
                          <span className="italic text-[#B8935A]">typing…</span>
                        ) : (
                          lastMsg?.text ?? getCleanSubtitle(tDisplay.subtitle)
                        )}
                      </p>
                    </div>

                    <ChevronRight className="w-4 h-4 text-[#6E685F] shrink-0" />
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {/* =================================================================
            VIEW B: ACTIVE CONVERSATION THREAD
           ================================================================= */}
        {adamScreen === 'thread' && currentAdamThread && currentAdamContactDisplay && (
          <div className="flex-1 min-h-0 flex flex-col relative">
            {/* Authentic Top Conversation Bar */}
            <div className="px-3 py-2.5 bg-[#15161A]/95 border-b border-white/[0.07] flex items-center justify-between gap-2 shrink-0">
              <button
                type="button"
                onClick={() => {
                  audioEngine.playSfx('click');
                  setAdamScreen('list');
                }}
                className="inline-flex items-center gap-0.5 text-xs font-medium text-[#A39B8F] hover:text-[#EAE4D9] transition cursor-pointer shrink-0 py-1 pr-1.5"
              >
                <ChevronLeft className="w-4 h-4" />
                <span>Messages</span>
                {otherAdamUnreadCount > 0 && (
                  <span className="ml-1 inline-flex items-center justify-center min-w-[16px] h-4 px-1 rounded-full bg-[#9B2C2C] text-[10px] font-semibold text-[#EAE4D9] tabular-nums">
                    {otherAdamUnreadCount}
                  </span>
                )}
              </button>

              <button
                type="button"
                onClick={() => openDossier(currentAdamThread.contactId)}
                title="Open contact dossier"
                className="flex items-center gap-2 min-w-0 group cursor-pointer"
              >
                <CharacterAvatar
                  characterId={currentAdamThread.contactId}
                  size="sm"
                />
                <div className="min-w-0 text-left">
                  <div className="text-[13px] font-semibold text-[#EAE4D9] group-hover:text-white truncate leading-tight">
                    {currentAdamHeader.title}
                  </div>
                  <div className="text-[10.5px] text-[#7A756D] truncate leading-tight mt-0.5">
                    {getCleanSubtitle(currentAdamHeader.subtitle)}
                  </div>
                </div>
              </button>

              <button
                type="button"
                onClick={() => openDossier(currentAdamThread.contactId)}
                title="Case Dossier"
                aria-label="Open contact dossier"
                className="p-1.5 rounded-full text-[#A39B8F] hover:text-[#EAE4D9] hover:bg-white/[0.06] transition cursor-pointer shrink-0"
              >
                <FileText className="w-4 h-4" />
              </button>
            </div>

            {/* Subtle 1-Click Contact Switcher Strip (Pinned Conversations) */}
            {adamThreads.length > 1 && (
              <div className="px-3 py-2 bg-[#141518] border-b border-white/[0.06] flex items-center gap-2.5 overflow-x-auto shrink-0">
                {adamThreads.map((t) => {
                  const active = t.id === currentAdamThread.id;
                  const unread = unreadThreads.includes(t.id);
                  const tDisplay = getThreadDisplay(t, flags);
                  return (
                    <button
                      key={t.id}
                      type="button"
                      onClick={() => handleSelectAdamThread(t.id)}
                      className="flex flex-col items-center gap-1 shrink-0 group cursor-pointer focus:outline-none"
                    >
                      <div className="relative">
                        <CharacterAvatar
                          characterId={t.contactId}
                          size="xs"
                          ring={active}
                          className={active ? 'opacity-100' : 'opacity-70 group-hover:opacity-100 transition-opacity'}
                        />
                        {unread && (
                          <span className="absolute -top-0.5 -right-0.5 w-2.5 h-2.5 rounded-full bg-[#9B2C2C] border-2 border-[#141518]" />
                        )}
                      </div>
                      <span
                        className={`text-[10px] leading-none max-w-[54px] truncate transition-colors ${
                          active
                            ? 'text-[#EAE4D9] font-medium'
                            : 'text-[#7A756D] group-hover:text-[#A39B8F]'
                        }`}
                      >
                        {getShortFirstName(tDisplay.title)}
                      </span>
                    </button>
                  );
                })}
              </div>
            )}

            {/* Calm Evidence-Accepted Notification Banner */}
            <AnimatePresence>
              {acceptedToast && (
                <motion.div
                  initial={{ opacity: 0, y: -12 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  transition={{ duration: 0.22, ease: 'easeOut' }}
                  className="absolute top-[116px] inset-x-4 z-30 pointer-events-none"
                >
                  <div className="rounded-xl bg-[#1C1D21]/95 border border-[#B8935A]/45 px-3.5 py-2.5 shadow-[0_12px_28px_rgba(0,0,0,0.72)] flex items-center gap-2.5">
                    <div className="w-6 h-6 rounded-full bg-[#B8935A]/15 border border-[#B8935A]/40 flex items-center justify-center shrink-0">
                      <Check className="w-3.5 h-3.5 text-[#B8935A]" />
                    </div>
                    <div className="min-w-0">
                      <div className="text-xs font-semibold text-[#EAE4D9]">
                        {acceptedToast.title}
                      </div>
                      <div className="text-[11px] text-[#A39B8F] truncate">
                        Sent: {acceptedToast.evidenceTitle}
                      </div>
                    </div>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>

            {/* Message Feed — Pure Flat Dark-Mode Bubbles, ZERO Telemetry Headers */}
            <div className="flex-1 overflow-y-auto px-3.5 py-3.5 space-y-2.5 min-h-0">
              {adamMessages.map((msg, idx) => {
                const isAdam = msg.sender === 'adam';
                const prevMsg = adamMessages[idx - 1];
                const nextMsg = adamMessages[idx + 1];
                const sameAsPrev = prevMsg?.sender === msg.sender;
                const sameAsNext = nextMsg?.sender === msg.sender;
                const photoSrc = msg.attachmentImage ?? msg.image;
                const photoTitle = msg.attachmentTitle ?? 'Attached Exhibit Photo';

                return (
                  <motion.div
                    key={msg.id}
                    initial={{ opacity: 0, y: 6 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.18, ease: 'easeOut' }}
                    className={`flex flex-col ${isAdam ? 'items-end' : 'items-start'} ${
                      sameAsPrev ? 'mt-0.5' : 'mt-2'
                    }`}
                  >
                    <div
                      className={`max-w-[82%] ${
                        photoSrc ? 'p-1.5' : 'px-3.5 py-2'
                      } text-[13px] leading-[1.48] text-[#EAE4D9] ${
                        isAdam
                          ? 'bg-[#2B4C7E] rounded-[18px] rounded-br-[5px]'
                          : 'bg-[#222428] rounded-[18px] rounded-bl-[5px]'
                      }`}
                    >
                      {photoSrc && (
                        <button
                          type="button"
                          onClick={() => {
                            audioEngine.playSfx('click');
                            setLightboxZoomed(false);
                            setChatPhotoLightbox({
                              src: photoSrc,
                              title: photoTitle,
                              timestamp: msg.timestamp,
                              caption: msg.text,
                            });
                          }}
                          className="group relative block w-full min-w-[210px] max-w-[252px] rounded-[13px] overflow-hidden border border-white/14 bg-[#0E0F11] text-left cursor-pointer focus:outline-none mb-1.5"
                          title="Tap to inspect forensic photo fullscreen"
                        >
                          <div className="relative h-36 w-full overflow-hidden bg-[#0E0F11]">
                            <ResilientPhoto
                              src={photoSrc}
                              alt={photoTitle}
                              fallbackLabel={photoTitle}
                              className="w-full h-full object-cover group-hover:scale-[1.03] transition-transform duration-300"
                            />
                            <div className="absolute inset-0 bg-gradient-to-t from-[#0B0C0E]/75 via-transparent to-transparent pointer-events-none" />
                            <span className="absolute top-2 right-2 w-6 h-6 rounded-full bg-[#0B0C0E]/80 border border-white/15 flex items-center justify-center text-[#EAE4D9] opacity-85 group-hover:opacity-100 transition-opacity">
                              <Maximize2 className="w-3 h-3" />
                            </span>
                          </div>
                          <div className="px-2.5 py-1.5 bg-[#121316]/95 border-t border-white/[0.08] flex items-center justify-between gap-2">
                            <span className="text-[11px] font-medium text-[#EAE4D9] truncate">
                              {photoTitle}
                            </span>
                            <span className="text-[9.5px] font-mono-terminal uppercase tracking-wider text-[#B8935A] shrink-0">
                              View
                            </span>
                          </div>
                        </button>
                      )}
                      {msg.text && (
                        <p className={`whitespace-pre-line ${photoSrc ? 'px-2 pb-1 pt-0.5' : ''}`}>
                          {msg.text}
                        </p>
                      )}
                    </div>

                    {(!sameAsNext || idx === adamMessages.length - 1) && (
                      <span className="text-[10px] text-[#7A756D] tabular-nums mt-1 px-1">
                        {msg.timestamp}
                      </span>
                    )}
                  </motion.div>
                );
              })}

              {/* Authentic Quiet Gray Typing Indicator */}
              <AnimatePresence>
                {isAdamTyping && (
                  <motion.div
                    initial={{ opacity: 0, y: 4 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: 4 }}
                    className="flex items-start pt-1"
                  >
                    <div className="flex items-center gap-1.5 px-3.5 py-2.5 rounded-[18px] rounded-bl-[5px] bg-[#222428]">
                      {[0, 1, 2].map((dot) => (
                        <motion.span
                          key={dot}
                          animate={{ y: [0, -3, 0], opacity: [0.38, 0.9, 0.38] }}
                          transition={{
                            duration: 0.85,
                            repeat: Infinity,
                            delay: dot * 0.16,
                            ease: 'easeInOut',
                          }}
                          className="w-1.5 h-1.5 rounded-full bg-[#A39B8F]"
                        />
                      ))}
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>

              <div ref={adamBottomRef} />
            </div>

            {/* Bottom Reply Composer Sheet OR Attach Evidence Photo Picker */}
            <div className="bg-[#15161A] border-t border-white/[0.08] px-3 py-2.5 shrink-0">
              {/* Evidence Confrontation Composer + Photo-Picker Sheet */}
              {!isAdamTyping && adamActiveNode?.confrontation && (
                <div className="space-y-2.5">
                  <div className="flex items-start justify-between gap-2 px-1">
                    <div className="min-w-0">
                      <div className="text-[10px] font-medium uppercase tracking-[0.16em] text-[#B8935A]">
                        Present Evidence
                      </div>
                      <p className="text-xs text-[#EAE4D9] leading-snug mt-0.5">
                        {adamActiveNode.confrontation.prompt}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        audioEngine.playSfx('click');
                        setEvidencePickerOpen((o) => !o);
                      }}
                      className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-[#222428] hover:bg-[#2A2D33] border border-white/10 text-[11px] font-medium text-[#EAE4D9] shrink-0 cursor-pointer transition"
                      title="Toggle evidence attachment picker"
                    >
                      <Paperclip className="w-3.5 h-3.5 text-[#B8935A]" />
                      <span>{evidencePickerOpen ? 'Hide' : 'Attach'}</span>
                    </button>
                  </div>

                  {proofError && (
                    <motion.div
                      key={proofError}
                      initial={{ opacity: 0, x: -4 }}
                      animate={{ opacity: 1, x: [0, -4, 4, -2, 2, 0] }}
                      transition={{ duration: 0.3 }}
                      className="text-[11px] px-3 py-2 rounded-xl bg-[#9B2C2C]/15 border border-[#9B2C2C]/40 text-[#EAE4D9] flex items-start gap-2"
                    >
                      <AlertCircle className="w-3.5 h-3.5 shrink-0 text-[#9B2C2C] mt-0.5" />
                      <span className="leading-snug">{proofError}</span>
                    </motion.div>
                  )}

                  <AnimatePresence initial={false}>
                    {evidencePickerOpen && (
                      <motion.div
                        initial={{ opacity: 0, height: 0 }}
                        animate={{ opacity: 1, height: 'auto' }}
                        exit={{ opacity: 0, height: 0 }}
                        transition={{ duration: 0.2 }}
                        className="overflow-hidden"
                      >
                        <div className="grid grid-cols-2 gap-2 max-h-44 overflow-y-auto pt-0.5 pr-0.5">
                          {EVIDENCE_ITEMS.filter((e) => unlockedEvidence.includes(e.id)).map(
                            (ev) => (
                              <button
                                key={ev.id}
                                type="button"
                                onClick={() => handlePresentProof(ev)}
                                className="group rounded-xl overflow-hidden bg-[#1C1D21] hover:bg-[#23252A] border border-white/[0.08] hover:border-[#B8935A]/50 text-left transition cursor-pointer flex flex-col"
                              >
                                <div className="relative h-16 w-full overflow-hidden bg-[#121316]">
                                  <ResilientPhoto
                                    src={ev.image}
                                    alt={ev.title}
                                    category={ev.category}
                                    compact
                                    className="w-full h-full object-cover group-hover:scale-[1.03] transition-transform duration-200"
                                  />
                                </div>
                                <div className="p-2 min-w-0">
                                  <div className="text-[11px] font-medium text-[#EAE4D9] truncate">
                                    {ev.title}
                                  </div>
                                  <div className="text-[10px] text-[#7A756D] truncate mt-0.5">
                                    Tap to send photo
                                  </div>
                                </div>
                              </button>
                            )
                          )}
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              )}

              {/* Grounded Reply Choices — ZERO Tone/Gamer Badges */}
              {!isAdamTyping && adamActiveNode?.choices && (
                <div className="space-y-1.5">
                  <div className="px-1 text-[10.5px] text-[#7A756D]">Choose a reply</div>
                  {adamActiveNode.choices.map((ch) => (
                    <button
                      key={ch.id}
                      type="button"
                      onClick={() => handleChooseOption(ch)}
                      className="group w-full text-left px-3.5 py-2.5 rounded-xl bg-[#1C1D21] hover:bg-[#23252A] border border-white/[0.08] hover:border-[#B8935A]/45 text-[12.5px] text-[#EAE4D9] transition cursor-pointer flex items-center justify-between gap-3"
                    >
                      <span className="leading-snug">{ch.label}</span>
                      <span className="w-6 h-6 rounded-full bg-[#23252A] group-hover:bg-[#2B4C7E] text-[#A39B8F] group-hover:text-[#EAE4D9] flex items-center justify-center shrink-0 transition-colors">
                        <ArrowUp className="w-3.5 h-3.5" />
                      </span>
                    </button>
                  ))}
                </div>
              )}

              {/* Idle iOS Message Input Bar */}
              {!isAdamTyping && !adamActiveNode?.choices && !adamActiveNode?.confrontation && (
                <div className="flex items-center gap-2">
                  <div className="w-8 h-8 rounded-full bg-[#1C1D21] border border-white/[0.06] flex items-center justify-center text-[#6E685F] shrink-0">
                    <Paperclip className="w-3.5 h-3.5" />
                  </div>
                  <div className="flex-1 rounded-full bg-[#1C1D21] border border-white/[0.07] px-3.5 py-2 text-xs text-[#7A756D]">
                    {adamMessages.length > 0 ? 'Waiting for reply…' : 'Message'}
                  </div>
                </div>
              )}
            </div>
          </div>
        )}

        {/* Home Indicator */}
        <div className="py-2 bg-[#121316] flex justify-center shrink-0">
          <div className="w-28 h-1 rounded-full bg-white/20" />
        </div>
      </div>
    </div>
  );

  // =========================================================================
  // RENDER HELPER: ZOEY LEONARD'S RECOVERED EVIDENCE PHONE
  // =========================================================================
  const renderZoeyPhone = (compactWidth = false) => (
    <div
      className={`relative flex flex-col w-full ${
        compactWidth ? 'max-w-[416px]' : 'max-w-[438px]'
      } h-full max-h-[820px] min-h-0 rounded-[38px] p-[5px] bg-[#0E0F11] border border-white/10 shadow-[0_28px_72px_rgba(0,0,0,0.88)]`}
    >
      {/* Matte side buttons */}
      <div className="hidden sm:block absolute -left-[3px] top-24 w-[2.5px] h-8 rounded-l bg-[#26282D]" />
      <div className="hidden sm:block absolute -right-[3px] top-30 w-[2.5px] h-14 rounded-r bg-[#26282D]" />

      {/* Inner OLED Display */}
      <div className="relative flex-1 min-h-0 flex flex-col rounded-[33px] bg-[#121316] overflow-hidden">
        {/* Subtle Glass Sheen */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 top-0 h-24 z-20"
          style={{
            background:
              'linear-gradient(168deg, rgba(255,255,255,0.035) 0%, rgba(255,255,255,0) 64%)',
          }}
        />

        {/* Delicate Hairline Cracked-Glass Overlay */}
        <CrackedGlassOverlay />

        {/* Status Bar (Frozen Dec 23 Backup) */}
        <div className="relative z-10 px-6 pt-3 pb-2 bg-[#121316] flex items-center justify-between text-[11px] text-[#A39B8F] select-none shrink-0">
          <span className="font-medium tabular-nums tracking-tight">11:02 PM</span>
          <div className="h-[18px] w-[72px] rounded-full bg-[#07080A] border border-white/[0.06]" />
          <div className="flex items-center gap-1.5">
            <span className="text-[10px] text-[#7A756D]">No SIM</span>
            <span className="text-[10px] tabular-nums text-[#9B2C2C] font-medium">14%</span>
            <BatteryLow className="w-3.5 h-3.5 text-[#9B2C2C]" />
          </div>
        </div>

        {/* Quiet Monochrome Exhibit Banner */}
        <div className="relative z-10 px-4 py-1.5 bg-[#16171B] border-y border-white/[0.06] flex items-center justify-between text-[11px] shrink-0">
          <span className="text-[#A39B8F] font-medium">Exhibit #04 · Recovered Backup</span>
          <span className="text-[10px] text-[#7A756D]">Dec 23, 2022</span>
        </div>

        {/* Active App Content */}
        <div className="relative z-10 flex-1 min-h-0 flex flex-col overflow-hidden">
          <AnimatePresence mode="wait">
            {/* =============================================================
                APP 1: ZOEY'S RECOVERED MESSAGES
               ============================================================= */}
            {zoeyTab === 'chats' && (
              <motion.div
                key="zoey-chats"
                initial={{ opacity: 0, y: 4 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -4 }}
                transition={{ duration: 0.16 }}
                className="flex-1 flex flex-col min-h-0"
              >
                {/* Thread Selector Strip */}
                <div className="px-3 py-2.5 bg-[#141518] border-b border-white/[0.06] flex items-center gap-2 overflow-x-auto shrink-0">
                  {zoeyThreads.map((t) => {
                    const active = currentZoeyThread?.id === t.id;
                    const overrideInit =
                      t.contactId === 'damon' && !flags.damon_gave_map ? 'DM' : undefined;
                    const cleanTitle = t.title.replace(/\s*\(Recovered\)/i, '');

                    return (
                      <button
                        key={t.id}
                        type="button"
                        onClick={() => selectThread('zoey', t.id)}
                        className={`flex items-center gap-2 px-3 py-1.5 rounded-full text-xs shrink-0 border cursor-pointer transition ${
                          active
                            ? 'bg-[#23252A] border-[#B8935A]/45 text-[#EAE4D9] font-medium'
                            : 'bg-[#18191D] border-white/[0.07] text-[#A39B8F] hover:text-[#EAE4D9]'
                        }`}
                      >
                        <CharacterAvatar
                          characterId={t.contactId}
                          size="xs"
                          overrideInitials={overrideInit}
                        />
                        <span>{cleanTitle}</span>
                      </button>
                    );
                  })}
                </div>

                {/* Recovered Chat Feed */}
                <div className="flex-1 overflow-y-auto px-3.5 py-3.5 space-y-2.5 min-h-0">
                  {currentZoeyThread && (
                    <div className="text-center pb-1">
                      <span className="text-[10px] text-[#7A756D]">
                        {getCleanSubtitle(currentZoeyThread.subtitle)}
                      </span>
                    </div>
                  )}

                  {currentZoeyThread &&
                    (chatLogs[currentZoeyThread.id] || []).map((msg) => {
                      const isZoey = msg.sender === 'zoey';
                      const photoSrc = msg.attachmentImage ?? msg.image;
                      const photoTitle = msg.attachmentTitle ?? 'Recovered Attachment';
                      return (
                        <div
                          key={msg.id}
                          className={`flex flex-col ${isZoey ? 'items-end' : 'items-start'}`}
                        >
                          <div
                            className={`max-w-[84%] ${
                              photoSrc ? 'p-1.5' : 'px-3.5 py-2'
                            } text-[13px] leading-[1.48] text-[#EAE4D9] ${
                              isZoey
                                ? 'bg-[#4A3338] rounded-[18px] rounded-br-[5px]'
                                : 'bg-[#222428] rounded-[18px] rounded-bl-[5px]'
                            }`}
                          >
                            {photoSrc && (
                              <button
                                type="button"
                                onClick={() => {
                                  audioEngine.playSfx('click');
                                  setLightboxZoomed(false);
                                  setChatPhotoLightbox({
                                    src: photoSrc,
                                    title: photoTitle,
                                    timestamp: msg.timestamp,
                                    caption: msg.text,
                                  });
                                }}
                                className="group relative block w-full min-w-[200px] max-w-[244px] rounded-[13px] overflow-hidden border border-white/14 bg-[#0E0F11] text-left cursor-pointer focus:outline-none mb-1.5"
                              >
                                <div className="relative h-32 w-full overflow-hidden">
                                  <ResilientPhoto
                                    src={photoSrc}
                                    alt={photoTitle}
                                    fallbackLabel={photoTitle}
                                    className="w-full h-full object-cover group-hover:scale-[1.03] transition-transform duration-300"
                                  />
                                  <span className="absolute top-2 right-2 w-6 h-6 rounded-full bg-[#0B0C0E]/80 border border-white/15 flex items-center justify-center text-[#EAE4D9]">
                                    <Maximize2 className="w-3 h-3" />
                                  </span>
                                </div>
                                <div className="px-2.5 py-1.5 bg-[#121316]/95 border-t border-white/[0.08] flex items-center justify-between gap-2">
                                  <span className="text-[11px] font-medium text-[#EAE4D9] truncate">
                                    {photoTitle}
                                  </span>
                                  <span className="text-[9.5px] font-mono-terminal uppercase tracking-wider text-[#B8935A] shrink-0">
                                    View
                                  </span>
                                </div>
                              </button>
                            )}
                            {msg.text && (
                              <p className={photoSrc ? 'px-2 pb-1 pt-0.5' : ''}>{msg.text}</p>
                            )}
                          </div>
                          <span className="text-[10px] text-[#7A756D] tabular-nums mt-1 px-1">
                            {msg.timestamp}
                          </span>
                        </div>
                      );
                    })}
                </div>

                <div className="px-4 py-2 bg-[#141518] border-t border-white/[0.06] text-[10.5px] text-[#7A756D] flex items-center justify-between shrink-0">
                  <span>Local backup archive</span>
                  <span>Read-only</span>
                </div>
              </motion.div>
            )}

            {/* =============================================================
                APP 2: ZOEY'S PHOTOS + CLEAN EXIF INFO VIEWER
               ============================================================= */}
            {zoeyTab === 'gallery' && (
              <motion.div
                key="zoey-gallery"
                initial={{ opacity: 0, y: 4 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -4 }}
                transition={{ duration: 0.16 }}
                className="flex-1 flex flex-col min-h-0 overflow-hidden"
              >
                {selectedGalleryPhoto ? (
                  <div className="flex-1 flex flex-col min-h-0 overflow-y-auto">
                    {/* Photo Detail Top Bar */}
                    <div className="px-3 py-2.5 bg-[#15161A] border-b border-white/[0.07] flex items-center justify-between shrink-0">
                      <button
                        type="button"
                        onClick={() => {
                          audioEngine.playSfx('click');
                          setSelectedGalleryPhoto(null);
                        }}
                        className="inline-flex items-center gap-0.5 text-xs font-medium text-[#A39B8F] hover:text-[#EAE4D9] cursor-pointer transition"
                      >
                        <ChevronLeft className="w-4 h-4" />
                        <span>Photos</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          audioEngine.playSfx('click');
                          setLightboxZoomed(false);
                          setGalleryLightboxPhoto(selectedGalleryPhoto);
                        }}
                        className="inline-flex items-center gap-1 text-[11px] font-medium text-[#B8935A] hover:text-[#EAE4D9] cursor-pointer transition"
                      >
                        <Maximize2 className="w-3 h-3" />
                        <span>Lightbox</span>
                      </button>
                    </div>

                    {/* Clean Photographic View (Tap to Expand Lightbox) */}
                    <button
                      type="button"
                      onClick={() => {
                        audioEngine.playSfx('click');
                        setLightboxZoomed(false);
                        setGalleryLightboxPhoto(selectedGalleryPhoto);
                      }}
                      className="group relative block w-full bg-[#0B0C0E] cursor-pointer text-left focus:outline-none"
                      title="Open full-screen photo lightbox"
                    >
                      <ResilientPhoto
                        src={selectedGalleryPhoto.image}
                        alt={selectedGalleryPhoto.title}
                        fallbackLabel={selectedGalleryPhoto.title}
                        className="w-full h-48 object-cover group-hover:brightness-105 transition"
                      />
                      <span className="absolute bottom-2.5 right-2.5 inline-flex items-center gap-1 px-2 py-1 rounded bg-[#0B0C0E]/82 border border-white/15 text-[10px] font-mono-terminal uppercase tracking-wider text-[#EAE4D9]">
                        <Maximize2 className="w-3 h-3 text-[#B8935A]" />
                        Expand
                      </span>
                    </button>

                    {/* Grounded iOS Photo Info Sheet */}
                    <div className="p-4 space-y-3">
                      <div>
                        <h4 className="text-sm font-semibold text-[#EAE4D9]">
                          {selectedGalleryPhoto.title}
                        </h4>
                        <p className="text-xs text-[#A39B8F] mt-0.5">
                          {selectedGalleryPhoto.location}
                        </p>
                      </div>

                      <div className="rounded-xl bg-[#18191D] border border-white/[0.07] divide-y divide-white/[0.06]">
                        <div className="px-3.5 py-2.5 flex items-center gap-2.5">
                          <Camera className="w-3.5 h-3.5 text-[#7A756D] shrink-0" />
                          <div className="min-w-0">
                            <div className="text-[10px] text-[#7A756D]">Camera</div>
                            <div className="text-xs text-[#EAE4D9] truncate">
                              {selectedGalleryPhoto.camera}
                            </div>
                          </div>
                        </div>

                        <div className="px-3.5 py-2.5 flex items-center gap-2.5">
                          <MapPin
                            className={`w-3.5 h-3.5 shrink-0 ${
                              selectedGalleryPhoto.gps.includes('BLOCKED')
                                ? 'text-[#9B2C2C]'
                                : 'text-[#7A756D]'
                            }`}
                          />
                          <div className="min-w-0">
                            <div className="text-[10px] text-[#7A756D]">GPS Coordinates</div>
                            <div className="text-xs font-mono-terminal text-[#EAE4D9] truncate">
                              {selectedGalleryPhoto.gps}
                            </div>
                          </div>
                        </div>

                        <div className="px-3.5 py-2.5">
                          <div className="text-[10px] text-[#7A756D]">Metadata Note</div>
                          <p className="text-xs text-[#A39B8F] leading-relaxed mt-0.5">
                            {selectedGalleryPhoto.exifNote}
                          </p>
                        </div>
                      </div>

                      {/* Detective Case Observation */}
                      <div className="rounded-xl bg-[#1A1816] border-l-2 border-l-[#B8935A] border border-white/[0.06] px-3.5 py-2.5">
                        <div className="text-[10px] uppercase tracking-[0.14em] text-[#B8935A] font-medium">
                          Case Note
                        </div>
                        <p className="text-xs text-[#EAE4D9] leading-relaxed mt-1">
                          {selectedGalleryPhoto.clueHighlight}
                        </p>
                      </div>
                    </div>
                  </div>
                ) : (
                  <div className="flex-1 overflow-y-auto p-3.5 space-y-3 min-h-0">
                    <div className="flex items-baseline justify-between px-0.5">
                      <div>
                        <h3 className="text-lg font-semibold text-[#EAE4D9] tracking-tight">
                          Photos
                        </h3>
                        <p className="text-[11px] text-[#7A756D]">
                          Tap a photo to inspect location & EXIF details
                        </p>
                      </div>
                      <span className="text-[11px] text-[#A39B8F] tabular-nums">
                        {inspectedZoeyPhotos.length}/{ZOEY_GALLERY_PHOTOS.length}
                      </span>
                    </div>

                    <div className="grid grid-cols-2 gap-2">
                      {ZOEY_GALLERY_PHOTOS.map((photo) => {
                        const inspected = inspectedZoeyPhotos.includes(photo.id);
                        return (
                          <button
                            key={photo.id}
                            type="button"
                            onClick={() => handleInspectZoeyPhoto(photo)}
                            className="group relative rounded-xl overflow-hidden bg-[#18191D] border border-white/[0.08] hover:border-white/20 text-left transition cursor-pointer"
                          >
                            <div className="relative h-32 w-full overflow-hidden">
                              <ResilientPhoto
                                src={photo.image}
                                alt={photo.title}
                                fallbackLabel={photo.title}
                                className="w-full h-full object-cover group-hover:scale-[1.03] transition-transform duration-300"
                              />
                              <div className="absolute inset-x-0 bottom-0 h-14 bg-gradient-to-t from-[#0B0C0E]/90 to-transparent" />
                              {inspected && (
                                <span
                                  className="absolute top-2 right-2 w-5 h-5 rounded-full bg-[#121316]/85 border border-white/15 flex items-center justify-center text-[#EAE4D9]"
                                  title="Inspected"
                                >
                                  <Check className="w-3 h-3" />
                                </span>
                              )}
                            </div>
                            <div className="px-2.5 py-2">
                              <div className="text-[11px] font-medium text-[#EAE4D9] truncate">
                                {photo.title.replace(/^IMG_\d+\s*[—-]\s*/, '')}
                              </div>
                              <div className="text-[10px] text-[#7A756D] truncate mt-0.5">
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

            {/* =============================================================
                APP 3: ZOEY'S NOTES (AUTHENTIC DARK-MODE NOTES APP)
               ============================================================= */}
            {zoeyTab === 'notes' && (
              <motion.div
                key="zoey-notes"
                initial={{ opacity: 0, y: 4 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -4 }}
                transition={{ duration: 0.16 }}
                className="flex-1 overflow-y-auto p-4 space-y-3 min-h-0"
              >
                <div className="flex items-baseline justify-between px-0.5">
                  <h3 className="text-lg font-semibold text-[#EAE4D9] tracking-tight">Notes</h3>
                  <span className="text-[11px] text-[#7A756D]">{ZOEY_NOTES.length} saved</span>
                </div>

                {ZOEY_NOTES.map((note) => (
                  <article
                    key={note.id}
                    className="rounded-xl bg-[#191816] border border-white/[0.08] p-3.5 space-y-2"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0">
                        <h4 className="text-[13px] font-semibold text-[#EAE4D9] leading-snug">
                          {note.title}
                        </h4>
                        <div className="text-[10.5px] text-[#7A756D] mt-0.5">{note.date}</div>
                      </div>
                      {note.pinned && (
                        <Pin
                          className="w-3.5 h-3.5 text-[#B8935A] shrink-0 mt-0.5"
                          aria-label="Pinned note"
                        />
                      )}
                    </div>

                    <div className="space-y-1.5 pt-2 border-t border-white/[0.06]">
                      {note.body.map((line, i) => (
                        <p key={i} className="text-xs text-[#D5CEC2] leading-relaxed">
                          {line}
                        </p>
                      ))}
                    </div>
                  </article>
                ))}
              </motion.div>
            )}

            {/* =============================================================
                APP 4: ZOEY'S DIARY (AGED PAPER ENTRIES + IPHONE PASSCODE LOCK)
               ============================================================= */}
            {zoeyTab === 'diary' && (
              <motion.div
                key="zoey-diary"
                initial={{ opacity: 0, y: 4 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -4 }}
                transition={{ duration: 0.16 }}
                className="flex-1 overflow-y-auto p-4 space-y-3.5 min-h-0"
              >
                <div className="flex items-baseline justify-between px-0.5">
                  <div>
                    <h3 className="font-serif-noir text-lg font-semibold text-[#EAE4D9] tracking-tight">
                      Private Diary
                    </h3>
                    <p className="text-[11px] text-[#7A756D]">
                      Protected entries · {unlockedDiaryCount} of {ZOEY_DIARY_PAGES.length} unlocked
                    </p>
                  </div>
                </div>

                {ZOEY_DIARY_PAGES.map((page) => {
                  const unlocked = Boolean(page.unlockFlag && flags[page.unlockFlag]);
                  const hintVisible = Boolean(diaryHintsOpen[page.id]);
                  const currentInput = (diaryInputs[page.id] || '').trim();
                  const expectedLen = page.answer.length;
                  const isShaking = diaryShakeId === page.id;

                  if (unlocked) {
                    return (
                      <motion.article
                        key={page.id}
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        className="paper-surface rounded-xl p-4 space-y-2.5"
                      >
                        <div className="flex items-start justify-between gap-2 border-b border-[#524940]/20 pb-2">
                          <div>
                            <div className="text-[10px] font-typewriter uppercase tracking-[0.14em] text-[#524940]">
                              Page {page.pageNumber} · {page.date}
                            </div>
                            <h4 className="font-serif-noir text-sm font-bold text-[#1F1B18] mt-0.5">
                              {page.title}
                            </h4>
                          </div>
                          <Check className="w-4 h-4 text-[#524940] shrink-0 mt-0.5" />
                        </div>

                        <div className="space-y-2.5 font-serif-noir text-[12.5px] text-[#1F1B18]/90 leading-[1.68]">
                          {page.content.map((p, idx) => (
                            <p key={idx} className={idx === 0 ? 'italic' : ''}>
                              {p}
                            </p>
                          ))}
                        </div>
                      </motion.article>
                    );
                  }

                  return (
                    <div
                      key={page.id}
                      className="rounded-2xl bg-[#16171B] border border-white/[0.08] p-4 space-y-3.5"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <div>
                          <div className="text-[10px] font-mono-terminal uppercase tracking-[0.14em] text-[#7A756D]">
                            Page {page.pageNumber} · {page.date}
                          </div>
                          <h4 className="font-serif-noir text-sm font-semibold text-[#EAE4D9] mt-0.5">
                            {page.title}
                          </h4>
                        </div>
                        <div className="w-7 h-7 rounded-full bg-[#222428] border border-white/10 flex items-center justify-center text-[#A39B8F] shrink-0">
                          <Lock className="w-3.5 h-3.5" />
                        </div>
                      </div>

                      {/* iPhone Passcode Dots synced to keyword length */}
                      <motion.div
                        animate={isShaking ? { x: [0, -6, 6, -4, 4, 0] } : { x: 0 }}
                        transition={{ duration: 0.35 }}
                        className="flex flex-col items-center py-2 space-y-2.5"
                      >
                        <span className="text-[11px] text-[#A39B8F]">
                          Enter {expectedLen}-letter passcode
                        </span>
                        <div className="flex items-center gap-3">
                          {Array.from({ length: expectedLen }).map((_, i) => {
                            const filled = i < currentInput.length;
                            return (
                              <span
                                key={i}
                                className={`w-3 h-3 rounded-full border transition-all duration-150 ${
                                  filled
                                    ? 'bg-[#EAE4D9] border-[#EAE4D9]'
                                    : 'bg-transparent border-white/30'
                                }`}
                              />
                            );
                          })}
                        </div>
                      </motion.div>

                      {/* Clue Prompt */}
                      <p className="font-serif-noir text-xs italic text-[#A39B8F] leading-relaxed text-center px-1">
                        {page.riddle}
                      </p>

                      {/* Clean Passcode Input + Unlock */}
                      <div className="flex gap-2">
                        <input
                          type="text"
                          maxLength={expectedLen + 4}
                          value={diaryInputs[page.id] || ''}
                          onChange={(e) => {
                            audioEngine.playSfx('click');
                            setDiaryInputs((d) => ({ ...d, [page.id]: e.target.value }));
                          }}
                          onKeyDown={(e) => {
                            if (e.key === 'Enter') {
                              handleUnlockDiary(page.id, page.answer, page.unlockFlag);
                            }
                          }}
                          placeholder={`${expectedLen}-letter word…`}
                          className="flex-1 min-w-0 px-3 py-2 rounded-xl bg-[#121316] border border-white/10 text-xs text-[#EAE4D9] font-mono-terminal uppercase tracking-[0.22em] text-center placeholder:normal-case placeholder:tracking-normal placeholder:text-[#6E685F] focus:outline-none focus:border-[#B8935A]/60"
                        />
                        <button
                          type="button"
                          onClick={() => handleUnlockDiary(page.id, page.answer, page.unlockFlag)}
                          className="px-4 py-2 rounded-xl bg-[#23252A] hover:bg-[#2C2F36] border border-white/10 text-xs font-medium text-[#EAE4D9] cursor-pointer transition shrink-0"
                        >
                          Unlock
                        </button>
                      </div>

                      {diaryErrors[page.id] && (
                        <p className="text-[11px] text-[#EAE4D9] bg-[#9B2C2C]/15 border border-[#9B2C2C]/40 rounded-lg px-2.5 py-1.5 flex items-center gap-1.5">
                          <AlertCircle className="w-3.5 h-3.5 text-[#9B2C2C] shrink-0" />
                          <span>{diaryErrors[page.id]}</span>
                        </p>
                      )}

                      <div className="flex items-center justify-center">
                        <button
                          type="button"
                          onClick={() => {
                            audioEngine.playSfx('paper');
                            setDiaryHintsOpen((h) => ({ ...h, [page.id]: !h[page.id] }));
                          }}
                          className="inline-flex items-center gap-1 text-[11px] text-[#7A756D] hover:text-[#A39B8F] transition cursor-pointer"
                        >
                          <HelpCircle className="w-3 h-3" />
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
                            <div className="rounded-xl bg-[#1C1D21] border border-white/[0.07] px-3 py-2 text-[11px] text-[#A39B8F] leading-relaxed">
                              <span className="text-[#B8935A] font-medium mr-1">Hint:</span>
                              {page.hint}
                            </div>
                          </motion.div>
                        )}
                      </AnimatePresence>
                    </div>
                  );
                })}
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* Authentic Smartphone Bottom Tab Bar */}
        <nav
          aria-label="Zoey's phone apps"
          className="relative z-10 px-2 pt-2 pb-1 bg-[#141518]/95 border-t border-white/[0.08] grid grid-cols-4 shrink-0"
        >
          {(
            [
              { id: 'chats' as const, label: 'Messages', icon: MessageCircle, badgeDot: false },
              {
                id: 'gallery' as const,
                label: 'Photos',
                icon: ImageIcon,
                badgeDot: uninspectedPhotoCount > 0,
              },
              { id: 'notes' as const, label: 'Notes', icon: StickyNote, badgeDot: false },
              {
                id: 'diary' as const,
                label: 'Diary',
                icon: BookOpen,
                badgeDot: unlockedDiaryCount < ZOEY_DIARY_PAGES.length,
              },
            ] as const
          ).map((tab) => {
            const Icon = tab.icon;
            const active = zoeyTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => {
                  audioEngine.playSfx(tab.id === 'diary' || tab.id === 'notes' ? 'paper' : 'click');
                  setZoeyTab(tab.id);
                  if (tab.id !== 'gallery') setSelectedGalleryPhoto(null);
                }}
                className={`relative flex flex-col items-center justify-center gap-0.5 py-1 transition cursor-pointer ${
                  active ? 'text-[#EAE4D9]' : 'text-[#7A756D] hover:text-[#A39B8F]'
                }`}
              >
                <div className="relative">
                  <Icon className={`w-[18px] h-[18px] ${active ? 'text-[#B8935A]' : ''}`} />
                  {tab.badgeDot && (
                    <span className="absolute -top-0.5 -right-1.5 w-1.5 h-1.5 rounded-full bg-[#9B2C2C]" />
                  )}
                </div>
                <span className="text-[10px] font-medium">{tab.label}</span>
              </button>
            );
          })}
        </nav>

        {/* Home Indicator */}
        <div className="relative z-10 pb-2 pt-1 bg-[#141518]/95 flex justify-center shrink-0">
          <div className="w-28 h-1 rounded-full bg-white/20" />
        </div>
      </div>
    </div>
  );

  // =========================================================================
  // FULL-SCREEN PHOTO LIGHTBOXES (ZOEY GALLERY EXIF + CHAT MMS ATTACHMENTS)
  // =========================================================================
  const renderLightboxes = () => {
    const galleryIdx = galleryLightboxPhoto
      ? ZOEY_GALLERY_PHOTOS.findIndex((p) => p.id === galleryLightboxPhoto.id)
      : -1;

    const stepGalleryLightbox = (dir: -1 | 1) => {
      if (galleryIdx < 0) return;
      const nextIdx =
        (galleryIdx + dir + ZOEY_GALLERY_PHOTOS.length) % ZOEY_GALLERY_PHOTOS.length;
      const nextPhoto = ZOEY_GALLERY_PHOTOS[nextIdx];
      audioEngine.playSfx('click');
      markZoeyPhotoInspected(nextPhoto.id);
      setSelectedGalleryPhoto(nextPhoto);
      setGalleryLightboxPhoto(nextPhoto);
      setLightboxZoomed(false);
    };

    return (
      <AnimatePresence>
        {/* Zoey's Camera Roll Full-Screen EXIF Photo Lightbox */}
        {galleryLightboxPhoto && (
          <motion.div
            key="zoey-gallery-lightbox"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            onClick={() => {
              audioEngine.playSfx('click');
              setGalleryLightboxPhoto(null);
              setLightboxZoomed(false);
            }}
            className="fixed inset-0 z-50 bg-[#0B0C0E]/96 backdrop-blur-sm flex flex-col p-5 md:p-7"
          >
            {/* Top Bar */}
            <div
              onClick={(e) => e.stopPropagation()}
              className="flex items-center justify-between gap-4 pb-3.5 border-b border-white/10 shrink-0"
            >
              <div className="min-w-0">
                <div className="text-[10px] font-mono-terminal uppercase tracking-[0.26em] text-[#B8935A]">
                  Zoey’s Camera Roll · Exhibit #04 · Photo {galleryIdx + 1} of{' '}
                  {ZOEY_GALLERY_PHOTOS.length}
                </div>
                <h4 className="font-serif-noir text-lg font-semibold text-[#EAE4D9] truncate mt-0.5">
                  {galleryLightboxPhoto.title}
                </h4>
              </div>

              <div className="flex items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={() => stepGalleryLightbox(-1)}
                  className="p-2 rounded-sm bg-[#1C1D21] hover:bg-[#25272C] border border-white/12 text-[#A39B8F] hover:text-[#EAE4D9] cursor-pointer transition"
                  aria-label="Previous photo"
                  title="Previous photo (Left Arrow)"
                >
                  <ChevronLeft className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => stepGalleryLightbox(1)}
                  className="p-2 rounded-sm bg-[#1C1D21] hover:bg-[#25272C] border border-white/12 text-[#A39B8F] hover:text-[#EAE4D9] cursor-pointer transition"
                  aria-label="Next photo"
                  title="Next photo (Right Arrow)"
                >
                  <ChevronRight className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => {
                    audioEngine.playSfx('click');
                    setLightboxZoomed((z) => !z);
                  }}
                  className="flex items-center gap-1.5 px-3 py-1.5 rounded-sm bg-[#1C1D21] hover:bg-[#25272C] border border-white/12 text-xs text-[#EAE4D9] cursor-pointer transition"
                >
                  {lightboxZoomed ? (
                    <>
                      <ZoomOut className="w-3.5 h-3.5 text-[#B8935A]" />
                      <span>Fit</span>
                    </>
                  ) : (
                    <>
                      <ZoomIn className="w-3.5 h-3.5 text-[#B8935A]" />
                      <span>1.5×</span>
                    </>
                  )}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    audioEngine.playSfx('click');
                    setGalleryLightboxPhoto(null);
                    setLightboxZoomed(false);
                  }}
                  className="p-2 rounded-sm bg-[#1C1D21] hover:bg-[#2B2020] border border-white/12 text-[#A39B8F] hover:text-[#EAE4D9] cursor-pointer transition"
                  aria-label="Close photo lightbox"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>

            {/* Main High-Res Photo + EXIF / Adam's Case Note Side Panel */}
            <div
              onClick={(e) => e.stopPropagation()}
              className="flex-1 min-h-0 grid grid-cols-1 lg:grid-cols-12 gap-5 py-4 overflow-y-auto items-center"
            >
              <div className="lg:col-span-8 h-full flex items-center justify-center overflow-hidden rounded-[2px] border border-white/12 bg-[#07080A] shadow-[0_24px_64px_rgba(0,0,0,0.85)] p-2">
                <img
                  src={galleryLightboxPhoto.image}
                  alt={galleryLightboxPhoto.title}
                  onClick={() => {
                    audioEngine.playSfx('click');
                    setLightboxZoomed((z) => !z);
                  }}
                  className={`max-h-[66vh] w-auto object-contain transition-transform duration-300 ${
                    lightboxZoomed ? 'scale-150 cursor-zoom-out' : 'scale-100 cursor-zoom-in'
                  }`}
                />
              </div>

              <div className="lg:col-span-4 space-y-3.5">
                {/* Camera EXIF & GPS Strip */}
                <div className="rounded-sm bg-[#141518] border border-white/10 divide-y divide-white/[0.07]">
                  <div className="px-4 py-2.5 flex items-center justify-between gap-2">
                    <span className="text-[10px] font-mono-terminal uppercase tracking-[0.2em] text-[#B8935A]">
                      EXIF Metadata
                    </span>
                    <span className="text-[11px] font-mono-terminal text-[#A39B8F] tabular-nums">
                      {galleryLightboxPhoto.date}
                    </span>
                  </div>

                  <div className="px-4 py-2.5 flex items-start gap-2.5">
                    <Camera className="w-3.5 h-3.5 text-[#7A756D] shrink-0 mt-0.5" />
                    <div className="min-w-0">
                      <div className="text-[10px] text-[#7A756D]">Camera &amp; Lens</div>
                      <div className="text-xs text-[#EAE4D9] mt-0.5">
                        {galleryLightboxPhoto.camera}
                      </div>
                    </div>
                  </div>

                  <div className="px-4 py-2.5 flex items-start gap-2.5">
                    <MapPin
                      className={`w-3.5 h-3.5 shrink-0 mt-0.5 ${
                        galleryLightboxPhoto.gps.includes('BLOCKED')
                          ? 'text-[#9B2C2C]'
                          : 'text-[#B8935A]'
                      }`}
                    />
                    <div className="min-w-0">
                      <div className="text-[10px] text-[#7A756D]">Location &amp; GPS Stamp</div>
                      <div className="text-xs text-[#EAE4D9] mt-0.5">
                        {galleryLightboxPhoto.location}
                      </div>
                      <div className="text-[11px] font-mono-terminal text-[#A39B8F] mt-0.5">
                        {galleryLightboxPhoto.gps}
                      </div>
                    </div>
                  </div>

                  <div className="px-4 py-2.5">
                    <div className="text-[10px] text-[#7A756D]">Forensic Header Note</div>
                    <p className="text-xs text-[#A39B8F] leading-relaxed mt-0.5">
                      {galleryLightboxPhoto.exifNote}
                    </p>
                  </div>
                </div>

                {/* Adam's Note (Aged Paper Clipping) */}
                <div className="paper-surface rounded-[2px] p-4 space-y-1.5 border border-[#1F1B18]/20">
                  <div className="font-typewriter text-[10px] font-bold uppercase tracking-[0.2em] text-[#7F1D1D]">
                    Adam’s Case Note
                  </div>
                  <p className="font-serif-noir text-xs text-[#1F1B18] leading-relaxed">
                    {galleryLightboxPhoto.clueHighlight}
                  </p>
                </div>
              </div>
            </div>
          </motion.div>
        )}

        {/* Chat MMS Forensic Photo Attachment Lightbox */}
        {chatPhotoLightbox && (
          <motion.div
            key="chat-photo-lightbox"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            onClick={() => {
              audioEngine.playSfx('click');
              setChatPhotoLightbox(null);
              setLightboxZoomed(false);
            }}
            className="fixed inset-0 z-50 bg-[#0B0C0E]/96 backdrop-blur-sm flex flex-col p-5 md:p-7"
          >
            <div
              onClick={(e) => e.stopPropagation()}
              className="flex items-center justify-between gap-4 pb-3.5 border-b border-white/10 shrink-0"
            >
              <div className="min-w-0">
                <div className="text-[10px] font-mono-terminal uppercase tracking-[0.26em] text-[#B8935A]">
                  Message Attachment {chatPhotoLightbox.timestamp ? `· ${chatPhotoLightbox.timestamp}` : ''}
                </div>
                <h4 className="font-serif-noir text-lg font-semibold text-[#EAE4D9] truncate mt-0.5">
                  {chatPhotoLightbox.title}
                </h4>
              </div>

              <div className="flex items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={() => {
                    audioEngine.playSfx('click');
                    setLightboxZoomed((z) => !z);
                  }}
                  className="flex items-center gap-1.5 px-3 py-1.5 rounded-sm bg-[#1C1D21] hover:bg-[#25272C] border border-white/12 text-xs text-[#EAE4D9] cursor-pointer transition"
                >
                  {lightboxZoomed ? (
                    <>
                      <ZoomOut className="w-3.5 h-3.5 text-[#B8935A]" />
                      <span>Fit 100%</span>
                    </>
                  ) : (
                    <>
                      <ZoomIn className="w-3.5 h-3.5 text-[#B8935A]" />
                      <span>Magnify 1.5×</span>
                    </>
                  )}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    audioEngine.playSfx('click');
                    setChatPhotoLightbox(null);
                    setLightboxZoomed(false);
                  }}
                  className="p-2 rounded-sm bg-[#1C1D21] hover:bg-[#2B2020] border border-white/12 text-[#A39B8F] hover:text-[#EAE4D9] cursor-pointer transition"
                  aria-label="Close attachment lightbox"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>

            <div
              onClick={(e) => e.stopPropagation()}
              className="flex-1 min-h-0 flex items-center justify-center overflow-auto py-4"
            >
              <div className="border border-white/15 bg-[#07080A] shadow-[0_28px_80px_rgba(0,0,0,0.88)] overflow-hidden">
                <img
                  src={chatPhotoLightbox.src}
                  alt={chatPhotoLightbox.title}
                  onClick={() => {
                    audioEngine.playSfx('click');
                    setLightboxZoomed((z) => !z);
                  }}
                  className={`max-h-[70vh] w-auto object-contain transition-transform duration-300 ${
                    lightboxZoomed ? 'scale-150 cursor-zoom-out' : 'scale-100 cursor-zoom-in'
                  }`}
                />
              </div>
            </div>

            {chatPhotoLightbox.caption && (
              <div
                onClick={(e) => e.stopPropagation()}
                className="pt-3 border-t border-white/10 text-xs text-[#A39B8F] max-w-3xl mx-auto text-center leading-relaxed shrink-0"
              >
                {chatPhotoLightbox.caption}
              </div>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    );
  };

  // =========================================================================
  // MAIN LAYOUT: FOCUSED SINGLE-PHONE (DEFAULT) OR SIDE-BY-SIDE COMPARE
  // =========================================================================
  if (phoneCompareMode) {
    return (
      <div className="w-full h-full relative desk-wood-bg overflow-hidden flex flex-col">
        <div className="absolute inset-0 bg-[#0B0C0E]/72 backdrop-blur-[2px] pointer-events-none" />

        {/* Quiet Compare Header Strip */}
        <div className="relative z-10 px-5 pt-2.5 pb-1 flex items-center justify-between shrink-0">
          <div className="flex items-center gap-2 text-xs text-[#A39B8F]">
            <Columns2 className="w-3.5 h-3.5 text-[#B8935A]" />
            <span>Side-by-Side Comparison · Adam’s Phone &amp; Zoey’s Recovered Phone</span>
          </div>
          <button
            type="button"
            onClick={() => {
              audioEngine.playSfx('click');
              togglePhoneCompareMode(false);
            }}
            className="inline-flex items-center gap-1.5 px-3 py-1 rounded-lg bg-[#1C1D21] hover:bg-[#23252A] border border-white/10 text-xs text-[#EAE4D9] transition cursor-pointer"
          >
            <X className="w-3.5 h-3.5 text-[#A39B8F]" />
            <span>Single Phone View</span>
          </button>
        </div>

        {/* Two Realistic Smartphones Side-by-Side */}
        <div className="relative z-10 flex-1 min-h-0 flex items-center justify-center gap-5 lg:gap-8 px-4 py-3 overflow-x-auto">
          {renderAdamPhone(true)}
          {renderZoeyPhone(true)}
        </div>

        {renderLightboxes()}
      </div>
    );
  }

  return (
    <div className="w-full h-full relative desk-wood-bg overflow-hidden flex flex-col">
      {/* Softly darkened desk backdrop */}
      <div className="absolute inset-0 bg-[#0B0C0E]/74 backdrop-blur-[2px] pointer-events-none" />

      {/* Compact Narrow-Screen Phone Switcher */}
      <div className="relative z-10 md:hidden px-4 pt-2.5 pb-1 flex items-center justify-center gap-2 shrink-0">
        <button
          type="button"
          onClick={() => setActiveView('adam_phone')}
          className={`px-3 py-1.5 rounded-lg text-xs font-medium border transition cursor-pointer flex items-center gap-1.5 ${
            heldPhone === 'adam'
              ? 'bg-[#23252A] border-[#B8935A]/45 text-[#EAE4D9]'
              : 'bg-[#141518] border-white/10 text-[#A39B8F]'
          }`}
        >
          <span>Adam’s Phone</span>
          {adamUnreadCount > 0 && (
            <span className="w-1.5 h-1.5 rounded-full bg-[#9B2C2C]" />
          )}
        </button>
        <button
          type="button"
          onClick={() => setActiveView('zoey_phone')}
          className={`px-3 py-1.5 rounded-lg text-xs font-medium border transition cursor-pointer flex items-center gap-1.5 ${
            heldPhone === 'zoey'
              ? 'bg-[#23252A] border-[#B8935A]/45 text-[#EAE4D9]'
              : 'bg-[#141518] border-white/10 text-[#A39B8F]'
          }`}
        >
          <span>Zoey’s Phone</span>
        </button>
      </div>

      {/* Centered Focused Smartphone + Calm Detective Side Tray */}
      <div className="relative z-10 flex-1 min-h-0 w-full max-w-[920px] mx-auto flex items-center justify-center gap-7 lg:gap-10 px-4 py-3 lg:py-4">
        {/* Held Smartphone */}
        <AnimatePresence mode="wait">
          <motion.div
            key={heldPhone}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.2, ease: 'easeOut' }}
            className="h-full max-h-[820px] w-full max-w-[438px] flex items-center justify-center"
          >
            {heldPhone === 'adam' ? renderAdamPhone(false) : renderZoeyPhone(false)}
          </motion.div>
        </AnimatePresence>

        {/* Grounded Detective Side Tray */}
        <aside className="hidden md:flex flex-col w-[275px] lg:w-[295px] shrink-0 gap-4">
          {/* Quick Device Switcher */}
          <div className="matte-panel rounded-2xl p-3.5 space-y-2">
            <div className="px-1 text-[10px] font-medium uppercase tracking-[0.2em] text-[#7A756D]">
              Devices on Desk
            </div>

            <button
              type="button"
              onClick={() => setActiveView('adam_phone')}
              className={`w-full text-left px-3 py-2.5 rounded-xl border transition cursor-pointer flex items-center justify-between gap-2.5 ${
                heldPhone === 'adam'
                  ? 'bg-[#1E2025] border-[#B8935A]/45 text-[#EAE4D9]'
                  : 'bg-[#141518] border-white/[0.07] text-[#A39B8F] hover:bg-[#1B1C20] hover:text-[#EAE4D9]'
              }`}
            >
              <div className="flex items-center gap-2.5 min-w-0">
                <Smartphone className="w-4 h-4 text-[#B8935A] shrink-0" />
                <div className="min-w-0">
                  <div className="text-xs font-medium truncate">Adam’s Phone</div>
                  <div className="text-[10.5px] text-[#7A756D] truncate">
                    {adamUnreadCount > 0
                      ? `${adamUnreadCount} unread ${adamUnreadCount === 1 ? 'thread' : 'threads'}`
                      : `${adamThreads.length} active threads`}
                  </div>
                </div>
              </div>
              {adamUnreadCount > 0 && (
                <span className="w-2 h-2 rounded-full bg-[#9B2C2C] shrink-0" />
              )}
            </button>

            <button
              type="button"
              onClick={() => setActiveView('zoey_phone')}
              className={`w-full text-left px-3 py-2.5 rounded-xl border transition cursor-pointer flex items-center justify-between gap-2.5 ${
                heldPhone === 'zoey'
                  ? 'bg-[#1E2025] border-[#B8935A]/45 text-[#EAE4D9]'
                  : 'bg-[#141518] border-white/[0.07] text-[#A39B8F] hover:bg-[#1B1C20] hover:text-[#EAE4D9]'
              }`}
            >
              <div className="flex items-center gap-2.5 min-w-0">
                <Smartphone className="w-4 h-4 text-[#A39B8F] shrink-0" />
                <div className="min-w-0">
                  <div className="text-xs font-medium truncate">Zoey’s Recovered Phone</div>
                  <div className="text-[10.5px] text-[#7A756D] truncate">
                    Exhibit #04 · {unlockedDiaryCount}/{ZOEY_DIARY_PAGES.length} diary ·{' '}
                    {inspectedZoeyPhotos.length}/{ZOEY_GALLERY_PHOTOS.length} photos
                  </div>
                </div>
              </div>
              {(uninspectedPhotoCount > 0 || unlockedDiaryCount < ZOEY_DIARY_PAGES.length) && (
                <span className="w-2 h-2 rounded-full bg-[#9B2C2C]/80 shrink-0" />
              )}
            </button>

            <div className="pt-1 border-t border-white/[0.06]">
              <button
                type="button"
                onClick={() => {
                  audioEngine.playSfx('click');
                  togglePhoneCompareMode(true);
                }}
                className="w-full px-3 py-2 rounded-xl bg-[#18191D] hover:bg-[#222428] border border-white/[0.08] text-xs text-[#A39B8F] hover:text-[#EAE4D9] transition cursor-pointer flex items-center justify-center gap-2"
              >
                <Columns2 className="w-3.5 h-3.5" />
                <span>Compare Side-by-Side</span>
              </button>
            </div>
          </div>

          {/* Contextual Contact Card / Grounded Margin Note */}
          {heldPhone === 'adam' && currentAdamThread && currentAdamContactDisplay && (
            <div className="matte-panel rounded-2xl p-4 space-y-3">
              <div className="text-[10px] font-medium uppercase tracking-[0.2em] text-[#7A756D]">
                Contact Note
              </div>
              <div className="flex items-center gap-3">
                <CharacterAvatar
                  characterId={currentAdamThread.contactId}
                  size="md"
                />
                <div className="min-w-0">
                  <div className="font-serif-noir text-sm font-semibold text-[#EAE4D9] truncate">
                    {currentAdamHeader.title}
                  </div>
                  <div className="text-[11px] text-[#A39B8F] truncate">
                    {currentAdamProfile?.role ?? 'Contact'}
                  </div>
                  {currentAdamProfile?.phone && (
                    <div className="text-[10px] font-mono-terminal text-[#7A756D] mt-0.5">
                      {currentAdamProfile.phone}
                    </div>
                  )}
                </div>
              </div>
              <p className="text-xs text-[#A39B8F] leading-relaxed line-clamp-4">
                {currentAdamContactDisplay.bio}
              </p>
              <button
                type="button"
                onClick={() => openDossier(currentAdamThread.contactId)}
                className="inline-flex items-center gap-1 text-xs font-medium text-[#B8935A] hover:text-[#EAE4D9] transition cursor-pointer"
              >
                <span>Open Case Dossier</span>
                <ChevronRight className="w-3.5 h-3.5" />
              </button>
            </div>
          )}

          {heldPhone === 'zoey' && (
            <div className="matte-panel rounded-2xl p-4 space-y-2.5">
              <div className="text-[10px] font-medium uppercase tracking-[0.2em] text-[#7A756D]">
                Evidence Log · Exhibit #04
              </div>
              <h4 className="font-serif-noir text-sm font-semibold text-[#EAE4D9]">
                Zoey Leonard’s Handset
              </h4>
              <p className="text-xs text-[#A39B8F] leading-relaxed">
                Recovered with a cracked corner display and no active SIM card. Local messages,
                camera roll metadata, notes, and two locked journal pages remain readable from the
                December 23 backup.
              </p>
              <div className="pt-2 border-t border-white/[0.06] grid grid-cols-2 gap-2 text-[11px]">
                <div>
                  <div className="text-[#7A756D]">Photos Reviewed</div>
                  <div className="text-[#EAE4D9] font-medium tabular-nums mt-0.5">
                    {inspectedZoeyPhotos.length} / {ZOEY_GALLERY_PHOTOS.length}
                  </div>
                </div>
                <div>
                  <div className="text-[#7A756D]">Diary Unlocked</div>
                  <div className="text-[#EAE4D9] font-medium tabular-nums mt-0.5">
                    {unlockedDiaryCount} / {ZOEY_DIARY_PAGES.length}
                  </div>
                </div>
              </div>
            </div>
          )}
        </aside>
      </div>

      {renderLightboxes()}
    </div>
  );
};
