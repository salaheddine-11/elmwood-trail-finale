import React, { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  Compass,
  FileText,
  FolderOpen,
  Globe,
  Home,
  Maximize2,
  Mic,
  Network,
  SlidersHorizontal,
  Smartphone,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import { useGameStore } from '../engine/store';
import { ACT_TITLES } from '../data/storyActs';
import { AUDIO_RECORDINGS } from '../data/callsData';
import { CHAT_THREADS } from '../data/chatsData';
import { EVIDENCE_ITEMS } from '../data/evidenceData';
import { ActiveView, WorkspaceTab } from '../engine/types';
import { audioEngine, SfxType } from '../engine/audioEngine';

/** Minimal monochrome icon for Zoey's cracked phone so it reads distinctly from Adam's phone */
const CrackedPhoneIcon: React.FC<{ className?: string }> = ({ className = 'w-4 h-4' }) => (
  <svg
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="1.8"
    strokeLinecap="round"
    strokeLinejoin="round"
    className={className}
    aria-hidden="true"
  >
    <rect x="6" y="2.5" width="12" height="19" rx="2" />
    <path d="M11 18.5h2" />
    <path d="M13.5 4.5 10.5 9.5l3 2.5-2.5 4.5" strokeWidth="1.4" opacity="0.85" />
  </svg>
);

const VIEW_LABELS: Record<ActiveView, string> = {
  prologue: 'Prologue',
  desk_hub: 'Detective’s Desk',
  adam_phone: 'Adam’s Phone',
  zoey_phone: 'Zoey’s Phone',
  scene: 'Field Scene',
  evidence: 'Case Folder',
  board: 'Suspect Board',
  browser: 'Riverstone Web',
  audio: 'Voice Recorder',
};

const TARGET_TOOL_LABELS: Record<string, string> = {
  workstation: 'Adam’s Phone',
  phones: 'Adam’s Phone',
  adam_phone: 'Adam’s Phone',
  zoey_phone: 'Zoey’s Phone',
  scene: 'Field Scene',
  desk: 'Case Folder',
  evidence: 'Case Folder',
  board: 'Suspect Board',
  browser: 'Riverstone Web',
  audio: 'Voice Recorder',
  desk_hub: 'Detective’s Desk',
};

function isPhoneNotification(tab?: WorkspaceTab, title = ''): boolean {
  if (tab === 'adam_phone' || tab === 'zoey_phone' || tab === 'phones' || tab === 'workstation') {
    return true;
  }
  return /\b(message|text|phone|call|chat|incoming)\b/i.test(title);
}

function foleyForView(view: ActiveView | WorkspaceTab): SfxType {
  if (view === 'evidence' || view === 'desk') return 'folder';
  if (view === 'board') return 'twine';
  if (view === 'audio') return 'tape_click';
  return 'click';
}

export const WorkstationHUD: React.FC = () => {
  const {
    currentAct,
    activeView,
    setActiveView,
    returnToDesk,
    getCurrentObjective,
    hintTierRevealed,
    revealNextHint,
    unreadThreads,
    heardCalls,
    solvedAudioClues,
    unlockedEvidence,
    caseJournal,
    notifications,
    dismissNotification,
    muted,
    toggleMute,
    openDossier,
    showDossierModal,
    setShowSaveModal,
    showSaveModal,
    showNotebookDrawer,
    setShowNotebookDrawer,
    setScreen,
    flags,
  } = useGameStore();

  const [notebookTab, setNotebookTab] = useState<'lead' | 'clues' | 'notes'>('lead');
  const seenNotificationIdsRef = useRef<Set<string>>(new Set());

  // Play crisp 'vibrate' or 'paper' foley whenever a new Case Slip notification arrives
  useEffect(() => {
    for (const n of notifications) {
      if (!seenNotificationIdsRef.current.has(n.id)) {
        seenNotificationIdsRef.current.add(n.id);
        audioEngine.playSfx(isPhoneNotification(n.tab, n.title) ? 'vibrate' : 'paper');
      }
    }
  }, [notifications]);

  useEffect(() => {
    if (!showNotebookDrawer) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        e.stopPropagation();
        audioEngine.playSfx('paper');
        setShowNotebookDrawer(false);
      }
    };
    window.addEventListener('keydown', onKey, { capture: true });
    return () => window.removeEventListener('keydown', onKey, { capture: true });
  }, [showNotebookDrawer, setShowNotebookDrawer]);

  const actInfo = ACT_TITLES[currentAct] ?? ACT_TITLES[1];
  const objective = getCurrentObjective();
  const revealedCount = hintTierRevealed[objective.id] || 0;

  // Unread indicators per physical device/tool
  const adamUnread = unreadThreads.some((tid) => {
    const th = CHAT_THREADS.find((t) => t.id === tid);
    return th?.phone === 'adam';
  });

  const zoeyUnread = unreadThreads.some((tid) => {
    const th = CHAT_THREADS.find((t) => t.id === tid);
    return th?.phone === 'zoey';
  });

  const sceneHasLead = Boolean(
    (flags.lily_met_at_gate && !flags.boathouse_completed) ||
      (flags.vault8_terminal_cracked && !flags.ada_flashback_completed) ||
      (flags.deduced_harbor_location && !flags.ending_reached)
  );

  const boardHasLead = Boolean(
    (flags.boathouse_completed && !flags.deduced_hit_and_run) ||
      (flags.act2_started && !flags.deduced_crossbar) ||
      (flags.ada_flashback_completed && !flags.deduced_unknown_is_brian) ||
      (flags.damon_gave_map && !flags.deduced_harbor_location)
  );

  const browserHasLead = Boolean(flags.vault8_portal_unlocked && !flags.vault8_terminal_cracked);

  const audioHasLead = AUDIO_RECORDINGS.some((rec) => {
    const unlocked = !rec.unlockedByFlag || Boolean(flags[rec.unlockedByFlag]);
    if (!unlocked) return false;
    const unheard = !heardCalls.includes(rec.id);
    const unsolvedFrequency = Boolean(
      rec.hasHiddenFrequency && !solvedAudioClues.includes(rec.id)
    );
    return unheard || unsolvedFrequency;
  });

  const quickTools: Array<{
    id: ActiveView;
    label: string;
    icon: React.FC<{ className?: string }>;
    unread?: boolean;
  }> = [
    { id: 'adam_phone', label: 'Adam’s Phone', icon: Smartphone, unread: adamUnread },
    { id: 'zoey_phone', label: 'Zoey’s Phone', icon: CrackedPhoneIcon, unread: zoeyUnread },
    { id: 'scene', label: 'Field Scene', icon: Compass, unread: sceneHasLead },
    { id: 'evidence', label: 'Case Folder', icon: FolderOpen },
    { id: 'board', label: 'Suspect Board', icon: Network, unread: boardHasLead },
    { id: 'browser', label: 'Riverstone Web', icon: Globe, unread: browserHasLead },
    { id: 'audio', label: 'Voice Recorder', icon: Mic, unread: audioHasLead },
  ];

  const unlockedClueItems = EVIDENCE_ITEMS.filter((item) => unlockedEvidence.includes(item.id));
  const isDeskHub = activeView === 'desk_hub';

  const utilityIcons = (
    <div className="flex items-center gap-0.5 shrink-0">
      <button
        type="button"
        onClick={() => openDossier(null)}
        className={`p-1.5 rounded transition cursor-pointer ${
          showDossierModal
            ? 'text-[#B8935A] bg-[#EAE4D9]/10'
            : 'text-[#A39B8F] hover:text-[#EAE4D9] hover:bg-[#EAE4D9]/5'
        }`}
        title="Case Dossier & Timeline"
        aria-label="Case Dossier"
      >
        <BookOpen className="w-4 h-4" />
      </button>

      <button
        type="button"
        onClick={() => {
          audioEngine.playSfx('click');
          setShowSaveModal(true);
        }}
        className={`p-1.5 rounded transition cursor-pointer ${
          showSaveModal
            ? 'text-[#B8935A] bg-[#EAE4D9]/10'
            : 'text-[#A39B8F] hover:text-[#EAE4D9] hover:bg-[#EAE4D9]/5'
        }`}
        title="Save Files & Audio Settings"
        aria-label="Save and Audio Settings"
      >
        <SlidersHorizontal className="w-4 h-4" />
      </button>

      <button
        type="button"
        onClick={toggleMute}
        className="p-1.5 rounded text-[#A39B8F] hover:text-[#EAE4D9] hover:bg-[#EAE4D9]/5 transition cursor-pointer"
        title={muted ? 'Unmute Audio' : 'Mute Audio'}
        aria-label={muted ? 'Unmute Audio' : 'Mute Audio'}
      >
        {muted ? (
          <VolumeX className="w-4 h-4 text-[#9B2C2C]" />
        ) : (
          <Volume2 className="w-4 h-4" />
        )}
      </button>

      {window.elmwoodDesktop && (
        <button
          type="button"
          onClick={() => window.elmwoodDesktop?.toggleFullscreen()}
          className="p-1.5 rounded text-[#A39B8F] hover:text-[#EAE4D9] hover:bg-[#EAE4D9]/5 transition cursor-pointer"
          title="Toggle Fullscreen"
          aria-label="Toggle Fullscreen"
        >
          <Maximize2 className="w-3.5 h-3.5" />
        </button>
      )}

      <button
        type="button"
        onClick={() => setScreen('menu')}
        className="p-1.5 rounded text-[#A39B8F] hover:text-[#EAE4D9] hover:bg-[#EAE4D9]/5 transition cursor-pointer"
        title="Main Menu"
        aria-label="Return to Main Menu"
      >
        <Home className="w-4 h-4" />
      </button>
    </div>
  );

  return (
    <>
      {isDeskHub ? (
        /* Ultra-light quiet utility strip on Desk Hub — never overlaps DeskHub's top corkboard edge */
        <header className="relative z-40 h-9 px-4 bg-[#0B0C0E]/95 border-b border-[#EAE4D9]/8 flex items-center justify-between gap-3 shrink-0">
          <div className="flex items-center gap-2 min-w-0">
            <span className="font-typewriter text-[10px] uppercase tracking-[0.24em] text-[#6E685F] truncate">
              Case #04 · {actInfo.label} · {actInfo.title}
            </span>
          </div>

          <div className="flex items-center gap-1 shrink-0">
            <button
              type="button"
              onClick={() => {
                audioEngine.playSfx('paper');
                setShowNotebookDrawer(!showNotebookDrawer);
              }}
              className={`p-1.5 rounded transition cursor-pointer ${
                showNotebookDrawer
                  ? 'text-[#B8935A] bg-[#EAE4D9]/10'
                  : 'text-[#A39B8F] hover:text-[#EAE4D9] hover:bg-[#EAE4D9]/5'
              }`}
              title="Field Notebook & Hints"
              aria-label="Field Notebook and Hints"
            >
              <FileText className="w-3.5 h-3.5" />
            </button>
            <span className="h-3.5 w-px bg-[#EAE4D9]/12 mx-0.5" aria-hidden="true" />
            {utilityIcons}
          </div>
        </header>
      ) : (
        /* Quiet, minimal diegetic bar on zoomed views */
        <header className="relative z-40 h-11 px-3 sm:px-4 bg-[#0C0D0F]/90 backdrop-blur-md border-b border-white/10 flex items-center justify-between gap-3 shrink-0">
          {/* Left: Back to Desk + Current View Label + Discreet Monochrome Quick-Switch Icons */}
          <div className="flex items-center gap-2.5 min-w-0">
            <button
              type="button"
              onClick={() => {
                audioEngine.playSfx('paper');
                returnToDesk();
              }}
              className="flex items-center gap-1.5 text-xs font-medium text-[#EAE4D9] hover:text-[#B8935A] transition cursor-pointer shrink-0 py-1 pr-1"
              title="Return to Detective’s Desk"
            >
              <ArrowLeft className="w-3.5 h-3.5 shrink-0" />
              <span>Back to Desk</span>
            </button>

            <span className="h-3.5 w-px bg-[#EAE4D9]/14 shrink-0" aria-hidden="true" />

            <span className="text-xs font-medium text-[#A39B8F] truncate hidden sm:inline">
              {VIEW_LABELS[activeView]}
            </span>

            <span
              className="h-3.5 w-px bg-[#EAE4D9]/10 shrink-0 hidden md:inline-block"
              aria-hidden="true"
            />

            <nav
              className="hidden md:flex items-center gap-0.5"
              aria-label="Quick Tool Switcher"
            >
              {quickTools.map((tool) => {
                const Icon = tool.icon;
                const isActive = activeView === tool.id;
                return (
                  <button
                    key={tool.id}
                    type="button"
                    onClick={() => {
                      const foley = foleyForView(tool.id);
                      if (foley !== 'click') audioEngine.playSfx(foley);
                      setActiveView(tool.id);
                    }}
                    title={tool.label}
                    aria-label={tool.label}
                    className={`relative w-7 h-7 flex items-center justify-center rounded transition cursor-pointer ${
                      isActive
                        ? 'text-[#B8935A]'
                        : 'text-[#6E685F] hover:text-[#EAE4D9] hover:bg-[#EAE4D9]/5'
                    }`}
                  >
                    <Icon className="w-3.5 h-3.5" />
                    {isActive && (
                      <span
                        className="absolute bottom-0.5 left-1.5 right-1.5 h-[1.5px] bg-[#B8935A]"
                        aria-hidden="true"
                      />
                    )}
                    {tool.unread && !isActive && (
                      <span
                        className="absolute top-1 right-1 w-1.5 h-1.5 rounded-full bg-[#9B2C2C]"
                        aria-hidden="true"
                      />
                    )}
                  </button>
                );
              })}
            </nav>
          </div>

          {/* Center: Subtle Clickable Objective Readout -> Opens Paper Field Notebook Drawer */}
          <button
            type="button"
            onClick={() => {
              audioEngine.playSfx('paper');
              setShowNotebookDrawer(!showNotebookDrawer);
            }}
            className="flex items-center gap-2 min-w-0 max-w-md px-2 py-1 rounded text-xs transition cursor-pointer hover:bg-[#EAE4D9]/5 group"
            title="Open Field Notebook & Hints"
          >
            <FileText
              className={`w-3.5 h-3.5 shrink-0 transition ${
                showNotebookDrawer
                  ? 'text-[#B8935A]'
                  : 'text-[#9A7843] group-hover:text-[#B8935A]'
              }`}
            />
            <span className="truncate text-[#A39B8F] group-hover:text-[#EAE4D9] transition">
              <span className="text-[#B8935A] font-medium">{actInfo.label}</span>
              <span className="mx-1.5 text-[#6E685F]">·</span>
              <span>{objective.title}</span>
            </span>
          </button>

          {/* Right: Quiet Monochrome Utility Icons */}
          {utilityIcons}
        </header>
      )}

      {/* Tactile Paper Field Notebook & Hints Drawer */}
      <AnimatePresence>
        {showNotebookDrawer && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.16 }}
              onClick={() => setShowNotebookDrawer(false)}
              className="fixed inset-0 z-40 bg-black/45"
              aria-hidden="true"
            />
            <motion.aside
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.2, ease: 'easeOut' }}
              role="dialog"
              aria-label="Field Notebook and Hints"
              className="fixed top-13 left-1/2 -translate-x-1/2 sm:left-auto sm:translate-x-0 sm:right-5 z-50 w-[min(430px,calc(100vw-1.5rem))] max-h-[min(78vh,620px)] paper-surface rounded-sm border border-[#1F1B18]/25 shadow-[0_24px_60px_rgba(0,0,0,0.72)] flex flex-col overflow-hidden"
            >
              {/* Subtle top spine band */}
              <div className="px-5 py-3.5 bg-[#D9CEB2] border-b border-[#1F1B18]/15 flex items-start justify-between gap-3 shrink-0">
                <div className="min-w-0">
                  <div className="font-typewriter text-[10px] uppercase tracking-[0.22em] text-[#524940]">
                    Field Notebook · {actInfo.label}
                  </div>
                  <h2 className="font-serif-noir text-base font-bold text-[#1F1B18] truncate mt-0.5">
                    {actInfo.title}
                  </h2>
                </div>
                <button
                  type="button"
                  onClick={() => setShowNotebookDrawer(false)}
                  className="p-1 text-[#524940] hover:text-[#1F1B18] transition cursor-pointer"
                  aria-label="Close Field Notebook"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              {/* Paper Tab Strip */}
              <div className="px-5 pt-2.5 bg-[#E6DEC8] border-b border-[#1F1B18]/12 flex items-center gap-5 shrink-0">
                {(
                  [
                    { id: 'lead', label: 'Current Lead & Hints' },
                    { id: 'clues', label: `Clues (${unlockedClueItems.length})` },
                    { id: 'notes', label: `Journal (${caseJournal.length})` },
                  ] as const
                ).map((tab) => {
                  const active = notebookTab === tab.id;
                  return (
                    <button
                      key={tab.id}
                      type="button"
                      onClick={() => {
                        audioEngine.playSfx('paper');
                        setNotebookTab(tab.id);
                      }}
                      className={`pb-2 text-xs font-medium transition cursor-pointer border-b-2 ${
                        active
                          ? 'border-[#9B2C2C] text-[#1F1B18] font-semibold'
                          : 'border-transparent text-[#524940] hover:text-[#1F1B18]'
                      }`}
                    >
                      {tab.label}
                    </button>
                  );
                })}
              </div>

              {/* Notebook Page Body */}
              <div className="flex-1 overflow-y-auto px-5 py-4 space-y-4">
                {notebookTab === 'lead' && (
                  <>
                    <div className="border-l-2 border-[#9B2C2C] pl-3.5 py-0.5 space-y-1.5">
                      <div className="font-typewriter text-[10px] uppercase tracking-[0.2em] text-[#9B2C2C]">
                        Active Objective
                      </div>
                      <div className="font-serif-noir text-sm font-bold text-[#1F1B18]">
                        {objective.title}
                      </div>
                      <p className="text-xs text-[#524940] leading-relaxed">
                        {objective.description}
                      </p>
                      <button
                        type="button"
                        onClick={() => {
                          const foley = foleyForView(objective.targetTab);
                          if (foley !== 'click') audioEngine.playSfx(foley);
                          setActiveView(objective.targetTab);
                        }}
                        className="inline-flex items-center gap-1 pt-1 text-xs font-semibold text-[#1F1B18] underline decoration-[#9A7843] underline-offset-4 hover:text-[#9B2C2C] transition cursor-pointer"
                      >
                        Open {TARGET_TOOL_LABELS[objective.targetTab] ?? 'Tool'} →
                      </button>
                    </div>

                    <div className="h-px bg-[#1F1B18]/12" />

                    <div className="space-y-2.5">
                      <div className="flex items-center justify-between">
                        <span className="font-typewriter text-[10px] uppercase tracking-[0.2em] text-[#524940]">
                          Investigation Nudges
                        </span>
                        <span className="font-typewriter text-[10px] text-[#524940]">
                          {revealedCount} / 3 revealed
                        </span>
                      </div>

                      {objective.hints.map((hint, idx) => {
                        const unlocked = idx < revealedCount;
                        return (
                          <div
                            key={idx}
                            className={`p-3 rounded-sm border text-xs leading-relaxed ${
                              unlocked
                                ? 'bg-[#D9CEB2]/65 border-[#1F1B18]/20 text-[#1F1B18]'
                                : 'bg-[#1F1B18]/[0.03] border-[#1F1B18]/10 text-[#524940]/75 italic'
                            }`}
                          >
                            <div className="font-typewriter text-[10px] uppercase tracking-wider text-[#524940] mb-1 not-italic">
                              Note 0{idx + 1}
                            </div>
                            {unlocked
                              ? hint
                              : 'Sealed — reveal below if you want a nudge on this lead.'}
                          </div>
                        );
                      })}

                      {revealedCount < 3 && (
                        <button
                          type="button"
                          onClick={() => {
                            audioEngine.playSfx('paper');
                            revealNextHint(objective.id);
                          }}
                          className="w-full py-2 px-3 rounded-sm bg-[#1F1B18] hover:bg-[#322C27] text-[#EAE4D9] text-xs font-medium tracking-wide transition cursor-pointer"
                        >
                          Reveal Note 0{revealedCount + 1} of 3
                        </button>
                      )}
                    </div>
                  </>
                )}

                {notebookTab === 'clues' && (
                  <div className="space-y-2">
                    {unlockedClueItems.length === 0 ? (
                      <p className="text-xs text-[#524940] italic py-4">
                        No physical exhibits logged yet.
                      </p>
                    ) : (
                      unlockedClueItems.map((item, index) => (
                        <button
                          key={item.id}
                          type="button"
                          onClick={() => {
                            audioEngine.playSfx('folder');
                            setActiveView('evidence');
                          }}
                          className="w-full text-left p-2.5 rounded-sm bg-[#D9CEB2]/50 hover:bg-[#D9CEB2] border border-[#1F1B18]/15 transition cursor-pointer"
                        >
                          <div className="flex items-center justify-between gap-2">
                            <span className="font-typewriter text-[10px] uppercase tracking-wider text-[#524940]">
                              EXH-{String(index + 1).padStart(2, '0')} · {item.category}
                            </span>
                            <span className="font-typewriter text-[10px] text-[#9A7843]">
                              Act {item.actFound}
                            </span>
                          </div>
                          <div className="font-serif-noir text-xs font-bold text-[#1F1B18] mt-0.5">
                            {item.title}
                          </div>
                          <div className="text-[11px] text-[#524940] line-clamp-2 mt-0.5">
                            {item.summary}
                          </div>
                        </button>
                      ))
                    )}
                  </div>
                )}

                {notebookTab === 'notes' && (
                  <div className="space-y-2.5">
                    {caseJournal.slice(0, 8).map((entry) => (
                      <div
                        key={entry.id}
                        className="pb-2.5 border-b border-[#1F1B18]/12 last:border-b-0"
                      >
                        <div className="flex items-center justify-between font-typewriter text-[10px] text-[#524940]">
                          <span>
                            ACT {entry.act} · {entry.timestamp}
                          </span>
                          <span className="uppercase">{entry.tag}</span>
                        </div>
                        <div className="font-serif-noir text-xs font-bold text-[#1F1B18] mt-0.5">
                          {entry.title}
                        </div>
                        <p className="text-[11px] text-[#524940] leading-relaxed mt-0.5">
                          {entry.detail}
                        </p>
                      </div>
                    ))}
                    <button
                      type="button"
                      onClick={() => {
                        audioEngine.playSfx('paper');
                        openDossier(null);
                      }}
                      className="w-full py-2 text-xs font-medium text-[#1F1B18] border border-[#1F1B18]/25 hover:bg-[#D9CEB2] rounded-sm transition cursor-pointer"
                    >
                      Open Full Case Dossier &amp; Timeline
                    </button>
                  </div>
                )}
              </div>
            </motion.aside>
          </>
        )}
      </AnimatePresence>

      {/* Sleek Aged-Brass & Matte-Obsidian Case Slip Notifications (Top-Right below HUD bar — zero prop/phone/sidebar collision) */}
      <div
        aria-live="polite"
        className="fixed top-[52px] right-4 z-50 flex flex-col gap-2 w-[min(296px,calc(100vw-2rem))] pointer-events-none"
      >
        <AnimatePresence initial={false}>
          {notifications.map((n) => {
            const targetLabel = n.tab ? TARGET_TOOL_LABELS[n.tab] : null;
            const phoneSlip = isPhoneNotification(n.tab, n.title);

            return (
              <motion.div
                key={n.id}
                layout
                initial={{ opacity: 0, x: 20, y: -4 }}
                animate={{ opacity: 1, x: 0, y: 0 }}
                exit={{ opacity: 0, x: 24, transition: { duration: 0.18, ease: 'easeIn' } }}
                transition={{ duration: 0.24, ease: 'easeOut' }}
                className="pointer-events-auto relative rounded-[2px] bg-[#121316]/96 backdrop-blur-md border border-[#EAE4D9]/12 border-l-[2.5px] border-l-[#B8935A] shadow-[0_14px_34px_rgba(0,0,0,0.78)] px-3.5 py-2.5"
              >
                {/* Delicate brass corner registration tick */}
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute top-1.5 right-1.5 w-2 h-2 border-t border-r border-[#B8935A]/35"
                />

                <div className="flex items-start justify-between gap-2.5">
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-1.5 text-[9px] font-mono-terminal uppercase tracking-[0.22em] text-[#B8935A]">
                      {phoneSlip ? (
                        <Smartphone className="w-2.5 h-2.5 shrink-0" />
                      ) : (
                        <FileText className="w-2.5 h-2.5 shrink-0" />
                      )}
                      <span className="truncate">
                        Case Slip{targetLabel ? ` · ${targetLabel}` : ''}
                      </span>
                    </div>

                    <div className="font-serif-noir text-[12.5px] font-semibold text-[#EAE4D9] leading-snug mt-0.5">
                      {n.title}
                    </div>

                    <p className="text-[11px] text-[#A39B8F] leading-snug line-clamp-2 mt-0.5">
                      {n.body}
                    </p>

                    {n.tab && (
                      <button
                        type="button"
                        onClick={() => {
                          const foley = foleyForView(n.tab!);
                          if (foley !== 'click') audioEngine.playSfx(foley);
                          setActiveView(n.tab!);
                          dismissNotification(n.id);
                        }}
                        className="group mt-1.5 inline-flex items-center gap-1 text-[10.5px] font-mono-terminal uppercase tracking-[0.14em] text-[#B8935A] hover:text-[#EAE4D9] cursor-pointer transition"
                      >
                        <span>Open {targetLabel ?? 'Lead'}</span>
                        <ArrowRight className="w-3 h-3 group-hover:translate-x-0.5 transition-transform" />
                      </button>
                    )}
                  </div>

                  <button
                    type="button"
                    onClick={() => {
                      audioEngine.playSfx('click');
                      dismissNotification(n.id);
                    }}
                    className="p-0.5 text-[#6E685F] hover:text-[#EAE4D9] cursor-pointer transition shrink-0"
                    aria-label="Dismiss Case Slip"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                </div>
              </motion.div>
            );
          })}
        </AnimatePresence>
      </div>
    </>
  );
};
