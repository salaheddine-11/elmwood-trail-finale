import React, { useEffect, useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  ArrowLeft,
  ArrowRight,
  Check,
  CheckCircle2,
  Eye,
  Heart,
  Lock,
  LockOpen,
  RotateCcw,
  Signal,
  Smartphone,
  Sparkles,
  Volume2,
  VolumeX,
  Wifi,
  Battery,
  X,
} from 'lucide-react';
import {
  DLC_ADAM_CAMEO,
  DLC_COUPLE_MESSAGES,
  DLC_EPILOGUE_LETTER,
  DLC_META,
  DLC_PET_CAMA_REACTIONS,
  DLC_PORTRAITS,
  DLC_REUNION_SEQUENCE,
  DLC_SCENE_ORDER,
  DLC_SCENES,
  DlcChoice,
  DlcHotspot,
  DlcSceneId,
  DlcSfxKey,
} from '../data/dlcCamaData';
import { useGameStore } from '../engine/store';
import { audioEngine } from '../engine/audioEngine';
import { CinematicMedia } from './CinematicMedia';

type DlcStage = 'title' | 'explore' | 'reunion' | 'epilogue';

const INITIAL_TUMBLERS: [number, number, number] = [2, 3, 1];

const PortraitFrame: React.FC<{
  src: string;
  alt: string;
  fallbackInitial: string;
  className?: string;
}> = ({ src, alt, fallbackInitial, className = 'w-12 h-12' }) => {
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    setFailed(false);
  }, [src]);

  return (
    <div
      className={`${className} relative overflow-hidden rounded-[2px] bg-[#141518] border border-[#B8935A]/40 shrink-0`}
    >
      {!failed ? (
        <img
          src={src}
          alt={alt}
          onError={() => setFailed(true)}
          className="w-full h-full object-cover select-none"
          draggable={false}
        />
      ) : (
        <div className="w-full h-full flex items-center justify-center font-serif-noir text-base text-[#B8935A] bg-[#181512]">
          {fallbackInitial}
        </div>
      )}
    </div>
  );
};

interface CamaDlcViewProps {
  onAmbienceModeChange?: (mode: 'indoor' | 'outdoor') => void;
}

export const CamaDlcView: React.FC<CamaDlcViewProps> = ({ onAmbienceModeChange }) => {
  const { muted, toggleMute, exitDlcCama, markDlcCompleted } = useGameStore();

  const [stage, setStage] = useState<DlcStage>('title');
  const [sceneId, setSceneId] = useState<DlcSceneId>('dlc_apartment');
  const [scentSense, setScentSense] = useState(false);

  const [inspectedHotspots, setInspectedHotspots] = useState<Record<string, boolean>>({});
  const [flags, setFlags] = useState<Record<string, boolean>>({});
  const [activeHotspotId, setActiveHotspotId] = useState<string | null>(null);
  const [narrationEyebrow, setNarrationEyebrow] = useState<string>(DLC_SCENES.dlc_apartment.actLabel);
  const [narrationText, setNarrationText] = useState<string>(DLC_SCENES.dlc_apartment.introMonologue);
  const [activeClueTag, setActiveClueTag] = useState<string | null>(null);

  // Scene 2 branching feline stealth choice
  const [rooftopChoice, setRooftopChoice] = useState<DlcChoice | null>(null);

  // Modals
  const [showPhoneModal, setShowPhoneModal] = useState(false);
  const [showPuzzleModal, setShowPuzzleModal] = useState(false);

  // Scene 3 3-Tumbler Acoustic Brass Paw-Lock state
  const [tumblers, setTumblers] = useState<[number, number, number]>(INITIAL_TUMBLERS);
  const [focusedTumblerIdx, setFocusedTumblerIdx] = useState<number>(0);
  const [puzzleSolved, setPuzzleSolved] = useState(false);

  // Scene 4 Reunion state
  const [reunionStepIdx, setReunionStepIdx] = useState<number>(0); // 0 = Nour, 1 = Kawtar/Salah, 2 = Adam Cameo
  const [reunionPicked, setReunionPicked] = useState<Record<string, DlcChoice>>({});

  // Epilogue Pet Cama state
  const [petCount, setPetCount] = useState(0);
  const [purring, setPurring] = useState(false);

  const currentScene = DLC_SCENES[sceneId];
  const activeHotspot = useMemo(
    () => currentScene.hotspots.find((h) => h.id === activeHotspotId) ?? null,
    [currentScene, activeHotspotId]
  );

  // Always stop cat purring cleanly on unmount
  useEffect(() => {
    return () => {
      audioEngine.setCatPurr(false);
    };
  }, []);

  // Sync music mood & indoor/outdoor rain acoustics cleanly with current DLC stage/scene
  useEffect(() => {
    if (stage === 'title') {
      audioEngine.setRainAmbienceMode('indoor');
      onAmbienceModeChange?.('indoor');
      audioEngine.setMood('investigation');
      return;
    }
    if (stage === 'explore') {
      audioEngine.setRainAmbienceMode(currentScene.ambienceMode);
      onAmbienceModeChange?.(currentScene.ambienceMode);
      if (sceneId === 'dlc_apartment') {
        audioEngine.setMood('investigation');
      } else if (sceneId === 'dlc_rooftops' || sceneId === 'dlc_harbor_alley') {
        audioEngine.setMood('boathouse');
      } else {
        audioEngine.setMood('epilogue');
      }
      return;
    }
    // Reunion & Epilogue
    audioEngine.setRainAmbienceMode('outdoor');
    onAmbienceModeChange?.('outdoor');
    audioEngine.setMood('epilogue');
  }, [stage, sceneId, currentScene.ambienceMode, onAmbienceModeChange]);

  // Mark DLC completed when entering the keepsake epilogue
  useEffect(() => {
    if (stage === 'epilogue') {
      markDlcCompleted();
    }
  }, [stage, markDlcCompleted]);

  // Escape closes modals cleanly inside DLC
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key !== 'Escape') return;
      if (showPuzzleModal) {
        e.preventDefault();
        audioEngine.playSfx('click');
        setShowPuzzleModal(false);
        return;
      }
      if (showPhoneModal) {
        e.preventDefault();
        audioEngine.playSfx('click');
        setShowPhoneModal(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [showPhoneModal, showPuzzleModal]);

  const playDlcSfx = (key?: DlcSfxKey) => {
    if (!key) {
      audioEngine.playSfx('click');
      return;
    }
    audioEngine.playSfx(key);
  };

  const enterScene = (nextId: DlcSceneId) => {
    const sc = DLC_SCENES[nextId];
    setSceneId(nextId);
    setStage('explore');
    setScentSense(false);
    setActiveHotspotId(null);
    setActiveClueTag(null);
    setNarrationEyebrow(`${sc.actLabel} · ${sc.time}`);
    setNarrationText(sc.introMonologue);
    audioEngine.playSfx('paw_step');
  };

  const resetDlcRun = () => {
    audioEngine.setCatPurr(false);
    setPurring(false);
    setPetCount(0);
    setInspectedHotspots({});
    setFlags({});
    setRooftopChoice(null);
    setTumblers(INITIAL_TUMBLERS);
    setFocusedTumblerIdx(0);
    setPuzzleSolved(false);
    setReunionStepIdx(0);
    setReunionPicked({});
    setShowPhoneModal(false);
    setShowPuzzleModal(false);
    enterScene('dlc_apartment');
  };

  const handleToggleScent = () => {
    const next = !scentSense;
    setScentSense(next);
    audioEngine.playSfx(next ? 'cat_mrrp' : 'paw_step');
    if (activeHotspot) {
      setNarrationText(next ? activeHotspot.scentText : activeHotspot.normalText);
      setNarrationEyebrow(
        next ? `Feline Night-Sense · ${activeHotspot.label}` : activeHotspot.label
      );
    } else if (next) {
      setNarrationEyebrow('Feline Night-Sense Active');
      setNarrationText(currentScene.scentHint);
    } else {
      setNarrationEyebrow(`${currentScene.actLabel} · ${currentScene.time}`);
      setNarrationText(currentScene.introMonologue);
    }
  };

  const handleHotspotClick = (hs: DlcHotspot) => {
    playDlcSfx(hs.sfx);
    setActiveHotspotId(hs.id);
    setInspectedHotspots((prev) => ({ ...prev, [hs.id]: true }));
    if (hs.unlocksFlag) {
      setFlags((prev) => ({ ...prev, [hs.unlocksFlag!]: true }));
    }
    setActiveClueTag(hs.clueTag ?? null);
    setNarrationEyebrow(scentSense ? `Feline Night-Sense · ${hs.label}` : hs.label);
    setNarrationText(scentSense ? hs.scentText : hs.normalText);

    if (hs.opensPhonePeek) {
      setShowPhoneModal(true);
    }
    if (sceneId === 'dlc_harbor_alley' && hs.id === 'hs_transom_grate') {
      setShowPuzzleModal(true);
    }
  };

  const handleRooftopChoice = (choice: DlcChoice) => {
    playDlcSfx(choice.sfx);
    setRooftopChoice(choice);
    if (choice.unlocksFlag) {
      setFlags((prev) => ({ ...prev, [choice.unlocksFlag!]: true }));
    }
    setActiveHotspotId(null);
    setActiveClueTag(choice.clueTag ?? null);
    setNarrationEyebrow(`Cama’s Move · ${choice.title}`);
    setNarrationText(choice.camaReaction);
  };

  const handleTumblerTap = (dialIdx: 0 | 1 | 2) => {
    if (puzzleSolved || !currentScene.puzzle) return;
    setFocusedTumblerIdx(dialIdx);

    const dial = currentScene.puzzle.tumblers[dialIdx];
    const nextVal = (tumblers[dialIdx] + 1) % dial.symbols.length;
    const nextTumblers: [number, number, number] = [...tumblers] as [number, number, number];
    nextTumblers[dialIdx] = nextVal;
    setTumblers(nextTumblers);

    if (nextVal === dial.targetIndex) {
      playDlcSfx(dial.toneSfx);
    } else {
      audioEngine.playSfx('click');
    }

    const allAligned = currentScene.puzzle.tumblers.every(
      (t, idx) => nextTumblers[idx] === t.targetIndex
    );
    if (allAligned) {
      setPuzzleSolved(true);
      setFlags((prev) => ({ ...prev, [currentScene.puzzle!.unlocksFlag]: true }));
      audioEngine.playSfx('unlock');
      window.setTimeout(() => {
        audioEngine.playSfx('cat_mrrp');
      }, 220);
      setActiveClueTag('Keepsake Reclaimed');
      setNarrationEyebrow(currentScene.puzzle.solvedTitle);
      setNarrationText(currentScene.puzzle.solvedText);
    }
  };

  const handleReunionChoice = (stepId: string, choice: DlcChoice) => {
    playDlcSfx(choice.sfx);
    setReunionPicked((prev) => ({ ...prev, [stepId]: choice }));
    if (choice.id === 'reunion_headbonk') {
      setPurring(true);
      audioEngine.setCatPurr(true);
    }
  };

  const handlePetCama = () => {
    const nextCount = petCount + 1;
    setPetCount(nextCount);
    setPurring(true);
    audioEngine.setCatPurr(true);
    audioEngine.playSfx(nextCount % 2 === 1 ? 'cat_mrrp' : 'cat_meow');
  };

  const handleTogglePurr = () => {
    const next = !purring;
    setPurring(next);
    audioEngine.setCatPurr(next);
    if (next) {
      audioEngine.playSfx('cat_mrrp');
    } else {
      audioEngine.playSfx('click');
    }
  };

  // Scene progression calculations
  const sceneInspectedCount = currentScene.hotspots.filter((h) => inspectedHotspots[h.id]).length;
  const visibleHotspots = currentScene.hotspots.filter(
    (h) => !h.requiresScent || scentSense || inspectedHotspots[h.id]
  );

  const canShowRooftopChoices =
    sceneId === 'dlc_rooftops' &&
    !rooftopChoice &&
    sceneInspectedCount >= currentScene.requiredClueCount;

  const canAdvanceScene = useMemo(() => {
    if (sceneId === 'dlc_apartment') {
      return sceneInspectedCount >= currentScene.requiredClueCount;
    }
    if (sceneId === 'dlc_rooftops') {
      return Boolean(rooftopChoice);
    }
    if (sceneId === 'dlc_harbor_alley') {
      return puzzleSolved;
    }
    if (sceneId === 'dlc_couple_reunion') {
      return sceneInspectedCount >= currentScene.requiredClueCount;
    }
    return false;
  }, [sceneId, sceneInspectedCount, currentScene.requiredClueCount, rooftopChoice, puzzleSolved]);

  const phonePeekUnlocked =
    Boolean(flags.phone_peek_unlocked) ||
    sceneId === 'dlc_couple_reunion' ||
    stage === 'reunion' ||
    stage === 'epilogue';

  const reunionMessagesUnlocked =
    sceneId === 'dlc_couple_reunion' || stage === 'reunion' || stage === 'epilogue';

  const visiblePhoneMessages = useMemo(
    () =>
      DLC_COUPLE_MESSAGES.filter((m) =>
        reunionMessagesUnlocked ? true : m.stage === 'act1'
      ),
    [reunionMessagesUnlocked]
  );

  const sceneProgressIndex = DLC_SCENE_ORDER.indexOf(sceneId);
  const currentPetReaction =
    petCount > 0
      ? DLC_PET_CAMA_REACTIONS[(petCount - 1) % DLC_PET_CAMA_REACTIONS.length]
      : 'Cama sits perched on the warm balcony rail, amber-green eyes watching for ear scratches.';

  return (
    <div className="relative w-full h-full bg-[#0B0C0E] text-[#EAE4D9] overflow-hidden select-none flex flex-col noir-film-grain">
      {/* Minimal Top Diegetic Bar (h-11) */}
      <header className="relative z-40 h-11 shrink-0 px-4 sm:px-5 bg-[#111215]/95 border-b border-white/10 flex items-center justify-between gap-3">
        <div className="flex items-center gap-3 min-w-0">
          <button
            type="button"
            onClick={() => {
              audioEngine.playSfx('click');
              exitDlcCama();
            }}
            className="flex items-center gap-1.5 text-[11px] font-mono-terminal uppercase tracking-[0.18em] text-[#A39B8F] hover:text-[#EAE4D9] transition cursor-pointer shrink-0"
          >
            <ArrowLeft className="w-3.5 h-3.5 text-[#B8935A]" />
            <span>Main Menu</span>
          </button>

          <span className="h-3.5 w-px bg-white/12 shrink-0" />

          <div className="min-w-0 flex items-center gap-2 truncate">
            <span className="text-[10px] font-mono-terminal uppercase tracking-[0.22em] text-[#B8935A] shrink-0">
              {stage === 'title'
                ? DLC_META.caseNumber
                : stage === 'epilogue'
                  ? 'EPILOGUE · KEEPSAKE'
                  : stage === 'reunion'
                    ? 'CHAPTER IV · REUNION'
                    : currentScene.actLabel}
            </span>
            <span className="hidden sm:inline text-[#6E685F]">·</span>
            <span className="hidden sm:inline font-serif-noir text-xs text-[#EAE4D9]/90 truncate">
              {stage === 'title'
                ? DLC_META.title
                : stage === 'epilogue'
                  ? DLC_EPILOGUE_LETTER.title
                  : currentScene.title}
            </span>
          </div>
        </div>

        {/* Right Utility & Diegetic Controls */}
        <div className="flex items-center gap-2 shrink-0">
          {stage === 'explore' && (
            <button
              type="button"
              onClick={handleToggleScent}
              aria-pressed={scentSense}
              className={`flex items-center gap-1.5 px-2.5 py-1 rounded-[2px] border text-[10.5px] font-mono-terminal uppercase tracking-[0.16em] transition cursor-pointer ${
                scentSense
                  ? 'bg-[#282115] border-[#B8935A] text-[#EAE4D9]'
                  : 'bg-[#18191D] hover:bg-[#222328] border-white/12 text-[#A39B8F] hover:text-[#EAE4D9]'
              }`}
              title="Toggle Cama's Feline Night-Sense (Reveals scent-only clues)"
            >
              <Eye className={`w-3.5 h-3.5 ${scentSense ? 'text-[#D6B06C]' : 'text-[#B8935A]'}`} />
              <span>{scentSense ? 'Night-Sense On' : 'Feline Night-Sense'}</span>
            </button>
          )}

          {stage !== 'title' && phonePeekUnlocked && (
            <button
              type="button"
              onClick={() => {
                audioEngine.playSfx('click');
                setShowPhoneModal(true);
              }}
              className="relative flex items-center gap-1.5 px-2.5 py-1 rounded-[2px] bg-[#18191D] hover:bg-[#23252A] border border-white/12 hover:border-[#B8935A]/55 text-[10.5px] font-mono-terminal uppercase tracking-[0.16em] text-[#EAE4D9] transition cursor-pointer"
              title="Peek at Salah-Eddine, Nour & Kawtar's text thread"
            >
              <Smartphone className="w-3.5 h-3.5 text-[#B8935A]" />
              <span className="hidden md:inline">Couple’s Phone</span>
              {reunionMessagesUnlocked && (
                <span className="w-1.5 h-1.5 rounded-full bg-[#B8935A]" aria-hidden="true" />
              )}
            </button>
          )}

          <button
            type="button"
            onClick={() => {
              audioEngine.unlock();
              toggleMute();
            }}
            className="p-1.5 text-[#A39B8F] hover:text-[#EAE4D9] transition cursor-pointer"
            title={muted ? 'Unmute Audio' : 'Mute Audio'}
            aria-label={muted ? 'Unmute Audio' : 'Mute Audio'}
          >
            {muted ? (
              <VolumeX className="w-4 h-4 text-[#9B2C2C]" />
            ) : (
              <Volume2 className="w-4 h-4" />
            )}
          </button>
        </div>
      </header>

      {/* ===================================================================== */}
      {/* STAGE 1: PRESTIGE NOIR TITLE COLD-OPEN                                */}
      {/* ===================================================================== */}
      {stage === 'title' && (
        <main className="relative flex-1 min-h-0 flex items-center justify-center px-6 py-6 overflow-hidden">
          <div className="absolute inset-0 select-none">
            <CinematicMedia
              videoKey="dlc_apartment_loop"
              posterSrc={DLC_META.coverImage}
              alt="Midnight attic apartment overlooking Riverstone Harbor"
              className="w-full h-full relative overflow-hidden"
              imgClassName="brightness-[0.42] saturate-[0.88] ken-burns-drift"
              videoClassName="brightness-[0.45] saturate-[0.9]"
            />
          </div>
          <div className="absolute inset-0 bg-gradient-to-t from-[#0B0C0E] via-[#0B0C0E]/68 to-[#0B0C0E]/55 pointer-events-none" />
          <div className="absolute inset-0 noir-vignette pointer-events-none" />

          <motion.div
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.65, ease: 'easeOut' }}
            className="relative z-30 max-w-3xl w-full bg-[#121316]/86 backdrop-blur-md border border-white/12 p-7 sm:p-9 shadow-[0_32px_84px_rgba(0,0,0,0.85)] flex flex-col sm:flex-row items-center gap-7 sm:gap-9"
          >
            {/* Cama Framed Portrait */}
            <div className="relative shrink-0">
              <div className="cozy-lamp-pulse absolute -inset-3 rounded-[4px] bg-[radial-gradient(circle,rgba(184,147,90,0.22)_0%,transparent_70%)] pointer-events-none" />
              <PortraitFrame
                src={DLC_META.camaPortrait}
                alt="Cama the black cat detective"
                fallbackInitial="C"
                className="w-40 h-40 sm:w-48 sm:h-48 border-[#B8935A]/60 shadow-[0_20px_44px_rgba(0,0,0,0.8)]"
              />
              <div className="mt-2.5 text-center font-mono-terminal text-[10px] uppercase tracking-[0.26em] text-[#B8935A]">
                Lead Investigator · Cama
              </div>
            </div>

            {/* Editorial Title Copy & Actions */}
            <div className="flex-1 min-w-0 space-y-4 text-center sm:text-left">
              <div className="space-y-1.5">
                <div className="text-[10.5px] font-mono-terminal uppercase tracking-[0.3em] text-[#B8935A]">
                  {DLC_META.caseNumber} · {DLC_META.subtitle}
                </div>
                <h1 className="text-3xl sm:text-5xl font-serif-noir font-normal tracking-tight text-[#EAE4D9] leading-[1.06]">
                  {DLC_META.title}
                </h1>
                <p className="text-xs font-mono-terminal uppercase tracking-[0.16em] text-[#A39B8F] pt-1">
                  {DLC_META.featuring}
                </p>
              </div>

              <div className="w-20 h-px bg-[#B8935A]/55 mx-auto sm:mx-0" />

              <p className="font-serif-noir italic text-sm text-[#DDD6CA] leading-relaxed">
                {DLC_META.epigraph}
              </p>

              <div className="flex flex-wrap items-center justify-center sm:justify-start gap-4 pt-2">
                <button
                  type="button"
                  onClick={() => {
                    audioEngine.unlock();
                    audioEngine.playSfx('cat_mrrp');
                    enterScene('dlc_apartment');
                  }}
                  className="flex items-center gap-2.5 px-6 py-2.5 rounded-[2px] bg-[#241E16] hover:bg-[#31281D] border border-[#B8935A]/75 text-[#EAE4D9] font-mono-terminal text-xs uppercase tracking-[0.22em] transition cursor-pointer"
                >
                  <span>Begin Prowl</span>
                  <ArrowRight className="w-3.5 h-3.5 text-[#B8935A]" />
                </button>

                <button
                  type="button"
                  onClick={() => {
                    audioEngine.playSfx('click');
                    exitDlcCama();
                  }}
                  className="py-2 pl-3 border-l-2 border-transparent hover:border-[#B8935A] text-xs font-mono-terminal uppercase tracking-[0.2em] text-[#A39B8F] hover:text-[#EAE4D9] transition cursor-pointer"
                >
                  Return to Menu
                </button>
              </div>
            </div>
          </motion.div>
        </main>
      )}

      {/* ===================================================================== */}
      {/* STAGE 2: FULL-BLEED INTERACTIVE SCENE EXPLORATION                     */}
      {/* ===================================================================== */}
      {stage === 'explore' && (
        <div className="flex-1 min-h-0 flex flex-col overflow-hidden">
          {/* Interactive Scene Canvas (unobstructed full area above filmic bottom bar) */}
          <div
            className={`relative flex-1 min-h-0 overflow-hidden bg-[#0B0C0E] transition-all duration-500 ${
              scentSense ? 'scent-sense-active' : ''
            }`}
          >
            <AnimatePresence mode="wait">
              <motion.div
                key={currentScene.id}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.45, ease: 'easeOut' }}
                className="absolute inset-0"
              >
                <CinematicMedia
                  videoKey={currentScene.videoKey}
                  posterSrc={currentScene.image}
                  alt={currentScene.title}
                  className="w-full h-full relative overflow-hidden"
                  imgClassName="object-center select-none"
                  videoClassName="object-center"
                />
              </motion.div>
            </AnimatePresence>

            {/* Atmospheric Scrims */}
            <div className="absolute inset-0 noir-vignette pointer-events-none" />
            <div className="absolute inset-x-0 top-0 h-24 bg-gradient-to-b from-[#0B0C0E]/75 to-transparent pointer-events-none" />
            <div className="absolute inset-x-0 bottom-0 h-16 bg-gradient-to-t from-[#0B0C0E]/75 to-transparent pointer-events-none" />

            {/* Subtle Olfactory Drift Trails when Feline Night-Sense is Active */}
            {scentSense && (
              <div className="absolute inset-0 pointer-events-none overflow-hidden z-10">
                <div className="scent-wisp absolute left-[24%] top-[36%] w-40 h-16 rounded-full bg-[radial-gradient(ellipse,rgba(214,176,108,0.20)_0%,transparent_72%)]" />
                <div
                  className="scent-wisp absolute left-[52%] top-[28%] w-48 h-20 rounded-full bg-[radial-gradient(ellipse,rgba(184,147,90,0.22)_0%,transparent_72%)]"
                  style={{ animationDelay: '-2.5s' }}
                />
                <div
                  className="scent-wisp absolute left-[64%] top-[62%] w-36 h-14 rounded-full bg-[radial-gradient(ellipse,rgba(214,176,108,0.18)_0%,transparent_72%)]"
                  style={{ animationDelay: '-4.2s' }}
                />
              </div>
            )}

            {/* Top-Left Scene Location & Progress Whisper */}
            <div className="absolute top-3.5 left-4 z-30 flex flex-col gap-1 pointer-events-none">
              <div className="flex items-center gap-2 text-[10px] font-mono-terminal uppercase tracking-[0.24em] text-[#B8935A] drop-shadow-[0_1px_6px_rgba(0,0,0,0.9)]">
                <span>
                  Scene {sceneProgressIndex + 1} / {DLC_SCENE_ORDER.length}
                </span>
                <span className="text-[#EAE4D9]/35">·</span>
                <span className="text-[#EAE4D9]/85">{currentScene.location}</span>
              </div>
              <div className="text-[11px] font-mono-terminal text-[#A39B8F] drop-shadow-[0_1px_6px_rgba(0,0,0,0.9)]">
                Clues Found: {sceneInspectedCount}/{currentScene.hotspots.length}
                {scentSense && (
                  <span className="ml-2 text-[#D6B06C]">· Night-Sense Active</span>
                )}
              </div>
            </div>

            {/* Interactive Scene Hotspots */}
            {visibleHotspots.map((hs) => {
              const inspected = Boolean(inspectedHotspots[hs.id]);
              const isSelected = activeHotspotId === hs.id;
              const isScentOnly = Boolean(hs.requiresScent);

              return (
                <button
                  key={hs.id}
                  type="button"
                  onClick={() => handleHotspotClick(hs)}
                  style={{ left: `${hs.x}%`, top: `${hs.y}%` }}
                  className="group absolute -translate-x-1/2 -translate-y-1/2 z-30 flex flex-col items-center cursor-pointer focus:outline-none"
                  aria-label={hs.label}
                >
                  <span
                    className={`flex items-center justify-center w-8 h-8 rounded-full border transition-all duration-200 shadow-[0_8px_20px_rgba(0,0,0,0.75)] ${
                      isScentOnly
                        ? isSelected
                          ? 'bg-[#2C2314]/95 border-[#E2C082] scale-110'
                          : 'bg-[#1D170E]/90 border-[#C8A165]/85 group-hover:scale-110'
                        : isSelected
                          ? 'bg-[#262016]/95 border-[#EAE4D9] scale-110'
                          : inspected
                            ? 'bg-[#15171A]/88 border-[#B8935A]/65 group-hover:border-[#EAE4D9] group-hover:scale-105'
                            : 'bg-[#121316]/90 border-[#B8935A]/90 group-hover:border-[#EAE4D9] group-hover:scale-110'
                    }`}
                  >
                    {inspected ? (
                      <Check className="w-3.5 h-3.5 text-[#B8935A]" />
                    ) : isScentOnly ? (
                      <Sparkles className="w-3.5 h-3.5 text-[#D6B06C]" />
                    ) : (
                      <span className="w-2 h-2 rounded-full bg-[#B8935A] group-hover:bg-[#EAE4D9] transition-colors" />
                    )}
                  </span>

                  <span
                    className={`mt-1.5 px-2 py-0.5 rounded-[2px] text-[10px] font-mono-terminal tracking-wide whitespace-nowrap border shadow-[0_6px_16px_rgba(0,0,0,0.82)] transition-all duration-200 ${
                      hs.x >= 82
                        ? '-translate-x-6'
                        : hs.x <= 18
                          ? 'translate-x-6'
                          : ''
                    } ${
                      isScentOnly
                        ? 'bg-[#1B160E]/94 border-[#C8A165]/65 text-[#EAE4D9]'
                        : isSelected
                          ? 'bg-[#141518]/96 border-[#B8935A]/80 text-[#EAE4D9]'
                          : 'bg-[#0E0F12]/88 border-white/14 text-[#DDD6CA] group-hover:text-[#EAE4D9] group-hover:border-[#B8935A]/60'
                    }`}
                  >
                    {hs.label}
                  </span>
                </button>
              );
            })}
          </div>

          {/* Filmic Bottom Narration & Action Bar (Docked cleanly below canvas — zero hotspot obstruction!) */}
          <section className="relative z-30 shrink-0 bg-[#101114] border-t border-white/12 px-4 sm:px-6 py-3.5 shadow-[0_-16px_40px_rgba(0,0,0,0.7)]">
            <div className="max-w-6xl mx-auto flex flex-col gap-3">
              {/* Main Row: Cama Portrait + Inner Monologue + Contextual Actions */}
              <div className="flex flex-col md:flex-row md:items-center gap-3.5 sm:gap-4">
                <div className="flex items-start gap-3.5 flex-1 min-w-0">
                  <PortraitFrame
                    src={DLC_PORTRAITS.cama}
                    alt="Cama"
                    fallbackInitial="C"
                    className="w-16 h-16 sm:w-[72px] sm:h-[72px] border-[#B8935A]/55"
                  />

                  <div className="flex-1 min-w-0 space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="text-[10px] font-mono-terminal uppercase tracking-[0.24em] text-[#B8935A]">
                        Cama · {narrationEyebrow}
                      </span>
                      {activeClueTag && (
                        <span className="text-[9.5px] font-mono-terminal uppercase tracking-[0.18em] px-1.5 py-0.5 bg-[#1C1D21] border border-[#B8935A]/35 text-[#EAE4D9]/85">
                          {activeClueTag}
                        </span>
                      )}
                    </div>
                    <p className="font-serif-noir text-[13.5px] sm:text-[14px] text-[#EAE4D9] leading-relaxed">
                      {narrationText}
                    </p>
                  </div>
                </div>

                {/* Right Contextual Action Buttons */}
                <div className="flex flex-wrap items-center gap-2.5 shrink-0 md:justify-end">
                  {sceneId === 'dlc_harbor_alley' && !puzzleSolved && (
                    <button
                      type="button"
                      onClick={() => {
                        audioEngine.playSfx('collar_bell');
                        setShowPuzzleModal(true);
                      }}
                      className="flex items-center gap-2 px-4 py-2 rounded-[2px] bg-[#241E16] hover:bg-[#31281D] border border-[#B8935A]/70 text-[#EAE4D9] font-mono-terminal text-[11px] uppercase tracking-[0.18em] transition cursor-pointer"
                    >
                      <Lock className="w-3.5 h-3.5 text-[#B8935A]" />
                      <span>Crack Brass Paw-Lock</span>
                    </button>
                  )}

                  {canAdvanceScene && (
                    <button
                      type="button"
                      onClick={() => {
                        audioEngine.playSfx('click');
                        if (currentScene.nextSceneId) {
                          enterScene(currentScene.nextSceneId);
                        } else {
                          setStage('reunion');
                          setReunionStepIdx(0);
                        }
                      }}
                      className="flex items-center gap-2 px-4 py-2 rounded-[2px] bg-[#241E16] hover:bg-[#32291E] border border-[#B8935A]/80 text-[#EAE4D9] font-mono-terminal text-[11px] uppercase tracking-[0.18em] transition cursor-pointer"
                    >
                      <span>{currentScene.transitionLabel}</span>
                      <ArrowRight className="w-3.5 h-3.5 text-[#B8935A]" />
                    </button>
                  )}

                  {!canAdvanceScene && !canShowRooftopChoices && (
                    <div className="text-[10.5px] font-mono-terminal text-[#A39B8F] border-l border-white/12 pl-3 max-w-[240px]">
                      {sceneId === 'dlc_harbor_alley'
                        ? 'Inspect the alley clues & crack the Brass Paw-Lock at the basement transom.'
                        : `Inspect ${Math.max(
                            0,
                            currentScene.requiredClueCount - sceneInspectedCount
                          )} more ${
                            currentScene.requiredClueCount - sceneInspectedCount === 1
                              ? 'clue'
                              : 'clues'
                          } to continue.`}
                    </div>
                  )}
                </div>
              </div>

              {/* Scene 2 Branching Feline Choice Strip */}
              {canShowRooftopChoices && currentScene.choices && (
                <div className="pt-2.5 border-t border-white/10 space-y-2">
                  <div className="text-[10.5px] font-mono-terminal uppercase tracking-[0.2em] text-[#B8935A]">
                    {currentScene.choicePrompt}
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    {currentScene.choices.map((choice) => (
                      <button
                        key={choice.id}
                        type="button"
                        onClick={() => handleRooftopChoice(choice)}
                        className="group text-left px-3.5 py-2.5 rounded-[2px] bg-[#17181C] hover:bg-[#221E18] border border-white/12 hover:border-[#B8935A]/70 transition cursor-pointer"
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="font-serif-noir text-sm text-[#EAE4D9] group-hover:text-[#F5EFE4]">
                            {choice.title}
                          </span>
                          <span className="text-[9.5px] font-mono-terminal uppercase tracking-[0.18em] text-[#B8935A]">
                            {choice.tone === 'stealth' ? 'Stealth' : 'Mischief'}
                          </span>
                        </div>
                        <p className="text-[11.5px] text-[#A39B8F] mt-0.5 leading-snug">
                          {choice.subtitle}
                        </p>
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </section>
        </div>
      )}

      {/* ===================================================================== */}
      {/* STAGE 3: SCENE 4 INTERACTIVE COUPLE REUNION & ADAM LANE CAMEO         */}
      {/* ===================================================================== */}
      {stage === 'reunion' && (
        <main className="relative flex-1 min-h-0 overflow-y-auto flex flex-col px-5 py-6">
          <div className="fixed inset-0 top-11 select-none pointer-events-none">
            <CinematicMedia
              videoKey="dlc_reunion_loop"
              posterSrc={DLC_SCENES.dlc_couple_reunion.image}
              alt="Midnight balcony overlooking Riverstone Harbor"
              className="w-full h-full relative overflow-hidden"
              imgClassName="brightness-[0.44] saturate-[0.9] ken-burns-drift"
              videoClassName="brightness-[0.46]"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-[#0B0C0E] via-[#0B0C0E]/74 to-[#0B0C0E]/58" />
            <div className="absolute inset-0 noir-vignette" />
          </div>

          <motion.div
            key={`reunion-${reunionStepIdx}`}
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45, ease: 'easeOut' }}
            className="relative z-30 my-auto mx-auto max-w-3xl w-full bg-[#121316]/90 backdrop-blur-md border border-white/12 p-6 sm:p-8 shadow-[0_28px_80px_rgba(0,0,0,0.84)] space-y-5"
          >
            {reunionStepIdx < DLC_REUNION_SEQUENCE.length ? (
              (() => {
                const step = DLC_REUNION_SEQUENCE[reunionStepIdx];
                const picked = reunionPicked[step.id];

                return (
                  <>
                    <div className="flex items-center justify-between border-b border-white/10 pb-3">
                      <div>
                        <div className="text-[10px] font-mono-terminal uppercase tracking-[0.28em] text-[#B8935A]">
                          Midnight Balcony Reunion · Beat {reunionStepIdx + 1} of 2
                        </div>
                        <h2 className="font-serif-noir text-xl sm:text-2xl text-[#EAE4D9] mt-0.5">
                          {reunionStepIdx === 0
                            ? 'Quiet Light on the Balcony'
                            : 'The Midnight Spark Steps Forward'}
                        </h2>
                      </div>
                      <span className="text-[10px] font-mono-terminal text-[#A39B8F]">
                        12:19 AM
                      </span>
                    </div>

                    {/* Portrait Dialogue Lead-In Cards */}
                    <div className="space-y-3">
                      {step.leadIn.map((beat) => (
                        <div
                          key={beat.id}
                          className={`flex items-start gap-3.5 p-3.5 rounded-[2px] bg-[#18191D]/92 border border-white/[0.08] border-l-2 ${
                            beat.speaker === 'Nour El Imane'
                              ? 'border-l-[#B8935A]'
                              : beat.speaker === 'Kawtar'
                                ? 'border-l-[#EAE4D9]/75'
                                : 'border-l-[#6E88A8]'
                          }`}
                        >
                          <PortraitFrame
                            src={beat.portrait}
                            alt={beat.speaker}
                            fallbackInitial={beat.speaker[0]}
                            className="w-14 h-14"
                          />
                          <div className="flex-1 min-w-0 space-y-1">
                            <div className="flex items-baseline justify-between gap-2">
                              <span className="font-serif-noir text-sm font-semibold text-[#EAE4D9]">
                                {beat.speaker}
                              </span>
                              <span className="text-[9.5px] font-mono-terminal uppercase tracking-[0.18em] text-[#B8935A]">
                                {beat.facetLabel}
                              </span>
                            </div>
                            <p className="font-serif-noir text-[13.5px] text-[#E3DDD1] leading-relaxed">
                              “{beat.text}”
                            </p>
                          </div>
                        </div>
                      ))}
                    </div>

                    {/* Interactive Cama Choice OR Resolved Reaction */}
                    {!picked ? (
                      <div className="space-y-2.5 pt-1">
                        <p className="text-xs font-mono-terminal uppercase tracking-[0.16em] text-[#A39B8F]">
                          {step.prompt}
                        </p>
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                          {step.choices.map((choice) => (
                            <button
                              key={choice.id}
                              type="button"
                              onClick={() => handleReunionChoice(step.id, choice)}
                              className="group text-left p-4 rounded-[2px] bg-[#1A1B1F] hover:bg-[#241E16] border border-white/12 hover:border-[#B8935A]/75 transition cursor-pointer space-y-1"
                            >
                              <div className="font-serif-noir text-sm font-medium text-[#EAE4D9] group-hover:text-[#F5EFE4]">
                                {choice.title}
                              </div>
                              <p className="text-xs text-[#A39B8F] leading-relaxed">
                                {choice.subtitle}
                              </p>
                            </button>
                          ))}
                        </div>
                      </div>
                    ) : (
                      <div className="space-y-3 pt-1">
                        {/* Cama Reaction */}
                        <div className="flex items-start gap-3.5 p-3.5 rounded-[2px] bg-[#151210]/95 border border-[#B8935A]/35">
                          <PortraitFrame
                            src={DLC_PORTRAITS.cama}
                            alt="Cama"
                            fallbackInitial="C"
                            className="w-14 h-14 border-[#B8935A]/60"
                          />
                          <div className="flex-1 min-w-0 space-y-1">
                            <div className="text-[10px] font-mono-terminal uppercase tracking-[0.22em] text-[#B8935A]">
                              Cama · {picked.title}
                            </div>
                            <p className="font-serif-noir text-[13.5px] text-[#EAE4D9] leading-relaxed">
                              {picked.camaReaction}
                            </p>
                          </div>
                        </div>

                        {/* Couple Follow-up Line */}
                        {picked.followupLine && (
                          <div className="flex items-start gap-3.5 p-3.5 rounded-[2px] bg-[#18191D]/92 border border-white/10 border-l-2 border-l-[#B8935A]">
                            <PortraitFrame
                              src={picked.followupLine.portrait}
                              alt={picked.followupLine.speaker}
                              fallbackInitial={picked.followupLine.speaker[0]}
                              className="w-12 h-12"
                            />
                            <div className="flex-1 min-w-0 space-y-1">
                              <div className="font-serif-noir text-xs font-semibold text-[#EAE4D9]">
                                {picked.followupLine.speaker}
                              </div>
                              <p className="font-serif-noir text-[13.5px] text-[#E3DDD1] leading-relaxed">
                                “{picked.followupLine.text}”
                              </p>
                            </div>
                          </div>
                        )}

                        <div className="flex justify-end pt-1">
                          <button
                            type="button"
                            onClick={() => {
                              audioEngine.playSfx(
                                reunionStepIdx === 0 ? 'paw_step' : 'message_in'
                              );
                              setReunionStepIdx((i) => i + 1);
                            }}
                            className="flex items-center gap-2 px-5 py-2.5 rounded-[2px] bg-[#241E16] hover:bg-[#31281D] border border-[#B8935A]/75 text-[#EAE4D9] font-mono-terminal text-xs uppercase tracking-[0.2em] transition cursor-pointer"
                          >
                            <span>
                              {reunionStepIdx === 0 ? 'Continue' : 'Read Incoming Message'}
                            </span>
                            <ArrowRight className="w-3.5 h-3.5 text-[#B8935A]" />
                          </button>
                        </div>
                      </div>
                    )}
                  </>
                );
              })()
            ) : (
              /* Adam Lane Cameo Beat */
              <div className="space-y-5">
                <div className="border-b border-white/10 pb-3">
                  <div className="text-[10px] font-mono-terminal uppercase tracking-[0.28em] text-[#B8935A]">
                    Riverstone Harbor · Final Dispatch
                  </div>
                  <h2 className="font-serif-noir text-2xl text-[#EAE4D9] mt-0.5">
                    A Text from Pier 4
                  </h2>
                </div>

                <div className="flex items-start gap-4 p-4 rounded-[2px] bg-[#18191D]/95 border border-[#B8935A]/35">
                  <PortraitFrame
                    src={DLC_ADAM_CAMEO.portrait}
                    alt={DLC_ADAM_CAMEO.speaker}
                    fallbackInitial="A"
                    className="w-16 h-16"
                  />
                  <div className="flex-1 min-w-0 space-y-1.5">
                    <div className="flex flex-wrap items-baseline justify-between gap-2">
                      <span className="font-serif-noir text-base font-semibold text-[#EAE4D9]">
                        {DLC_ADAM_CAMEO.speaker}
                      </span>
                      <span className="text-[10px] font-mono-terminal uppercase tracking-[0.2em] text-[#B8935A]">
                        {DLC_ADAM_CAMEO.facetLabel}
                      </span>
                    </div>
                    <p className="font-serif-noir text-[14.5px] text-[#E5DFD3] leading-relaxed">
                      {DLC_ADAM_CAMEO.text}
                    </p>
                  </div>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
                  <button
                    type="button"
                    onClick={() => {
                      audioEngine.playSfx('click');
                      setShowPhoneModal(true);
                    }}
                    className="flex items-center gap-2 px-4 py-2 rounded-[2px] bg-[#18191D] hover:bg-[#23252A] border border-white/14 text-xs font-mono-terminal uppercase tracking-[0.16em] text-[#EAE4D9] transition cursor-pointer"
                  >
                    <Smartphone className="w-3.5 h-3.5 text-[#B8935A]" />
                    <span>View Full Couple’s Phone Thread</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      audioEngine.playSfx('paper');
                      setStage('epilogue');
                    }}
                    className="flex items-center gap-2 px-5 py-2.5 rounded-[2px] bg-[#241E16] hover:bg-[#31281D] border border-[#B8935A]/80 text-[#EAE4D9] font-mono-terminal text-xs uppercase tracking-[0.2em] transition cursor-pointer"
                  >
                    <span>Open Keepsake Letter</span>
                    <ArrowRight className="w-3.5 h-3.5 text-[#B8935A]" />
                  </button>
                </div>
              </div>
            )}
          </motion.div>
        </main>
      )}

      {/* ===================================================================== */}
      {/* STAGE 4: DEDICATED KEEPSAKE EPILOGUE & INTERACTIVE PET CAMA FINALE    */}
      {/* ===================================================================== */}
      {stage === 'epilogue' && (
        <main className="relative flex-1 min-h-0 overflow-y-auto flex flex-col px-5 py-6">
          <div className="fixed inset-0 top-11 select-none pointer-events-none">
            <CinematicMedia
              videoKey="dlc_reunion_loop"
              posterSrc={DLC_SCENES.dlc_couple_reunion.image}
              alt="Riverstone Harbor balcony after the rain"
              className="w-full h-full relative overflow-hidden"
              imgClassName="brightness-[0.38] saturate-[0.88] ken-burns-drift"
              videoClassName="brightness-[0.4]"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-[#0B0C0E] via-[#0B0C0E]/78 to-[#0B0C0E]/60" />
            <div className="absolute inset-0 noir-vignette" />
          </div>

          <motion.div
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, ease: 'easeOut' }}
            className="relative z-30 my-auto mx-auto max-w-5xl w-full grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch"
          >
            {/* Left Column: Physical Aged-Paper Keepsake Letter */}
            <article className="lg:col-span-7 paper-surface rounded-[2px] p-6 sm:p-8 flex flex-col justify-between space-y-5">
              <div className="space-y-4">
                <div className="flex items-center justify-between border-b border-[#524940]/25 pb-3">
                  <span className="text-[10px] font-mono-terminal uppercase tracking-[0.26em] text-[#524940]">
                    {DLC_EPILOGUE_LETTER.eyebrow}
                  </span>
                  <span className="text-[10px] font-mono-terminal uppercase tracking-[0.2em] text-[#7A6444]">
                    Case #05 Closed
                  </span>
                </div>

                <div>
                  <h2 className="font-serif-noir text-2xl sm:text-3xl font-semibold text-[#1F1B18] tracking-tight">
                    {DLC_EPILOGUE_LETTER.title}
                  </h2>
                  <p className="font-serif-noir italic text-sm text-[#524940] mt-1.5">
                    {DLC_EPILOGUE_LETTER.salutation}
                  </p>
                </div>

                <div className="space-y-3 font-serif-noir text-[14px] text-[#1F1B18] leading-[1.72]">
                  {DLC_EPILOGUE_LETTER.paragraphs.map((p, idx) => (
                    <p key={idx}>{p}</p>
                  ))}
                </div>
              </div>

              <div className="pt-4 border-t border-[#524940]/20 space-y-2.5">
                <div className="flex items-baseline justify-between gap-4">
                  <span className="font-serif-noir italic text-sm text-[#524940]">
                    {DLC_EPILOGUE_LETTER.signOff}
                  </span>
                  <span className="font-serif-noir text-lg font-semibold text-[#1F1B18]">
                    — {DLC_EPILOGUE_LETTER.signature}
                  </span>
                </div>
                <p className="font-typewriter text-[11.5px] text-[#524940] leading-relaxed">
                  {DLC_EPILOGUE_LETTER.camaFootnote}
                </p>
              </div>
            </article>

            {/* Right Column: Interactive Cama Purr & Petting Finale Card */}
            <aside className="lg:col-span-5 rounded-[2px] bg-[#141518]/94 backdrop-blur-md border border-white/12 p-6 shadow-[0_24px_64px_rgba(0,0,0,0.82)] flex flex-col justify-between gap-5">
              <div className="space-y-4">
                <div className="flex items-center justify-between border-b border-white/10 pb-3">
                  <span className="text-[10px] font-mono-terminal uppercase tracking-[0.26em] text-[#B8935A]">
                    Balcony Companion
                  </span>
                  <span className="text-[10px] font-mono-terminal uppercase tracking-[0.18em] text-[#A39B8F]">
                    {purring ? 'Purring Gently' : 'Watching Harbor'}
                  </span>
                </div>

                {/* Cama Portrait + Couple Mini Portraits */}
                <div className="flex items-center gap-4">
                  <div className="relative">
                    {purring && (
                      <div className="cozy-lamp-pulse absolute -inset-2 rounded-[4px] bg-[radial-gradient(circle,rgba(184,147,90,0.28)_0%,transparent_70%)] pointer-events-none" />
                    )}
                    <PortraitFrame
                      src={DLC_PORTRAITS.cama}
                      alt="Cama purring on the balcony"
                      fallbackInitial="C"
                      className="w-24 h-24 border-[#B8935A]/65"
                    />
                  </div>
                  <div className="flex-1 min-w-0 space-y-2">
                    <div className="font-serif-noir text-lg text-[#EAE4D9]">Cama</div>
                    <div className="flex items-center gap-1.5">
                      <PortraitFrame
                        src={DLC_PORTRAITS.salah}
                        alt="Salah-Eddine"
                        fallbackInitial="S"
                        className="w-8 h-8"
                      />
                      <PortraitFrame
                        src={DLC_PORTRAITS.nour}
                        alt="Nour El Imane"
                        fallbackInitial="N"
                        className="w-8 h-8"
                      />
                      <PortraitFrame
                        src={DLC_PORTRAITS.kawtar}
                        alt="Kawtar"
                        fallbackInitial="K"
                        className="w-8 h-8"
                      />
                    </div>
                    <div className="text-[10.5px] font-mono-terminal text-[#A39B8F]">
                      Ear Scratches: <span className="text-[#EAE4D9]">{petCount}</span>
                    </div>
                  </div>
                </div>

                {/* Live Cama Reaction Box */}
                <div className="p-3.5 rounded-[2px] bg-[#1A1B1F] border border-white/[0.08] border-l-2 border-l-[#B8935A] min-h-[76px] flex items-center">
                  <p className="font-serif-noir italic text-[13px] text-[#E5DFD3] leading-relaxed">
                    {currentPetReaction}
                  </p>
                </div>

                {/* Interactive Pet Cama & Purr Controls */}
                <div className="flex items-center gap-2.5">
                  <button
                    type="button"
                    onClick={handlePetCama}
                    className="flex-1 flex items-center justify-center gap-2 py-2.5 px-4 rounded-[2px] bg-[#241E16] hover:bg-[#31281D] border border-[#B8935A]/80 text-[#EAE4D9] font-mono-terminal text-xs uppercase tracking-[0.2em] transition cursor-pointer"
                  >
                    <Heart className="w-3.5 h-3.5 text-[#B8935A]" />
                    <span>Pet Cama</span>
                  </button>

                  <button
                    type="button"
                    onClick={handleTogglePurr}
                    className={`px-3.5 py-2.5 rounded-[2px] border font-mono-terminal text-[10.5px] uppercase tracking-[0.16em] transition cursor-pointer ${
                      purring
                        ? 'bg-[#1D1A15] border-[#B8935A]/60 text-[#B8935A]'
                        : 'bg-[#18191D] border-white/12 text-[#A39B8F] hover:text-[#EAE4D9]'
                    }`}
                  >
                    {purring ? 'Pause Purr' : 'Purr'}
                  </button>
                </div>
              </div>

              {/* Epilogue Footer Actions */}
              <div className="pt-4 border-t border-white/10 space-y-2.5">
                <button
                  type="button"
                  onClick={() => {
                    audioEngine.playSfx('click');
                    setShowPhoneModal(true);
                  }}
                  className="w-full flex items-center justify-center gap-2 py-2 px-3 rounded-[2px] bg-[#18191D] hover:bg-[#23252A] border border-white/12 text-[11px] font-mono-terminal uppercase tracking-[0.18em] text-[#EAE4D9] transition cursor-pointer"
                >
                  <Smartphone className="w-3.5 h-3.5 text-[#B8935A]" />
                  <span>Read Couple’s Phone Thread</span>
                </button>

                <div className="flex items-center justify-between gap-3 pt-1">
                  <button
                    type="button"
                    onClick={resetDlcRun}
                    className="flex items-center gap-1.5 text-[11px] font-mono-terminal uppercase tracking-[0.16em] text-[#A39B8F] hover:text-[#EAE4D9] transition cursor-pointer"
                  >
                    <RotateCcw className="w-3.5 h-3.5 text-[#B8935A]" />
                    <span>Replay Case</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      audioEngine.playSfx('click');
                      exitDlcCama();
                    }}
                    className="flex items-center gap-1.5 py-1 pl-3 border-l-2 border-[#B8935A] text-[11px] font-mono-terminal uppercase tracking-[0.18em] text-[#EAE4D9] hover:text-[#F5EFE4] transition cursor-pointer"
                  >
                    <span>Return to Menu</span>
                  </button>
                </div>
              </div>
            </aside>
          </motion.div>
        </main>
      )}

      {/* ===================================================================== */}
      {/* MODAL 1: COUPLE'S PHONE PEEK (Authentic Dark-Mode iOS Frame)          */}
      {/* ===================================================================== */}
      <AnimatePresence>
        {showPhoneModal && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            onClick={() => {
              audioEngine.playSfx('click');
              setShowPhoneModal(false);
            }}
            className="fixed inset-0 z-50 bg-[#07080A]/80 backdrop-blur-sm flex items-center justify-center p-4"
          >
            <motion.div
              initial={{ opacity: 0, y: 16, scale: 0.97 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 10, scale: 0.98 }}
              transition={{ duration: 0.24, ease: 'easeOut' }}
              onClick={(e) => e.stopPropagation()}
              className="w-[386px] max-w-[94vw] max-h-[88vh] rounded-[34px] bg-[#0E0F11] border-[3px] border-[#26282E] shadow-[0_32px_90px_rgba(0,0,0,0.92)] flex flex-col overflow-hidden"
            >
              {/* iOS Status Bar */}
              <div className="px-6 pt-3 pb-2 bg-[#121316] flex items-center justify-between text-[11px] font-medium text-[#EAE4D9]">
                <span className="font-mono-terminal text-[11px]">
                  {reunionMessagesUnlocked ? '12:22' : '11:47'}
                </span>
                <div className="w-20 h-4 rounded-full bg-[#090A0C] border border-white/[0.06]" />
                <div className="flex items-center gap-1.5 text-[#A39B8F]">
                  <Signal className="w-3 h-3" />
                  <Wifi className="w-3 h-3" />
                  <Battery className="w-3.5 h-3.5" />
                </div>
              </div>

              {/* Chat Thread Header */}
              <div className="px-4 py-2.5 bg-[#15161A] border-b border-white/10 flex items-center justify-between gap-2">
                <div className="flex items-center gap-2.5 min-w-0">
                  <div className="flex -space-x-2 shrink-0">
                    <PortraitFrame
                      src={DLC_PORTRAITS.nour}
                      alt="Nour El Imane"
                      fallbackInitial="N"
                      className="w-8 h-8 rounded-full border-[#B8935A]/60"
                    />
                    <PortraitFrame
                      src={DLC_PORTRAITS.kawtar}
                      alt="Kawtar"
                      fallbackInitial="K"
                      className="w-8 h-8 rounded-full border-[#EAE4D9]/45"
                    />
                  </div>
                  <div className="min-w-0">
                    <div className="text-xs font-semibold text-[#EAE4D9] truncate">
                      Nour &amp; Kawtar
                    </div>
                    <div className="text-[10px] font-mono-terminal text-[#A39B8F] truncate">
                      Salah-Eddine’s Phone · Hillside Attic
                    </div>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => {
                    audioEngine.playSfx('click');
                    setShowPhoneModal(false);
                  }}
                  className="p-1.5 text-[#A39B8F] hover:text-[#EAE4D9] transition cursor-pointer"
                  aria-label="Close Couple's Phone"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              {/* Messages Feed */}
              <div className="flex-1 min-h-0 overflow-y-auto bg-[#121316] px-3.5 py-3.5 space-y-3">
                <div className="text-center text-[10px] font-mono-terminal uppercase tracking-[0.2em] text-[#7A756D]">
                  Tonight · Riverstone Harbor
                </div>

                {visiblePhoneMessages.map((msg) => {
                  const isSalah = msg.senderId === 'salah';
                  const isNour = msg.senderId === 'nour';
                  const isKawtar = msg.senderId === 'kawtar';
                  const isAdam = msg.senderId === 'adam';

                  return (
                    <div
                      key={msg.id}
                      className={`flex items-end gap-2 ${
                        isSalah ? 'justify-end' : 'justify-start'
                      }`}
                    >
                      {!isSalah && (
                        <PortraitFrame
                          src={msg.portrait}
                          alt={msg.senderName}
                          fallbackInitial={msg.senderName[0]}
                          className={`w-7 h-7 rounded-full mb-4 ${
                            isNour
                              ? 'border-[#B8935A]/65'
                              : isKawtar
                                ? 'border-[#EAE4D9]/55'
                                : 'border-[#B8935A]/45'
                          }`}
                        />
                      )}

                      <div
                        className={`max-w-[78%] flex flex-col ${
                          isSalah ? 'items-end' : 'items-start'
                        }`}
                      >
                        {!isSalah && (
                          <div className="flex items-center gap-1.5 mb-1 px-0.5">
                            <span
                              className={`text-[10px] font-medium ${
                                isNour
                                  ? 'text-[#D6B06C]'
                                  : isKawtar
                                    ? 'text-[#EAE4D9]'
                                    : 'text-[#B8935A]'
                              }`}
                            >
                              {msg.senderName}
                            </span>
                            {msg.facetLabel && (
                              <span
                                className={`text-[9px] font-mono-terminal uppercase tracking-[0.14em] px-1.5 py-px rounded-[2px] border ${
                                  isNour
                                    ? 'bg-[#211B13] border-[#B8935A]/45 text-[#C8A165]'
                                    : isKawtar
                                      ? 'bg-[#1D1F24] border-[#EAE4D9]/25 text-[#D8D3C8]'
                                      : 'bg-[#191A1E] border-[#B8935A]/35 text-[#A39B8F]'
                                }`}
                              >
                                {isNour ? 'Nour' : isKawtar ? 'Kawtar' : 'P.I.'}
                              </span>
                            )}
                          </div>
                        )}

                        <div
                          className={`px-3 py-2 rounded-2xl text-[12.5px] leading-relaxed ${
                            isSalah
                              ? 'bg-[#2B4C7E] text-[#EAE4D9] rounded-br-sm'
                              : isNour
                                ? 'bg-[#23201C] text-[#EAE4D9] border border-[#B8935A]/30 rounded-bl-sm'
                                : isKawtar
                                  ? 'bg-[#222429] text-[#EAE4D9] border border-[#EAE4D9]/18 rounded-bl-sm'
                                  : isAdam
                                    ? 'bg-[#1B1C20] text-[#E5DFD3] border border-[#B8935A]/45 rounded-bl-sm'
                                    : 'bg-[#222428] text-[#EAE4D9]'
                          }`}
                        >
                          {msg.text}
                        </div>

                        <span className="text-[9.5px] font-mono-terminal text-[#7A756D] mt-1 px-1">
                          {msg.timestamp}
                        </span>
                      </div>

                      {isSalah && (
                        <PortraitFrame
                          src={msg.portrait}
                          alt={msg.senderName}
                          fallbackInitial="S"
                          className="w-7 h-7 rounded-full mb-4 border-[#6E88A8]/60"
                        />
                      )}
                    </div>
                  );
                })}
              </div>

              {/* Phone Footer / Home Bar */}
              <div className="px-4 py-2.5 bg-[#121316] border-t border-white/[0.08] flex flex-col items-center gap-2">
                <div className="text-[10px] font-mono-terminal text-[#7A756D]">
                  {reunionMessagesUnlocked
                    ? 'All midnight messages received'
                    : 'Cama is silently reading over the desk…'}
                </div>
                <div className="w-28 h-1 rounded-full bg-white/20" />
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* ===================================================================== */}
      {/* MODAL 2: SCENE 3 3-TUMBLER ACOUSTIC BRASS PAW-LOCK PUZZLE             */}
      {/* ===================================================================== */}
      <AnimatePresence>
        {showPuzzleModal && currentScene.puzzle && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            onClick={() => {
              audioEngine.playSfx('click');
              setShowPuzzleModal(false);
            }}
            className="fixed inset-0 z-50 bg-[#07080A]/82 backdrop-blur-sm flex items-center justify-center p-4"
          >
            <motion.div
              initial={{ opacity: 0, y: 14, scale: 0.98 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 8, scale: 0.98 }}
              transition={{ duration: 0.24, ease: 'easeOut' }}
              onClick={(e) => e.stopPropagation()}
              className="max-w-2xl w-full max-h-[90vh] overflow-y-auto rounded-[2px] bg-[#141518] border border-[#B8935A]/45 shadow-[0_32px_90px_rgba(0,0,0,0.9)] p-5 sm:p-6 space-y-4"
            >
              {/* Header */}
              <div className="flex items-start justify-between gap-3 border-b border-white/10 pb-3.5">
                <div className="flex items-center gap-3">
                  <div className="w-9 h-9 rounded-[2px] bg-[#1E1A14] border border-[#B8935A]/55 flex items-center justify-center">
                    {puzzleSolved ? (
                      <LockOpen className="w-4 h-4 text-[#B8935A]" />
                    ) : (
                      <Lock className="w-4 h-4 text-[#B8935A]" />
                    )}
                  </div>
                  <div>
                    <div className="text-[10px] font-mono-terminal uppercase tracking-[0.26em] text-[#B8935A]">
                      {currentScene.puzzle.subtitle}
                    </div>
                    <h3 className="font-serif-noir text-xl text-[#EAE4D9]">
                      {currentScene.puzzle.title}
                    </h3>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    audioEngine.playSfx('click');
                    setShowPuzzleModal(false);
                  }}
                  className="p-1 text-[#A39B8F] hover:text-[#EAE4D9] transition cursor-pointer"
                  aria-label="Close Brass Paw-Lock"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <p className="text-xs text-[#A39B8F] leading-relaxed">
                {currentScene.puzzle.introLine}
              </p>

              {/* Nour Whisper & Kawtar Front-Door Bluff Strip */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="flex items-start gap-2.5 p-3 rounded-[2px] bg-[#191714] border border-white/[0.08] border-l-2 border-l-[#B8935A]">
                  <PortraitFrame
                    src={DLC_PORTRAITS.nour}
                    alt="Nour El Imane"
                    fallbackInitial="N"
                    className="w-10 h-10"
                  />
                  <div className="min-w-0 space-y-0.5">
                    <div className="text-[9.5px] font-mono-terminal uppercase tracking-[0.18em] text-[#B8935A]">
                      Nour · Alley Grate Whisper
                    </div>
                    <p className="text-[11.5px] text-[#E3DDD1] leading-snug">
                      {currentScene.puzzle.tumblers[focusedTumblerIdx]?.hintNour ??
                        currentScene.puzzle.nourWhisper}
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-2.5 p-3 rounded-[2px] bg-[#18191D] border border-white/[0.08] border-l-2 border-l-[#EAE4D9]/65">
                  <PortraitFrame
                    src={DLC_PORTRAITS.kawtar}
                    alt="Kawtar"
                    fallbackInitial="K"
                    className="w-10 h-10"
                  />
                  <div className="min-w-0 space-y-0.5">
                    <div className="text-[9.5px] font-mono-terminal uppercase tracking-[0.18em] text-[#D8D3C8]">
                      Kawtar · Front-Door Bluff
                    </div>
                    <p className="text-[11.5px] text-[#D6D0C4] leading-snug">
                      {currentScene.puzzle.tumblers[focusedTumblerIdx]?.bluffKawtar ??
                        currentScene.puzzle.kawtarBluff}
                    </p>
                  </div>
                </div>
              </div>

              {/* Three Tactile Dark Brushed-Brass Tumblers */}
              <div className="grid grid-cols-3 gap-3">
                {currentScene.puzzle.tumblers.map((dial, idx) => {
                  const dialIndex = idx as 0 | 1 | 2;
                  const val = tumblers[dialIndex];
                  const isAligned = val === dial.targetIndex;
                  const prevSym =
                    dial.symbols[(val - 1 + dial.symbols.length) % dial.symbols.length];
                  const curSym = dial.symbols[val];
                  const nextSym = dial.symbols[(val + 1) % dial.symbols.length];

                  return (
                    <button
                      key={dial.id}
                      type="button"
                      onClick={() => handleTumblerTap(dialIndex)}
                      onMouseEnter={() => setFocusedTumblerIdx(dialIndex)}
                      disabled={puzzleSolved}
                      className={`group flex flex-col items-center text-center p-3.5 rounded-[2px] border transition ${
                        puzzleSolved
                          ? 'bg-[#1D1912] border-[#B8935A]/80 cursor-default'
                          : isAligned
                            ? 'bg-[#211B12] hover:bg-[#282115] border-[#B8935A]/85 cursor-pointer'
                            : 'bg-[#18191D] hover:bg-[#1F2126] border-white/12 hover:border-[#B8935A]/55 cursor-pointer'
                      }`}
                    >
                      <span className="text-[9.5px] font-mono-terminal uppercase tracking-[0.16em] text-[#A39B8F]">
                        {dial.label}
                      </span>

                      {/* Brushed Brass Cylinder Window */}
                      <div className="w-full my-3 py-2.5 px-2 rounded-[2px] bg-[#0E0F12] border border-white/10 space-y-1">
                        <div className="text-[10px] font-mono-terminal text-[#6E685F] opacity-60">
                          {prevSym}
                        </div>
                        <div
                          className={`py-1.5 border-y font-serif-noir text-base tracking-wide ${
                            isAligned
                              ? 'border-[#B8935A]/60 text-[#EAE4D9] bg-[#241D13]/70'
                              : 'border-white/10 text-[#DDD6CA]'
                          }`}
                        >
                          {curSym}
                        </div>
                        <div className="text-[10px] font-mono-terminal text-[#6E685F] opacity-60">
                          {nextSym}
                        </div>
                      </div>

                      <div className="flex items-center gap-1.5 text-[10px] font-mono-terminal uppercase tracking-[0.14em]">
                        {isAligned ? (
                          <>
                            <CheckCircle2 className="w-3 h-3 text-[#B8935A]" />
                            <span className="text-[#B8935A]">Sweet Click</span>
                          </>
                        ) : (
                          <span className="text-[#A39B8F] group-hover:text-[#EAE4D9]">
                            Tap Paw
                          </span>
                        )}
                      </div>
                    </button>
                  );
                })}
              </div>

              {/* Solved Keepsake Reveal OR Guide Footnote */}
              {puzzleSolved ? (
                <motion.div
                  initial={{ opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="p-4 rounded-[2px] bg-[#1D1812] border border-[#B8935A]/65 space-y-3"
                >
                  <div className="text-[10.5px] font-mono-terminal uppercase tracking-[0.22em] text-[#B8935A]">
                    {currentScene.puzzle.solvedTitle}
                  </div>
                  <p className="font-serif-noir text-[13.5px] text-[#EAE4D9] leading-relaxed">
                    {currentScene.puzzle.solvedText}
                  </p>
                  <div className="flex justify-end pt-1">
                    <button
                      type="button"
                      onClick={() => {
                        audioEngine.playSfx('click');
                        setShowPuzzleModal(false);
                        enterScene('dlc_couple_reunion');
                      }}
                      className="flex items-center gap-2 px-5 py-2.5 rounded-[2px] bg-[#2B2318] hover:bg-[#382E1F] border border-[#B8935A]/85 text-[#EAE4D9] font-mono-terminal text-xs uppercase tracking-[0.2em] transition cursor-pointer"
                    >
                      <span>{currentScene.transitionLabel}</span>
                      <ArrowRight className="w-3.5 h-3.5 text-[#B8935A]" />
                    </button>
                  </div>
                </motion.div>
              ) : (
                <div className="text-[11px] font-mono-terminal text-[#A39B8F] bg-[#101114] border border-white/[0.08] px-3.5 py-2.5">
                  {currentScene.puzzle.nourWhisper}
                </div>
              )}
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};
