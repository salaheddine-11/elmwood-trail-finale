import React, { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  X,
  Users,
  Clock,
  Phone,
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
const COOPERATION_CHARACTERS = new Set(['lily', 'damon', 'rajan', 'amanda']);

const TAG_META: Record<
  CaseJournalEntry['tag'],
  { label: string; stampClass: string; dotColor: string }
> = {
  lead: {
    label: 'Lead',
    stampClass: 'border-[#524940]/45 text-[#524940]',
    dotColor: '#9A7843',
  },
  confession: {
    label: 'Confession',
    stampClass: 'border-[#9B2C2C]/60 text-[#9B2C2C]',
    dotColor: '#9B2C2C',
  },
  identity: {
    label: 'Identity',
    stampClass: 'border-[#1F1B18]/50 text-[#1F1B18]',
    dotColor: '#1F1B18',
  },
  clue: {
    label: 'Clue',
    stampClass: 'border-[#9A7843]/55 text-[#524940]',
    dotColor: '#524940',
  },
};

function getStandingMeta(score: number): { label: string; pct: number; fill: string } {
  const clamped = Math.max(-2, Math.min(4, score));
  const pct = Math.round(((clamped + 2) / 6) * 100);
  if (score >= 3) {
    return { label: 'Candid & Aligned', pct, fill: '#3D6B52' };
  }
  if (score >= 1) {
    return { label: 'Cooperative', pct, fill: '#9A7843' };
  }
  if (score === 0) {
    return { label: 'Guarded', pct, fill: '#6E685F' };
  }
  return { label: 'Wary', pct, fill: '#9B2C2C' };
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
  const hasStanding = COOPERATION_CHARACTERS.has(activeProfile.id);
  const standingScore = trust[activeProfile.id] ?? 0;
  const standingMeta = getStandingMeta(standingScore);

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
          className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4 sm:p-6"
          role="dialog"
          aria-modal="true"
          aria-label="Riverstone Case Binder"
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.97, y: 10 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.98, y: 6 }}
            transition={{ duration: 0.22, ease: 'easeOut' }}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-5xl h-[min(85vh,690px)] rounded-sm bg-[#141518] border border-[#EAE4D9]/15 shadow-[0_28px_80px_rgba(0,0,0,0.88)] flex flex-col overflow-hidden"
          >
            {/* Binder Spine Header */}
            <div className="px-6 py-4 bg-[#101114] border-b border-[#EAE4D9]/12 flex items-center justify-between gap-4 shrink-0">
              <div>
                <div className="font-typewriter text-[10px] uppercase tracking-[0.26em] text-[#B8935A]">
                  Case File #04 · {ACT_TITLES[currentAct]?.label ?? 'ACT I'}
                </div>
                <h2 className="text-xl font-serif-noir font-bold text-[#EAE4D9] leading-tight mt-0.5">
                  Detective Case Binder
                </h2>
              </div>

              {/* Clean Underline Tabs */}
              <div className="flex items-center gap-6">
                <button
                  type="button"
                  onClick={() => {
                    audioEngine.playSfx('click');
                    setTab('dossiers');
                  }}
                  className={`flex items-center gap-2 pb-1.5 text-xs font-medium border-b-2 transition cursor-pointer ${
                    tab === 'dossiers'
                      ? 'border-[#B8935A] text-[#EAE4D9]'
                      : 'border-transparent text-[#A39B8F] hover:text-[#EAE4D9]'
                  }`}
                >
                  <Users className="w-3.5 h-3.5" />
                  <span>Persons of Interest</span>
                  <span className="font-mono-terminal text-[10px] text-[#6E685F]">
                    {CHARACTER_ORDER.length}
                  </span>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    audioEngine.playSfx('click');
                    setTab('timeline');
                  }}
                  className={`flex items-center gap-2 pb-1.5 text-xs font-medium border-b-2 transition cursor-pointer ${
                    tab === 'timeline'
                      ? 'border-[#B8935A] text-[#EAE4D9]'
                      : 'border-transparent text-[#A39B8F] hover:text-[#EAE4D9]'
                  }`}
                >
                  <Clock className="w-3.5 h-3.5" />
                  <span>Case Chronology</span>
                  <span className="font-mono-terminal text-[10px] text-[#6E685F]">
                    {caseJournal.length}
                  </span>
                </button>
              </div>

              <button
                type="button"
                onClick={closeDossier}
                className="p-1.5 text-[#A39B8F] hover:text-[#EAE4D9] transition cursor-pointer"
                aria-label="Close Case Binder"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Body */}
            <div className="flex-1 min-h-0 overflow-hidden">
              {tab === 'dossiers' ? (
                <div className="w-full h-full flex min-h-0">
                  {/* Left Index Rail: Matte Charcoal Folder Dividers */}
                  <aside className="w-64 sm:w-72 shrink-0 bg-[#111215] border-r border-[#EAE4D9]/10 overflow-y-auto py-2">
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
                          className={`w-full text-left px-4 py-2.5 border-l-2 transition flex items-center gap-3 cursor-pointer ${
                            isSelected
                              ? 'bg-[#1C1D21] border-l-[#B8935A]'
                              : 'border-l-transparent hover:bg-[#191A1E]'
                          }`}
                        >
                          <CharacterAvatar characterId={id} size="sm" ring={isSelected} />
                          <div className="min-w-0 flex-1">
                            <div className="flex items-center gap-1.5">
                              <span
                                className={`text-xs font-semibold truncate ${
                                  isSelected ? 'text-[#EAE4D9]' : 'text-[#A39B8F]'
                                }`}
                              >
                                {disp.name}
                              </span>
                              {updated && (
                                <span
                                  className="w-1.5 h-1.5 rounded-full bg-[#B8935A] shrink-0"
                                  title="File Revised"
                                />
                              )}
                            </div>
                            <div className="font-typewriter text-[10px] uppercase tracking-wider text-[#6E685F] truncate mt-0.5">
                              {disp.statusTag}
                            </div>
                          </div>
                        </button>
                      );
                    })}
                  </aside>

                  {/* Right Well: Tactile Aged Paper Dossier Sheet */}
                  <div className="flex-1 overflow-y-auto p-5 sm:p-7 bg-[#0F1013]">
                    <div className="paper-surface rounded-sm border border-[#1F1B18]/20 shadow-[0_14px_36px_rgba(0,0,0,0.55)] p-6 sm:p-8 space-y-6 max-w-3xl mx-auto">
                      {/* File Header & Attached Portrait */}
                      <div className="flex flex-col sm:flex-row sm:items-start gap-5 pb-5 border-b border-[#1F1B18]/18">
                        <div className="p-1.5 bg-[#F2ECE0] border border-[#1F1B18]/20 polaroid-shadow shrink-0 self-start">
                          <CharacterAvatar characterId={activeProfile.id} size="xl" />
                        </div>

                        <div className="flex-1 min-w-0 space-y-2">
                          <div className="flex flex-wrap items-center gap-2.5">
                            <span className="font-typewriter text-[10px] uppercase tracking-[0.2em] text-[#524940] border border-[#1F1B18]/25 px-2 py-0.5">
                              {activeDisplay.statusTag}
                            </span>
                            {isIntelUpdated && (
                              <span className="font-typewriter text-[10px] uppercase tracking-[0.2em] text-[#9B2C2C] border border-[#9B2C2C]/45 px-2 py-0.5">
                                File Revised
                              </span>
                            )}
                          </div>

                          <h3 className="text-2xl sm:text-3xl font-serif-noir font-bold text-[#1F1B18] leading-tight">
                            {activeDisplay.name}
                          </h3>

                          <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-[#524940]">
                            <span className="font-medium text-[#1F1B18]">{activeProfile.role}</span>
                            {activeProfile.phone && (
                              <span className="inline-flex items-center gap-1.5 font-typewriter text-[11px] text-[#524940]">
                                <Phone className="w-3 h-3" />
                                {activeProfile.phone}
                              </span>
                            )}
                          </div>
                        </div>
                      </div>

                      {/* Investigative Notes */}
                      <div className="space-y-2">
                        <div className="flex items-center gap-2 font-typewriter text-[10px] uppercase tracking-[0.22em] text-[#524940]">
                          <FileText className="w-3.5 h-3.5 text-[#9A7843]" />
                          <span>Investigative Assessment</span>
                        </div>
                        <p className="text-sm text-[#1F1B18] leading-relaxed">
                          {activeDisplay.bio}
                        </p>
                        {activeDisplay.hidePortrait && (
                          <div className="pt-2.5 mt-2 border-t border-[#1F1B18]/15 font-typewriter text-[11px] text-[#9B2C2C]">
                            [IDENTITY UNCONFIRMED — PHOTOGRAPH WITHHELD PENDING VERIFICATION]
                          </div>
                        )}
                      </div>

                      {/* Cooperation Standing (for Lily, Damon, Rajan, Amanda) */}
                      {hasStanding && (
                        <div className="pt-4 border-t border-[#1F1B18]/15 space-y-2.5">
                          <div className="flex items-center justify-between gap-3">
                            <span className="font-typewriter text-[10px] uppercase tracking-[0.22em] text-[#524940]">
                              Interview Rapport
                            </span>
                            <span className="font-serif-noir text-xs font-bold text-[#1F1B18]">
                              {standingMeta.label}
                            </span>
                          </div>

                          <div className="h-1.5 w-full bg-[#D9CEB2] border border-[#1F1B18]/15 overflow-hidden">
                            <motion.div
                              initial={{ width: 0 }}
                              animate={{ width: `${Math.max(8, standingMeta.pct)}%` }}
                              transition={{ duration: 0.4, ease: 'easeOut' }}
                              className="h-full"
                              style={{ backgroundColor: standingMeta.fill }}
                            />
                          </div>

                          <div className="flex justify-between font-typewriter text-[9px] uppercase tracking-wider text-[#524940]">
                            <span>Wary</span>
                            <span>Guarded</span>
                            <span>Cooperative</span>
                            <span>Candid</span>
                          </div>
                        </div>
                      )}

                      {/* Compact Cross-Reference Index */}
                      <div className="pt-4 border-t border-[#1F1B18]/15 space-y-2.5">
                        <div className="font-typewriter text-[10px] uppercase tracking-[0.22em] text-[#524940]">
                          Primary Contacts Ledger
                        </div>
                        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                          {(['lily', 'damon', 'rajan', 'amanda'] as const).map((cid) => {
                            const disp = getCharacterDisplay(cid, flags);
                            const val = trust[cid] ?? 0;
                            const meta = getStandingMeta(val);
                            const isCurrent = cid === activeProfile.id;
                            return (
                              <button
                                key={cid}
                                type="button"
                                onClick={() => {
                                  audioEngine.playSfx('click');
                                  setSelectedCharId(cid);
                                }}
                                className={`p-2.5 text-left border transition cursor-pointer ${
                                  isCurrent
                                    ? 'bg-[#D9CEB2] border-[#1F1B18]/45'
                                    : 'bg-[#D9CEB2]/45 hover:bg-[#D9CEB2]/80 border-[#1F1B18]/15'
                                }`}
                              >
                                <div className="text-xs font-serif-noir font-bold text-[#1F1B18] truncate">
                                  {disp.name.split(' ')[0]}
                                </div>
                                <div className="h-1 bg-[#1F1B18]/12 mt-2 overflow-hidden">
                                  <div
                                    className="h-full"
                                    style={{
                                      width: `${Math.max(10, meta.pct)}%`,
                                      backgroundColor: meta.fill,
                                    }}
                                  />
                                </div>
                                <div className="font-typewriter text-[10px] text-[#524940] mt-1.5 truncate">
                                  {meta.label}
                                </div>
                              </button>
                            );
                          })}
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              ) : (
                /* Case Chronology Tab */
                <div className="w-full h-full flex flex-col overflow-hidden bg-[#0F1013]">
                  <div className="px-6 py-3 bg-[#121316] border-b border-[#EAE4D9]/10 flex items-center justify-between shrink-0">
                    <span className="text-xs text-[#A39B8F]">
                      Recorded breakthroughs, interviews, and deductions ({caseJournal.length}{' '}
                      {caseJournal.length === 1 ? 'entry' : 'entries'})
                    </span>
                    <button
                      type="button"
                      onClick={() => {
                        audioEngine.playSfx('click');
                        setChronological((v) => !v);
                      }}
                      className="inline-flex items-center gap-1.5 px-3 py-1 rounded-sm bg-[#1C1D21] hover:bg-[#23252A] border border-[#EAE4D9]/15 text-[11px] font-medium text-[#EAE4D9] transition cursor-pointer"
                    >
                      <ArrowUpDown className="w-3 h-3 text-[#B8935A]" />
                      {chronological ? 'Chronological' : 'Newest First'}
                    </button>
                  </div>

                  <div className="flex-1 overflow-y-auto p-5 sm:p-7">
                    <div className="paper-surface rounded-sm border border-[#1F1B18]/20 shadow-[0_14px_36px_rgba(0,0,0,0.55)] p-6 sm:p-8 max-w-3xl mx-auto">
                      {displayedJournal.length === 0 ? (
                        <div className="py-12 text-center text-sm text-[#524940] italic">
                          No case notes recorded yet.
                        </div>
                      ) : (
                        <div className="relative pl-6 border-l border-[#9B2C2C]/35 space-y-5">
                          {displayedJournal.map((entry, idx) => {
                            const meta = TAG_META[entry.tag] ?? TAG_META.lead;
                            const stepNum = chronological
                              ? idx + 1
                              : displayedJournal.length - idx;
                            return (
                              <div
                                key={entry.id}
                                className="relative pb-5 border-b border-[#1F1B18]/12 last:border-b-0 last:pb-0"
                              >
                                <span
                                  className="absolute -left-[29px] top-1.5 w-2.5 h-2.5 rounded-full ring-4 ring-[#E6DEC8]"
                                  style={{ backgroundColor: meta.dotColor }}
                                />

                                <div className="flex flex-wrap items-center justify-between gap-2 mb-1">
                                  <div className="flex items-center gap-2 font-typewriter text-[10px] text-[#524940]">
                                    <span className="font-bold text-[#1F1B18]">
                                      #{String(stepNum).padStart(2, '0')}
                                    </span>
                                    <span>·</span>
                                    <span>ACT {entry.act}</span>
                                    <span>·</span>
                                    <span>{entry.timestamp}</span>
                                  </div>

                                  <span
                                    className={`font-typewriter text-[9px] uppercase tracking-[0.18em] px-1.5 py-0.5 border ${meta.stampClass}`}
                                  >
                                    {meta.label}
                                  </span>
                                </div>

                                <h4 className="text-sm font-serif-noir font-bold text-[#1F1B18]">
                                  {entry.title}
                                </h4>
                                <p className="text-xs text-[#524940] leading-relaxed mt-1">
                                  {entry.detail}
                                </p>
                              </div>
                            );
                          })}
                        </div>
                      )}
                    </div>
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
