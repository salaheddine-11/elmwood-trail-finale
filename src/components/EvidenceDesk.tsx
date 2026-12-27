import React, { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  Flashlight,
  ZoomIn,
  ZoomOut,
  Maximize2,
  X,
  FileText,
  Sparkles,
  CheckCircle2,
  Crosshair,
  ImageOff,
  Scan,
} from 'lucide-react';
import { EVIDENCE_ITEMS } from '../data/evidenceData';
import { useGameStore } from '../engine/store';
import { audioEngine } from '../engine/audioEngine';

const CATEGORY_LABELS: Record<string, string> = {
  physical: 'PHYSICAL ARTIFACT',
  forensic: 'FORENSIC LAB EXHIBIT',
  digital: 'DIGITAL EXTRACTION',
  document: 'ARCHIVAL DOCUMENT',
  photo: 'CRIME SCENE PHOTO',
};

export const EvidenceDesk: React.FC = () => {
  const { unlockedEvidence, inspectedUvIds, markUvInspected } = useGameStore();
  const visibleItems = EVIDENCE_ITEMS.filter((e) => unlockedEvidence.includes(e.id));

  const [selectedId, setSelectedId] = useState<string>(visibleItems[0]?.id ?? 'ev_bike_dna');
  const [uvActive, setUvActive] = useState(false);
  const [cursorPos, setCursorPos] = useState<{ x: number; y: number; inside: boolean }>({
    x: 50,
    y: 50,
    inside: false,
  });
  const [beamRevealedIds, setBeamRevealedIds] = useState<string[]>([]);
  const [brokenImages, setBrokenImages] = useState<Record<string, boolean>>({});
  const [lightboxOpen, setLightboxOpen] = useState(false);
  const [lightboxZoomed, setLightboxZoomed] = useState(false);

  const activeItem = visibleItems.find((e) => e.id === selectedId) ?? visibleItems[0];

  const markImageBroken = (src?: string) => {
    if (!src) return;
    setBrokenImages((prev) => (prev[src] ? prev : { ...prev, [src]: true }));
  };

  // Close lightbox on Escape key
  useEffect(() => {
    if (!lightboxOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setLightboxOpen(false);
        setLightboxZoomed(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [lightboxOpen]);

  const hotspot = activeItem?.uvHotspot;
  const distToHotspot =
    hotspot && cursorPos.inside
      ? Math.hypot(cursorPos.x - hotspot.x, cursorPos.y - hotspot.y)
      : Infinity;
  const isHotspotLit = Boolean(uvActive && hotspot && distToHotspot < 18);
  const uvProximityPct =
    uvActive && hotspot && cursorPos.inside
      ? Math.max(0, Math.min(100, Math.round(100 - distToHotspot * 2.1)))
      : 0;

  const isUvLogged = activeItem ? inspectedUvIds.includes(activeItem.id) : false;
  const isHotspotDiscovered = Boolean(
    activeItem && (beamRevealedIds.includes(activeItem.id) || isHotspotLit)
  );

  // Automatically log UV inspection when the cursor beam illuminates the hotspot
  useEffect(() => {
    if (!activeItem || !isHotspotLit) return;
    if (!beamRevealedIds.includes(activeItem.id)) {
      setBeamRevealedIds((prev) => (prev.includes(activeItem.id) ? prev : [...prev, activeItem.id]));
    }
    if (!inspectedUvIds.includes(activeItem.id)) {
      markUvInspected(activeItem.id);
    }
  }, [activeItem, isHotspotLit, beamRevealedIds, inspectedUvIds, markUvInspected]);

  const handleToggleUv = () => {
    const next = !uvActive;
    setUvActive(next);
    audioEngine.playSfx('click');
    if (next && activeItem?.uvSecret && !inspectedUvIds.includes(activeItem.id)) {
      markUvInspected(activeItem.id);
    }
  };

  const handleInspectHotspotClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (!activeItem) return;
    if (!uvActive) setUvActive(true);
    if (!beamRevealedIds.includes(activeItem.id)) {
      setBeamRevealedIds((prev) => [...prev, activeItem.id]);
    }
    if (!inspectedUvIds.includes(activeItem.id)) {
      markUvInspected(activeItem.id);
    } else {
      audioEngine.playSfx('click');
    }
  };

  const handleMatPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    if (rect.width <= 0 || rect.height <= 0) return;
    const x = Math.max(0, Math.min(100, ((e.clientX - rect.left) / rect.width) * 100));
    const y = Math.max(0, Math.min(100, ((e.clientY - rect.top) / rect.height) * 100));
    setCursorPos({ x, y, inside: true });
  };

  const activeImageBroken = !activeItem?.image || Boolean(brokenImages[activeItem.image]);

  return (
    <div className="w-full h-full desk-wood-bg flex min-h-0 overflow-hidden">
      {/* Left Inventory Drawer */}
      <aside className="w-80 shrink-0 bg-[#090d14]/94 border-r border-slate-800/90 flex flex-col overflow-hidden">
        <div className="p-4 border-b border-slate-800/90">
          <div className="text-[10px] font-bold uppercase tracking-[0.26em] text-amber-400">
            Adam’s Evidence Box
          </div>
          <h2 className="text-lg font-serif-noir font-bold text-slate-100 mt-0.5">
            Collected Exhibits ({visibleItems.length}/{EVIDENCE_ITEMS.length})
          </h2>
        </div>

        <div className="flex-1 overflow-y-auto p-3 space-y-2">
          {visibleItems.map((item) => {
            const selected = item.id === activeItem?.id;
            const uvFound = inspectedUvIds.includes(item.id);
            const thumbBroken = !item.image || Boolean(brokenImages[item.image]);
            return (
              <button
                key={item.id}
                onClick={() => {
                  audioEngine.playSfx('click');
                  setSelectedId(item.id);
                  if (uvActive && item.uvSecret && !inspectedUvIds.includes(item.id)) {
                    markUvInspected(item.id);
                  }
                }}
                className={`w-full text-left p-2.5 rounded-xl border transition cursor-pointer flex items-center gap-3 ${
                  selected
                    ? 'bg-amber-500/15 border-amber-400/65 shadow-[0_0_20px_rgba(245,158,11,0.14)]'
                    : 'bg-slate-900/75 hover:bg-slate-800/80 border-slate-800/90'
                }`}
              >
                <div className="w-12 h-12 rounded-lg overflow-hidden border border-slate-700/80 bg-[#0b111c] shrink-0 flex items-center justify-center">
                  {!thumbBroken && item.image ? (
                    <img
                      src={item.image}
                      alt={item.title}
                      onError={() => markImageBroken(item.image)}
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <div className="w-full h-full flex flex-col items-center justify-center bg-gradient-to-br from-slate-800 to-slate-950 text-amber-400/70">
                      <FileText className="w-4 h-4" />
                      <span className="text-[8px] font-mono-terminal uppercase mt-0.5">
                        {item.category.slice(0, 3)}
                      </span>
                    </div>
                  )}
                </div>

                <div className="min-w-0 flex-1">
                  <div className="text-xs font-bold text-slate-100 leading-snug line-clamp-1">
                    {item.title}
                  </div>
                  <div className="text-[11px] text-slate-400 truncate">{item.subtitle}</div>
                  {item.uvSecret && (
                    <div
                      className={`text-[10px] font-semibold mt-0.5 flex items-center gap-1 ${
                        uvFound ? 'text-violet-300' : 'text-amber-400/85'
                      }`}
                    >
                      {uvFound ? (
                        <>
                          <CheckCircle2 className="w-3 h-3 shrink-0" />
                          <span>UV Trace Logged</span>
                        </>
                      ) : (
                        <>
                          <Sparkles className="w-3 h-3 shrink-0" />
                          <span>UV Reactive Trace</span>
                        </>
                      )}
                    </div>
                  )}
                </div>
              </button>
            );
          })}
        </div>
      </aside>

      {/* Main Desk Inspection Surface */}
      <div className="flex-1 relative p-6 overflow-y-auto flex flex-col gap-5 min-w-0">
        {activeItem && (
          <>
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div className="min-w-0">
                <div className="text-[11px] font-bold uppercase tracking-[0.25em] text-amber-400">
                  {CATEGORY_LABELS[activeItem.category] ?? activeItem.category} • Act{' '}
                  {activeItem.actFound}
                </div>
                <h3 className="text-2xl font-serif-noir font-bold text-slate-50 mt-0.5">
                  {activeItem.title}
                </h3>
              </div>

              <div className="flex items-center gap-2.5 shrink-0">
                <button
                  onClick={() => {
                    audioEngine.playSfx('click');
                    setLightboxZoomed(false);
                    setLightboxOpen(true);
                  }}
                  className="flex items-center gap-2 px-3.5 py-2.5 rounded-xl font-bold text-xs border bg-slate-900/90 hover:bg-slate-800 border-slate-700/90 text-slate-200 transition cursor-pointer"
                  title="Inspect exhibit fullscreen"
                >
                  <Maximize2 className="w-3.5 h-3.5 text-amber-400" />
                  Fullscreen Zoom
                </button>

                <button
                  onClick={handleToggleUv}
                  className={`flex items-center gap-2 px-4 py-2.5 rounded-xl font-bold text-xs border transition cursor-pointer ${
                    uvActive
                      ? 'bg-violet-600/35 border-violet-400 text-violet-100 shadow-[0_0_26px_rgba(139,92,246,0.48)]'
                      : 'bg-slate-900/90 hover:bg-slate-800 border-slate-700/90 text-slate-200'
                  }`}
                >
                  <Flashlight className="w-4 h-4 text-violet-300" />
                  {uvActive ? 'UV Blacklight: ON (365nm)' : 'Toggle UV Blacklight'}
                </button>
              </div>
            </div>

            <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
              {/* Fixed-Aspect Forensic Mat with Cursor-Following UV Blacklight Beam */}
              <div className="xl:col-span-7 space-y-2.5">
                <div
                  onPointerMove={handleMatPointerMove}
                  onPointerEnter={handleMatPointerMove}
                  onPointerLeave={() => setCursorPos((prev) => ({ ...prev, inside: false }))}
                  className={`relative w-full aspect-[4/3] min-h-[300px] rounded-2xl overflow-hidden border shadow-[0_24px_60px_rgba(0,0,0,0.72)] select-none bg-[#060911] transition-colors duration-300 ${
                    uvActive
                      ? 'border-violet-400/75 cursor-crosshair'
                      : 'border-slate-700/80 cursor-default'
                  }`}
                >
                  {/* Subtle forensic grid underlay */}
                  <div
                    className="absolute inset-0 opacity-20 pointer-events-none"
                    style={{
                      backgroundImage:
                        'linear-gradient(rgba(148,163,184,0.16) 1px, transparent 1px), linear-gradient(90deg, rgba(148,163,184,0.16) 1px, transparent 1px)',
                      backgroundSize: '28px 28px',
                    }}
                  />

                  {/* Exhibit Photograph or Resilient Fallback */}
                  {!activeImageBroken && activeItem.image ? (
                    <img
                      src={activeItem.image}
                      alt={activeItem.title}
                      draggable={false}
                      onError={() => markImageBroken(activeItem.image)}
                      className={`w-full h-full object-cover transition-all duration-500 ${
                        uvActive
                          ? 'hue-rotate-[218deg] contrast-125 brightness-75 saturate-150'
                          : 'brightness-95 contrast-105'
                      }`}
                    />
                  ) : (
                    <div className="w-full h-full flex flex-col items-center justify-center p-8 text-center bg-[radial-gradient(circle_at_50%_40%,rgba(30,41,59,0.65),#060911_78%)]">
                      <div className="w-16 h-16 rounded-2xl border border-amber-500/35 bg-amber-500/10 flex items-center justify-center mb-3">
                        <ImageOff className="w-7 h-7 text-amber-400/80" />
                      </div>
                      <div className="text-[10px] font-mono-terminal uppercase tracking-[0.26em] text-amber-400/80">
                        {CATEGORY_LABELS[activeItem.category] ?? 'FORENSIC EXHIBIT'} • ACT{' '}
                        {activeItem.actFound}
                      </div>
                      <div className="text-base font-serif-noir font-bold text-slate-200 mt-1 max-w-sm">
                        {activeItem.title}
                      </div>
                      <div className="text-xs text-slate-400 mt-1 max-w-xs">
                        {activeItem.subtitle}
                      </div>
                    </div>
                  )}

                  {/* Cursor-Following UV Blacklight Spotlight Layer */}
                  {uvActive && (
                    <>
                      {/* Darkened room + bright radial 365nm UV spotlight at cursor */}
                      <div
                        className="absolute inset-0 pointer-events-none transition-opacity duration-200"
                        style={{
                          background: cursorPos.inside
                            ? `radial-gradient(circle 140px at ${cursorPos.x}% ${cursorPos.y}%, rgba(196, 181, 253, 0.28) 0%, rgba(139, 92, 246, 0.22) 38%, rgba(30, 14, 66, 0.52) 64%, rgba(6, 4, 18, 0.84) 100%)`
                            : 'radial-gradient(circle 165px at 50% 50%, rgba(167, 139, 250, 0.22) 0%, rgba(76, 29, 149, 0.25) 45%, rgba(6, 4, 18, 0.78) 100%)',
                        }}
                      />

                      {/* Screen-blended UV fluorescence beam core */}
                      <div
                        className="absolute inset-0 pointer-events-none mix-blend-screen"
                        style={{
                          background: cursorPos.inside
                            ? `radial-gradient(circle 115px at ${cursorPos.x}% ${cursorPos.y}%, rgba(168, 85, 247, 0.45) 0%, rgba(99, 102, 241, 0.16) 52%, transparent 80%)`
                            : 'radial-gradient(circle 125px at 50% 50%, rgba(168, 85, 247, 0.28) 0%, transparent 72%)',
                        }}
                      />

                      {/* Subtle UV lamp beam reticle following cursor */}
                      {cursorPos.inside && (
                        <div
                          className="absolute pointer-events-none -translate-x-1/2 -translate-y-1/2 w-28 h-28 rounded-full border border-violet-300/35 shadow-[0_0_32px_rgba(167,139,250,0.45)_inset]"
                          style={{ left: `${cursorPos.x}%`, top: `${cursorPos.y}%` }}
                        >
                          <div className="absolute inset-3 rounded-full border border-dashed border-cyan-300/25" />
                        </div>
                      )}
                    </>
                  )}

                  {/* Glowing Fluorescent UV Hotspot Annotation Reticle */}
                  {uvActive && hotspot && (
                    <button
                      type="button"
                      onClick={handleInspectHotspotClick}
                      style={{ left: `${hotspot.x}%`, top: `${hotspot.y}%` }}
                      className="absolute -translate-x-1/2 -translate-y-1/2 z-20 group focus:outline-none cursor-pointer"
                      aria-label={`Inspect UV hotspot: ${hotspot.label}`}
                    >
                      <motion.div
                        animate={
                          isHotspotLit
                            ? { scale: [1, 1.09, 1], opacity: 1 }
                            : isHotspotDiscovered || isUvLogged
                            ? { scale: 1, opacity: 0.78 }
                            : { scale: [0.95, 1.03, 0.95], opacity: 0.26 }
                        }
                        transition={{
                          duration: isHotspotLit ? 1.4 : 2.2,
                          repeat: isHotspotLit || (!isHotspotDiscovered && !isUvLogged) ? Infinity : 0,
                        }}
                        className="relative flex flex-col items-center"
                      >
                        {/* Pulsing fluorescent halo */}
                        <span
                          className={`w-16 h-16 rounded-full border-2 flex items-center justify-center transition-all duration-200 ${
                            isHotspotLit
                              ? 'border-cyan-300 bg-violet-500/25 shadow-[0_0_28px_rgba(34,211,238,0.85),0_0_54px_rgba(167,139,250,0.75)]'
                              : isHotspotDiscovered || isUvLogged
                              ? 'border-violet-300/80 bg-violet-600/20 shadow-[0_0_20px_rgba(167,139,250,0.6)]'
                              : 'border-violet-400/50 bg-violet-500/10'
                          }`}
                        >
                          <span className="w-9 h-9 rounded-full border border-dashed border-cyan-200/85 animate-spin [animation-duration:7s] flex items-center justify-center">
                            <Crosshair className="w-4 h-4 text-cyan-200 drop-shadow-[0_0_8px_rgba(34,211,238,0.9)]" />
                          </span>
                        </span>

                        {/* Fluorescent Pulsing Label */}
                        {(isHotspotLit || isHotspotDiscovered || isUvLogged) && (
                          <motion.div
                            initial={{ opacity: 0, y: 4 }}
                            animate={{ opacity: 1, y: 0 }}
                            className={`mt-2 px-2.5 py-1 rounded-md border backdrop-blur-md whitespace-nowrap font-mono-terminal text-[10px] font-bold tracking-[0.16em] uppercase ${
                              isHotspotLit
                                ? 'bg-violet-950/90 border-cyan-300 text-cyan-200 shadow-[0_0_18px_rgba(34,211,238,0.65)]'
                                : 'bg-violet-950/80 border-violet-400/70 text-violet-200 shadow-[0_0_14px_rgba(139,92,246,0.45)]'
                            }`}
                          >
                            ✦ {hotspot.label}
                          </motion.div>
                        )}
                      </motion.div>
                    </button>
                  )}

                  {/* Top-left Forensic Mat Status Pill */}
                  <div className="absolute top-3 left-3 z-20 flex items-center gap-2 pointer-events-none">
                    <div className="px-2.5 py-1 rounded-full bg-black/75 backdrop-blur-md border border-slate-700/80 text-[10px] font-mono-terminal tracking-wider text-slate-200 flex items-center gap-1.5">
                      <Scan className="w-3 h-3 text-amber-400" />
                      {uvActive ? '365nm UV LAMP ACTIVE' : 'FORENSIC MAT • 1:1'}
                    </div>
                    {uvActive && hotspot && (
                      <div
                        className={`px-2.5 py-1 rounded-full backdrop-blur-md border text-[10px] font-mono-terminal font-bold tracking-wider ${
                          isHotspotLit
                            ? 'bg-cyan-950/85 border-cyan-300/80 text-cyan-200'
                            : 'bg-violet-950/80 border-violet-400/50 text-violet-200'
                        }`}
                      >
                        {isHotspotLit
                          ? 'UV TRACE ILLUMINATED'
                          : cursorPos.inside
                          ? `UV SIGNAL: ${uvProximityPct}%`
                          : 'SWEEP CURSOR TO SCAN'}
                      </div>
                    )}
                  </div>

                  {/* Top-right Quick Lightbox Expand Button */}
                  <button
                    type="button"
                    onClick={() => {
                      audioEngine.playSfx('click');
                      setLightboxZoomed(false);
                      setLightboxOpen(true);
                    }}
                    className="absolute top-3 right-3 z-20 p-2 rounded-xl bg-black/75 hover:bg-amber-500/25 border border-slate-700/80 hover:border-amber-400/70 text-slate-200 hover:text-amber-200 transition cursor-pointer backdrop-blur-md"
                    title="Open fullscreen lightbox zoom"
                    aria-label="Open fullscreen lightbox zoom"
                  >
                    <ZoomIn className="w-4 h-4" />
                  </button>

                  {/* Bottom Corner Exhibit Scale Strip */}
                  <div className="absolute bottom-3 left-3 right-3 z-20 flex items-center justify-between pointer-events-none">
                    <div className="px-3 py-1 rounded-full bg-black/75 backdrop-blur-md border border-slate-800 text-[11px] text-slate-300 flex items-center gap-1.5">
                      <span className="w-1.5 h-1.5 rounded-full bg-amber-400" />
                      {activeItem.subtitle}
                    </div>
                    <div className="px-2.5 py-1 rounded-full bg-black/75 backdrop-blur-md border border-slate-800 text-[10px] font-mono-terminal text-slate-400">
                      REF #{activeItem.id.replace('ev_', '').toUpperCase()}
                    </div>
                  </div>
                </div>
              </div>

              {/* Dossier Details & UV Reveal Card */}
              <div className="xl:col-span-5 space-y-4">
                <div className="rounded-2xl bg-[#0c121d]/92 border border-slate-800 p-5 space-y-3 shadow-xl">
                  <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-teal-400">
                    <FileText className="w-4 h-4" />
                    Case Summary
                  </div>
                  <p className="text-sm text-slate-200 leading-relaxed">{activeItem.summary}</p>
                  <ul className="space-y-2 pt-2.5 border-t border-slate-800/90">
                    {activeItem.details.map((d, i) => (
                      <li key={i} className="text-xs text-slate-300 flex items-start gap-2">
                        <span className="text-amber-400 mt-0.5">▪</span>
                        <span>{d}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                {activeItem.uvSecret ? (
                  <motion.div
                    animate={{
                      borderColor: isHotspotLit
                        ? 'rgba(34, 211, 238, 0.85)'
                        : uvActive || isUvLogged
                        ? 'rgba(167, 139, 250, 0.78)'
                        : 'rgba(51, 65, 85, 0.65)',
                    }}
                    className={`rounded-2xl p-5 border transition ${
                      uvActive || isUvLogged
                        ? 'bg-violet-950/55 shadow-[0_0_28px_rgba(139,92,246,0.24)]'
                        : 'bg-slate-950/80'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-violet-300">
                        <Sparkles className="w-4 h-4" />
                        Ultraviolet Trace Layer
                      </span>
                      {isUvLogged && (
                        <span className="flex items-center gap-1 text-[10px] font-mono-terminal font-bold uppercase tracking-wider text-cyan-300">
                          <CheckCircle2 className="w-3.5 h-3.5" />
                          Logged
                        </span>
                      )}
                    </div>

                    {uvActive || isUvLogged ? (
                      <div className="mt-2.5 space-y-2.5">
                        <p className="text-xs text-violet-100 leading-relaxed font-mono-terminal">
                          {activeItem.uvSecret}
                        </p>
                        {hotspot && (
                          <div className="pt-2 border-t border-violet-500/25 flex items-center justify-between text-[11px]">
                            <span className="text-violet-300/85 font-mono-terminal">
                              HOTSPOT: {hotspot.label}
                            </span>
                            {!uvActive && (
                              <button
                                type="button"
                                onClick={handleToggleUv}
                                className="text-cyan-300 hover:text-cyan-200 underline underline-offset-2 cursor-pointer font-semibold"
                              >
                                Illuminate on Photo
                              </button>
                            )}
                          </div>
                        )}
                      </div>
                    ) : (
                      <div className="mt-2 space-y-2.5">
                        <p className="text-xs text-slate-400 italic leading-relaxed">
                          Switch on the 365nm UV Blacklight above and sweep the beam over the
                          exhibit photograph to expose fluorescent trace residue.
                        </p>
                      </div>
                    )}
                  </motion.div>
                ) : (
                  <div className="rounded-2xl bg-slate-950/65 border border-slate-800 p-4 text-xs text-slate-500">
                    No ultraviolet trace residue detected on this exhibit.
                  </div>
                )}
              </div>
            </div>
          </>
        )}
      </div>

      {/* Fullscreen Lightbox Zoom Modal */}
      <AnimatePresence>
        {lightboxOpen && activeItem && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => {
              setLightboxOpen(false);
              setLightboxZoomed(false);
            }}
            className="fixed inset-0 z-50 bg-black/92 backdrop-blur-md flex flex-col p-6"
          >
            {/* Top Lightbox Controls */}
            <div
              onClick={(e) => e.stopPropagation()}
              className="flex items-center justify-between gap-4 pb-4 border-b border-slate-800/90 shrink-0"
            >
              <div>
                <div className="text-[10px] font-bold uppercase tracking-[0.26em] text-amber-400">
                  High-Resolution Forensic Lightbox • Act {activeItem.actFound}
                </div>
                <h4 className="text-lg font-serif-noir font-bold text-slate-100">
                  {activeItem.title}
                </h4>
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => {
                    audioEngine.playSfx('click');
                    setLightboxZoomed((z) => !z);
                  }}
                  className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 border border-slate-700 text-xs font-bold text-slate-200 cursor-pointer transition"
                >
                  {lightboxZoomed ? (
                    <>
                      <ZoomOut className="w-4 h-4 text-amber-400" />
                      Fit 100%
                    </>
                  ) : (
                    <>
                      <ZoomIn className="w-4 h-4 text-amber-400" />
                      Magnify 1.6×
                    </>
                  )}
                </button>

                <button
                  type="button"
                  onClick={handleToggleUv}
                  className={`flex items-center gap-1.5 px-3.5 py-2 rounded-xl border text-xs font-bold cursor-pointer transition ${
                    uvActive
                      ? 'bg-violet-600/35 border-violet-400 text-violet-100'
                      : 'bg-slate-900 hover:bg-slate-800 border-slate-700 text-slate-200'
                  }`}
                >
                  <Flashlight className="w-4 h-4 text-violet-300" />
                  {uvActive ? 'UV: ON' : 'UV: OFF'}
                </button>

                <button
                  type="button"
                  onClick={() => {
                    audioEngine.playSfx('click');
                    setLightboxOpen(false);
                    setLightboxZoomed(false);
                  }}
                  className="p-2 rounded-xl bg-slate-900 hover:bg-rose-950/70 border border-slate-700 hover:border-rose-500/60 text-slate-300 hover:text-rose-200 cursor-pointer transition"
                  aria-label="Close fullscreen lightbox"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>

            {/* Center Exhibit Canvas */}
            <div
              onClick={(e) => e.stopPropagation()}
              className="flex-1 min-h-0 flex items-center justify-center overflow-auto py-4"
            >
              <motion.div
                initial={{ scale: 0.96, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                exit={{ scale: 0.96, opacity: 0 }}
                className="relative rounded-2xl overflow-hidden border border-slate-700/90 bg-[#060911] shadow-[0_28px_80px_rgba(0,0,0,0.85)] max-w-5xl max-h-full flex items-center justify-center"
              >
                {!activeImageBroken && activeItem.image ? (
                  <img
                    src={activeItem.image}
                    alt={activeItem.title}
                    onError={() => markImageBroken(activeItem.image)}
                    onClick={() => setLightboxZoomed((z) => !z)}
                    className={`max-h-[72vh] w-auto object-contain transition-transform duration-300 cursor-zoom-in ${
                      lightboxZoomed ? 'scale-150 cursor-zoom-out' : 'scale-100'
                    } ${uvActive ? 'hue-rotate-[218deg] contrast-125 saturate-150 brightness-90' : ''}`}
                  />
                ) : (
                  <div className="w-[640px] h-[420px] flex flex-col items-center justify-center text-center p-8">
                    <ImageOff className="w-10 h-10 text-amber-400/70 mb-3" />
                    <div className="text-lg font-serif-noir font-bold text-slate-200">
                      {activeItem.title}
                    </div>
                    <p className="text-xs text-slate-400 mt-1">{activeItem.summary}</p>
                  </div>
                )}

                {uvActive && activeItem.uvHotspot && (
                  <div
                    style={{
                      left: `${activeItem.uvHotspot.x}%`,
                      top: `${activeItem.uvHotspot.y}%`,
                    }}
                    className="absolute -translate-x-1/2 -translate-y-1/2 pointer-events-none flex flex-col items-center"
                  >
                    <div className="w-16 h-16 rounded-full border-2 border-cyan-300 bg-violet-500/20 shadow-[0_0_28px_rgba(34,211,238,0.8)] flex items-center justify-center">
                      <Crosshair className="w-5 h-5 text-cyan-200" />
                    </div>
                    <div className="mt-1.5 px-2.5 py-0.5 rounded bg-violet-950/90 border border-cyan-300 text-cyan-200 font-mono-terminal text-[10px] font-bold tracking-widest">
                      ✦ {activeItem.uvHotspot.label}
                    </div>
                  </div>
                )}
              </motion.div>
            </div>

            {/* Bottom Caption Strip */}
            <div
              onClick={(e) => e.stopPropagation()}
              className="pt-3 border-t border-slate-800/90 flex flex-wrap items-center justify-between gap-3 text-xs text-slate-300 shrink-0"
            >
              <p className="max-w-3xl leading-relaxed">{activeItem.summary}</p>
              {uvActive && activeItem.uvSecret && (
                <span className="font-mono-terminal text-[11px] text-violet-300 bg-violet-950/60 border border-violet-500/40 px-3 py-1.5 rounded-lg">
                  {activeItem.uvSecret}
                </span>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};
