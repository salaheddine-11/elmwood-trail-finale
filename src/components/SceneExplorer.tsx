import React, { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  Flashlight,
  CheckCircle2,
  Flame,
  Lock,
  Smartphone,
  MapPin,
  ClipboardList,
  X,
} from 'lucide-react';
import { INTERACTIVE_SCENES } from '../data/scenesData';
import { useGameStore } from '../engine/store';
import { audioEngine } from '../engine/audioEngine';
import { SceneHotspot } from '../engine/types';

export const SceneExplorer: React.FC = () => {
  const {
    flags,
    activeSceneId,
    setActiveSceneId,
    setActiveView,
    inspectedHotspots,
    inspectSceneHotspot,
    setShowConfrontationModal,
  } = useGameStore();

  const [mousePos, setMousePos] = useState({ x: 50, y: 50 });
  const [selectedHotspot, setSelectedHotspot] = useState<SceneHotspot | null>(null);
  const [notesOpen, setNotesOpen] = useState(false);
  const [imgFailed, setImgFailed] = useState(false);
  const [lockedImgFailed, setLockedImgFailed] = useState(false);

  const unlockedScenes = INTERACTIVE_SCENES.filter(
    (sc) => !sc.unlockedByFlag || Boolean(flags[sc.unlockedByFlag])
  );
  const currentScene =
    unlockedScenes.find((sc) => sc.id === activeSceneId) ?? unlockedScenes[0] ?? null;

  useEffect(() => {
    setImgFailed(false);
    setSelectedHotspot(null);
  }, [currentScene?.id]);

  // Grounded Locked State (before Lily guides Adam past Kyle's estate perimeter)
  if (!currentScene) {
    const firstScene = INTERACTIVE_SCENES[0];
    return (
      <div className="relative w-full h-full flex items-center justify-center bg-[#0B0C0E] overflow-hidden noir-film-grain text-[#EAE4D9]">
        {!lockedImgFailed ? (
          <img
            src="./assets/images/scenes/kyle_mansion.jpg"
            alt="North Ridge Estate Gates"
            onError={() => setLockedImgFailed(true)}
            className="absolute inset-0 w-full h-full object-cover scale-105 filter brightness-[0.42] saturate-[0.82] select-none"
            draggable={false}
          />
        ) : (
          <div className="absolute inset-0 bg-[#12100E]" />
        )}
        <div className="absolute inset-0 bg-gradient-to-t from-[#0B0C0E] via-[#0B0C0E]/55 to-[#0B0C0E]/75" />
        <div className="absolute inset-0 noir-vignette" />

        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45, ease: 'easeOut' }}
          className="relative z-20 max-w-lg w-full mx-6 rounded-[2px] bg-[#141518]/92 backdrop-blur-md border border-white/14 shadow-[0_28px_70px_rgba(0,0,0,0.8)] p-7 space-y-5"
        >
          <div className="flex items-start justify-between border-b border-white/10 pb-4 gap-3">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-[2px] bg-[#1C1D21] border border-white/12 flex items-center justify-center">
                <Lock className="w-4 h-4 text-[#B8935A]" />
              </div>
              <div>
                <div className="text-[10px] font-mono-terminal uppercase tracking-[0.26em] text-[#B8935A]">
                  Perimeter Locked · North Ridge Estate
                </div>
                <h2 className="text-xl font-serif-noir font-semibold text-[#EAE4D9] mt-0.5">
                  Kyle’s Estate Gates
                </h2>
              </div>
            </div>
            <span className="text-[10px] font-mono-terminal text-[#A39B8F] shrink-0 pt-1">
              11:48 PM
            </span>
          </div>

          <div className="space-y-3">
            <p className="text-sm text-[#DDD6CA] leading-relaxed font-serif-noir">
              Rain lashes the iron perimeter fence. Through the drenched pines, a hooded figure
              waves beside the stone gatepost—and Adam’s phone buzzes inside his coat pocket.
            </p>
            <div className="p-3.5 bg-[#1C1D21] border-l-2 border-[#B8935A] text-xs text-[#EAE4D9] leading-relaxed flex items-start gap-2.5">
              <MapPin className="w-4 h-4 text-[#B8935A] shrink-0 mt-0.5" />
              <span>
                {firstScene?.lockedHint ??
                  'Answer Lily on Adam’s Phone outside Kyle’s gates first so she can guide you past the perimeter.'}
              </span>
            </div>
          </div>

          <button
            type="button"
            onClick={() => {
              audioEngine.playSfx('click');
              setActiveView('adam_phone');
            }}
            className="w-full py-3 px-5 rounded-[2px] bg-[#2B251C] hover:bg-[#382F22] border border-[#B8935A]/65 text-[#EAE4D9] font-mono-terminal text-xs uppercase tracking-[0.2em] flex items-center justify-center gap-2 transition cursor-pointer"
          >
            <Smartphone className="w-4 h-4 text-[#B8935A]" />
            Open Adam’s Phone (Answer Lily)
          </button>
        </motion.div>
      </div>
    );
  }

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = Math.max(0, Math.min(100, ((e.clientX - rect.left) / rect.width) * 100));
    const y = Math.max(0, Math.min(100, ((e.clientY - rect.top) / rect.height) * 100));
    setMousePos({ x, y });
  };

  const foundCount = currentScene.hotspots.filter((h) =>
    inspectedHotspots.includes(h.id)
  ).length;
  const allFound = foundCount === currentScene.hotspots.length;

  return (
    <div className="w-full h-full relative bg-[#0B0C0E] overflow-hidden text-[#EAE4D9] select-none">
      {/* Full-Bleed Cinematic Field Investigation Canvas */}
      <div
        onMouseMove={handleMouseMove}
        className={`relative w-full h-full overflow-hidden noir-film-grain ${
          currentScene.flashlightMode ? 'cursor-crosshair' : 'cursor-default'
        }`}
      >
        {!imgFailed ? (
          <img
            src={currentScene.image}
            alt={currentScene.title}
            onError={() => setImgFailed(true)}
            className="w-full h-full object-cover select-none"
            draggable={false}
          />
        ) : (
          <div className="w-full h-full bg-[#12100E] flex items-center justify-center">
            <div className="text-center space-y-2 opacity-50">
              <MapPin className="w-8 h-8 text-[#B8935A] mx-auto" />
              <div className="text-xs font-mono-terminal uppercase tracking-[0.26em] text-[#A39B8F]">
                {currentScene.location}
              </div>
            </div>
          </div>
        )}

        {/* Realistic Warm Halogen Flashlight Beam for Dark Field Scenes */}
        {currentScene.flashlightMode && (
          <div
            className="absolute inset-0 pointer-events-none"
            style={{
              background: `radial-gradient(circle 215px at ${mousePos.x}% ${mousePos.y}%, rgba(234, 222, 198, 0.10) 0%, rgba(196, 174, 134, 0.04) 34%, rgba(11, 12, 14, 0.66) 62%, rgba(7, 8, 10, 0.94) 90%, rgba(5, 6, 8, 0.97) 100%)`,
            }}
          />
        )}

        {/* Subtle Film Vignette & Top/Bottom Scrims for Readability */}
        <div className="absolute inset-0 noir-vignette pointer-events-none" />
        <div className="absolute inset-x-0 top-0 h-32 bg-gradient-to-b from-[#0B0C0E]/82 to-transparent pointer-events-none" />
        <div className="absolute inset-x-0 bottom-0 h-44 bg-gradient-to-t from-[#0B0C0E]/92 via-[#0B0C0E]/45 to-transparent pointer-events-none" />

        {/* Top-Left: Clean Location Switcher Strip + Scene Title */}
        <div className="absolute top-4 left-5 z-30 flex flex-col gap-2.5 max-w-[70%]">
          <div className="flex items-center gap-1.5 flex-wrap">
            {unlockedScenes.map((sc) => {
              const active = sc.id === currentScene.id;
              const done = Boolean(flags[sc.completionFlag]);
              return (
                <button
                  key={sc.id}
                  type="button"
                  onClick={() => {
                    audioEngine.playSfx('click');
                    setSelectedHotspot(null);
                    setActiveSceneId(sc.id);
                  }}
                  className={`flex items-center gap-1.5 px-3 py-1.5 rounded-[2px] text-[11px] font-mono-terminal transition cursor-pointer backdrop-blur-sm border ${
                    active
                      ? 'bg-[#141518]/92 border-[#B8935A]/65 text-[#EAE4D9]'
                      : 'bg-[#0B0C0E]/72 hover:bg-[#141518]/90 border-white/10 text-[#A39B8F] hover:text-[#EAE4D9]'
                  }`}
                >
                  {done && <CheckCircle2 className="w-3 h-3 text-[#88A88A] shrink-0" />}
                  <span className="truncate max-w-[200px]">{sc.title}</span>
                </button>
              );
            })}
          </div>

          <div className="pointer-events-none">
            <div className="text-[10px] font-mono-terminal uppercase tracking-[0.26em] text-[#B8935A]">
              {currentScene.location} · {currentScene.timestamp}
            </div>
            <h2 className="text-2xl font-serif-noir font-semibold text-[#EAE4D9] drop-shadow-[0_2px_10px_rgba(0,0,0,0.85)] mt-0.5">
              {currentScene.title}
            </h2>
          </div>
        </div>

        {/* Top-Right: Quiet Progress & Toggleable Field Notes Button */}
        <div className="absolute top-4 right-5 z-30 flex items-center gap-2">
          {currentScene.flashlightMode && (
            <span className="hidden md:inline-flex items-center gap-1.5 px-2.5 py-1.5 bg-[#0B0C0E]/78 border border-white/10 text-[10px] font-mono-terminal uppercase tracking-wider text-[#A39B8F]">
              <Flashlight className="w-3 h-3 text-[#B8935A]" />
              Sweep Beam
            </span>
          )}

          <button
            type="button"
            onClick={() => {
              audioEngine.playSfx('click');
              setNotesOpen((v) => !v);
            }}
            className={`flex items-center gap-2 px-3 py-1.5 rounded-[2px] border text-[11px] font-mono-terminal backdrop-blur-sm transition cursor-pointer ${
              notesOpen
                ? 'bg-[#E6DEC8] border-[#C6B797] text-[#1F1B18]'
                : 'bg-[#0B0C0E]/82 hover:bg-[#141518]/95 border-white/14 text-[#EAE4D9]'
            }`}
          >
            <ClipboardList className="w-3.5 h-3.5" />
            <span>
              Leads {foundCount}/{currentScene.hotspots.length}
            </span>
          </button>
        </div>

        {/* Subtle Grounded Interactive Inspection Markers */}
        {currentScene.hotspots.map((hs) => {
          const inspected = inspectedHotspots.includes(hs.id);
          const dist = Math.hypot(mousePos.x - hs.x, mousePos.y - hs.y);
          const illuminated = !currentScene.flashlightMode || dist < 20;
          const showMarker = inspected || illuminated;
          const isSelected = selectedHotspot?.id === hs.id;

          if (!showMarker) {
            return (
              <div
                key={hs.id}
                aria-hidden="true"
                className="absolute -translate-x-1/2 -translate-y-1/2 z-10 pointer-events-none"
                style={{ left: `${hs.x}%`, top: `${hs.y}%` }}
              >
                <span className="block w-1.5 h-1.5 rounded-full bg-[#EAE4D9]/35" />
              </div>
            );
          }

          return (
            <motion.button
              key={hs.id}
              type="button"
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.2 }}
              onClick={() => {
                inspectSceneHotspot(currentScene.id, hs.id);
                setSelectedHotspot(hs);
              }}
              className="absolute -translate-x-1/2 -translate-y-1/2 z-20 group cursor-pointer flex flex-col items-center focus:outline-none"
              style={{ left: `${hs.x}%`, top: `${hs.y}%` }}
            >
              {/* Delicate Ivory / Brass Inspection Crosshair Ring */}
              <span
                className={`w-9 h-9 rounded-full border flex items-center justify-center backdrop-blur-[2px] transition-all duration-200 ${
                  isSelected
                    ? 'bg-[#B8935A]/25 border-[#EAE4D9] scale-105'
                    : inspected
                    ? 'bg-[#0B0C0E]/55 border-[#88A88A]/80 group-hover:border-[#EAE4D9]'
                    : 'bg-[#0B0C0E]/55 border-[#B8935A]/90 group-hover:border-[#EAE4D9] group-hover:scale-105'
                }`}
              >
                {inspected ? (
                  <CheckCircle2 className="w-3.5 h-3.5 text-[#88A88A]" />
                ) : (
                  <span className="w-2 h-2 rounded-full bg-[#EAE4D9]" />
                )}
              </span>

              {/* Grounded Hover / Active Label */}
              <span
                className={`mt-1.5 px-2.5 py-0.5 rounded-[2px] bg-[#0B0C0E]/88 border text-[11px] font-mono-terminal whitespace-nowrap transition-opacity ${
                  isSelected
                    ? 'border-[#B8935A] text-[#EAE4D9] opacity-100'
                    : inspected
                    ? 'border-white/15 text-[#D5CEC2] opacity-85 group-hover:opacity-100'
                    : 'border-[#B8935A]/55 text-[#EAE4D9] opacity-95'
                }`}
              >
                {hs.label}
              </span>
            </motion.button>
          );
        })}

        {/* Slide-Over Aged-Paper Field Notes Checklist (Optional, Non-Intrusive) */}
        <AnimatePresence>
          {notesOpen && (
            <motion.aside
              initial={{ opacity: 0, x: 24 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 24 }}
              transition={{ duration: 0.22 }}
              className="absolute top-14 right-5 z-40 w-80 max-h-[calc(100%-13rem)] overflow-y-auto paper-surface rounded-[2px] border border-[#C6B797] shadow-[0_20px_50px_rgba(0,0,0,0.75)] p-5 space-y-4"
            >
              <div className="flex items-center justify-between pb-2.5 border-b border-[#1F1B18]/20">
                <div>
                  <div className="text-[10px] font-mono-terminal uppercase tracking-[0.2em] text-[#524940]">
                    Field Notebook
                  </div>
                  <div className="font-serif-noir text-sm font-bold text-[#1F1B18]">
                    Scene Leads ({foundCount}/{currentScene.hotspots.length})
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setNotesOpen(false)}
                  className="p-1 text-[#524940] hover:text-[#1F1B18] cursor-pointer"
                  aria-label="Close field notes"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div className="space-y-2">
                {currentScene.hotspots.map((hs, index) => {
                  const discovered = inspectedHotspots.includes(hs.id);
                  return discovered ? (
                    <button
                      key={hs.id}
                      type="button"
                      onClick={() => {
                        audioEngine.playSfx('click');
                        setSelectedHotspot(hs);
                        setNotesOpen(false);
                      }}
                      className="w-full text-left p-2.5 bg-[#DCD3BC] hover:bg-[#D4C8AD] border border-[#1F1B18]/18 transition cursor-pointer flex items-start gap-2"
                    >
                      <CheckCircle2 className="w-3.5 h-3.5 text-[#2F5233] shrink-0 mt-0.5" />
                      <div className="min-w-0">
                        <div className="text-xs font-bold text-[#1F1B18]">{hs.label}</div>
                        <div className="text-[11px] text-[#4A4239] leading-snug mt-0.5">
                          {hs.description}
                        </div>
                      </div>
                    </button>
                  ) : (
                    <div
                      key={hs.id}
                      className="p-2.5 border border-dashed border-[#1F1B18]/25 text-xs text-[#6B6153]"
                    >
                      Unexamined Lead #{index + 1}
                    </div>
                  );
                })}
              </div>

              <div className="pt-2.5 border-t border-[#1F1B18]/15 space-y-1.5">
                <div className="text-[10px] font-mono-terminal uppercase tracking-[0.2em] text-[#524940]">
                  Arrival Notes
                </div>
                {currentScene.introNarrative.map((line, i) => (
                  <p key={i} className="text-xs text-[#2B2520] leading-relaxed font-serif-noir">
                    {line}
                  </p>
                ))}
              </div>
            </motion.aside>
          )}
        </AnimatePresence>

        {/* Film-Style Bottom Caption / Narration Bar */}
        <div className="absolute inset-x-0 bottom-0 z-30 bg-[#0B0C0E]/92 backdrop-blur-sm border-t border-[#B8935A]/35 px-6 py-4">
          <div className="max-w-6xl mx-auto flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div className="min-w-0 flex-1 space-y-1">
              <AnimatePresence mode="wait">
                {selectedHotspot ? (
                  <motion.div
                    key={selectedHotspot.id}
                    initial={{ opacity: 0, y: 4 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -4 }}
                    transition={{ duration: 0.18 }}
                    className="space-y-1"
                  >
                    <div className="flex flex-wrap items-center gap-2.5">
                      <span className="text-[10px] font-mono-terminal uppercase tracking-[0.24em] text-[#B8935A]">
                        Examining · {selectedHotspot.label}
                      </span>
                      {selectedHotspot.unlockEvidence && (
                        <span className="text-[10px] font-mono-terminal text-[#88A88A]">
                          · Filed to Evidence Folder &amp; Board
                        </span>
                      )}
                    </div>
                    <p className="text-sm text-[#EAE4D9] leading-relaxed font-serif-noir">
                      {selectedHotspot.detailText}
                    </p>
                  </motion.div>
                ) : allFound ? (
                  <motion.div
                    key="scene-complete"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    className="space-y-1"
                  >
                    <div className="text-[10px] font-mono-terminal uppercase tracking-[0.24em] text-[#88A88A]">
                      Scene Cleared · All Leads Logged
                    </div>
                    <p className="text-sm text-[#EAE4D9] leading-relaxed font-serif-noir">
                      {currentScene.completionText}
                    </p>
                  </motion.div>
                ) : (
                  <motion.div
                    key="scene-intro"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    className="space-y-1"
                  >
                    <div className="text-[10px] font-mono-terminal uppercase tracking-[0.24em] text-[#A39B8F]">
                      Field Observation
                    </div>
                    <p className="text-sm text-[#DDD6CA] leading-relaxed font-serif-noir">
                      {currentScene.introNarrative[0]}{' '}
                      <span className="text-[#A39B8F]">{currentScene.introNarrative[1]}</span>
                    </p>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            {/* Right Actions: Quick Lead Chips + Finale Standoff Trigger */}
            <div className="flex items-center gap-2.5 shrink-0">
              <div className="flex items-center gap-1.5">
                {currentScene.hotspots.map((hs, i) => {
                  const found = inspectedHotspots.includes(hs.id);
                  const active = selectedHotspot?.id === hs.id;
                  return (
                    <button
                      key={hs.id}
                      type="button"
                      disabled={!found}
                      onClick={() => {
                        audioEngine.playSfx('click');
                        setSelectedHotspot(hs);
                      }}
                      title={found ? hs.label : `Unexamined lead #${i + 1}`}
                      className={`w-7 h-7 rounded-[2px] border text-[11px] font-mono-terminal transition ${
                        !found
                          ? 'bg-[#141518] border-white/8 text-[#524E48] cursor-default'
                          : active
                          ? 'bg-[#B8935A] border-[#B8935A] text-[#0B0C0E] font-bold cursor-pointer'
                          : 'bg-[#1C1D21] hover:bg-[#26282E] border-[#88A88A]/50 text-[#EAE4D9] cursor-pointer'
                      }`}
                    >
                      {i + 1}
                    </button>
                  );
                })}
              </div>

              {allFound && currentScene.id === 'scene_harbor_pump' && (
                <button
                  type="button"
                  onClick={() => {
                    audioEngine.playSfx('click');
                    setShowConfrontationModal(true);
                  }}
                  className="px-4 py-2 rounded-[2px] bg-[#7F1D1D] hover:bg-[#9B2C2C] border border-[#B34B4B]/50 text-[#EAE4D9] font-mono-terminal text-xs uppercase tracking-wider flex items-center gap-2 transition cursor-pointer"
                >
                  <Flame className="w-3.5 h-3.5 text-[#EAE4D9]" />
                  Face Brian Cooper
                </button>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
