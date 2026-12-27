import React, { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  X,
  Users,
  Clock,
  Shield,
  Phone,
  Sparkles,
  FileText,
  ArrowUpDown,
} from 'lucide-react';
import { CHARACTERS, getCharacterDisplay } from '../data/characters';
import { ACT_TITLES } from '../data/storyActs';
import { useGameStore } from '../engine/store';
import { audioEngine } from '../engine/audioEngine';
import { CharacterAvatar } from './CharacterAvatar';
import { CaseJournalEntry } from '../engine/types';

const CHARACTER_ORDER = Object.keys(CHARACTERS);
const TRUST_CHARACTERS = new Set(['lily', 'damon', 'rajan', 'amanda']);

const TAG_STYLES: Record<
  CaseJournalEntry['tag'],
  { label: string; pillClass: string; dotClass: string }
> = {
  lead: {
    label: 'Lead',
    pillClass: 'bg-amber-500/15 text-amber-300 border-amber-500/35',
    dotClass: 'bg-amber-400',
  },
  confession: {
    label: 'Confession',
    pillClass: 'bg-rose-500/15 text-rose-300 border-rose-500/35',
    dotClass: 'bg-rose-400',
  },
  identity: {
    label: 'Identity',
    pillClass: 'bg-purple-500/15 text-purple-300 border-purple-500/35',
    dotClass: 'bg-purple-400',
  },
  clue: {
    label: 'Clue',
    pillClass: 'bg-teal-500/15 text-teal-300 border-teal-500/35',
    dotClass: 'bg-teal-400',
  },
};

function getTrustMeta(score: number): { label: string; pct: number; barColor: string } {
  // Trust starts at 0 and typically ranges from -2 to +4
  const clamped = Math.max(-2, Math.min(4, score));
  const pct = Math.round(((clamped + 2) / 6) * 100);
  if (score >= 3) {
    return { label: 'Deeply Trusted', pct, barColor: 'from-emerald-400 to-teal-300' };
  }
  if (score >= 1) {
    return { label: 'Cooperative', pct, barColor: 'from-teal-400 to-amber-300' };
  }
  if (score === 0) {
    return { label: 'Guarded', pct, barColor: 'from-amber-500 to-amber-300' };
  }
  return { label: 'Distrustful', pct, barColor: 'from-rose-600 to-rose-400' };
}

export const CaseDossierModal: React.FC = () => {
  const showDossierModal = useGameStore((s) => s.showDossierModal);
  const dossierFocusCharId = useGameStore((s) => s.dossierFocusCharId);
  const closeDossier = useGameStore((s) => s.closeDossier);
  const flags = useGameStore((s) => s.flags);
  const trust = useGameStore((s) => s.trust);
  const caseJournal = useGameStore((s) => s.caseJournal);
  const currentAct = useGameStore((s) => s.currentAct);

  const [tab, setTab] = useState<'dossiers' | 'timeline'>('dossiers');
  const [selectedCharId, setSelectedCharId] = useState<string>('zoey');
  const [chronological, setChronological] = useState(true);

  useEffect(() => {
    if (!showDossierModal) return;
    if (dossierFocusCharId && CHARACTERS[dossierFocusCharId]) {
      setSelectedCharId(dossierFocusCharId);
      setTab('dossiers');
    }
  }, [showDossierModal, dossierFocusCharId]);

  const activeProfile = CHARACTERS[selectedCharId] ?? CHARACTERS.zoey;
  const activeDisplay = getCharacterDisplay(activeProfile.id, flags);
  const isIntelUpdated = Boolean(
    activeProfile.revealedBio && flags[activeProfile.revealedBio.flag]
  );
  const hasTrustMeter = TRUST_CHARACTERS.has(activeProfile.id);
  const trustScore = trust[activeProfile.id] ?? 0;
  const trustMeta = getTrustMeta(trustScore);

  const displayedJournal = chronological ? [...caseJournal].reverse() : caseJournal;

  return (
    <AnimatePresence>
      {showDossierModal && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2 }}
          onClick={closeDossier}
          className="fixed inset-0 z-50 bg-black/80 backdrop-blur-md flex items-center justify-center p-4 sm:p-6"
          role="dialog"
          aria-modal="true"
          aria-label="Riverstone Case Dossier"
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.96, y: 12 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.97, y: 8 }}
            transition={{ duration: 0.24, ease: 'easeOut' }}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-5xl h-[min(84vh,680px)] rounded-2xl bg-[#0a1019] border border-slate-700/75 shadow-[0_28px_80px_rgba(0,0,0,0.9)] flex flex-col overflow-hidden"
          >
            {/* Modal Header */}
            <div className="px-6 py-4 bg-[#070c14] border-b border-slate-800/90 flex items-center justify-between gap-4 shrink-0">
              <div>
                <div className="text-[10px] font-bold uppercase tracking-[0.28em] text-amber-400">
                  Case File #04 • {ACT_TITLES[currentAct]?.label ?? 'ACT I'}
                </div>
                <h2 className="text-xl font-serif-noir font-bold text-slate-50 leading-tight mt-0.5">
                  Detective Case Dossier
                </h2>
              </div>

              {/* Tab Switcher */}
              <div className="flex items-center gap-1 bg-slate-950/85 p-1 rounded-xl border border-slate-800">
                <button
                  type="button"
                  onClick={() => {
                    audioEngine.playSfx('click');
                    setTab('dossiers');
                  }}
                  className={`flex items-center gap-2 px-3.5 py-1.5 rounded-lg text-xs font-semibold transition cursor-pointer ${
                    tab === 'dossiers'
                      ? 'bg-amber-500/20 text-amber-200 border border-amber-500/40'
                      : 'text-slate-400 hover:text-slate-100'
                  }`}
                >
                  <Users className="w-3.5 h-3.5" />
                  Suspect Dossiers
                  <span className="text-[10px] px-1.5 py-0.5 rounded-full bg-slate-900/90 text-slate-300">
                    {CHARACTER_ORDER.length}
                  </span>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    audioEngine.playSfx('click');
                    setTab('timeline');
                  }}
                  className={`flex items-center gap-2 px-3.5 py-1.5 rounded-lg text-xs font-semibold transition cursor-pointer ${
                    tab === 'timeline'
                      ? 'bg-teal-500/20 text-teal-200 border border-teal-500/40'
                      : 'text-slate-400 hover:text-slate-100'
                  }`}
                >
                  <Clock className="w-3.5 h-3.5" />
                  Case Timeline
                  <span className="text-[10px] px-1.5 py-0.5 rounded-full bg-slate-900/90 text-slate-300">
                    {caseJournal.length}
                  </span>
                </button>
              </div>

              <button
                type="button"
                onClick={closeDossier}
                className="p-2 rounded-lg bg-slate-900 hover:bg-slate-800 border border-slate-700/70 text-slate-300 hover:text-white transition cursor-pointer"
                aria-label="Close Case Dossier"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Body */}
            <div className="flex-1 min-h-0 overflow-hidden">
              {tab === 'dossiers' ? (
                <div className="w-full h-full flex min-h-0">
                  {/* Left: All 12 Characters List */}
                  <aside className="w-72 shrink-0 bg-[#080d16] border-r border-slate-800/90 overflow-y-auto p-3 space-y-1.5">
                    {CHARACTER_ORDER.map((id) => {
                      const disp = getCharacterDisplay(id, flags);
                      const isSelected = id === activeProfile.id;
                      const updated = Boolean(
                        CHARACTERS[id].revealedBio && flags[CHARACTERS[id].revealedBio!.flag]
                      );
                      return (
                        <button
                          key={id}
                          type="button"
                          onClick={() => {
                            audioEngine.playSfx('click');
                            setSelectedCharId(id);
                          }}
                          className={`w-full text-left px-3 py-2.5 rounded-xl border transition flex items-center gap-3 cursor-pointer ${
                            isSelected
                              ? 'bg-slate-800/85 border-amber-500/45 shadow-md'
                              : 'bg-slate-900/45 hover:bg-slate-800/60 border-slate-800/70'
                          }`}
                        >
                          <CharacterAvatar characterId={id} size="sm" ring={isSelected} />
                          <div className="min-w-0 flex-1">
                            <div className="flex items-center gap-1.5">
                              <span className="text-xs font-bold text-slate-100 truncate">
                                {disp.name}
                              </span>
                              {updated && (
                                <span
                                  className="w-1.5 h-1.5 rounded-full bg-teal-400 shrink-0"
                                  title="Dossier Updated"
                                />
                              )}
                            </div>
                            <div className="text-[10px] uppercase tracking-wider text-slate-400 truncate mt-0.5">
                              {disp.statusTag}
                            </div>
                          </div>
                        </button>
                      );
                    })}
                  </aside>

                  {/* Right: Selected Character Dossier Sheet */}
                  <div className="flex-1 overflow-y-auto p-6 sm:p-8 space-y-6 bg-[radial-gradient(ellipse_at_top_right,rgba(245,158,11,0.06),transparent_55%)]">
                    <div className="flex flex-col sm:flex-row sm:items-center gap-5 pb-6 border-b border-slate-800/90">
                      <CharacterAvatar characterId={activeProfile.id} size="xl" ring />

                      <div className="flex-1 min-w-0 space-y-2">
                        <div className="flex flex-wrap items-center gap-2">
                          <span
                            className="px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-[0.2em] border"
                            style={{
                              color: activeDisplay.accentColor,
                              borderColor: `${activeDisplay.accentColor}55`,
                              backgroundColor: `${activeDisplay.accentColor}18`,
                            }}
                          >
                            {activeDisplay.statusTag}
                          </span>
                          {isIntelUpdated && (
                            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-semibold uppercase tracking-wider bg-teal-500/15 text-teal-300 border border-teal-500/35">
                              <Sparkles className="w-2.5 h-2.5" />
                              Intel Updated
                            </span>
                          )}
                        </div>

                        <h3 className="text-3xl font-serif-noir font-bold text-slate-50 leading-tight">
                          {activeDisplay.name}
                        </h3>

                        <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-slate-400">
                          <span className="font-medium text-slate-300">{activeProfile.role}</span>
                          {activeProfile.phone && (
                            <span className="inline-flex items-center gap-1.5 font-mono-terminal text-[11px] text-slate-400">
                              <Phone className="w-3 h-3 text-slate-500" />
                              {activeProfile.phone}
                            </span>
                          )}
                        </div>
                      </div>
                    </div>

                    {/* Case Profile Summary */}
                    <div className="rounded-2xl bg-[#0d1421]/85 border border-slate-800/90 p-5 space-y-2.5">
                      <div className="flex items-center gap-2 text-[10px] font-bold uppercase tracking-[0.24em] text-amber-400">
                        <FileText className="w-3.5 h-3.5" />
                        Investigative Assessment
                      </div>
                      <p className="text-sm text-slate-200/95 leading-relaxed">
                        {activeDisplay.bio}
                      </p>
                      {activeDisplay.hidePortrait && (
                        <div className="pt-2 text-[11px] font-mono-terminal text-rose-300/85 border-t border-slate-800/80">
                          [IDENTITY ENCRYPTED — VISUAL RECORD LOCKED PENDING FIELD VERIFICATION]
                        </div>
                      )}
                    </div>

                    {/* Dynamic Relationship / Trust Meter for Lily, Damon, Rajan, Amanda */}
                    {hasTrustMeter && (
                      <div className="rounded-2xl bg-[#0d1421]/85 border border-slate-800/90 p-5 space-y-3">
                        <div className="flex items-center justify-between gap-3">
                          <span className="flex items-center gap-2 text-[10px] font-bold uppercase tracking-[0.24em] text-teal-400">
                            <Shield className="w-3.5 h-3.5" />
                            Detective Trust Standing
                          </span>
                          <div className="flex items-center gap-2">
                            <span className="text-xs font-semibold text-slate-200">
                              {trustMeta.label}
                            </span>
                            <span className="px-2 py-0.5 rounded-md bg-slate-900 border border-slate-700 font-mono-terminal text-xs font-bold text-amber-300">
                              {trustScore > 0 ? `+${trustScore}` : trustScore}
                            </span>
                          </div>
                        </div>

                        <div className="h-2.5 w-full rounded-full bg-slate-950 border border-slate-800 overflow-hidden">
                          <motion.div
                            initial={{ width: 0 }}
                            animate={{ width: `${Math.max(8, trustMeta.pct)}%` }}
                            transition={{ duration: 0.45, ease: 'easeOut' }}
                            className={`h-full rounded-full bg-gradient-to-r ${trustMeta.barColor}`}
                          />
                        </div>

                        <div className="flex justify-between text-[10px] uppercase tracking-wider text-slate-500">
                          <span>Distrustful</span>
                          <span>Guarded</span>
                          <span>Cooperative</span>
                          <span>Deeply Trusted</span>
                        </div>
                      </div>
                    )}

                    {/* All-Allies Trust Overview Grid */}
                    <div className="space-y-2.5 pt-1">
                      <div className="text-[10px] font-bold uppercase tracking-[0.24em] text-slate-400">
                        Key Witness Trust Overview
                      </div>
                      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                        {(['lily', 'damon', 'rajan', 'amanda'] as const).map((cid) => {
                          const disp = getCharacterDisplay(cid, flags);
                          const val = trust[cid] ?? 0;
                          const meta = getTrustMeta(val);
                          const isCurrent = cid === activeProfile.id;
                          return (
                            <button
                              key={cid}
                              type="button"
                              onClick={() => {
                                audioEngine.playSfx('click');
                                setSelectedCharId(cid);
                              }}
                              className={`p-3 rounded-xl border text-left transition cursor-pointer ${
                                isCurrent
                                  ? 'bg-slate-800/80 border-amber-500/45'
                                  : 'bg-slate-900/60 hover:bg-slate-800/70 border-slate-800'
                              }`}
                            >
                              <div className="flex items-center justify-between gap-1">
                                <span className="text-xs font-bold text-slate-100 truncate">
                                  {disp.name.split(' ')[0]}
                                </span>
                                <span className="font-mono-terminal text-[11px] font-bold text-amber-300">
                                  {val > 0 ? `+${val}` : val}
                                </span>
                              </div>
                              <div className="h-1.5 rounded-full bg-slate-950 overflow-hidden mt-2">
                                <div
                                  className={`h-full rounded-full bg-gradient-to-r ${meta.barColor}`}
                                  style={{ width: `${Math.max(10, meta.pct)}%` }}
                                />
                              </div>
                              <div className="text-[10px] text-slate-400 mt-1 truncate">
                                {meta.label}
                              </div>
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  </div>
                </div>
              ) : (
                /* Case Timeline Tab */
                <div className="w-full h-full flex flex-col overflow-hidden">
                  <div className="px-6 py-3 bg-[#080d16] border-b border-slate-800/80 flex items-center justify-between">
                    <span className="text-xs text-slate-400">
                      Logged breakthroughs, confessions, and identity verifications ({caseJournal.length}{' '}
                      {caseJournal.length === 1 ? 'entry' : 'entries'})
                    </span>
                    <button
                      type="button"
                      onClick={() => {
                        audioEngine.playSfx('click');
                        setChronological((v) => !v);
                      }}
                      className="inline-flex items-center gap-1.5 px-3 py-1 rounded-lg bg-slate-900 hover:bg-slate-800 border border-slate-700/70 text-[11px] font-semibold text-slate-300 transition cursor-pointer"
                    >
                      <ArrowUpDown className="w-3 h-3 text-teal-400" />
                      {chronological ? 'Chronological' : 'Newest First'}
                    </button>
                  </div>

                  <div className="flex-1 overflow-y-auto px-6 sm:px-8 py-6">
                    {displayedJournal.length === 0 ? (
                      <div className="h-full flex items-center justify-center text-sm text-slate-500">
                        No case journal entries recorded yet.
                      </div>
                    ) : (
                      <div className="relative pl-6 border-l border-slate-800 space-y-4">
                        {displayedJournal.map((entry, idx) => {
                          const style = TAG_STYLES[entry.tag] ?? TAG_STYLES.lead;
                          const stepNum = chronological
                            ? idx + 1
                            : displayedJournal.length - idx;
                          return (
                            <div
                              key={entry.id}
                              className="relative rounded-2xl bg-[#0d1421]/85 border border-slate-800/90 p-4 sm:p-5 hover:border-slate-700/90 transition"
                            >
                              {/* Timeline Node Dot */}
                              <span
                                className={`absolute -left-[31px] top-6 w-3 h-3 rounded-full ring-4 ring-[#0a1019] ${style.dotClass}`}
                              />

                              <div className="flex flex-wrap items-center justify-between gap-2 mb-1.5">
                                <div className="flex items-center gap-2">
                                  <span className="font-mono-terminal text-[10px] font-bold text-slate-500">
                                    #{String(stepNum).padStart(2, '0')}
                                  </span>
                                  <span className="px-2 py-0.5 rounded-md bg-slate-900 border border-slate-800 text-[10px] font-bold uppercase tracking-wider text-amber-300/90">
                                    ACT {entry.act}
                                  </span>
                                  <span className="font-mono-terminal text-[11px] text-slate-400">
                                    {entry.timestamp}
                                  </span>
                                </div>

                                <span
                                  className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider border ${style.pillClass}`}
                                >
                                  {style.label}
                                </span>
                              </div>

                              <h4 className="text-sm font-serif-noir font-bold text-slate-100">
                                {entry.title}
                              </h4>
                              <p className="text-xs text-slate-300/90 leading-relaxed mt-1">
                                {entry.detail}
                              </p>
                            </div>
                          );
                        })}
                      </div>
                    )}
                  </div>
                </div>
              )}
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
