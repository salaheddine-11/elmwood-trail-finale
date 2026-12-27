import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Flashlight, Eye, CheckCircle2, Sparkles, Flame } from 'lucide-react';
import { INTERACTIVE_SCENES } from '../data/scenesData';
import { useGameStore } from '../engine/store';
import { SceneHotspot } from '../engine/types';

export const SceneExplorer: React.FC = () => {
  const {
    flags,
    activeSceneId,
    setActiveSceneId,
    inspectedHotspots,
    inspectSceneHotspot,
    setShowConfrontationModal,
  } = useGameStore();

  const [mousePos, setMousePos] = useState({ x: 50, y: 50 });
  const [selectedHotspot, setSelectedHotspot] = useState<SceneHotspot | null>(null);

  const unlockedScenes = INTERACTIVE_SCENES.filter(
    (sc) => !sc.unlockedByFlag || Boolean(flags[sc.unlockedByFlag])
  );
  const currentScene =
    unlockedScenes.find((sc) => sc.id === activeSceneId) ?? unlockedScenes[0];

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width) * 100;
    const y = ((e.clientY - rect.top) / rect.height) * 100;
    setMousePos({ x, y });
  };

  const foundCount = currentScene.hotspots.filter((h) =>
    inspectedHotspots.includes(h.id)
  ).length;
  const allFound = foundCount === currentScene.hotspots.length;

  return (
    <div className="w-full h-full flex flex-col bg-[#06090f] overflow-hidden">
      {/* Scene Switcher Sub-bar */}
      <div className="px-5 py-2.5 bg-[#0a1019] border-b border-slate-800 flex items-center justify-between gap-4 shrink-0">
        <div className="flex items-center gap-2 overflow-x-auto">
          {unlockedScenes.map((sc) => {
            const active = sc.id === currentScene.id;
            const done = Boolean(flags[sc.completionFlag]);
            return (
              <button
                key={sc.id}
                onClick={() => {
                  setSelectedHotspot(null);
                  setActiveSceneId(sc.id);
                }}
                className={`flex items-center gap-2 px-3.5 py-1.5 rounded-lg text-xs font-semibold border transition cursor-pointer shrink-0 ${
                  active
                    ? 'bg-amber-500/20 border-amber-400/60 text-amber-200'
                    : 'bg-slate-900 border-slate-800 text-slate-400 hover:text-slate-100'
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
              <Flashlight className="w-3.5 h-3.5" />
              Move cursor to sweep flashlight
            </span>
          )}
          <span className="px-2.5 py-1 rounded-full bg-slate-900 border border-slate-700 text-teal-300 font-bold">
            Clues: {foundCount} / {currentScene.hotspots.length}
          </span>
        </div>
      </div>

      {/* Main Interactive Viewport */}
      <div className="flex-1 relative flex min-h-0 overflow-hidden">
        <div
          onMouseMove={handleMouseMove}
          className={`relative flex-1 h-full overflow-hidden ${
            currentScene.flashlightMode ? 'cursor-crosshair' : 'cursor-default'
          }`}
        >
          <img
            src={currentScene.image}
            alt={currentScene.title}
            className="w-full h-full object-cover select-none"
            draggable={false}
          />

          {/* Real-Time Dynamic Flashlight Mask */}
          {currentScene.flashlightMode && (
            <div
              className="absolute inset-0 pointer-events-none transition-[background] duration-75"
              style={{
                background: `radial-gradient(circle 210px at ${mousePos.x}% ${mousePos.y}%, rgba(255,244,214,0.06) 0%, rgba(4,8,14,0.58) 58%, rgba(3,6,11,0.92) 100%)`,
              }}
            />
          )}

          {/* Scene Header Overlay */}
          <div className="absolute top-4 left-5 z-20 pointer-events-none">
            <div className="text-[10px] font-bold uppercase tracking-[0.28em] text-amber-400 drop-shadow">
              {currentScene.location} • {currentScene.timestamp}
            </div>
            <h2 className="text-2xl font-serif-noir font-bold text-white drop-shadow-lg">
              {currentScene.title}
            </h2>
          </div>

          {/* Interactive Hotspots */}
          {currentScene.hotspots.map((hs) => {
            const inspected = inspectedHotspots.includes(hs.id);
            const dist = Math.hypot(mousePos.x - hs.x, mousePos.y - hs.y);
            const visible = !currentScene.flashlightMode || inspected || dist < 24;
            return (
              <motion.button
                key={hs.id}
                onClick={() => {
                  inspectSceneHotspot(currentScene.id, hs.id);
                  setSelectedHotspot(hs);
                }}
                animate={{
                  opacity: visible ? 1 : 0.16,
                  scale: visible ? 1 : 0.85,
                }}
                className="absolute -translate-x-1/2 -translate-y-1/2 z-20 group cursor-pointer"
                style={{ left: `${hs.x}%`, top: `${hs.y}%` }}
              >
                <div
                  className={`flex items-center gap-2 px-3 py-1.5 rounded-full border backdrop-blur-md shadow-xl transition ${
                    inspected
                      ? 'bg-emerald-950/85 border-emerald-400/70 text-emerald-200'
                      : 'bg-amber-950/85 border-amber-400/90 text-amber-100 animate-pulse-crimson'
                  }`}
                >
                  {inspected ? (
                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
                  ) : (
                    <Eye className="w-3.5 h-3.5 text-amber-300" />
                  )}
                  <span className="text-xs font-bold whitespace-nowrap">{hs.label}</span>
                </div>
              </motion.button>
            );
          })}
        </div>

        {/* Right Inspection Panel */}
        <aside className="w-88 shrink-0 bg-[#0a1019]/96 border-l border-slate-800 p-5 flex flex-col gap-4 overflow-y-auto z-20">
          {allFound && (
            <div className="p-4 rounded-xl bg-emerald-950/55 border border-emerald-500/45 space-y-2.5 shrink-0">
              <div className="text-xs font-bold text-emerald-300 uppercase tracking-wider">
                ✓ Scene Cleared
              </div>
              <p className="text-xs text-emerald-100/90 leading-relaxed">
                {currentScene.completionText}
              </p>

              {currentScene.id === 'scene_harbor_pump' && (
                <button
                  onClick={() => setShowConfrontationModal(true)}
                  className="w-full py-2.5 px-4 rounded-xl bg-gradient-to-r from-rose-600 to-amber-500 hover:from-rose-500 hover:to-amber-400 text-white font-bold text-xs flex items-center justify-center gap-2 shadow-lg cursor-pointer"
                >
                  <Flame className="w-4 h-4" />
                  Face Brian Cooper (Final Standoff)
                </button>
              )}
            </div>
          )}

          <div className="space-y-4">
            {selectedHotspot ? (
              <motion.div
                key={selectedHotspot.id}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                className="rounded-xl bg-amber-500/10 border border-amber-500/35 p-4 space-y-2"
              >
                <div className="flex items-center gap-2 text-xs font-bold text-amber-300">
                  <Sparkles className="w-4 h-4" />
                  {selectedHotspot.label}
                </div>
                <p className="text-xs text-slate-100 leading-relaxed">
                  {selectedHotspot.detailText}
                </p>
                {selectedHotspot.unlockEvidence && (
                  <div className="text-[11px] font-semibold text-emerald-300 pt-1">
                    ✓ Added to Evidence Desk & Suspect Board
                  </div>
                )}
              </motion.div>
            ) : (
              <div className="rounded-xl bg-slate-900/70 border border-slate-800 p-4 text-xs text-slate-400">
                Inspect each glowing clue in the scene to log evidence and advance the investigation.
              </div>
            )}

            <div className="space-y-2 border-t border-slate-800 pt-4">
              <div className="text-[10px] font-bold uppercase tracking-widest text-teal-400">
                Field Notes
              </div>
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
