import React, { useEffect, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  CheckCircle2,
  AlertCircle,
  Move,
  Link2,
  RotateCcw,
  FileText,
  ChevronDown,
  ChevronUp,
} from 'lucide-react';
import { BOARD_CONNECTIONS, EVIDENCE_ITEMS } from '../data/evidenceData';
import { useGameStore } from '../engine/store';
import { audioEngine } from '../engine/audioEngine';

const CARD_TILTS = [-2.0, 1.6, -1.4, 1.9, -1.6, 1.8, -1.7, 1.3, -1.6];
const CARD_HALF_HEIGHT = 61; // Pushpin head center distance above card center

interface DragState {
  id: string;
  pointerId: number;
  startClientX: number;
  startClientY: number;
  startPosX: number;
  startPosY: number;
  moved: boolean;
}

export const SuspectBoard: React.FC = () => {
  const {
    unlockedEvidence,
    solvedConnections,
    tryBoardConnection,
    boardPositions,
    setBoardPosition,
  } = useGameStore();

  const boardRef = useRef<HTMLDivElement | null>(null);
  const dragRef = useRef<DragState | null>(null);

  const [boardSize, setBoardSize] = useState<{ width: number; height: number }>({
    width: 960,
    height: 540,
  });
  const [selectedFirst, setSelectedFirst] = useState<string | null>(null);
  const [draggingId, setDraggingId] = useState<string | null>(null);
  const [cursorPx, setCursorPx] = useState<{ x: number; y: number } | null>(null);
  const [recentSolvedId, setRecentSolvedId] = useState<string | null>(null);
  const [stampBanner, setStampBanner] = useState<{
    id: string;
    title: string;
    detail: string;
  } | null>(null);
  const [brokenImages, setBrokenImages] = useState<Record<string, boolean>>({});
  const [trayExpanded, setTrayExpanded] = useState(true);
  const [feedback, setFeedback] = useState<{ ok: boolean; title: string; text: string } | null>(
    null
  );

  const pinnedItems = EVIDENCE_ITEMS.filter((e) => unlockedEvidence.includes(e.id));

  // Auto-dismiss the rubber-stamp deduction banner after 3.6s
  useEffect(() => {
    if (!stampBanner) return;
    const timer = window.setTimeout(() => setStampBanner(null), 3600);
    return () => window.clearTimeout(timer);
  }, [stampBanner]);

  // Measure corkboard pixel dimensions so SVG Bezier twine anchors accurately to pushpins
  useEffect(() => {
    const el = boardRef.current;
    if (!el) return;
    const updateSize = () => {
      const rect = el.getBoundingClientRect();
      if (rect.width > 0 && rect.height > 0) {
        setBoardSize({ width: rect.width, height: rect.height });
      }
    };
    updateSize();
    const ro = new ResizeObserver(updateSize);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  // Capture-phase Escape cancels active twine selection before App returns to desk_hub
  useEffect(() => {
    if (!selectedFirst) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        e.stopPropagation();
        audioEngine.playSfx('click');
        setSelectedFirst(null);
        setCursorPx(null);
      }
    };
    window.addEventListener('keydown', onKeyDown, { capture: true });
    return () => window.removeEventListener('keydown', onKeyDown, { capture: true });
  }, [selectedFirst]);

  const getItemPos = (evidenceId: string): { x: number; y: number } => {
    const stored = boardPositions[evidenceId];
    if (stored) return stored;
    const found = EVIDENCE_ITEMS.find((e) => e.id === evidenceId);
    return found ? found.pinPosition : { x: 50, y: 50 };
  };

  const getItemTilt = (evidenceId: string): number => {
    if (draggingId === evidenceId) return 0;
    const idx = EVIDENCE_ITEMS.findIndex((e) => e.id === evidenceId);
    return CARD_TILTS[(idx >= 0 ? idx : 0) % CARD_TILTS.length];
  };

  const getPinPixel = (evidenceId: string): { x: number; y: number } => {
    const pos = getItemPos(evidenceId);
    const centerX = (pos.x / 100) * boardSize.width;
    const centerY = (pos.y / 100) * boardSize.height;
    const tiltRad = (getItemTilt(evidenceId) * Math.PI) / 180;
    return {
      x: centerX + Math.sin(tiltRad) * CARD_HALF_HEIGHT,
      y: centerY - Math.cos(tiltRad) * CARD_HALF_HEIGHT,
    };
  };

  const buildSagBezierPath = (
    p1: { x: number; y: number },
    p2: { x: number; y: number },
    elastic = false
  ) => {
    const dist = Math.hypot(p2.x - p1.x, p2.y - p1.y);
    const mx = (p1.x + p2.x) / 2;
    const my = (p1.y + p2.y) / 2;
    const sag = elastic
      ? Math.min(32, Math.max(8, dist * 0.1))
      : Math.min(52, Math.max(18, dist * 0.15));
    return `M ${p1.x.toFixed(1)} ${p1.y.toFixed(1)} Q ${mx.toFixed(1)} ${(my + sag).toFixed(
      1
    )} ${p2.x.toFixed(1)} ${p2.y.toFixed(1)}`;
  };

  const handleCardClick = (evidenceId: string, clientX?: number, clientY?: number) => {
    if (!selectedFirst) {
      audioEngine.playSfx('pin');
      setSelectedFirst(evidenceId);
      setFeedback(null);
      if (boardRef.current && clientX !== undefined && clientY !== undefined) {
        const rect = boardRef.current.getBoundingClientRect();
        setCursorPx({ x: clientX - rect.left, y: clientY - rect.top });
      }
      return;
    }
    if (selectedFirst === evidenceId) {
      audioEngine.playSfx('pin');
      setSelectedFirst(null);
      setCursorPx(null);
      return;
    }

    const result = tryBoardConnection(selectedFirst, evidenceId);
    setFeedback(result);
    if (result.ok) {
      audioEngine.playSfx('twine');
      const matched = BOARD_CONNECTIONS.find(
        (c) =>
          (c.fromId === selectedFirst && c.toId === evidenceId) ||
          (c.fromId === evidenceId && c.toId === selectedFirst)
      );
      if (matched) {
        setRecentSolvedId(matched.id);
        setStampBanner({
          id: matched.id,
          title: matched.deductionTitle,
          detail: matched.deductionText,
        });
      }
      setTrayExpanded(true);
    } else {
      audioEngine.playSfx('twine');
    }
    setSelectedFirst(null);
    setCursorPx(null);
  };

  const handleCardPointerDown = (e: React.PointerEvent<HTMLDivElement>, evidenceId: string) => {
    if (e.button !== 0) return;
    e.stopPropagation();
    const pos = getItemPos(evidenceId);
    dragRef.current = {
      id: evidenceId,
      pointerId: e.pointerId,
      startClientX: e.clientX,
      startClientY: e.clientY,
      startPosX: pos.x,
      startPosY: pos.y,
      moved: false,
    };
    try {
      e.currentTarget.setPointerCapture(e.pointerId);
    } catch {
      // ignore if capture not supported
    }
  };

  const handleCardPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const drag = dragRef.current;
    if (!drag || drag.pointerId !== e.pointerId) return;
    const dx = e.clientX - drag.startClientX;
    const dy = e.clientY - drag.startClientY;
    const dist = Math.hypot(dx, dy);

    if (!drag.moved && dist >= 6) {
      drag.moved = true;
      audioEngine.playSfx('pin');
      setDraggingId(drag.id);
    }

    if (drag.moved && boardRef.current) {
      const rect = boardRef.current.getBoundingClientRect();
      if (rect.width > 0 && rect.height > 0) {
        const nextX = Math.max(9, Math.min(91, drag.startPosX + (dx / rect.width) * 100));
        const nextY = Math.max(16, Math.min(84, drag.startPosY + (dy / rect.height) * 100));
        setBoardPosition(drag.id, { x: nextX, y: nextY });
      }
    }
  };

  const handleCardPointerUp = (e: React.PointerEvent<HTMLDivElement>, evidenceId: string) => {
    const drag = dragRef.current;
    if (!drag || drag.pointerId !== e.pointerId) return;
    const wasMoved = drag.moved;
    dragRef.current = null;
    setDraggingId(null);
    try {
      if (e.currentTarget.hasPointerCapture(e.pointerId)) {
        e.currentTarget.releasePointerCapture(e.pointerId);
      }
    } catch {
      // ignore
    }

    if (wasMoved) {
      audioEngine.playSfx('pin');
    } else {
      handleCardClick(evidenceId, e.clientX, e.clientY);
    }
  };

  const handleCardPointerCancel = () => {
    dragRef.current = null;
    setDraggingId(null);
  };

  const handleBoardPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!selectedFirst || !boardRef.current) return;
    const rect = boardRef.current.getBoundingClientRect();
    setCursorPx({
      x: Math.max(0, Math.min(rect.width, e.clientX - rect.left)),
      y: Math.max(0, Math.min(rect.height, e.clientY - rect.top)),
    });
  };

  const handleResetLayout = () => {
    audioEngine.playSfx('pin');
    for (const item of EVIDENCE_ITEMS) {
      setBoardPosition(item.id, { ...item.pinPosition });
    }
  };

  const solvedConnectionObjects = BOARD_CONNECTIONS.filter((c) =>
    solvedConnections.includes(c.id)
  );
  const selectedPinCoords = selectedFirst ? getPinPixel(selectedFirst) : null;

  return (
    <div className="w-full h-full flex flex-col min-h-0 overflow-hidden bg-[#15110E] text-[#EAE4D9]">
      {/* Dedicated Non-Overlapping Corkboard Header Strip */}
      <header className="shrink-0 px-4 py-2 bg-[#141210] border-b border-white/10 flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-x-3 gap-y-0.5 min-w-0">
          <div className="flex items-center gap-2 text-[10px] font-mono-terminal uppercase tracking-[0.22em] text-[#B8935A] shrink-0">
            <span>Riverstone Case Board</span>
            <span className="text-[#6E685F]">·</span>
            <span className="text-[#A39B8F]">
              {solvedConnections.length}/{BOARD_CONNECTIONS.length} Threads Linked
            </span>
          </div>
          <span className="hidden md:inline text-white/15">|</span>
          <div className="text-xs text-[#EAE4D9] flex items-center gap-1.5 truncate">
            {selectedFirst ? (
              <>
                <Link2 className="w-3.5 h-3.5 text-[#9B2C2C] shrink-0" />
                <span>
                  Select a second Polaroid to tie the twine — or click empty cork to release.
                </span>
              </>
            ) : (
              <>
                <Move className="w-3.5 h-3.5 text-[#B8935A] shrink-0" />
                <span>
                  Click two pinned exhibits to test a link, or drag prints to arrange the board.
                </span>
              </>
            )}
          </div>
        </div>

        <button
          type="button"
          onClick={handleResetLayout}
          className="px-2.5 py-1 rounded-[2px] bg-[#1C1D21] hover:bg-[#23252A] border border-white/12 text-[11px] font-mono-terminal text-[#A39B8F] hover:text-[#EAE4D9] flex items-center gap-1.5 transition cursor-pointer shrink-0"
          title="Reset Polaroid layout"
        >
          <RotateCcw className="w-3 h-3" />
          Reset Pins
        </button>
      </header>

      {/* Framed Physical Corkboard Surface */}
      <div className="flex-1 min-h-0 p-2 flex flex-col">
        <div
          ref={boardRef}
          onPointerMove={handleBoardPointerMove}
          onClick={() => {
            if (selectedFirst) {
              setSelectedFirst(null);
              setCursorPx(null);
            }
          }}
          className="flex-1 relative overflow-hidden select-none rounded-[2px] border-[6px] border-[#1A130D] shadow-[inset_0_0_58px_rgba(0,0,0,0.72),0_10px_28px_rgba(0,0,0,0.7)]"
          style={{
            backgroundColor: '#2A2118',
            backgroundImage:
              'radial-gradient(ellipse at 50% 34%, rgba(184, 147, 90, 0.09) 0%, rgba(31, 24, 18, 0.4) 60%, rgba(12, 9, 6, 0.72) 100%)',
          }}
        >
          {/* Photorealistic Macro Dark Corkboard Surface */}
          <img
            src="./assets/images/textures/corkboard_dark.jpg"
            alt=""
            aria-hidden="true"
            className="absolute inset-0 w-full h-full object-cover opacity-90 brightness-[0.82] contrast-[1.04] pointer-events-none select-none"
            draggable={false}
          />
          <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_50%_36%,transparent_30%,rgba(11,12,14,0.62)_100%)] pointer-events-none" />

          {/* Crisp Rubber-Stamp Confirmation Banner when a Red-String Deduction Locks In */}
          <AnimatePresence>
            {stampBanner && (
              <motion.div
                key={stampBanner.id}
                initial={{ opacity: 0, y: -12 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                transition={{ duration: 0.24, ease: 'easeOut' }}
                onClick={(e) => {
                  e.stopPropagation();
                  setStampBanner(null);
                }}
                className="absolute top-3.5 left-1/2 -translate-x-1/2 z-40 max-w-md w-[min(420px,92%)] paper-surface rounded-[2px] border border-[#1F1B18]/25 px-4 py-2.5 flex items-center justify-between gap-3 cursor-pointer"
              >
                <div className="min-w-0">
                  <div className="font-typewriter text-[9px] uppercase tracking-[0.2em] text-[#524940]">
                    Red-String Deduction Logged
                  </div>
                  <div className="font-serif-noir text-xs font-bold text-[#1F1B18] truncate mt-0.5">
                    {stampBanner.title}
                  </div>
                </div>
                <span className="stamp-slam shrink-0 px-2 py-0.5 border-2 border-[#8E2424] text-[#8E2424] font-typewriter text-[9.5px] font-bold uppercase tracking-[0.2em] rounded-[1px]">
                  Confirmed
                </span>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Inline Non-Match Note */}
          <AnimatePresence>
            {feedback && !feedback.ok && (
              <motion.div
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: 8 }}
                onClick={(e) => {
                  e.stopPropagation();
                  setFeedback(null);
                }}
                className="absolute bottom-3 left-1/2 -translate-x-1/2 z-40 max-w-lg px-4 py-2 rounded-[2px] bg-[#1C1414]/95 border border-[#9B2C2C]/65 text-xs text-[#EAE4D9] shadow-xl flex items-start gap-2.5 cursor-pointer"
              >
                <AlertCircle className="w-4 h-4 text-[#C25454] shrink-0 mt-0.5" />
                <div>
                  <span className="font-semibold text-[#EAE4D9]">{feedback.title}: </span>
                  <span className="text-[#CFC6B8]">{feedback.text}</span>
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          {/* SVG Dried-Crimson Cotton Twine Layer (Pushpin-to-Pushpin) */}
          <svg
            className="absolute inset-0 w-full h-full pointer-events-none z-20"
            viewBox={`0 0 ${boardSize.width} ${boardSize.height}`}
            preserveAspectRatio="none"
          >
            <defs>
              <filter id="twineShadow" x="-15%" y="-15%" width="130%" height="130%">
                <feDropShadow
                  dx="0"
                  dy="4"
                  stdDeviation="2.2"
                  floodColor="#000000"
                  floodOpacity="0.65"
                />
              </filter>
            </defs>

            {/* Confirmed Dried-Crimson Cotton Twine */}
            {solvedConnectionObjects.map((conn) => {
              const p1 = getPinPixel(conn.fromId);
              const p2 = getPinPixel(conn.toId);
              const pathD = buildSagBezierPath(p1, p2, false);
              return (
                <g key={conn.id}>
                  <path
                    d={pathD}
                    fill="none"
                    stroke="rgba(0, 0, 0, 0.52)"
                    strokeWidth="4.2"
                    strokeLinecap="round"
                    transform="translate(0, 3.5)"
                  />
                  <path
                    d={pathD}
                    fill="none"
                    stroke="#8E2424"
                    strokeWidth="2.8"
                    strokeLinecap="round"
                    filter="url(#twineShadow)"
                  />
                  <path
                    d={pathD}
                    fill="none"
                    stroke="#B85B5B"
                    strokeWidth="0.9"
                    strokeOpacity="0.48"
                    strokeDasharray="3 3"
                    strokeLinecap="round"
                  />
                  <circle
                    cx={p1.x}
                    cy={p1.y}
                    r="4.5"
                    fill="none"
                    stroke="#8E2424"
                    strokeWidth="1.6"
                  />
                  <circle
                    cx={p2.x}
                    cy={p2.y}
                    r="4.5"
                    fill="none"
                    stroke="#8E2424"
                    strokeWidth="1.6"
                  />
                </g>
              );
            })}

            {/* Live Elastic Cotton Twine Stretching from First Pushpin to Cursor */}
            {selectedPinCoords && cursorPx && (
              <g>
                <path
                  d={buildSagBezierPath(selectedPinCoords, cursorPx, true)}
                  fill="none"
                  stroke="rgba(0, 0, 0, 0.42)"
                  strokeWidth="3.5"
                  strokeLinecap="round"
                  transform="translate(0, 3)"
                />
                <path
                  d={buildSagBezierPath(selectedPinCoords, cursorPx, true)}
                  fill="none"
                  stroke="#9B2C2C"
                  strokeWidth="2.4"
                  strokeDasharray="6 4"
                  strokeLinecap="round"
                />
                <circle
                  cx={cursorPx.x}
                  cy={cursorPx.y}
                  r="4"
                  fill="#9B2C2C"
                  stroke="#EAE4D9"
                  strokeWidth="1.2"
                />
              </g>
            )}
          </svg>

          {/* Cream Matte Polaroid Prints Pinned to Cork */}
          {pinnedItems.map((item) => {
            const pos = getItemPos(item.id);
            const tilt = getItemTilt(item.id);
            const isSelected = selectedFirst === item.id;
            const isDragging = draggingId === item.id;
            const isSolved = BOARD_CONNECTIONS.some(
              (c) =>
                solvedConnections.includes(c.id) &&
                (c.fromId === item.id || c.toId === item.id)
            );
            const imgBroken = !item.image || Boolean(brokenImages[item.image]);

            return (
              <div
                key={item.id}
                style={{
                  left: `${pos.x}%`,
                  top: `${pos.y}%`,
                  zIndex: isDragging ? 40 : isSelected ? 35 : 15,
                }}
                className="absolute -translate-x-1/2 -translate-y-1/2"
              >
                <div
                  role="button"
                  tabIndex={0}
                  onClick={(e) => e.stopPropagation()}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      handleCardClick(item.id);
                    }
                  }}
                  onPointerDown={(e) => handleCardPointerDown(e, item.id)}
                  onPointerMove={handleCardPointerMove}
                  onPointerUp={(e) => handleCardPointerUp(e, item.id)}
                  onPointerCancel={handleCardPointerCancel}
                  style={{
                    transform: `rotate(${tilt}deg) scale(${isDragging ? 1.05 : isSelected ? 1.03 : 1})`,
                  }}
                  className={`relative w-[166px] h-[122px] rounded-[2px] p-1.5 pb-2 flex flex-col bg-[#EAE3D2] polaroid-sheen text-left touch-none select-none transition-[transform,box-shadow,border-color] duration-150 ${
                    isDragging
                      ? 'cursor-grabbing shadow-[0_24px_42px_rgba(0,0,0,0.84)]'
                      : 'cursor-grab hover:shadow-[0_18px_32px_rgba(0,0,0,0.78)] shadow-[0_10px_24px_rgba(0,0,0,0.7)]'
                  } ${
                    isSelected
                      ? 'ring-2 ring-[#B8935A] border border-[#B8935A]'
                      : isSolved
                      ? 'border border-[#9B2C2C]/65'
                      : 'border border-[#C9BEA6] hover:border-[#B8935A]'
                  }`}
                >
                  {/* Physical Metallic Brass / Dried-Crimson Pushpin */}
                  <div
                    className="absolute -top-[8px] left-1/2 -translate-x-1/2 z-30 pointer-events-none"
                    aria-hidden="true"
                  >
                    <span
                      className="block w-3.5 h-3.5 rounded-full shadow-[0_3px_5px_rgba(0,0,0,0.78)] border"
                      style={{
                        background: isSelected
                          ? 'radial-gradient(circle at 32% 30%, #E8D2A6 0%, #B8935A 55%, #5C4626 100%)'
                          : isSolved
                          ? 'radial-gradient(circle at 32% 30%, #C76A6A 0%, #8E2424 52%, #471111 100%)'
                          : 'radial-gradient(circle at 32% 30%, #D9C396 0%, #9A7843 58%, #47361C 100%)',
                        borderColor: isSolved ? '#B55B5B' : '#D2BA8A',
                      }}
                    />
                  </div>

                  {/* Matte Photo Window with Subtle Physical Gloss Sheen */}
                  <div className="relative w-full h-[60px] shrink-0 overflow-hidden bg-[#141518] border border-[#1F1B18]/20">
                    {!imgBroken && item.image ? (
                      <img
                        src={item.image}
                        alt={item.title}
                        draggable={false}
                        onError={() =>
                          setBrokenImages((prev) =>
                            item.image ? { ...prev, [item.image]: true } : prev
                          )
                        }
                        className="w-full h-full object-cover pointer-events-none contrast-[1.03] saturate-[0.9]"
                      />
                    ) : (
                      <div className="w-full h-full flex flex-col items-center justify-center bg-[#1C1D21] text-[#A39B8F]">
                        <FileText className="w-4 h-4" />
                        <span className="text-[8px] font-mono-terminal uppercase tracking-widest mt-0.5">
                          {item.category}
                        </span>
                      </div>
                    )}

                    {/* Subtle physical photo emulsion sheen & aged corner dust vignette */}
                    <div
                      aria-hidden="true"
                      className="absolute inset-0 pointer-events-none"
                      style={{
                        background:
                          'linear-gradient(128deg, rgba(255, 252, 244, 0.14) 0%, transparent 34%, rgba(0, 0, 0, 0.18) 100%)',
                      }}
                    />

                    <div className="absolute top-1 left-1 px-1 py-0.5 bg-[#0B0C0E]/82 text-[7.5px] font-mono-terminal uppercase tracking-wider text-[#EAE4D9]">
                      Act {item.actFound}
                    </div>
                    {isSolved && (
                      <div className="absolute top-1 right-1 px-1 py-0.5 bg-[#8E2424] text-[7.5px] font-mono-terminal uppercase tracking-wider text-[#EAE4D9]">
                        Linked
                      </div>
                    )}
                  </div>

                  {/* Polaroid Paper Chin Caption */}
                  <div className="flex-1 pt-1.5 px-0.5 flex flex-col justify-between overflow-hidden">
                    <div className="text-[10px] font-serif-noir font-bold text-[#1F1B18] leading-[1.18] break-words line-clamp-2">
                      {item.title}
                    </div>
                    <div className="text-[8px] font-mono-terminal uppercase tracking-wider text-[#63594C] truncate">
                      {item.category}
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Unobtrusive Bottom Deduction Ledger Tray */}
      <section className="shrink-0 bg-[#141210] border-t border-white/10 px-4 py-2">
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <span className="text-[10px] font-mono-terminal uppercase tracking-[0.24em] text-[#B8935A]">
              Case Deductions
            </span>
            <span className="text-[11px] font-mono-terminal text-[#A39B8F]">
              ({solvedConnections.length} of {BOARD_CONNECTIONS.length} Confirmed)
            </span>
          </div>
          <button
            type="button"
            onClick={() => {
              audioEngine.playSfx('paper');
              setTrayExpanded((v) => !v);
            }}
            className="flex items-center gap-1 text-[11px] font-mono-terminal text-[#A39B8F] hover:text-[#EAE4D9] cursor-pointer transition"
          >
            {trayExpanded ? (
              <>
                Hide Ledger <ChevronDown className="w-3.5 h-3.5" />
              </>
            ) : (
              <>
                Show Ledger <ChevronUp className="w-3.5 h-3.5" />
              </>
            )}
          </button>
        </div>

        {trayExpanded && (
          <div className="mt-2 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2">
            {BOARD_CONNECTIONS.map((conn) => {
              const solved = solvedConnections.includes(conn.id);
              const isRecent = recentSolvedId === conn.id && solved;
              return (
                <div
                  key={conn.id}
                  className={`px-3 py-2 rounded-[2px] border text-xs transition ${
                    solved
                      ? isRecent
                        ? 'bg-[#E6DEC8] border-[#8E2424] text-[#1F1B18]'
                        : 'bg-[#DFD6BE] border-[#B8A88A] text-[#1F1B18]'
                      : 'bg-[#1A1714] border-dashed border-white/10 text-[#6E685F]'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span
                      className={`text-[10px] font-mono-terminal font-bold uppercase tracking-wider truncate ${
                        solved ? 'text-[#7F1D1D]' : 'text-[#A39B8F]'
                      }`}
                    >
                      {solved ? conn.deductionTitle : `Act ${conn.act} · Unlinked Thread`}
                    </span>
                    {solved && (
                      <div className="flex items-center gap-1 shrink-0">
                        {isRecent && (
                          <span className="stamp-slam px-1 py-px border border-[#8E2424] text-[8px] font-typewriter font-bold uppercase tracking-wider text-[#8E2424]">
                            New
                          </span>
                        )}
                        <CheckCircle2 className="w-3.5 h-3.5 text-[#2F5233]" />
                      </div>
                    )}
                  </div>
                  <p
                    className={`mt-0.5 text-[10.5px] leading-snug line-clamp-2 ${
                      solved ? 'text-[#2B2520]' : 'text-[#6E685F]'
                    }`}
                  >
                    {solved
                      ? conn.deductionText
                      : 'Connect the matching pair of pinned exhibits on the board above.'}
                  </p>
                </div>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
};
