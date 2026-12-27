import React, { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  Flashlight,
  Eye,
  CheckCircle2,
  Sparkles,
  Flame,
  Lock,
  Smartphone,
  Search,
  MapPin,
  ClipboardList,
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
    setActiveTab,
    inspectedHotspots,
    inspectSceneHotspot,
    setShowConfrontationModal,
  } = useGameStore();

  const [mousePos, setMousePos] = useState({ x: 50, y: 50 });
  const [selectedHotspot, setSelectedHotspot] = useState<SceneHotspot | null>(null);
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

  // Graceful Locked State (before Lily guides Adam past Kyle's estate perimeter)
  if (!currentScene) {
    const firstScene = INTERACTIVE_SCENES[0];
    return (
      <div className="relative w-full h-full flex items-center justify-center bg-[#05080f] overflow-hidden noir-film-grain">
        {!lockedImgFailed ? (
          <img
            src="./assets/images/scenes/kyle_mansion.jpg"
            alt="North Ridge Estate Gates"
            onError={() => setLockedImgFailed(true)}
            className="absolute inset-0 w-full h-full object-cover scale-105 filter brightness-[0.38] saturate-75 select-none"
            draggable={false}
          />
        ) : (
          <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top,#131e30_0%,#06090f_65%,#030509_100%)]" />
        )}
        <div className="absolute inset-0 bg-gradient-to-t from-[#05080f] via-[#070c14]/70 to-[#05080f]/80" />
        <div className="absolute inset-0 noir-vignette" />

        <motion.div
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.55 }}
          className="relative z-20 max-w-lg w-full mx-6 rounded-2xl bg-[#0a1019]/92 backdrop-blur-xl border border-amber-500/35 shadow-[0_24px_70px_rgba(0,0,0,0.8)] p-8 space-y-6"
        >
          <div className="flex items-center justify-between border-b border-slate-800/90 pb-4">
            <div className="flex items-center gap-3">
              <div className="w-11 h-11 rounded-xl bg-amber-500/12 border border-amber-500/40 flex items-center justify-center shadow-inner">
                <Lock className="w-5 h-5 text-amber-400" />
              </div>
              <div>
                <div className="text-[10px] font-bold uppercase tracking-[0.28em] text-amber-400">
                  Perimeter Locked • North Ridge Estate
                </div>
                <h2 className="text-xl font-serif-noir font-bold text-slate-50 mt-0.5">
                  Kyle’s Estate Gates
                </h2>
              </div>
            </div>
            <span className="px-2.5 py-1 rounded-full bg-rose-500/15 border border-rose-500/35 text-[10px] font-bold uppercase tracking-wider text-rose-300">
              11:48 PM
            </span>
          </div>

          <div className="space-y-3">
            <p className="text-sm text-slate-200 leading-relaxed">
              Rain lashes the iron perimeter fence. Through the drenched pines, a hooded figure
              waves beside the stone gatepost—and Adam’s phone buzzes inside his coat pocket.
            </p>
            <div className="p-4 rounded-xl bg-teal-950/35 border border-teal-500/30 text-xs text-teal-100/95 leading-relaxed flex items-start gap-3">
              <MapPin className="w-4 h-4 text-teal-400 shrink-0 mt-0.5" />
              <span>
                {firstScene?.lockedHint ??
                  'Answer Lily on Adam’s Phone outside Kyle’s gates first so she can guide you past the perimeter.'}
              </span>
            </div>
          </div>

          <button
            onClick={() => {
              audioEngine.playSfx('click');
              setActiveTab('workstation');
            }}
            className="w-full py-3.5 px-5 rounded-xl bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-400 hover:to-amber-500 text-slate-950 font-bold text-xs uppercase tracking-[0.18em] flex items-center justify-center gap-2.5 shadow-lg shadow-amber-900/35 transition cursor-pointer"
          >
            <Smartphone className="w-4 h-4" />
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
    <div className="w-full h-full flex flex-col bg-[#06090f] overflow-hidden">
      {/* Scene Switcher Sub-bar */}
      <div className="px-5 py-2.5 bg-[#0a1019] border-b border-slate-800/90 flex items-center justify-between gap-4 shrink-0">
        <div className="flex items-center gap-2 overflow-x-auto">
          {unlockedScenes.map((sc) => {
            const active = sc.id === currentScene.id;
            const done = Boolean(flags[sc.completionFlag]);
            return (
              <button
                key={sc.id}
                onClick={() => {
                  audioEngine.playSfx('click');
                  setSelectedHotspot(null);
                  setActiveSceneId(sc.id);
                }}
                className={`flex items-center gap-2 px-3.5 py-1.5 rounded-lg text-xs font-semibold border transition cursor-pointer shrink-0 ${
                  active
                    ? 'bg-amber-500/20 border-amber-400/60 text-amber-200 shadow-sm'
                    : 'bg-slate-900 border-slate-800 text-slate-400 hover:text-slate-100 hover:border-slate-700'
                }`}
              >
                {done && <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />}
                <span>{sc.title}</span>
              </button>
            );
          })}
        </div>

        <div className="flex items-center gap-3 text-xs shrink-0">
          {currentScene.flashlightMode && (
            <span className="flex items-center gap-1.5 text-amber-300/90 font-medium">
              <Flashlight className="w-3.5 h-3.5 text-amber-400" />
              Sweep halogen beam to uncover clues
            </span>
          )}
          <span className="px-2.5 py-1 rounded-full bg-slate-900 border border-slate-700/90 text-teal-300 font-bold">
            Clues: {foundCount} / {currentScene.hotspots.length}
          </span>
        </div>
      </div>

      {/* Main Interactive Viewport */}
      <div className="flex-1 relative flex min-h-0 overflow-hidden">
        <div
          onMouseMove={handleMouseMove}
          className={`relative flex-1 h-full overflow-hidden noir-film-grain ${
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
            <div className="w-full h-full bg-[radial-gradient(ellipse_at_center,#142030_0%,#090e18_58%,#04070d_100%)] flex items-center justify-center">
              <div className="text-center space-y-1.5 opacity-45">
                <MapPin className="w-9 h-9 text-amber-400 mx-auto" />
                <div className="text-xs font-mono-terminal uppercase tracking-[0.28em] text-slate-300">
                  {currentScene.location}
                </div>
              </div>
            </div>
          )}

          {/* Realistic Warm Halogen Spotlight + Dark Edge Falloff */}
          {currentScene.flashlightMode && (
            <>
              <div
                className="absolute inset-0 pointer-events-none"
                style={{
                  background: `radial-gradient(circle 220px at ${mousePos.x}% ${mousePos.y}%, rgba(255,235,186,0.12) 0%, rgba(255,210,132,0.05) 34%, rgba(6,10,18,0.68) 60%, rgba(3,5,10,0.95) 90%, rgba(2,4,8,0.98) 100%)`,
                }}
              />
              <div
                className="absolute inset-0 pointer-events-none mix-blend-screen"
                style={{
                  background: `radial-gradient(circle 115px at ${mousePos.x}% ${mousePos.y}%, rgba(255,232,175,0.14) 0%, rgba(255,204,120,0.04) 48%, transparent 78%)`,
                }}
              />
            </>
          )}

          {/* Subtle Cinema Edge Vignette */}
          <div className="absolute inset-0 noir-vignette pointer-events-none" />

          {/* Scene Header Overlay */}
          <div className="absolute top-4 left-5 z-20 pointer-events-none">
            <div className="text-[10px] font-bold uppercase tracking-[0.28em] text-amber-400 drop-shadow">
              {currentScene.location} • {currentScene.timestamp}
            </div>
            <h2 className="text-2xl font-serif-noir font-bold text-white drop-shadow-[0_4px_16px_rgba(0,0,0,0.9)]">
              {currentScene.title}
            </h2>
          </div>

          {/* Interactive Hotspots — True Flashlight Discovery */}
          {currentScene.hotspots.map((hs) => {
            const inspected = inspectedHotspots.includes(hs.id);
            const dist = Math.hypot(mousePos.x - hs.x, mousePos.y - hs.y);
            const illuminated = !currentScene.flashlightMode || dist < 19;
            const showFullPill = inspected || illuminated;

            // Outside the flashlight beam & uninspected: ONLY a tiny ambient glint dot (pointer-events-none)
            if (!showFullPill) {
              return (
                <div
                  key={hs.id}
                  aria-hidden="true"
                  className="absolute -translate-x-1/2 -translate-y-1/2 z-10 pointer-events-none"
                  style={{ left: `${hs.x}%`, top: `${hs.y}%` }}
                >
                  <span className="block w-2 h-2 rounded-full bg-amber-200/35 shadow-[0_0_8px_2px_rgba(251,191,36,0.28)] animate-pulse" />
                </div>
              );
            }

            const isSelected = selectedHotspot?.id === hs.id;

            return (
              <motion.button
                key={hs.id}
                initial={{ opacity: 0, scale: 0.78 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ duration: 0.18 }}
                onClick={() => {
                  inspectSceneHotspot(currentScene.id, hs.id);
                  setSelectedHotspot(hs);
                }}
                className="absolute -translate-x-1/2 -translate-y-1/2 z-20 group cursor-pointer pointer-events-auto"
                style={{ left: `${hs.x}%`, top: `${hs.y}%` }}
              >
                <div
                  className={`flex items-center gap-2 px-3.5 py-1.5 rounded-full border backdrop-blur-md shadow-2xl transition ${
                    inspected
                      ? isSelected
                        ? 'bg-emerald-900/90 border-emerald-300 text-emerald-100 ring-2 ring-emerald-400/35'
                        : 'bg-emerald-950/85 border-emerald-400/70 text-emerald-200 hover:bg-emerald-900/85'
                      : 'bg-amber-950/90 border-amber-400 text-amber-100 animate-pulse-crimson hover:bg-amber-900/90'
                  }`}
                >
                  {inspected ? (
                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                  ) : (
                    <Eye className="w-3.5 h-3.5 text-amber-300 shrink-0" />
                  )}
                  <span className="text-xs font-bold whitespace-nowrap">{hs.label}</span>
                </div>
              </motion.button>
            );
          })}
        </div>

        {/* Right Forensic Inspection Panel */}
        <aside className="w-92 shrink-0 bg-[#0a1019]/96 border-l border-slate-800/90 p-5 flex flex-col gap-4 overflow-y-auto z-20">
          {/* Scene Cleared Banner */}
          {allFound && (
            <motion.div
              initial={{ opacity: 0, y: -6 }}
              animate={{ opacity: 1, y: 0 }}
              className="p-4 rounded-xl bg-emerald-950/55 border border-emerald-500/45 space-y-2.5 shrink-0 shadow-lg"
            >
              <div className="flex items-center gap-1.5 text-xs font-bold text-emerald-300 uppercase tracking-wider">
                <CheckCircle2 className="w-4 h-4" />
                Scene Cleared
              </div>
              <p className="text-xs text-emerald-100/90 leading-relaxed">
                {currentScene.completionText}
              </p>

              {currentScene.id === 'scene_harbor_pump' && (
                <button
                  onClick={() => {
                    audioEngine.playSfx('click');
                    setShowConfrontationModal(true);
                  }}
                  className="w-full py-2.5 px-4 rounded-xl bg-gradient-to-r from-rose-600 to-amber-500 hover:from-rose-500 hover:to-amber-400 text-white font-bold text-xs flex items-center justify-center gap-2 shadow-lg cursor-pointer transition"
                >
                  <Flame className="w-4 h-4" />
                  Face Brian Cooper (Final Standoff)
                </button>
              )}
            </motion.div>
          )}

          {/* Active Inspected Clue Readout */}
          <AnimatePresence mode="wait">
            {selectedHotspot ? (
              <motion.div
                key={selectedHotspot.id}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -6 }}
                className="rounded-xl bg-amber-500/10 border border-amber-500/40 p-4 space-y-2 shrink-0"
              >
                <div className="flex items-center gap-2 text-xs font-bold text-amber-300">
                  <Sparkles className="w-4 h-4 shrink-0" />
                  <span>{selectedHotspot.label}</span>
                </div>
                <p className="text-xs text-slate-100 leading-relaxed">
                  {selectedHotspot.detailText}
                </p>
                {selectedHotspot.unlockEvidence && (
                  <div className="text-[11px] font-semibold text-emerald-300 pt-1 flex items-center gap-1.5">
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    Added to Evidence Desk & Suspect Board
                  </div>
                )}
              </motion.div>
            ) : (
              <motion.div
                key="empty-inspect"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="rounded-xl bg-slate-900/70 border border-slate-800 p-4 flex items-start gap-2.5 shrink-0"
              >
                <Search className="w-4 h-4 text-amber-400/80 shrink-0 mt-0.5" />
                <p className="text-xs text-slate-400 leading-relaxed">
                  {currentScene.flashlightMode
                    ? 'Aim your flashlight toward faint glints in the dark to reveal hidden leads, then click to examine them.'
                    : 'Inspect each memory point in the scene to log evidence and advance the investigation.'}
                </p>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Structured Forensic Checklist (0 / 3) */}
          <div className="space-y-2.5 border-t border-slate-800/90 pt-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-[0.22em] text-amber-400">
                <ClipboardList className="w-3.5 h-3.5" />
                Forensic Checklist
              </div>
              <span className="text-[11px] font-mono-terminal font-bold px-2 py-0.5 rounded bg-slate-900 border border-slate-700/80 text-teal-300">
                {foundCount} / {currentScene.hotspots.length}
              </span>
            </div>

            <div className="space-y-2">
              {currentScene.hotspots.map((hs, index) => {
                const discovered = inspectedHotspots.includes(hs.id);
                const isSelected = selectedHotspot?.id === hs.id;
                if (discovered) {
                  return (
                    <button
                      key={hs.id}
                      onClick={() => {
                        audioEngine.playSfx('click');
                        setSelectedHotspot(hs);
                      }}
                      className={`w-full text-left p-3 rounded-xl border transition cursor-pointer flex items-start gap-2.5 ${
                        isSelected
                          ? 'bg-emerald-950/60 border-emerald-400/65 shadow-md'
                          : 'bg-slate-900/75 hover:bg-slate-800/85 border-emerald-500/30'
                      }`}
                    >
                      <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                      <div className="min-w-0 flex-1">
                        <div className="text-xs font-bold text-emerald-100 truncate">
                          {hs.label}
                        </div>
                        <div className="text-[11px] text-slate-400 line-clamp-2 mt-0.5 leading-snug">
                          {hs.description}
                        </div>
                      </div>
                    </button>
                  );
                }

                return (
                  <div
                    key={hs.id}
                    className="w-full p-3 rounded-xl border border-dashed border-slate-800 bg-slate-950/55 flex items-center gap-2.5"
                  >
                    <div className="w-4 h-4 rounded-full border border-amber-500/40 flex items-center justify-center shrink-0">
                      <span className="w-1.5 h-1.5 rounded-full bg-amber-400/60 animate-pulse" />
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="text-xs font-semibold text-slate-400">
                        Unexamined Lead #{index + 1}
                      </div>
                      <div className="text-[10px] text-slate-500 mt-0.5">
                        {currentScene.flashlightMode
                          ? 'Sweep beam across dark perimeter to reveal'
                          : 'Inspect scene marker to log forensic detail'}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Field Notes */}
          <div className="space-y-2 border-t border-slate-800/90 pt-4 mt-auto">
            <div className="text-[10px] font-bold uppercase tracking-[0.22em] text-teal-400">
              Field Notes
            </div>
            <div className="space-y-2 rounded-xl bg-slate-950/65 border border-slate-800/80 p-3.5">
              {currentScene.introNarrative.map((line, i) => (
                <p key={i} className="text-xs text-slate-300 leading-relaxed">
                  {line}
                </p>
              ))}
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
};
