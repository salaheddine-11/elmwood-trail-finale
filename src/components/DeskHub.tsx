import React, { useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import {
  ArrowRight,
  BookOpen,
  KeyRound,
  Lightbulb,
  MapPin,
  Mic,
  Smartphone,
  Globe,
  FolderOpen,
} from 'lucide-react';
import { useGameStore } from '../engine/store';
import { audioEngine } from '../engine/audioEngine';
import { ACT_TITLES } from '../data/storyActs';
import { CHAT_THREADS, ZOEY_DIARY_PAGES } from '../data/chatsData';
import { BOARD_CONNECTIONS, EVIDENCE_ITEMS } from '../data/evidenceData';
import { INTERACTIVE_SCENES } from '../data/scenesData';
import { AUDIO_RECORDINGS } from '../data/callsData';
import { ZOEY_GALLERY_PHOTOS, ZOEY_NOTES } from '../data/zoeyPhoneData';
import { ActiveView, WorkspaceTab } from '../engine/types';

function resolveObjectiveView(targetTab: WorkspaceTab): ActiveView {
  if (targetTab === 'workstation' || targetTab === 'phones') return 'adam_phone';
  if (targetTab === 'desk') return 'evidence';
  return targetTab as ActiveView;
}

export const DeskHub: React.FC = () => {
  const {
    currentAct,
    flags,
    unreadThreads,
    unlockedThreads,
    chatLogs,
    unlockedEvidence,
    inspectedUvIds,
    solvedConnections,
    heardCalls,
    solvedAudioClues,
    activeSceneId,
    inspectedHotspots,
    caseJournal,
    hintTierRevealed,
    setActiveView,
    revealNextHint,
    openDossier,
    getCurrentObjective,
  } = useGameStore();

  const [deskArtFailed, setDeskArtFailed] = useState(false);

  const actInfo = ACT_TITLES[currentAct] ?? ACT_TITLES[1];
  const objective = getCurrentObjective();
  const objectiveView = resolveObjectiveView(objective.targetTab);
  const revealedHintCount = hintTierRevealed[objective.id] || 0;

  // Adam's Phone summary
  const adamUnreadCount = useMemo(
    () =>
      CHAT_THREADS.filter(
        (t) => t.phone === 'adam' && unlockedThreads.includes(t.id) && unreadThreads.includes(t.id)
      ).length,
    [unlockedThreads, unreadThreads]
  );

  const adamPreview = useMemo(() => {
    const adamThreads = CHAT_THREADS.filter(
      (t) => t.phone === 'adam' && unlockedThreads.includes(t.id)
    );
    const prioritized =
      adamThreads.find((t) => unreadThreads.includes(t.id)) ?? adamThreads[0];
    if (!prioritized) return { sender: 'Messages', snippet: 'No new messages' };
    const msgs = chatLogs[prioritized.id] || [];
    const last = msgs[msgs.length - 1];
    const displayName =
      prioritized.dynamicTitle && flags[prioritized.dynamicTitle.flag]
        ? prioritized.dynamicTitle.title
        : prioritized.title;
    return {
      sender: displayName,
      snippet: last ? last.text : prioritized.subtitle,
    };
  }, [unlockedThreads, unreadThreads, chatLogs, flags]);

  // Zoey's Phone summary
  const zoeyUnreadCount = useMemo(
    () =>
      CHAT_THREADS.filter(
        (t) => t.phone === 'zoey' && unlockedThreads.includes(t.id) && unreadThreads.includes(t.id)
      ).length,
    [unlockedThreads, unreadThreads]
  );

  const zoeyRecoveredCount = useMemo(() => {
    const zoeyThreads = CHAT_THREADS.filter(
      (t) => t.phone === 'zoey' && unlockedThreads.includes(t.id)
    ).length;
    return zoeyThreads + ZOEY_GALLERY_PHOTOS.length + ZOEY_NOTES.length + ZOEY_DIARY_PAGES.length;
  }, [unlockedThreads]);

  // Field Scene summary
  const activeScene = useMemo(
    () => INTERACTIVE_SCENES.find((s) => s.id === activeSceneId) ?? INTERACTIVE_SCENES[0],
    [activeSceneId]
  );
  const sceneInspectedCount = useMemo(
    () => activeScene.hotspots.filter((h) => inspectedHotspots.includes(h.id)).length,
    [activeScene, inspectedHotspots]
  );

  // Evidence Folder summary
  const uninspectedUvCount = useMemo(
    () =>
      EVIDENCE_ITEMS.filter(
        (e) =>
          unlockedEvidence.includes(e.id) &&
          Boolean(e.uvSecret) &&
          !inspectedUvIds.includes(e.id)
      ).length,
    [unlockedEvidence, inspectedUvIds]
  );

  const latestEvidence = useMemo(() => {
    const unlocked = EVIDENCE_ITEMS.filter((e) => unlockedEvidence.includes(e.id));
    return unlocked[unlocked.length - 1] ?? EVIDENCE_ITEMS[0];
  }, [unlockedEvidence]);

  // Corkboard mini preview exhibits
  const pinnedPreviews = useMemo(
    () => EVIDENCE_ITEMS.filter((e) => unlockedEvidence.includes(e.id)).slice(0, 4),
    [unlockedEvidence]
  );

  // Dictaphone / Audio summary
  const unlockedCalls = useMemo(
    () => AUDIO_RECORDINGS.filter((r) => !r.unlockedByFlag || Boolean(flags[r.unlockedByFlag])),
    [flags]
  );
  const unheardCallCount = useMemo(
    () =>
      unlockedCalls.filter(
        (r) =>
          !heardCalls.includes(r.id) ||
          (r.hasHiddenFrequency && !solvedAudioClues.includes(r.id))
      ).length,
    [unlockedCalls, heardCalls, solvedAudioClues]
  );

  const vault8Unlocked = Boolean(flags.vault8_portal_unlocked);
  const latestJournal = caseJournal[0];

  const handleOpenView = (view: ActiveView) => {
    audioEngine.unlock();
    setActiveView(view);
  };

  return (
    <div className="relative w-full h-full overflow-hidden desk-wood-bg select-none noir-film-grain flex flex-col">
      {/* Photorealistic dark walnut detective desk artwork */}
      {!deskArtFailed && (
        <img
          src="./assets/images/scenes/detective_desk.jpg"
          alt=""
          aria-hidden="true"
          onError={() => setDeskArtFailed(true)}
          className="absolute inset-0 w-full h-full object-cover object-center opacity-90 pointer-events-none"
          draggable={false}
        />
      )}

      {/* Subtle Overhead Lamp Framing & Deep Edge Vignette */}
      <div
        className="absolute inset-0 pointer-events-none"
        style={{
          background: deskArtFailed
            ? 'radial-gradient(ellipse 62% 54% at 48% 42%, rgba(184, 147, 90, 0.13) 0%, rgba(29, 24, 20, 0.25) 48%, rgba(11, 12, 14, 0.78) 100%)'
            : 'radial-gradient(ellipse 75% 70% at 50% 48%, rgba(11, 12, 14, 0.14) 0%, rgba(11, 12, 14, 0.58) 100%)',
        }}
      />
      <div className="absolute inset-0 noir-vignette pointer-events-none" />

      {/* ===================================================================== */}
      {/* TOP WALL EDGE: SUSPECT CORKBOARD STRIP                                */}
      {/* ===================================================================== */}
      <button
        type="button"
        onClick={() => handleOpenView('board')}
        className="group relative z-10 w-full h-[86px] shrink-0 corkboard-bg border-b-[4px] border-[#261D16] shadow-[0_10px_26px_rgba(0,0,0,0.65)] px-6 md:px-12 flex items-center justify-between cursor-pointer text-left transition-all hover:brightness-110"
        title="Inspect Suspect Corkboard"
      >
        {/* Subtle red cotton twine SVG connecting the mini Polaroids */}
        <svg
          className="absolute inset-0 w-full h-full pointer-events-none opacity-75"
          preserveAspectRatio="none"
          aria-hidden="true"
        >
          <line x1="18%" y1="44%" x2="34%" y2="54%" stroke="#9B2C2C" strokeWidth="1.25" />
          {solvedConnections.length >= 1 && (
            <line x1="34%" y1="54%" x2="50%" y2="38%" stroke="#9B2C2C" strokeWidth="1.4" />
          )}
          {solvedConnections.length >= 2 && (
            <line x1="50%" y1="38%" x2="66%" y2="50%" stroke="#9B2C2C" strokeWidth="1.4" />
          )}
        </svg>

        {/* Left Corkboard Plaque */}
        <div className="relative z-10 flex items-center gap-3">
          <div className="w-2 h-2 rounded-full bg-[#9B2C2C] border border-[#EAE4D9]/30 shrink-0" />
          <div>
            <div className="flex items-center gap-2">
              <span className="font-serif-noir text-sm text-[#EAE4D9] tracking-wide group-hover:text-[#B8935A] transition-colors">
                Suspect Corkboard
              </span>
              {objectiveView === 'board' && (
                <span
                  className="w-1.5 h-1.5 rounded-full bg-[#B8935A]"
                  title="Active Lead"
                />
              )}
            </div>
            <div className="font-mono-terminal text-[10px] uppercase tracking-[0.2em] text-[#A39B8F]">
              {solvedConnections.length} / {BOARD_CONNECTIONS.length} Red-String Deductions
            </div>
          </div>
        </div>

        {/* Mini Pinned Polaroid Previews */}
        <div className="relative z-10 hidden md:flex items-center gap-5">
          {pinnedPreviews.map((ev, idx) => (
            <div
              key={ev.id}
              className={`relative bg-[#E6DEC8] p-1 pb-2.5 w-14 shadow-[0_6px_14px_rgba(0,0,0,0.7)] transition-transform duration-200 group-hover:-translate-y-0.5 ${
                idx % 2 === 0 ? '-rotate-2' : 'rotate-2'
              }`}
            >
              <span className="absolute -top-1 left-1/2 -translate-x-1/2 w-2 h-2 rounded-full bg-[#9B2C2C] border border-[#0B0C0E]/50" />
              <div className="w-full h-8 bg-[#1C1D21] overflow-hidden">
                {ev.image && (
                  <img
                    src={ev.image}
                    alt=""
                    className="w-full h-full object-cover opacity-90"
                    draggable={false}
                  />
                )}
              </div>
            </div>
          ))}
        </div>

        <div className="relative z-10 font-mono-terminal text-[10px] uppercase tracking-[0.22em] text-[#A39B8F] group-hover:text-[#EAE4D9] flex items-center gap-1.5 transition-colors">
          Inspect Board
          <ArrowRight className="w-3.5 h-3.5 text-[#B8935A] group-hover:translate-x-0.5 transition-transform" />
        </div>
      </button>

      {/* ===================================================================== */}
      {/* MAIN WALNUT DESK SURFACE (SPATIAL PHYSICAL OBJECTS)                   */}
      {/* ===================================================================== */}
      <div className="relative z-10 flex-1 min-h-0 w-full max-w-[1400px] mx-auto px-5 md:px-10 py-5 md:py-6 flex flex-col justify-between">
        {/* Fallback Leather Desk Blotter Mat when photo is unavailable */}
        {deskArtFailed && (
          <div
            className="absolute inset-x-8 md:inset-x-20 inset-y-4 rounded-sm border border-[#B8935A]/12 pointer-events-none"
            style={{
              background:
                'linear-gradient(180deg, rgba(20, 16, 13, 0.64) 0%, rgba(15, 12, 10, 0.72) 100%)',
              boxShadow: 'inset 0 0 0 1px rgba(0, 0, 0, 0.55), 0 18px 42px rgba(0, 0, 0, 0.45)',
            }}
          />
        )}

        {/* Three-Column Organic Spatial Composition */}
        <div className="relative z-10 flex-1 min-h-0 grid grid-cols-12 gap-4 md:gap-6 items-center">
          {/* --------------------------------------------------------------- */}
          {/* LEFT ZONE: FIELD LAPTOP + ADAM'S PHONE + ZOEY'S CRACKED PHONE   */}
          {/* --------------------------------------------------------------- */}
          <div className="col-span-12 lg:col-span-4 h-full flex flex-col justify-between gap-4 py-1">
            {/* Matte Field Laptop -> Riverstone Web / Vault8 */}
            <motion.button
              type="button"
              whileHover={{ y: -3 }}
              transition={{ duration: 0.2 }}
              onClick={() => handleOpenView('browser')}
              className="group relative text-left -rotate-[0.8deg] bg-[#141518] border border-[#EAE4D9]/12 hover:border-[#B8935A]/55 rounded-md p-3 shadow-[0_18px_36px_rgba(0,0,0,0.75)] cursor-pointer transition-colors"
            >
              {/* Laptop screen bezel */}
              <div className="rounded-sm bg-[#0E0F11] border border-[#EAE4D9]/8 p-3 space-y-2">
                <div className="flex items-center justify-between text-[10px] font-mono-terminal text-[#6E685F]">
                  <span className="flex items-center gap-1.5 text-[#A39B8F]">
                    <Globe className="w-3 h-3 text-[#B8935A]" />
                    {vault8Unlocked ? 'vault8.com/rose' : 'riverstone-gazette.local'}
                  </span>
                  {objectiveView === 'browser' && (
                    <span className="w-2 h-2 rounded-full bg-[#B8935A]" title="Active Lead" />
                  )}
                </div>
                <div className="h-px bg-[#EAE4D9]/8" />
                <div className="flex items-end justify-between gap-2">
                  <div>
                    <div className="font-serif-noir text-[14px] text-[#EAE4D9] group-hover:text-[#B8935A] transition-colors">
                      Field Laptop
                    </div>
                    <div className="text-[11px] text-[#A39B8F] mt-0.5">
                      {vault8Unlocked
                        ? 'Vault8 Rose Gate · Archive & GeoScope'
                        : 'Riverstone Gazette · GeoScope · Vault8'}
                    </div>
                  </div>
                  <ArrowRight className="w-3.5 h-3.5 text-[#6E685F] group-hover:text-[#B8935A] shrink-0" />
                </div>
              </div>
              {/* Subtle metallic keyboard lip */}
              <div className="mt-2 h-1.5 w-full rounded-b-sm bg-gradient-to-b from-[#23252A] to-[#141518]" />
            </motion.button>

            {/* Bottom-Left Pair: Adam's Smartphone & Zoey's Cracked Phone in Evidence Sleeve */}
            <div className="grid grid-cols-2 gap-3.5 items-end flex-1">
              {/* ADAM'S SMARTPHONE */}
              <motion.button
                type="button"
                whileHover={{ y: -5, rotate: -0.5 }}
                transition={{ duration: 0.2 }}
                onClick={() => handleOpenView('adam_phone')}
                className="group relative h-full min-h-[220px] max-h-[270px] -rotate-[1.8deg] rounded-[22px] bg-[#0E0F11] border border-[#EAE4D9]/14 hover:border-[#B8935A]/60 p-2.5 shadow-[0_20px_40px_rgba(0,0,0,0.82)] flex flex-col justify-between text-left cursor-pointer transition-colors"
              >
                {/* Unread Crimson Dot */}
                {adamUnreadCount > 0 && (
                  <span
                    className="absolute -top-1.5 -right-1.5 min-w-[20px] h-5 px-1.5 rounded-full bg-[#9B2C2C] text-[#EAE4D9] font-mono-terminal text-[10px] font-semibold flex items-center justify-center shadow-[0_4px_10px_rgba(0,0,0,0.7)]"
                    title={`${adamUnreadCount} unread conversation(s)`}
                  >
                    {adamUnreadCount}
                  </span>
                )}

                {/* Phone screen canvas */}
                <div className="flex-1 rounded-[15px] bg-[#121316] border border-[#EAE4D9]/6 p-3 flex flex-col justify-between overflow-hidden">
                  {/* Speaker notch & time */}
                  <div className="flex flex-col items-center">
                    <div className="w-9 h-1 rounded-full bg-[#23252A] mb-2.5" />
                    <div className="font-mono-terminal text-[18px] tracking-tight text-[#EAE4D9]/90 leading-none">
                      11:52
                    </div>
                    <div className="font-mono-terminal text-[9px] uppercase tracking-[0.18em] text-[#7A756D] mt-1">
                      Sun · Feb 26
                    </div>
                  </div>

                  {/* Live Lockscreen Message Preview */}
                  <div className="mt-3 rounded-md bg-[#222428]/90 border border-[#EAE4D9]/6 p-2 space-y-0.5">
                    <div className="flex items-center justify-between">
                      <span className="text-[10px] font-medium text-[#EAE4D9] truncate">
                        {adamPreview.sender}
                      </span>
                      <span className="text-[9px] text-[#7A756D]">now</span>
                    </div>
                    <p className="text-[10px] text-[#A39B8F] line-clamp-2 leading-snug">
                      {adamPreview.snippet}
                    </p>
                  </div>

                  {/* Label Footer */}
                  <div className="pt-2 flex items-center justify-between border-t border-[#EAE4D9]/8 mt-2">
                    <span className="font-serif-noir text-xs text-[#EAE4D9] group-hover:text-[#B8935A] transition-colors flex items-center gap-1.5">
                      <Smartphone className="w-3 h-3 text-[#B8935A]" />
                      Adam’s Phone
                    </span>
                    {objectiveView === 'adam_phone' && (
                      <span className="w-1.5 h-1.5 rounded-full bg-[#B8935A]" />
                    )}
                  </div>
                </div>
              </motion.button>

              {/* ZOEY'S CRACKED PHONE IN EVIDENCE SLEEVE */}
              <motion.button
                type="button"
                whileHover={{ y: -5, rotate: 0.5 }}
                transition={{ duration: 0.2 }}
                onClick={() => handleOpenView('zoey_phone')}
                className="group relative h-full min-h-[220px] max-h-[270px] rotate-[2.2deg] rounded-md bg-[#EAE4D9]/[0.04] border border-[#EAE4D9]/18 hover:border-[#B8935A]/55 p-2.5 shadow-[0_18px_36px_rgba(0,0,0,0.75)] flex flex-col justify-between text-left cursor-pointer transition-colors"
              >
                {/* Evidence Bag Top Seal Strip */}
                <div className="flex items-center justify-between px-1 pb-1.5 border-b border-dashed border-[#EAE4D9]/15">
                  <span className="font-typewriter text-[9px] uppercase tracking-[0.14em] text-[#A39B8F]">
                    Exhibit · Z.L.
                  </span>
                  {zoeyUnreadCount > 0 && (
                    <span className="w-2 h-2 rounded-full bg-[#9B2C2C]" />
                  )}
                </div>

                {/* Inner Cracked Phone Chassis */}
                <div className="relative flex-1 mt-1.5 rounded-[16px] bg-[#0E0F11] border border-[#EAE4D9]/12 p-2.5 flex flex-col justify-between overflow-hidden">
                  {/* Subtle Hairline Cracked-Glass SVG Overlay */}
                  <svg
                    viewBox="0 0 120 180"
                    className="absolute inset-0 w-full h-full pointer-events-none opacity-35"
                    aria-hidden="true"
                  >
                    <path
                      d="M95 14 L72 48 L84 78 L58 112 M72 48 L44 56 M84 78 L108 92"
                      fill="none"
                      stroke="#EAE4D9"
                      strokeWidth="0.7"
                    />
                  </svg>

                  <div className="relative z-10 space-y-1">
                    <div className="w-8 h-1 rounded-full bg-[#23252A] mx-auto mb-2" />
                    <div className="font-serif-noir text-[13px] text-[#EAE4D9] group-hover:text-[#B8935A] transition-colors leading-tight">
                      Zoey’s Phone
                    </div>
                    <div className="text-[10px] text-[#7A756D]">Cracked Backup</div>
                  </div>

                  <div className="relative z-10 space-y-1.5 pt-2 border-t border-[#EAE4D9]/8">
                    <div className="font-mono-terminal text-[10px] text-[#A39B8F]">
                      {zoeyRecoveredCount} recovered files
                    </div>
                    <div className="text-[10px] text-[#6E685F]">
                      Chats · Photos · Diary
                    </div>
                  </div>
                </div>
              </motion.button>
            </div>
          </div>

          {/* --------------------------------------------------------------- */}
          {/* CENTER HERO: OPEN PAPER FIELD NOTEBOOK (OBJECTIVE & HINTS)      */}
          {/* --------------------------------------------------------------- */}
          <div className="col-span-12 lg:col-span-5 h-full flex items-center justify-center py-1">
            <div className="relative w-full h-full max-h-[450px] paper-surface rounded-[3px] p-5 md:p-6 flex flex-col justify-between overflow-hidden">
              {/* Subtle ruled notebook lines & center binding crease */}
              <div
                className="absolute inset-0 pointer-events-none opacity-[0.14]"
                style={{
                  backgroundImage:
                    'repeating-linear-gradient(180deg, transparent 0px, transparent 23px, #524940 23px, #524940 24px)',
                }}
              />
              <div className="absolute inset-y-0 left-1/2 w-px bg-[#524940]/20 hidden sm:block pointer-events-none" />

              {/* Top Brass Paperclip Accent */}
              <div
                className="absolute -top-1 right-5 w-4 h-9 rounded-b-full border-2 border-[#9A7843]/75 pointer-events-none"
                aria-hidden="true"
              />

              {/* Notebook Header */}
              <div className="relative z-10 flex items-baseline justify-between border-b border-[#1F1B18]/20 pb-2.5">
                <div>
                  <div className="font-typewriter text-[10px] uppercase tracking-[0.22em] text-[#524940] font-bold">
                    {actInfo.label} · Field Notebook
                  </div>
                  <h2 className="font-serif-noir text-lg md:text-xl text-[#1F1B18] leading-snug">
                    {actInfo.title}
                  </h2>
                </div>
                <span className="font-typewriter text-[10px] text-[#524940] hidden sm:inline pr-10 shrink-0">
                  LANE, A.
                </span>
              </div>

              {/* Two-Page Spread Content */}
              <div className="relative z-10 flex-1 min-h-0 grid grid-cols-1 sm:grid-cols-2 gap-5 py-4 overflow-y-auto">
                {/* LEFT PAGE: Current Objective & Direct Action */}
                <div className="flex flex-col justify-between gap-3 sm:pr-2">
                  <div className="space-y-2">
                    <div className="font-typewriter text-[10px] uppercase tracking-[0.2em] text-[#7F1D1D] font-bold">
                      Current Lead
                    </div>
                    <h3 className="font-serif-noir text-[16px] font-bold text-[#1F1B18] leading-snug">
                      {objective.title}
                    </h3>
                    <p className="text-[12.5px] text-[#1F1B18]/85 leading-relaxed">
                      {objective.description}
                    </p>
                  </div>

                  <div className="pt-2 space-y-2">
                    <button
                      type="button"
                      onClick={() => handleOpenView(objectiveView)}
                      className="group w-full inline-flex items-center justify-between px-3.5 py-2 bg-[#1F1B18] hover:bg-[#2F2823] text-[#EAE4D9] rounded-sm text-xs font-serif-noir tracking-wide transition-colors cursor-pointer"
                    >
                      <span>Follow This Lead</span>
                      <ArrowRight className="w-3.5 h-3.5 text-[#B8935A] group-hover:translate-x-0.5 transition-transform" />
                    </button>

                    {latestJournal && (
                      <div className="pt-1 border-t border-[#1F1B18]/15">
                        <div className="font-typewriter text-[9px] uppercase tracking-[0.16em] text-[#524940]">
                          Last Entry · {latestJournal.timestamp}
                        </div>
                        <p className="text-[11px] text-[#524940] line-clamp-2 mt-0.5 leading-snug">
                          {latestJournal.title}
                        </p>
                      </div>
                    )}
                  </div>
                </div>

                {/* RIGHT PAGE: Progressive Hints & Case Dossier */}
                <div className="flex flex-col justify-between gap-3 sm:pl-2 border-t sm:border-t-0 border-[#1F1B18]/15 pt-3 sm:pt-0">
                  <div className="space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="font-typewriter text-[10px] uppercase tracking-[0.2em] text-[#524940] font-bold">
                        Detective Notes
                      </span>
                      <span className="font-typewriter text-[10px] text-[#524940]">
                        {revealedHintCount}/3 hints
                      </span>
                    </div>

                    {revealedHintCount === 0 ? (
                      <p className="font-serif-noir italic text-[12px] text-[#524940] leading-relaxed">
                        Click any object on your desk to inspect phones, visit field locations,
                        examine evidence, or cross-reference clues on the corkboard.
                      </p>
                    ) : (
                      <ul className="space-y-2">
                        {objective.hints.slice(0, revealedHintCount).map((hint, i) => (
                          <li
                            key={i}
                            className="text-[11.5px] text-[#1F1B18]/90 leading-snug pl-2.5 border-l-2 border-[#9A7843]"
                          >
                            {hint}
                          </li>
                        ))}
                      </ul>
                    )}
                  </div>

                  <div className="flex flex-col gap-1.5 pt-2 border-t border-[#1F1B18]/15">
                    {revealedHintCount < 3 && (
                      <button
                        type="button"
                        onClick={() => revealNextHint(objective.id)}
                        className="inline-flex items-center gap-1.5 text-[11.5px] font-medium text-[#7F1D1D] hover:text-[#1F1B18] transition-colors cursor-pointer w-fit"
                      >
                        <Lightbulb className="w-3.5 h-3.5" />
                        {revealedHintCount === 0
                          ? 'Need a hint? Reveal clue (1/3)'
                          : `Reveal next hint (${revealedHintCount + 1}/3)`}
                      </button>
                    )}

                    <button
                      type="button"
                      onClick={() => openDossier(null)}
                      className="inline-flex items-center gap-1.5 text-[11.5px] font-medium text-[#524940] hover:text-[#1F1B18] transition-colors cursor-pointer w-fit"
                    >
                      <BookOpen className="w-3.5 h-3.5" />
                      Open Suspects & Case Dossier
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* --------------------------------------------------------------- */}
          {/* RIGHT ZONE: FIELD MAP + MANILA CASE FOLDER + DICTAPHONE         */}
          {/* --------------------------------------------------------------- */}
          <div className="col-span-12 lg:col-span-3 h-full flex flex-col justify-between gap-3.5 py-1">
            {/* CAR KEYS & RIVERSTONE FIELD MAP -> Field Scene */}
            <motion.button
              type="button"
              whileHover={{ y: -3 }}
              transition={{ duration: 0.2 }}
              onClick={() => handleOpenView('scene')}
              className="group relative text-left rotate-[1.2deg] bg-[#1C1D21] border border-[#EAE4D9]/14 hover:border-[#B8935A]/60 rounded-sm overflow-hidden shadow-[0_18px_34px_rgba(0,0,0,0.75)] cursor-pointer transition-colors"
            >
              <div className="relative h-24 w-full bg-[#141518] overflow-hidden">
                <img
                  src={activeScene.image}
                  alt={activeScene.title}
                  className="w-full h-full object-cover opacity-75 group-hover:scale-105 transition-transform duration-500"
                  draggable={false}
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#141518] via-[#141518]/35 to-transparent" />
                {/* Brass Car Key Tag */}
                <div className="absolute top-2.5 right-2.5 flex items-center gap-1 bg-[#0B0C0E]/85 border border-[#B8935A]/45 px-2 py-0.5 rounded-sm">
                  <KeyRound className="w-3 h-3 text-[#B8935A]" />
                  <span className="font-mono-terminal text-[9px] uppercase tracking-[0.16em] text-[#EAE4D9]">
                    Field Map
                  </span>
                </div>
                {objectiveView === 'scene' && (
                  <span className="absolute top-2.5 left-2.5 w-2 h-2 rounded-full bg-[#9B2C2C] border border-[#EAE4D9]/40" />
                )}
              </div>

              <div className="p-3 bg-[#141518]">
                <div className="flex items-center gap-1.5 text-[10px] font-mono-terminal uppercase tracking-[0.18em] text-[#B8935A]">
                  <MapPin className="w-3 h-3 shrink-0" />
                  Active Location
                </div>
                <div className="font-serif-noir text-[13.5px] text-[#EAE4D9] group-hover:text-[#B8935A] transition-colors truncate mt-0.5">
                  {activeScene.title}
                </div>
                <div className="text-[11px] text-[#6E685F] mt-0.5">
                  {sceneInspectedCount}/{activeScene.hotspots.length} points inspected
                </div>
              </div>
            </motion.button>

            {/* MANILA CASE FOLDER -> Evidence Desk */}
            <motion.button
              type="button"
              whileHover={{ y: -3 }}
              transition={{ duration: 0.2 }}
              onClick={() => handleOpenView('evidence')}
              className="group relative text-left -rotate-[1.4deg] pt-3 cursor-pointer"
            >
              {/* Protruding Manila Folder Tab */}
              <div className="inline-block px-3 py-0.5 bg-[#D9CEB2] text-[#1F1B18] font-typewriter text-[9px] font-bold uppercase tracking-[0.18em] rounded-t-sm border-t border-x border-[#524940]/30 ml-2">
                Case #04
              </div>

              <div className="manila-folder rounded-sm rounded-tl-none p-3.5 flex items-center justify-between gap-3 transition-transform">
                <div className="min-w-0 space-y-1">
                  <div className="flex items-center gap-1.5">
                    <FolderOpen className="w-3.5 h-3.5 text-[#524940] shrink-0" />
                    <span className="font-typewriter text-[10px] font-bold uppercase tracking-[0.14em] text-[#7F1D1D]">
                      Leonard, Z.
                    </span>
                  </div>
                  <div className="font-serif-noir text-[14px] font-bold text-[#1F1B18] leading-tight">
                    Evidence Folder
                  </div>
                  <div className="font-typewriter text-[10.5px] text-[#524940]">
                    {unlockedEvidence.length} exhibits
                    {uninspectedUvCount > 0 ? ` · ${uninspectedUvCount} UV pending` : ''}
                  </div>
                </div>

                {/* Peeking Exhibit Photo Edge */}
                {latestEvidence?.image && (
                  <div className="w-12 h-12 shrink-0 bg-[#EAE4D9] p-0.5 rotate-3 shadow-md border border-[#1F1B18]/20">
                    <img
                      src={latestEvidence.image}
                      alt=""
                      className="w-full h-full object-cover"
                      draggable={false}
                    />
                  </div>
                )}
              </div>
            </motion.button>

            {/* BRUSHED-METAL VOICE RECORDER / DICTAPHONE -> Audio Lab */}
            <motion.button
              type="button"
              whileHover={{ y: -3 }}
              transition={{ duration: 0.2 }}
              onClick={() => handleOpenView('audio')}
              className="group relative text-left rotate-[0.8deg] bg-[#1C1D21] border border-[#EAE4D9]/14 hover:border-[#B8935A]/60 rounded-md p-3.5 shadow-[0_18px_34px_rgba(0,0,0,0.78)] cursor-pointer transition-colors"
            >
              <div className="flex items-center justify-between mb-2">
                <div className="flex items-center gap-2">
                  <Mic className="w-3.5 h-3.5 text-[#B8935A]" />
                  <span className="font-serif-noir text-[13.5px] text-[#EAE4D9] group-hover:text-[#B8935A] transition-colors">
                    Voice Recorder
                  </span>
                </div>
                {/* Physical Crimson Recording LED when unheard call / clue exists */}
                <span
                  className={`w-2 h-2 rounded-full ${
                    unheardCallCount > 0 ? 'bg-[#9B2C2C]' : 'bg-[#23252A] border border-[#EAE4D9]/15'
                  }`}
                  title={unheardCallCount > 0 ? `${unheardCallCount} unreviewed tape(s)` : 'All tapes reviewed'}
                />
              </div>

              {/* Recessed Warm-Amber Monochrome Dictaphone LCD */}
              <div className="rounded-sm bg-[#11100E] border border-[#EAE4D9]/8 px-2.5 py-2 flex items-center justify-between font-mono-terminal text-[10px]">
                <span className="text-[#B8935A]">
                  {String(unlockedCalls.length).padStart(2, '0')} TAPES
                </span>
                <span className="text-[#A39B8F]">
                  {unheardCallCount > 0 ? `${unheardCallCount} UNREVIEWED` : 'REVIEWED'}
                </span>
              </div>
            </motion.button>
          </div>
        </div>
      </div>
    </div>
  );
};
