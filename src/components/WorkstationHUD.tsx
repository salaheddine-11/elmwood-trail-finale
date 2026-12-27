import React, { useEffect, useState } from 'react';
import {
  Smartphone,
  Compass,
  Briefcase,
  Network,
  Globe,
  Headphones,
  Lightbulb,
  SlidersHorizontal,
  BookOpen,
  Volume2,
  VolumeX,
  Maximize2,
  Home,
} from 'lucide-react';
import { useGameStore } from '../engine/store';
import { ACT_TITLES } from '../data/storyActs';
import { AUDIO_RECORDINGS } from '../data/callsData';
import { WorkspaceTab } from '../engine/types';
import { audioEngine } from '../engine/audioEngine';

export const WorkstationHUD: React.FC = () => {
  const {
    currentAct,
    activeTab,
    setActiveTab,
    getCurrentObjective,
    hintTierRevealed,
    revealNextHint,
    unreadThreads,
    heardCalls,
    solvedAudioClues,
    muted,
    toggleMute,
    openDossier,
    showDossierModal,
    setShowSaveModal,
    showSaveModal,
    setScreen,
    flags,
  } = useGameStore();

  const [hintsOpen, setHintsOpen] = useState(false);

  useEffect(() => {
    if (!hintsOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setHintsOpen(false);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [hintsOpen]);

  const actInfo = ACT_TITLES[currentAct] ?? ACT_TITLES[1];
  const objective = getCurrentObjective();
  const revealedCount = hintTierRevealed[objective.id] || 0;

  // Smart Audio Lab badge: ANY unlocked recording not yet in heardCalls OR with unsolved hasHiddenFrequency
  const audioUnreadCount = AUDIO_RECORDINGS.filter((rec) => {
    const unlocked = !rec.unlockedByFlag || Boolean(flags[rec.unlockedByFlag]);
    if (!unlocked) return false;
    const unheard = !heardCalls.includes(rec.id);
    const unsolvedFrequency = Boolean(
      rec.hasHiddenFrequency && !solvedAudioClues.includes(rec.id)
    );
    return unheard || unsolvedFrequency;
  }).length;

  const tabs: Array<{
    id: WorkspaceTab;
    label: string;
    shortLabel: string;
    hotkey: string;
    icon: React.FC<{ className?: string }>;
    badge?: number | boolean;
  }> = [
    {
      id: 'workstation',
      label: 'Dual Phones',
      shortLabel: 'Phones',
      hotkey: '1',
      icon: Smartphone,
      badge: unreadThreads.length > 0 ? unreadThreads.length : false,
    },
    {
      id: 'scene',
      label: 'Field Scene',
      shortLabel: 'Scene',
      hotkey: '2',
      icon: Compass,
      badge: Boolean(
        (flags.lily_met_at_gate && !flags.boathouse_completed) ||
          (flags.vault8_terminal_cracked && !flags.ada_flashback_completed) ||
          (flags.deduced_harbor_location && !flags.ending_reached)
      ),
    },
    {
      id: 'desk',
      label: 'Evidence Desk',
      shortLabel: 'Desk',
      hotkey: '3',
      icon: Briefcase,
    },
    {
      id: 'board',
      label: 'Suspect Board',
      shortLabel: 'Board',
      hotkey: '4',
      icon: Network,
      badge: Boolean(
        (flags.boathouse_completed && !flags.deduced_hit_and_run) ||
          (flags.act2_started && !flags.deduced_crossbar) ||
          (flags.ada_flashback_completed && !flags.deduced_unknown_is_brian) ||
          (flags.damon_gave_map && !flags.deduced_harbor_location)
      ),
    },
    {
      id: 'browser',
      label: 'Browser',
      shortLabel: 'Browser',
      hotkey: '5',
      icon: Globe,
      badge: Boolean(flags.vault8_portal_unlocked && !flags.vault8_terminal_cracked),
    },
    {
      id: 'audio',
      label: 'Audio Lab',
      shortLabel: 'Audio Lab',
      hotkey: '6',
      icon: Headphones,
      badge: audioUnreadCount > 0 ? audioUnreadCount : false,
    },
  ];

  return (
    <header className="relative z-40 h-14 px-3 lg:px-4 bg-[#090f18]/95 backdrop-blur-md border-b border-slate-800/90 flex items-center justify-between gap-2 shrink-0">
      {/* Left: Act Pill & Active Objective Quick-Jump */}
      <div className="flex items-center gap-2 min-w-0 shrink">
        <button
          type="button"
          onClick={() => setActiveTab(objective.targetTab)}
          className="px-2.5 py-1 rounded-lg bg-amber-500/15 hover:bg-amber-500/22 border border-amber-500/35 shrink-0 text-left transition cursor-pointer max-w-[144px]"
          title={`Current Lead: ${objective.title} (click to jump)`}
        >
          <div className="text-[9px] font-bold uppercase tracking-[0.22em] text-amber-400 leading-none truncate">
            {actInfo.label}
          </div>
          <div className="text-[11px] font-semibold text-amber-100 leading-tight mt-0.5 truncate">
            {actInfo.title}
          </div>
        </button>

        <button
          type="button"
          onClick={() => setActiveTab(objective.targetTab)}
          className="hidden 2xl:flex flex-col text-left px-2.5 py-1 rounded-lg bg-slate-900/80 hover:bg-slate-800/80 border border-slate-800 transition max-w-[240px] cursor-pointer"
          title="Jump to active objective"
        >
          <span className="text-[9px] uppercase tracking-wider text-teal-400 font-semibold leading-none">
            Current Lead
          </span>
          <span className="text-[11px] text-slate-200 truncate font-medium mt-0.5">
            {objective.title}
          </span>
        </button>
      </div>

      {/* Center: Detective Workstation Navigation Tabs (Hotkeys 1-6) */}
      <nav
        className="flex items-center gap-0.5 lg:gap-1 bg-slate-950/80 p-1 rounded-xl border border-slate-800/85 shrink-0"
        aria-label="Detective Workstation Views"
      >
        {tabs.map((t) => {
          const Icon = t.icon;
          const isActive = activeTab === t.id;
          return (
            <button
              type="button"
              key={t.id}
              onClick={() => setActiveTab(t.id)}
              title={`${t.label} (Key ${t.hotkey})`}
              className={`relative flex items-center gap-1.5 px-2 lg:px-2.5 xl:px-3 py-1.5 rounded-lg text-xs font-semibold transition cursor-pointer ${
                isActive
                  ? 'bg-slate-800 text-amber-300 shadow-inner border border-amber-500/35'
                  : 'text-slate-400 hover:text-slate-100 hover:bg-slate-900/85 border border-transparent'
              }`}
            >
              <Icon className="w-3.5 h-3.5 shrink-0" />
              <span className="hidden md:inline xl:hidden">{t.shortLabel}</span>
              <span className="hidden xl:inline">{t.label}</span>
              <kbd className="hidden lg:inline-flex items-center justify-center text-[9px] font-mono-terminal px-1 py-[1px] rounded bg-slate-950/70 text-slate-500 border border-slate-800/80 leading-tight">
                {t.hotkey}
              </kbd>

              {typeof t.badge === 'number' && t.badge > 0 ? (
                <span className="ml-0.5 min-w-[16px] h-4 px-1 rounded-full bg-rose-500 text-[9px] font-bold text-white flex items-center justify-center shadow-[0_0_8px_rgba(244,63,94,0.6)]">
                  {t.badge}
                </span>
              ) : t.badge ? (
                <span className="ml-0.5 flex h-2 w-2 relative">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-rose-400 opacity-75" />
                  <span className="relative inline-flex rounded-full h-2 w-2 bg-rose-500" />
                </span>
              ) : null}
            </button>
          );
        })}
      </nav>

      {/* Right: Case Dossier (J), Hints, Save/Audio Mixer, Mute (M), Fullscreen, Menu */}
      <div className="flex items-center gap-1 lg:gap-1.5 shrink-0">
        <button
          type="button"
          onClick={() => openDossier(null)}
          className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-semibold border transition cursor-pointer ${
            showDossierModal
              ? 'bg-teal-500/20 border-teal-400/60 text-teal-200'
              : 'bg-slate-900 hover:bg-slate-800 border-slate-700/75 text-teal-300/95'
          }`}
          title="Case Dossier & Timeline (Key J)"
        >
          <BookOpen className="w-3.5 h-3.5 shrink-0" />
          <span className="hidden lg:inline">Dossier</span>
          <kbd className="hidden xl:inline-flex items-center justify-center text-[9px] font-mono-terminal px-1 rounded bg-slate-950/70 text-slate-400 border border-slate-800 leading-tight">
            J
          </kbd>
        </button>

        <button
          type="button"
          onClick={() => {
            audioEngine.playSfx('click');
            setHintsOpen((v) => !v);
          }}
          className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-semibold border transition cursor-pointer ${
            hintsOpen
              ? 'bg-amber-500/20 border-amber-400/60 text-amber-200'
              : 'bg-slate-900 hover:bg-slate-800 border-slate-700/75 text-amber-300/95'
          }`}
          title="3-Tier Objective Hints"
        >
          <Lightbulb className="w-3.5 h-3.5 shrink-0" />
          <span className="hidden lg:inline">Hints</span>
        </button>

        <button
          type="button"
          onClick={() => {
            audioEngine.playSfx('click');
            setShowSaveModal(true);
          }}
          className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-semibold border transition cursor-pointer ${
            showSaveModal
              ? 'bg-amber-500/20 border-amber-400/60 text-amber-200'
              : 'bg-slate-900 hover:bg-slate-800 border-slate-700/75 text-slate-200'
          }`}
          title="Save / Load Slots & Audio Mixer"
        >
          <SlidersHorizontal className="w-3.5 h-3.5 shrink-0 text-amber-300" />
          <span className="hidden xl:inline">Save / Audio</span>
        </button>

        <button
          type="button"
          onClick={toggleMute}
          className="p-1.5 rounded-lg bg-slate-900 hover:bg-slate-800 border border-slate-700/75 text-slate-300 cursor-pointer transition"
          title={muted ? 'Unmute Audio (Key M)' : 'Mute Audio (Key M)'}
          aria-label={muted ? 'Unmute Audio' : 'Mute Audio'}
        >
          {muted ? (
            <VolumeX className="w-3.5 h-3.5 text-rose-400" />
          ) : (
            <Volume2 className="w-3.5 h-3.5 text-teal-400" />
          )}
        </button>

        {window.elmwoodDesktop && (
          <button
            type="button"
            onClick={() => window.elmwoodDesktop?.toggleFullscreen()}
            className="p-1.5 rounded-lg bg-slate-900 hover:bg-slate-800 border border-slate-700/75 text-slate-300 cursor-pointer transition"
            title="Toggle Fullscreen"
            aria-label="Toggle Fullscreen"
          >
            <Maximize2 className="w-3.5 h-3.5" />
          </button>
        )}

        <button
          type="button"
          onClick={() => setScreen('menu')}
          className="p-1.5 rounded-lg bg-slate-900 hover:bg-slate-800 border border-slate-700/75 text-slate-300 cursor-pointer transition"
          title="Main Menu"
          aria-label="Return to Main Menu"
        >
          <Home className="w-3.5 h-3.5" />
        </button>
      </div>

      {/* 3-Tier Hint Drawer */}
      {hintsOpen && (
        <>
          <div
            className="fixed inset-0 z-40"
            onClick={() => setHintsOpen(false)}
            aria-hidden="true"
          />
          <div className="absolute top-16 right-4 w-96 max-w-[calc(100vw-2rem)] rounded-2xl bg-[#0b121e]/98 backdrop-blur-xl border border-amber-500/35 shadow-2xl p-4 space-y-3 z-50">
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-bold uppercase tracking-widest text-amber-400">
                Detective Hint System (3 Tiers)
              </span>
              <button
                type="button"
                onClick={() => setHintsOpen(false)}
                className="text-xs text-slate-400 hover:text-slate-200 cursor-pointer"
              >
                Close
              </button>
            </div>

            <button
              type="button"
              onClick={() => {
                setActiveTab(objective.targetTab);
                setHintsOpen(false);
              }}
              className="w-full text-left p-2.5 rounded-lg bg-slate-900/90 hover:bg-slate-800/90 border border-slate-800 transition cursor-pointer"
            >
              <div className="text-[10px] uppercase tracking-wider text-teal-400 font-semibold">
                Active Lead • Click to Jump
              </div>
              <div className="text-xs font-semibold text-slate-100 mt-0.5">{objective.title}</div>
              <div className="text-[11px] text-slate-400 mt-0.5">{objective.description}</div>
            </button>

            <div className="space-y-2">
              {objective.hints.map((hint, idx) => {
                const unlocked = idx < revealedCount;
                return (
                  <div
                    key={idx}
                    className={`p-2.5 rounded-lg border text-xs ${
                      unlocked
                        ? 'bg-amber-500/10 border-amber-500/35 text-amber-100'
                        : 'bg-slate-950/60 border-slate-800 text-slate-500'
                    }`}
                  >
                    <div className="text-[10px] font-bold uppercase tracking-wider mb-0.5 text-amber-400/90">
                      Hint Tier {idx + 1}
                    </div>
                    {unlocked ? hint : 'Locked — click below if you need a nudge.'}
                  </div>
                );
              })}
            </div>

            {revealedCount < 3 && (
              <button
                type="button"
                onClick={() => revealNextHint(objective.id)}
                className="w-full py-2 rounded-lg bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-xs cursor-pointer transition"
              >
                Reveal Hint Tier {revealedCount + 1} of 3
              </button>
            )}
          </div>
        </>
      )}
    </header>
  );
};

