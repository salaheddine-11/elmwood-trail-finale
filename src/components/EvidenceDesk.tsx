import React, { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  Flashlight,
  Search,
  ZoomIn,
  ZoomOut,
  Maximize2,
  X,
  FileText,
  CheckCircle2,
  Crosshair,
  ImageOff,
  Stamp,
} from 'lucide-react';
import { EVIDENCE_ITEMS } from '../data/evidenceData';
import { useGameStore } from '../engine/store';
import { audioEngine } from '../engine/audioEngine';

const CATEGORY_LABELS: Record<string, string> = {
  physical: 'Physical Artifact',
  forensic: 'Forensic Lab Exhibit',
  digital: 'Digital Extraction',
  document: 'Archival Document',
  photo: 'Crime Scene Photograph',
};

export const EvidenceDesk: React.FC = () => {
  const { unlockedEvidence, inspectedUvIds, markUvInspected } = useGameStore();
  const visibleItems = EVIDENCE_ITEMS.filter((e) => unlockedEvidence.includes(e.id));

  const [selectedId, setSelectedId] = useState<string>(visibleItems[0]?.id ?? 'ev_bike_dna');
  const [uvActive, setUvActive] = useState(false);
  const [loupeActive, setLoupeActive] = useState(false);
  const [cursorPos, setCursorPos] = useState<{ x: number; y: number; inside: boolean }>({
    x: 50,
    y: 50,
    inside: false,
  });
  const [beamRevealedIds, setBeamRevealedIds] = useState<string[]>([]);
  const [reviewedIds, setReviewedIds] = useState<string[]>([]);
  const [brokenImages, setBrokenImages] = useState<Record<string, boolean>>({});
  const [lightboxOpen, setLightboxOpen] = useState(false);
  const [lightboxZoomed, setLightboxZoomed] = useState(false);

  const activeItem = visibleItems.find((e) => e.id === selectedId) ?? visibleItems[0];
  const activeIndex = activeItem
    ? Math.max(0, EVIDENCE_ITEMS.findIndex((e) => e.id === activeItem.id))
    : 0;

  const markImageBroken = (src?: string) => {
    if (!src) return;
    setBrokenImages((prev) => (prev[src] ? prev : { ...prev, [src]: true }));
  };

  // Capture-phase Escape so lightbox or loupe closes cleanly before App returns to desk_hub
  useEffect(() => {
    if (!lightboxOpen && !loupeActive) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        e.stopPropagation();
        if (lightboxOpen) {
          audioEngine.playSfx('click');
          setLightboxOpen(false);
          setLightboxZoomed(false);
        } else if (loupeActive) {
          audioEngine.playSfx('click');
          setLoupeActive(false);
        }
      }
    };
    window.addEventListener('keydown', onKeyDown, { capture: true });
    return () => window.removeEventListener('keydown', onKeyDown, { capture: true });
  }, [lightboxOpen, loupeActive]);

  const hotspot = activeItem?.uvHotspot;
  const distToHotspot =
    hotspot && cursorPos.inside
      ? Math.hypot(cursorPos.x - hotspot.x, cursorPos.y - hotspot.y)
      : Infinity;
  const isHotspotLit = Boolean(uvActive && hotspot && distToHotspot < 19);
  const uvProximityPct =
    uvActive && hotspot && cursorPos.inside
      ? Math.max(0, Math.min(100, Math.round(100 - distToHotspot * 2.1)))
      : 0;

  const isUvLogged = activeItem ? inspectedUvIds.includes(activeItem.id) : false;
  const isReviewed = activeItem ? reviewedIds.includes(activeItem.id) : false;
  const isHotspotDiscovered = Boolean(
    activeItem && (beamRevealedIds.includes(activeItem.id) || isHotspotLit)
  );

  // Automatically log UV inspection when the cursor torch beam illuminates the hotspot
  useEffect(() => {
    if (!activeItem || !isHotspotLit) return;
    if (!beamRevealedIds.includes(activeItem.id)) {
      setBeamRevealedIds((prev) =>
        prev.includes(activeItem.id) ? prev : [...prev, activeItem.id]
      );
    }
    if (!inspectedUvIds.includes(activeItem.id)) {
      markUvInspected(activeItem.id);
    }
  }, [activeItem, isHotspotLit, beamRevealedIds, inspectedUvIds, markUvInspected]);

  const handleToggleUv = () => {
    const next = !uvActive;
    setUvActive(next);
    if (next) setLoupeActive(false);
    audioEngine.playSfx('uv_toggle');
    if (next && activeItem?.uvSecret && !inspectedUvIds.includes(activeItem.id)) {
      markUvInspected(activeItem.id);
    }
  };

  const handleToggleLoupe = () => {
    const next = !loupeActive;
    setLoupeActive(next);
    if (next) setUvActive(false);
    audioEngine.playSfx('click');
  };

  const handleInspectHotspotClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (!activeItem) return;
    if (!uvActive) {
      setUvActive(true);
      setLoupeActive(false);
      audioEngine.playSfx('uv_toggle');
    }
    if (!beamRevealedIds.includes(activeItem.id)) {
      setBeamRevealedIds((prev) => [...prev, activeItem.id]);
    }
    if (!inspectedUvIds.includes(activeItem.id)) {
      markUvInspected(activeItem.id);
    } else {
      audioEngine.playSfx('click');
    }
  };

  const handleMarkAnalyzed = () => {
    if (!activeItem) return;
    audioEngine.playSfx('paper');
    if (!reviewedIds.includes(activeItem.id)) {
      setReviewedIds((prev) => [...prev, activeItem.id]);
    }
    if (activeItem.uvSecret && uvActive && !inspectedUvIds.includes(activeItem.id)) {
      markUvInspected(activeItem.id);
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
    <div
      className="w-full h-full flex min-h-0 overflow-hidden text-[#EAE4D9]"
      style={{
        background:
          'radial-gradient(ellipse at 54% 12%, rgba(184, 147, 90, 0.08), transparent 58%), linear-gradient(165deg, #1A1511 0%, #13100E 52%, #0B0C0E 100%)',
      }}
    >
      {/* Left Rail: Tabbed Manila Evidence Envelopes on Dark Walnut */}
      <aside className="w-80 shrink-0 bg-[#120F0D]/95 border-r border-white/10 flex flex-col overflow-hidden">
        <div className="px-5 py-4 border-b border-white/10 bg-[#161210]">
          <div className="text-[10px] font-mono-terminal uppercase tracking-[0.26em] text-[#B8935A]">
            Case #04 · Leonard, Z.
          </div>
          <div className="flex items-baseline justify-between gap-2 mt-1">
            <h2 className="text-lg font-serif-noir font-semibold text-[#EAE4D9]">
              Evidence Folder
            </h2>
            <span className="text-[11px] font-mono-terminal text-[#A39B8F]">
              {visibleItems.length}/{EVIDENCE_ITEMS.length}
            </span>
          </div>
        </div>

        <div className="flex-1 overflow-y-auto p-3.5 space-y-2.5">
          {visibleItems.map((item) => {
            const globalIdx = Math.max(0, EVIDENCE_ITEMS.findIndex((e) => e.id === item.id));
            const exhCode = `EXH-${String(globalIdx + 1).padStart(2, '0')}`;
            const selected = item.id === activeItem?.id;
            const uvFound = inspectedUvIds.includes(item.id);
            const thumbBroken = !item.image || Boolean(brokenImages[item.image]);

            return (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  audioEngine.playSfx('folder');
                  setSelectedId(item.id);
                  if (uvActive && item.uvSecret && !inspectedUvIds.includes(item.id)) {
                    markUvInspected(item.id);
                  }
                }}
                className={`w-full text-left transition cursor-pointer relative group rounded-sm ${
                  selected
                    ? 'bg-[#E6DEC8] text-[#1F1B18] border border-[#C6B797] shadow-[0_8px_22px_rgba(0,0,0,0.55)]'
                    : 'bg-[#1D1814] hover:bg-[#241E19] text-[#EAE4D9] border border-white/10'
                }`}
              >
                {/* Manila Folder Index Tab Strip */}
                <div className="flex items-center justify-between px-3 pt-2 pb-1 border-b border-black/10">
                  <span
                    className={`text-[10px] font-mono-terminal font-bold tracking-[0.18em] ${
                      selected ? 'text-[#7F1D1D]' : 'text-[#B8935A]'
                    }`}
                  >
                    {exhCode}
                  </span>
                  <span
                    className={`text-[9px] font-mono-terminal uppercase tracking-wider ${
                      selected ? 'text-[#5C5346]' : 'text-[#6E685F]'
                    }`}
                  >
                    Act {item.actFound}
                  </span>
                </div>

                <div className="p-2.5 flex items-center gap-3">
                  <div
                    className={`w-11 h-11 rounded-[2px] overflow-hidden shrink-0 flex items-center justify-center border ${
                      selected
                        ? 'border-[#1F1B18]/25 bg-[#D9CEB2]'
                        : 'border-white/10 bg-[#12100E]'
                    }`}
                  >
                    {!thumbBroken && item.image ? (
                      <img
                        src={item.image}
                        alt={item.title}
                        onError={() => markImageBroken(item.image)}
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <FileText
                        className={`w-4 h-4 ${selected ? 'text-[#5C5346]' : 'text-[#A39B8F]'}`}
                      />
                    )}
                  </div>

                  <div className="min-w-0 flex-1">
                    <div
                      className={`text-xs font-semibold leading-snug line-clamp-1 ${
                        selected ? 'text-[#1F1B18]' : 'text-[#EAE4D9]'
                      }`}
                    >
                      {item.title}
                    </div>
                    <div
                      className={`text-[11px] truncate mt-0.5 ${
                        selected ? 'text-[#52493F]' : 'text-[#A39B8F]'
                      }`}
                    >
                      {item.subtitle}
                    </div>
                    {item.uvSecret && (
                      <div
                        className={`text-[10px] font-mono-terminal mt-1 flex items-center gap-1 ${
                          uvFound
                            ? selected
                              ? 'text-[#3F5C42] font-semibold'
                              : 'text-[#88A88A]'
                            : selected
                            ? 'text-[#7F1D1D] font-semibold'
                            : 'text-[#B8935A]'
                        }`}
                      >
                        {uvFound ? (
                          <>
                            <CheckCircle2 className="w-3 h-3 shrink-0" />
                            <span>UV Trace Logged</span>
                          </>
                        ) : (
                          <span>• UV Reactive Surface</span>
                        )}
                      </div>
                    )}
                  </div>
                </div>
              </button>
            );
          })}
        </div>
      </aside>

      {/* Main Inspection Mat & Aged-Paper Lab Report */}
      <div className="flex-1 relative p-6 overflow-y-auto flex flex-col gap-5 min-w-0">
        {activeItem && (
          <>
            {/* Top Desk Strip */}
            <div className="flex flex-wrap items-end justify-between gap-4 pb-3 border-b border-white/10">
              <div className="min-w-0">
                <div className="text-[10px] font-mono-terminal uppercase tracking-[0.26em] text-[#B8935A]">
                  EXH-{String(activeIndex + 1).padStart(2, '0')} ·{' '}
                  {CATEGORY_LABELS[activeItem.category] ?? activeItem.category} · Act{' '}
                  {activeItem.actFound}
                </div>
                <h3 className="text-2xl font-serif-noir font-semibold text-[#EAE4D9] mt-1">
                  {activeItem.title}
                </h3>
              </div>

              <div className="flex flex-wrap items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={handleToggleLoupe}
                  className={`flex items-center gap-2 px-3.5 py-2 rounded-sm text-xs font-medium border transition cursor-pointer ${
                    loupeActive
                      ? 'bg-[#241E16] border-[#B8935A]/70 text-[#EAE4D9]'
                      : 'bg-[#1C1D21] hover:bg-[#25272C] border-white/12 text-[#EAE4D9]'
                  }`}
                  title="Toggle 2.4× optical magnifying loupe (or click exhibit photo)"
                >
                  <Search
                    className={`w-3.5 h-3.5 ${loupeActive ? 'text-[#B8935A]' : 'text-[#A39B8F]'}`}
                  />
                  {loupeActive ? 'Loupe 2.4×: On' : 'Magnifying Loupe'}
                </button>

                <button
                  type="button"
                  onClick={() => {
                    audioEngine.playSfx('click');
                    setLightboxZoomed(false);
                    setLightboxOpen(true);
                  }}
                  className="flex items-center gap-2 px-3.5 py-2 rounded-sm text-xs font-medium border bg-[#1C1D21] hover:bg-[#25272C] border-white/12 text-[#EAE4D9] transition cursor-pointer"
                  title="Inspect exhibit fullscreen"
                >
                  <Maximize2 className="w-3.5 h-3.5 text-[#B8935A]" />
                  Fullscreen
                </button>

                <button
                  type="button"
                  onClick={handleToggleUv}
                  className={`flex items-center gap-2 px-4 py-2 rounded-sm text-xs font-medium border transition cursor-pointer ${
                    uvActive
                      ? 'bg-[#221F2D] border-[#8A7DB0]/65 text-[#E5E0F2]'
                      : 'bg-[#1C1D21] hover:bg-[#25272C] border-white/12 text-[#EAE4D9]'
                  }`}
                >
                  <Flashlight
                    className={`w-3.5 h-3.5 ${uvActive ? 'text-[#B4A7D6]' : 'text-[#A39B8F]'}`}
                  />
                  {uvActive ? '365nm UV Torch: On' : '365nm UV Torch'}
                </button>
              </div>
            </div>

            <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
              {/* Left 7 cols: Dark Archival Felt Mat with Mounted Evidence Photo */}
              <div className="xl:col-span-7 space-y-2.5">
                <div className="p-3.5 rounded-sm bg-[#111214] border border-white/10 shadow-[0_18px_48px_rgba(0,0,0,0.65)]">
                  <div
                    onPointerMove={handleMatPointerMove}
                    onPointerEnter={handleMatPointerMove}
                    onPointerLeave={() => setCursorPos((prev) => ({ ...prev, inside: false }))}
                    onClick={() => {
                      if (!uvActive && !activeImageBroken) {
                        handleToggleLoupe();
                      }
                    }}
                    className={`relative w-full aspect-[4/3] min-h-[300px] overflow-hidden border select-none bg-[#0B0C0E] transition-colors duration-300 ${
                      uvActive
                        ? 'border-[#574D73] cursor-crosshair'
                        : loupeActive
                          ? 'border-[#B8935A]/65 cursor-zoom-out'
                          : 'border-[#EAE4D9]/15 cursor-zoom-in'
                    }`}
                  >
                    {/* Archival Photo Mounting Corners */}
                    <span className="pointer-events-none absolute top-2 left-2 w-4 h-4 border-t-2 border-l-2 border-[#D9CEB2]/45 z-20" />
                    <span className="pointer-events-none absolute top-2 right-2 w-4 h-4 border-t-2 border-r-2 border-[#D9CEB2]/45 z-20" />
                    <span className="pointer-events-none absolute bottom-2 left-2 w-4 h-4 border-b-2 border-l-2 border-[#D9CEB2]/45 z-20" />
                    <span className="pointer-events-none absolute bottom-2 right-2 w-4 h-4 border-b-2 border-r-2 border-[#D9CEB2]/45 z-20" />

                    {/* Evidence Photograph */}
                    {!activeImageBroken && activeItem.image ? (
                      <img
                        src={activeItem.image}
                        alt={activeItem.title}
                        draggable={false}
                        onError={() => markImageBroken(activeItem.image)}
                        className={`w-full h-full object-cover transition-all duration-500 ${
                          uvActive
                            ? 'brightness-[0.68] contrast-[1.18] saturate-[0.65]'
                            : 'brightness-[0.95] contrast-[1.03]'
                        }`}
                      />
                    ) : (
                      <div className="w-full h-full flex flex-col items-center justify-center p-8 text-center bg-[#141518]">
                        <ImageOff className="w-8 h-8 text-[#6E685F] mb-3" />
                        <div className="text-[10px] font-mono-terminal uppercase tracking-[0.24em] text-[#B8935A]">
                          {CATEGORY_LABELS[activeItem.category] ?? 'Exhibit'}
                        </div>
                        <div className="text-base font-serif-noir font-semibold text-[#EAE4D9] mt-1 max-w-sm">
                          {activeItem.title}
                        </div>
                      </div>
                    )}

                    {/* Antique-Brass Optical Magnifying Loupe Lens (2.4× close inspection, zero neon) */}
                    {loupeActive && !uvActive && cursorPos.inside && !activeImageBroken && activeItem.image && (
                      <div
                        aria-hidden="true"
                        className="pointer-events-none absolute z-30 -translate-x-1/2 -translate-y-1/2 w-[172px] h-[172px] rounded-full border-[3px] border-[#9A7843] shadow-[0_18px_38px_rgba(0,0,0,0.84),inset_0_0_18px_rgba(0,0,0,0.52)] overflow-hidden"
                        style={{
                          left: `${cursorPos.x}%`,
                          top: `${cursorPos.y}%`,
                          backgroundImage: `url("${activeItem.image}")`,
                          backgroundRepeat: 'no-repeat',
                          backgroundSize: '240% 240%',
                          backgroundPosition: `${cursorPos.x}% ${cursorPos.y}%`,
                        }}
                      >
                        {/* Subtle optical glass curvature reflection & inner dark bezel */}
                        <div
                          className="absolute inset-0 rounded-full ring-1 ring-inset ring-[#0B0C0E]/75"
                          style={{
                            background:
                              'radial-gradient(circle at 30% 24%, rgba(255, 250, 240, 0.16) 0%, transparent 48%, rgba(0, 0, 0, 0.24) 100%)',
                          }}
                        />
                        {/* Minimal optical crosshair ticks */}
                        <span className="absolute top-1.5 left-1/2 -translate-x-1/2 w-px h-2 bg-[#EAE4D9]/35" />
                        <span className="absolute bottom-5 left-1/2 -translate-x-1/2 w-px h-1.5 bg-[#EAE4D9]/30" />
                        <span className="absolute left-1.5 top-1/2 -translate-y-1/2 h-px w-2 bg-[#EAE4D9]/35" />
                        <span className="absolute right-1.5 top-1/2 -translate-y-1/2 h-px w-2 bg-[#EAE4D9]/35" />
                        {/* Engraved Magnification Stamp */}
                        <span className="absolute bottom-1.5 left-1/2 -translate-x-1/2 px-1.5 py-[1px] rounded-[2px] bg-[#0B0C0E]/80 font-mono-terminal text-[8.5px] tracking-[0.16em] text-[#B8935A]">
                          2.4×
                        </span>
                      </div>
                    )}

                    {/* Physical 365nm Dark-Violet Forensic Torch Beam (ONLY illuminates the photo) */}
                    {uvActive && (
                      <>
                        <div
                          className="absolute inset-0 pointer-events-none transition-opacity duration-200"
                          style={{
                            background: cursorPos.inside
                              ? `radial-gradient(circle 135px at ${cursorPos.x}% ${cursorPos.y}%, rgba(124, 102, 186, 0.24) 0%, rgba(58, 44, 102, 0.34) 44%, rgba(12, 10, 22, 0.72) 72%, rgba(7, 7, 12, 0.88) 100%)`
                              : 'radial-gradient(circle 150px at 50% 50%, rgba(110, 92, 168, 0.2) 0%, rgba(40, 32, 72, 0.34) 48%, rgba(7, 7, 12, 0.85) 100%)',
                          }}
                        />
                        {cursorPos.inside && (
                          <div
                            className="absolute pointer-events-none -translate-x-1/2 -translate-y-1/2 w-24 h-24 rounded-full border border-[#C6BBE6]/25"
                            style={{ left: `${cursorPos.x}%`, top: `${cursorPos.y}%` }}
                          />
                        )}
                      </>
                    )}

                    {/* Hidden UV Ink Hotspot (Restrained pale-lavender fluorescence ONLY under torch) */}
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
                              ? { opacity: 1, scale: 1.03 }
                              : isHotspotDiscovered || isUvLogged
                              ? { opacity: 0.72, scale: 1 }
                              : { opacity: 0.22, scale: 0.96 }
                          }
                          transition={{ duration: 0.25 }}
                          className="relative flex flex-col items-center"
                        >
                          <span
                            className={`w-14 h-14 rounded-full border flex items-center justify-center transition-colors duration-200 ${
                              isHotspotLit
                                ? 'border-[#DCD6F2]/85 bg-[#4A3C72]/35'
                                : 'border-[#A79BC9]/50 bg-[#2C2444]/25'
                            }`}
                          >
                            <Crosshair className="w-4 h-4 text-[#E6E2F5]" />
                          </span>

                          {(isHotspotLit || isHotspotDiscovered || isUvLogged) && (
                            <motion.div
                              initial={{ opacity: 0, y: 3 }}
                              animate={{ opacity: 1, y: 0 }}
                              className="mt-1.5 px-2.5 py-0.5 rounded-[2px] bg-[#161321]/92 border border-[#A79BC9]/55 whitespace-nowrap font-mono-terminal text-[10px] tracking-[0.14em] uppercase text-[#E6E2F5]"
                            >
                              {hotspot.label}
                            </motion.div>
                          )}
                        </motion.div>
                      </button>
                    )}

                    {/* Quiet Top-Left Archival Status Strip */}
                    <div className="absolute top-3.5 left-4 z-20 flex items-center gap-2 pointer-events-none">
                      <span className="px-2 py-0.5 bg-[#0B0C0E]/82 border border-white/12 text-[10px] font-mono-terminal uppercase tracking-wider text-[#EAE4D9]">
                        {uvActive
                          ? '365nm UV Lamp'
                          : loupeActive
                            ? 'Optical Loupe · 2.4×'
                            : 'Archival Mat · Click to Loupe'}
                      </span>
                      {uvActive && hotspot && (
                        <span className="px-2 py-0.5 bg-[#151320]/88 border border-[#8A7DB0]/40 text-[10px] font-mono-terminal uppercase tracking-wider text-[#DCD6F2]">
                          {isHotspotLit
                            ? 'Trace Illuminated'
                            : cursorPos.inside
                            ? `Trace Signal ${uvProximityPct}%`
                            : 'Sweep Photo'}
                        </span>
                      )}
                      {loupeActive && !uvActive && !cursorPos.inside && (
                        <span className="px-2 py-0.5 bg-[#191511]/90 border border-[#B8935A]/45 text-[10px] font-mono-terminal uppercase tracking-wider text-[#D9CEB2]">
                          Sweep Photo
                        </span>
                      )}
                    </div>

                    {/* Top-Right Magnify Button */}
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        audioEngine.playSfx('click');
                        setLightboxZoomed(false);
                        setLightboxOpen(true);
                      }}
                      className="absolute top-3.5 right-4 z-20 p-1.5 bg-[#0B0C0E]/82 hover:bg-[#1C1D21] border border-white/15 text-[#EAE4D9] transition cursor-pointer"
                      title="Open fullscreen lightbox zoom"
                      aria-label="Open fullscreen lightbox zoom"
                    >
                      <ZoomIn className="w-3.5 h-3.5" />
                    </button>
                  </div>

                  {/* Archival Reference Footer Strip */}
                  <div className="mt-2.5 px-1 flex items-center justify-between gap-3 text-[11px] font-mono-terminal text-[#A39B8F]">
                    <span className="truncate">{activeItem.subtitle}</span>
                    <span className="shrink-0 text-[#6E685F]">
                      REF #{activeItem.id.replace('ev_', '').toUpperCase()}
                    </span>
                  </div>
                </div>
              </div>

              {/* Right 5 cols: Aged-Paper Lab Report & Case Note */}
              <div className="xl:col-span-5">
                <div className="rounded-[2px] bg-[#E6DEC8] text-[#1F1B18] border border-[#C6B797] shadow-[0_18px_40px_rgba(0,0,0,0.58)] p-6 space-y-4">
                  {/* Paper Header Stamp */}
                  <div className="pb-3 border-b-2 border-double border-[#1F1B18]/25 flex items-start justify-between gap-3">
                    <div>
                      <div className="text-[10px] font-mono-terminal uppercase tracking-[0.22em] text-[#5C5346]">
                        Riverstone Forensics · Case Note
                      </div>
                      <h4 className="font-serif-noir text-lg font-bold text-[#1F1B18] mt-0.5 leading-snug">
                        {activeItem.title}
                      </h4>
                    </div>
                    <span className="px-2 py-0.5 border border-[#7F1D1D]/60 text-[10px] font-mono-terminal font-bold uppercase tracking-widest text-[#7F1D1D] shrink-0">
                      EXH-{String(activeIndex + 1).padStart(2, '0')}
                    </span>
                  </div>

                  {/* Case Summary */}
                  <p className="text-[13px] text-[#26211D] leading-relaxed font-serif-noir">
                    {activeItem.summary}
                  </p>

                  {/* Observed Lab Findings */}
                  <div className="pt-3 border-t border-[#1F1B18]/15 space-y-2">
                    <div className="text-[10px] font-mono-terminal uppercase tracking-[0.2em] text-[#5C5346]">
                      Logged Observations
                    </div>
                    <ul className="space-y-2">
                      {activeItem.details.map((detail, idx) => (
                        <li
                          key={idx}
                          className="text-xs text-[#2B2520] leading-relaxed flex items-start gap-2"
                        >
                          <span className="font-mono-terminal text-[#7F1D1D] font-bold mt-px">
                            —
                          </span>
                          <span>{detail}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  {/* UV Trace Addendum Section (Stamped on Paper) */}
                  <div className="pt-3.5 border-t border-dashed border-[#1F1B18]/25 space-y-2">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[10px] font-mono-terminal font-bold uppercase tracking-[0.2em] text-[#3B324D]">
                        365nm UV Examination
                      </span>
                      {activeItem.uvSecret && isUvLogged && (
                        <span className="text-[10px] font-mono-terminal font-bold uppercase tracking-wider text-[#2F5233] flex items-center gap-1">
                          <CheckCircle2 className="w-3.5 h-3.5" />
                          Logged
                        </span>
                      )}
                    </div>

                    {activeItem.uvSecret ? (
                      uvActive || isUvLogged ? (
                        <div className="p-3 bg-[#DCD3BC] border border-[#1F1B18]/18 space-y-2">
                          <p className="text-xs font-mono-terminal text-[#231C35] leading-relaxed">
                            {activeItem.uvSecret}
                          </p>
                          {hotspot && (
                            <div className="pt-1.5 border-t border-[#1F1B18]/12 flex items-center justify-between text-[10px] font-mono-terminal text-[#52493F]">
                              <span>MARK: {hotspot.label}</span>
                              {!uvActive && (
                                <button
                                  type="button"
                                  onClick={handleToggleUv}
                                  className="text-[#7F1D1D] hover:underline underline-offset-2 font-semibold cursor-pointer"
                                >
                                  Illuminate Photo
                                </button>
                              )}
                            </div>
                          )}
                        </div>
                      ) : (
                        <p className="text-xs text-[#52493F] italic leading-relaxed">
                          Fluorescent residue suspected. Switch on the 365nm UV Torch above and
                          sweep the photograph to expose hidden trace ink.
                        </p>
                      )
                    ) : (
                      <p className="text-xs text-[#6B6153] italic">
                        No ultraviolet trace residue detected on this exhibit.
                      </p>
                    )}
                  </div>

                  {/* Clean Brass / Ink Log Action */}
                  <div className="pt-3 border-t border-[#1F1B18]/15 flex items-center justify-between gap-3">
                    <span className="text-[10px] font-mono-terminal uppercase tracking-wider text-[#6B6153]">
                      {isReviewed || isUvLogged ? 'Filed in Case Record' : 'Pending Analyst Sign-off'}
                    </span>
                    <button
                      type="button"
                      onClick={handleMarkAnalyzed}
                      className={`flex items-center gap-1.5 px-3.5 py-2 rounded-[2px] text-xs font-mono-terminal uppercase tracking-wider border transition cursor-pointer ${
                        isReviewed || isUvLogged
                          ? 'bg-[#D9CEB2] border-[#1F1B18]/30 text-[#2F5233]'
                          : 'bg-[#1F1B18] hover:bg-[#312B26] border-[#1F1B18] text-[#EAE4D9]'
                      }`}
                    >
                      <Stamp className="w-3.5 h-3.5" />
                      {isReviewed || isUvLogged ? 'Analyzed ✓' : 'Mark Analyzed'}
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </>
        )}
      </div>

      {/* Fullscreen Archival Lightbox Modal */}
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
            className="fixed inset-0 z-50 bg-[#0B0C0E]/95 backdrop-blur-sm flex flex-col p-6"
          >
            <div
              onClick={(e) => e.stopPropagation()}
              className="flex items-center justify-between gap-4 pb-4 border-b border-white/10 shrink-0"
            >
              <div>
                <div className="text-[10px] font-mono-terminal uppercase tracking-[0.26em] text-[#B8935A]">
                  Archival Inspection · EXH-{String(activeIndex + 1).padStart(2, '0')} · Act{' '}
                  {activeItem.actFound}
                </div>
                <h4 className="text-lg font-serif-noir font-semibold text-[#EAE4D9] mt-0.5">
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
                  className="flex items-center gap-1.5 px-3 py-1.5 rounded-sm bg-[#1C1D21] hover:bg-[#25272C] border border-white/12 text-xs text-[#EAE4D9] cursor-pointer transition"
                >
                  {lightboxZoomed ? (
                    <>
                      <ZoomOut className="w-3.5 h-3.5 text-[#B8935A]" />
                      Fit 100%
                    </>
                  ) : (
                    <>
                      <ZoomIn className="w-3.5 h-3.5 text-[#B8935A]" />
                      Magnify 1.6×
                    </>
                  )}
                </button>

                <button
                  type="button"
                  onClick={handleToggleUv}
                  className={`flex items-center gap-1.5 px-3 py-1.5 rounded-sm border text-xs cursor-pointer transition ${
                    uvActive
                      ? 'bg-[#221F2D] border-[#8A7DB0]/65 text-[#E5E0F2]'
                      : 'bg-[#1C1D21] hover:bg-[#25272C] border-white/12 text-[#EAE4D9]'
                  }`}
                >
                  <Flashlight className="w-3.5 h-3.5" />
                  {uvActive ? 'UV: On' : 'UV: Off'}
                </button>

                <button
                  type="button"
                  onClick={() => {
                    audioEngine.playSfx('click');
                    setLightboxOpen(false);
                    setLightboxZoomed(false);
                  }}
                  className="p-2 rounded-sm bg-[#1C1D21] hover:bg-[#2B2020] border border-white/12 text-[#A39B8F] hover:text-[#EAE4D9] cursor-pointer transition"
                  aria-label="Close fullscreen lightbox"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>

            <div
              onClick={(e) => e.stopPropagation()}
              className="flex-1 min-h-0 flex items-center justify-center overflow-auto py-5"
            >
              <motion.div
                initial={{ scale: 0.97, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                exit={{ scale: 0.97, opacity: 0 }}
                className="relative overflow-hidden border border-white/15 bg-[#0B0C0E] shadow-[0_28px_80px_rgba(0,0,0,0.85)] max-w-5xl max-h-full flex items-center justify-center"
              >
                {!activeImageBroken && activeItem.image ? (
                  <img
                    src={activeItem.image}
                    alt={activeItem.title}
                    onError={() => markImageBroken(activeItem.image)}
                    onClick={() => setLightboxZoomed((z) => !z)}
                    className={`max-h-[72vh] w-auto object-contain transition-transform duration-300 ${
                      lightboxZoomed ? 'scale-150 cursor-zoom-out' : 'scale-100 cursor-zoom-in'
                    } ${uvActive ? 'brightness-[0.72] contrast-[1.18] saturate-[0.65]' : ''}`}
                  />
                ) : (
                  <div className="w-[640px] h-[420px] flex flex-col items-center justify-center text-center p-8">
                    <ImageOff className="w-10 h-10 text-[#6E685F] mb-3" />
                    <div className="text-lg font-serif-noir text-[#EAE4D9]">{activeItem.title}</div>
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
                    <div className="w-14 h-14 rounded-full border border-[#DCD6F2]/80 bg-[#4A3C72]/35 flex items-center justify-center">
                      <Crosshair className="w-4 h-4 text-[#E6E2F5]" />
                    </div>
                    <div className="mt-1.5 px-2.5 py-0.5 bg-[#161321]/92 border border-[#A79BC9]/55 text-[#E6E2F5] font-mono-terminal text-[10px] tracking-widest uppercase">
                      {activeItem.uvHotspot.label}
                    </div>
                  </div>
                )}
              </motion.div>
            </div>

            <div
              onClick={(e) => e.stopPropagation()}
              className="pt-3 border-t border-white/10 flex flex-wrap items-center justify-between gap-3 text-xs text-[#A39B8F] shrink-0"
            >
              <p className="max-w-3xl leading-relaxed">{activeItem.summary}</p>
              {uvActive && activeItem.uvSecret && (
                <span className="font-mono-terminal text-[11px] text-[#DCD6F2] bg-[#1A1726] border border-[#8A7DB0]/40 px-3 py-1.5">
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
