import React, { useState } from 'react';
import {
  Smartphone,
  Compass,
  Briefcase,
  Network,
  Globe,
  Headphones,
  Lightbulb,
  Save,
  Volume2,
  VolumeX,
  Maximize2,
  Home,
  Check,
} from 'lucide-react';
import { useGameStore } from '../engine/store';
import { ACT_TITLES } from '../data/storyActs';
import { WorkspaceTab } from '../engine/types';

export const WorkstationHUD: React.FC = () => {
  const {
    currentAct,
    activeTab,
    setActiveTab,
    getCurrentObjective,
    hintTierRevealed,
    revealNextHint,
    unreadThreads,
    muted,
    toggleMute,
    saveToSlot,
    setScreen,
    flags,
  } = useGameStore();

  const [hintsOpen, setHintsOpen] = useState(false);
  const [savedToast, setSavedToast] = useState(false);

  const actInfo = ACT_TITLES[currentAct] ?? ACT_TITLES[1];
  const objective = getCurrentObjective();
  const revealedCount = hintTierRevealed[objective.id] || 0;

  const tabs: Array<{
    id: WorkspaceTab;
    label: string;
    icon: React.FC<{ className?: string }>;
    badge?: number | boolean;
  }> = [
    {
      id: 'workstation',
      label: 'Dual Phones',
      icon: Smartphone,
      badge: unreadThreads.length > 0 ? unreadThreads.length : false,
    },
    {
      id: 'scene',
      label: 'Field Scene',
      icon: Compass,
      badge: Boolean(
        (flags.lily_met_at_gate && !flags.boathouse_completed) ||
        (flags.vault8_terminal_cracked && !flags.ada_flashback_completed) ||
        (flags.deduced_harbor_location && !flags.ending_reached)
      ),
    },
    { id: 'desk', label: 'Evidence Desk', icon: Briefcase },
    {
      id: 'board',
      label: 'Suspect Board',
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
      icon: Globe,
      badge: Boolean(flags.vault8_portal_unlocked && !flags.vault8_terminal_cracked),
    },
    {
      id: 'audio',
      label: 'Audio Lab',
      icon: Headphones,
      badge: Boolean(flags.act2_started && !flags.audio_clue_harbor_hum),
    },
  ];

  const handleQuickSave = async () => {
    await saveToSlot('slot1');
    await saveToSlot('autosave');
    setSavedToast(true);
    setTimeout(() => setSavedToast(false), 1800);
  };

  return (
    <header className="relative z-40 h-14 px-4 bg-[#090f18]/95 backdrop-blur-md border-b border-slate-800/90 flex items-center justify-between gap-3 shrink-0">
      {/* Left: Act & Active Objective */}
      <div className="flex items-center gap-3 min-w-0">
        <div className="px-2.5 py-1 rounded-lg bg-amber-500/15 border border-amber-500/35 shrink-0">
          <div className="text-[10px] font-bold uppercase tracking-[0.22em] text-amber-400 leading-none">
            {actInfo.label}
          </div>
          <div className="text-[11px] font-semibold text-amber-100 leading-tight mt-0.5">
            {actInfo.title}
          </div>
        </div>

        <button
          onClick={() => setActiveTab(objective.targetTab)}
          className="hidden xl:flex flex-col text-left px-3 py-1 rounded-lg bg-slate-900/80 hover:bg-slate-800/80 border border-slate-800 transition max-w-[280px] cursor-pointer"
          title="Jump to active objective"
        >
          <span className="text-[10px] uppercase tracking-wider text-teal-400 font-semibold">
            Current Lead
          </span>
          <span className="text-xs text-slate-200 truncate font-medium">{objective.title}</span>
        </button>
      </div>

      {/* Center: Detective Workstation Navigation Tabs */}
      <nav className="flex items-center gap-1 bg-slate-950/75 p-1 rounded-xl border border-slate-800/80">
        {tabs.map((t) => {
          const Icon = t.icon;
          const isActive = activeTab === t.id;
          return (
            <button
              key={t.id}
              onClick={() => setActiveTab(t.id)}
              className={`relative flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition cursor-pointer ${
                isActive
                  ? 'bg-slate-800 text-amber-300 shadow-inner border border-amber-500/30'
                  : 'text-slate-400 hover:text-slate-100 hover:bg-slate-900/80'
              }`}
            >
              <Icon className="w-3.5 h-3.5" />
              <span className="hidden md:inline">{t.label}</span>
              {t.badge && (
                <span className="ml-0.5 flex h-2 w-2 relative">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-rose-400 opacity-75" />
                  <span className="relative inline-flex rounded-full h-2 w-2 bg-rose-500" />
                </span>
              )}
            </button>
          );
        })}
      </nav>

      {/* Right: 3-Tier Hints, Save, Mute, Fullscreen, Menu */}
      <div className="flex items-center gap-1.5 shrink-0">
        <button
          onClick={() => setHintsOpen(!hintsOpen)}
          className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold border transition cursor-pointer ${
            hintsOpen
              ? 'bg-amber-500/20 border-amber-400/60 text-amber-200'
              : 'bg-slate-900 hover:bg-slate-800 border-slate-700/70 text-amber-300/90'
          }`}
          title="3-Tier Objective Hints"
        >
          <Lightbulb className="w-3.5 h-3.5" />
          <span className="hidden sm:inline">Hints</span>
        </button>

        <button
          onClick={handleQuickSave}
          className="flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-slate-900 hover:bg-slate-800 border border-slate-700/70 text-slate-200 text-xs font-medium cursor-pointer"
          title="Quick Save to Slot 1"
        >
          {savedToast ? (
            <Check className="w-3.5 h-3.5 text-emerald-400" />
          ) : (
            <Save className="w-3.5 h-3.5 text-slate-300" />
          )}
        </button>

        <button
          onClick={toggleMute}
          className="p-1.5 rounded-lg bg-slate-900 hover:bg-slate-800 border border-slate-700/70 text-slate-300 cursor-pointer"
          title="Mute / Unmute"
        >
          {muted ? <VolumeX className="w-3.5 h-3.5 text-rose-400" /> : <Volume2 className="w-3.5 h-3.5 text-teal-400" />}
        </button>

        {window.elmwoodDesktop && (
          <button
            onClick={() => window.elmwoodDesktop?.toggleFullscreen()}
            className="p-1.5 rounded-lg bg-slate-900 hover:bg-slate-800 border border-slate-700/70 text-slate-300 cursor-pointer"
            title="Toggle Fullscreen"
          >
            <Maximize2 className="w-3.5 h-3.5" />
          </button>
        )}

        <button
          onClick={() => setScreen('menu')}
          className="p-1.5 rounded-lg bg-slate-900 hover:bg-slate-800 border border-slate-700/70 text-slate-300 cursor-pointer"
          title="Main Menu"
        >
          <Home className="w-3.5 h-3.5" />
        </button>
      </div>

      {/* 3-Tier Hint Drawer */}
      {hintsOpen && (
        <div className="absolute top-16 right-4 w-96 rounded-2xl bg-[#0b121e]/98 border border-amber-500/35 shadow-2xl p-4 space-y-3 z-50">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-bold uppercase tracking-widest text-amber-400">
              Detective Hint System (3 Tiers)
            </span>
            <button
              onClick={() => setHintsOpen(false)}
              className="text-xs text-slate-400 hover:text-slate-200 cursor-pointer"
            >
              Close
            </button>
          </div>
          <div className="p-2.5 rounded-lg bg-slate-900/90 border border-slate-800">
            <div className="text-xs font-semibold text-slate-100">{objective.title}</div>
            <div className="text-[11px] text-slate-400 mt-0.5">{objective.description}</div>
          </div>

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
              onClick={() => revealNextHint(objective.id)}
              className="w-full py-2 rounded-lg bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-xs cursor-pointer transition"
            >
              Reveal Hint Tier {revealedCount + 1} of 3
            </button>
          )}
        </div>
      )}
    </header>
  );
};
