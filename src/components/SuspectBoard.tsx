import React, { useEffect, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import {
  CheckCircle2,
  AlertCircle,
  Move,
  Link2,
  RotateCcw,
  FileText,
} from 'lucide-react';
import { BOARD_CONNECTIONS, EVIDENCE_ITEMS } from '../data/evidenceData';
import { useGameStore } from '../engine/store';
import { audioEngine } from '../engine/audioEngine';

const CARD_TILTS = [-2.4, 1.9, -1.6, 2.3, -1.8, 2.1, -2.1, 1.5, -1.9];
const CARD_HALF_HEIGHT = 76; // Pushpin head center distance above card center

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
    width: 820,
    height: 620,
  });
  const [selectedFirst, setSelectedFirst] = useState<string | null>(null);
  const [draggingId, setDraggingId] = useState<string | null>(null);
  const [cursorPx, setCursorPx] = useState<{ x: number; y: number } | null>(null);
  const [recentSolvedId, setRecentSolvedId] = useState<string | null>(null);
  const [brokenImages, setBrokenImages] = useState<Record<string, boolean>>({});
  const [feedback, setFeedback] = useState<{ ok: boolean; title: string; text: string } | null>(
    null
  );

  const pinnedItems = EVIDENCE_ITEMS.filter((e) => unlockedEvidence.includes(e.id));

  // Measure corkboard pixel dimensions so SVG Bezier strings anchor accurately to pushpins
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

  // Allow Escape to cancel active red-string selection
  useEffect(() => {
    if (!selectedFirst) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setSelectedFirst(null);
        setCursorPx(null);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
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
      ? Math.min(34, Math.max(8, dist * 0.1))
      : Math.min(54, Math.max(18, dist * 0.16));
    return `M ${p1.x.toFixed(1)} ${p1.y.toFixed(1)} Q ${mx.toFixed(1)} ${(my + sag).toFixed(
      1
    )} ${p2.x.toFixed(1)} ${p2.y.toFixed(1)}`;
  };

  const handleCardClick = (evidenceId: string, clientX?: number, clientY?: number) => {
    if (!selectedFirst) {
      audioEngine.playSfx('click');
      setSelectedFirst(evidenceId);
      setFeedback(null);
      if (boardRef.current && clientX !== undefined && clientY !== undefined) {
        const rect = boardRef.current.getBoundingClientRect();
        setCursorPx({ x: clientX - rect.left, y: clientY - rect.top });
      }
      return;
    }
    if (selectedFirst === evidenceId) {
      setSelectedFirst(null);
      setCursorPx(null);
      return;
    }

    const result = tryBoardConnection(selectedFirst, evidenceId);
    setFeedback(result);
    if (result.ok) {
      const matched = BOARD_CONNECTIONS.find(
        (c) =>
          (c.fromId === selectedFirst && c.toId === evidenceId) ||
          (c.fromId === evidenceId && c.toId === selectedFirst)
      );
      if (matched) setRecentSolvedId(matched.id);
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
      setDraggingId(drag.id);
    }

    if (drag.moved && boardRef.current) {
      const rect = boardRef.current.getBoundingClientRect();
      if (rect.width > 0 && rect.height > 0) {
        const nextX = Math.max(12, Math.min(88, drag.startPosX + (dx / rect.width) * 100));
        const nextY = Math.max(21, Math.min(84, drag.startPosY + (dy / rect.height) * 100));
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

    if (!wasMoved) {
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
    audioEngine.playSfx('click');
    for (const item of EVIDENCE_ITEMS) {
      setBoardPosition(item.id, { ...item.pinPosition });
    }
  };

  const solvedConnectionObjects = BOARD_CONNECTIONS.filter((c) =>
    solvedConnections.includes(c.id)
  );
  const selectedPinCoords = selectedFirst ? getPinPixel(selectedFirst) : null;

  return (
    <div className="w-full h-full flex min-h-0 overflow-hidden">
      {/* Main Interactive Corkboard Canvas */}
      <div
        ref={boardRef}
        onPointerMove={handleBoardPointerMove}
        onClick={() => {
          if (selectedFirst) {
            setSelectedFirst(null);
            setCursorPx(null);
          }
        }}
        className="flex-1 relative corkboard-bg overflow-hidden select-none"
      >
        {/* Warm Noir Desk-Lamp Vignette */}
        <div
          className="absolute inset-0 pointer-events-none z-0"
          style={{
            background:
              'radial-gradient(ellipse at 48% 36%, rgba(245, 158, 11, 0.08) 0%, rgba(10, 7, 5, 0.28) 58%, rgba(4, 3, 2, 0.72) 100%)',
          }}
        />

        {/* Top Corkboard Banner */}
        <div className="absolute top-3.5 left-4 right-4 z-30 flex items-center justify-between gap-3 pointer-events-none">
          <div className="px-4 py-2 rounded-xl bg-[#0a0d12]/88 backdrop-blur-md border border-amber-500/35 shadow-lg pointer-events-auto">
            <div className="flex items-center gap-2 text-[10px] font-bold uppercase tracking-[0.26em] text-amber-400">
              <span>Riverstone Case Board</span>
              <span className="text-slate-600">•</span>
              <span className="text-rose-400">Red-String Deduction</span>
            </div>
            <div className="text-xs text-slate-200 mt-0.5 flex items-center gap-2">
              {selectedFirst ? (
                <>
                  <Link2 className="w-3.5 h-3.5 text-rose-400 shrink-0" />
                  <span>
                    Click a second exhibit’s Polaroid to pin the red string — or click empty board
                    to cancel.
                  </span>
                </>
              ) : (
                <>
                  <Move className="w-3.5 h-3.5 text-amber-400 shrink-0" />
                  <span>
                    Click two exhibits to test a link, or drag Polaroids to organize your board.
                  </span>
                </>
              )}
            </div>
          </div>

          <div className="flex items-center gap-2 pointer-events-auto shrink-0">
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                handleResetLayout();
              }}
              className="px-2.5 py-1.5 rounded-full bg-black/75 hover:bg-slate-900 border border-slate-700/80 text-[11px] font-semibold text-slate-300 hover:text-amber-300 flex items-center gap-1.5 transition cursor-pointer"
              title="Reset Polaroid layout"
            >
              <RotateCcw className="w-3 h-3" />
              Reset Layout
            </button>
            <div className="px-3.5 py-1.5 rounded-full bg-black/80 border border-rose-500/45 text-xs font-bold text-rose-300 shadow">
              Breakthroughs: {solvedConnections.length} / {BOARD_CONNECTIONS.length}
            </div>
          </div>
        </div>

        {/* SVG Curved Quadratic Bezier Red String Layer (Pushpin-to-Pushpin) */}
        <svg
          className="absolute inset-0 w-full h-full pointer-events-none z-20"
          viewBox={`0 0 ${boardSize.width} ${boardSize.height}`}
          preserveAspectRatio="none"
        >
          <defs>
            <filter id="stringShadow" x="-15%" y="-15%" width="130%" height="130%">
              <feDropShadow dx="0" dy="4" stdDeviation="2.4" floodColor="#000000" floodOpacity="0.65" />
            </filter>
            <filter id="liveStringGlow" x="-20%" y="-20%" width="140%" height="140%">
              <feDropShadow dx="0" dy="0" stdDeviation="3.2" floodColor="#f43f5e" floodOpacity="0.75" />
            </filter>
          </defs>

          {/* Confirmed Deduction Red Strings */}
          {solvedConnectionObjects.map((conn) => {
            const p1 = getPinPixel(conn.fromId);
            const p2 = getPinPixel(conn.toId);
            const pathD = buildSagBezierPath(p1, p2, false);
            return (
              <g key={conn.id}>
                {/* Soft dark shadow strand */}
                <path
                  d={pathD}
                  fill="none"
                  stroke="rgba(0, 0, 0, 0.55)"
                  strokeWidth="4.8"
                  strokeLinecap="round"
                  transform="translate(0, 3.5)"
                />
                {/* Deep crimson wool core */}
                <path
                  d={pathD}
                  fill="none"
                  stroke="#be123c"
                  strokeWidth="3.2"
                  strokeLinecap="round"
                  filter="url(#stringShadow)"
                />
                {/* Bright crimson highlight fiber */}
                <path
                  d={pathD}
                  fill="none"
                  stroke="#fda4af"
                  strokeWidth="1.15"
                  strokeOpacity="0.78"
                  strokeLinecap="round"
                />
                {/* Pinhead knot wraps */}
                <circle cx={p1.x} cy={p1.y} r="4.5" fill="none" stroke="#e11d48" strokeWidth="1.8" />
                <circle cx={p2.x} cy={p2.y} r="4.5" fill="none" stroke="#e11d48" strokeWidth="1.8" />
              </g>
            );
          })}

          {/* Live Elastic Red String Stretching from First Pushpin to Cursor */}
          {selectedPinCoords && cursorPx && (
            <g>
              <path
                d={buildSagBezierPath(selectedPinCoords, cursorPx, true)}
                fill="none"
                stroke="rgba(0, 0, 0, 0.45)"
                strokeWidth="4"
                strokeLinecap="round"
                transform="translate(0, 3)"
              />
              <path
                d={buildSagBezierPath(selectedPinCoords, cursorPx, true)}
                fill="none"
                stroke="#f43f5e"
                strokeWidth="2.8"
                strokeDasharray="7 5"
                strokeLinecap="round"
                filter="url(#liveStringGlow)"
              />
              <path
                d={buildSagBezierPath(selectedPinCoords, cursorPx, true)}
                fill="none"
                stroke="#fde68a"
                strokeWidth="1"
                strokeOpacity="0.7"
                strokeDasharray="7 5"
                strokeLinecap="round"
              />
              <circle
                cx={cursorPx.x}
                cy={cursorPx.y}
                r="5"
                fill="#fb7185"
                stroke="#fef08a"
                strokeWidth="1.8"
              />
            </g>
          )}
        </svg>

        {/* Draggable Pinned Evidence Polaroid Cards (Center-Anchored) */}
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
                className={`relative w-[176px] h-[156px] rounded-[4px] p-2 pb-2.5 flex flex-col bg-[#f2ede2] text-left touch-none select-none transition-shadow duration-150 ${
                  isDragging
                    ? 'cursor-grabbing shadow-[0_24px_45px_rgba(0,0,0,0.82)]'
                    : 'cursor-grab hover:shadow-[0_18px_36px_rgba(0,0,0,0.78)] shadow-[0_12px_28px_rgba(0,0,0,0.68)]'
                } ${
                  isSelected
                    ? 'ring-[3px] ring-amber-400 border border-amber-300'
                    : isSolved
                    ? 'ring-2 ring-rose-600/80 border border-[#d6cfc0]'
                    : 'border border-[#d8d0c0] hover:ring-2 hover:ring-amber-400/70'
                }`}
              >
                {/* Centered 3D Crimson / Brass Pushpin Head */}
                <div
                  className="absolute -top-[10px] left-1/2 -translate-x-1/2 z-30 pointer-events-none"
                  aria-hidden="true"
                >
                  <span
                    className="block w-5 h-5 rounded-full shadow-[0_3px_6px_rgba(0,0,0,0.75)] border"
                    style={{
                      background: isSelected
                        ? 'radial-gradient(circle at 32% 30%, #fef08a 0%, #f59e0b 55%, #92400e 100%)'
                        : isSolved
                        ? 'radial-gradient(circle at 32% 30%, #fda4af 0%, #e11d48 52%, #7f1d1d 100%)'
                        : 'radial-gradient(circle at 32% 30%, #fde68a 0%, #b45309 55%, #451a03 100%)',
                      borderColor: isSelected
                        ? '#fef3c7'
                        : isSolved
                        ? '#fecdd3'
                        : '#fcd34d',
                    }}
                  />
                </div>

                {/* Polaroid Photo Window */}
                <div className="relative w-full h-[74px] shrink-0 rounded-[2px] overflow-hidden bg-[#0c1118] border border-slate-900/20">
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
                      className="w-full h-full object-cover pointer-events-none"
                    />
                  ) : (
                    <div className="w-full h-full flex flex-col items-center justify-center bg-gradient-to-br from-slate-800 to-slate-950 text-amber-400/80">
                      <FileText className="w-5 h-5" />
                      <span className="text-[8px] font-mono-terminal uppercase tracking-widest mt-0.5 text-slate-300">
                        {item.category}
                      </span>
                    </div>
                  )}

                  {/* Subtle Act & Forensic Stamp */}
                  <div className="absolute top-1 left-1 px-1.5 py-0.5 rounded-[2px] bg-black/75 text-[8px] font-mono-terminal font-bold uppercase tracking-wider text-amber-300">
                    ACT {item.actFound}
                  </div>
                  {isSolved && (
                    <div className="absolute top-1 right-1 px-1.5 py-0.5 rounded-[2px] bg-rose-600/90 text-[8px] font-mono-terminal font-bold uppercase tracking-wider text-white">
                      LINKED
                    </div>
                  )}
                </div>

                {/* Polaroid Paper Chin — Clean Non-Truncated Title */}
                <div className="flex-1 pt-1.5 px-0.5 flex flex-col justify-between overflow-hidden">
                  <div className="text-[10.5px] font-bold text-[#14171f] leading-[1.2] break-words">
                    {item.title}
                  </div>
                  <div className="text-[8.5px] font-mono-terminal uppercase tracking-wider text-[#645c4f] truncate">
                    {item.category} • ACT {item.actFound} EXHIBIT
                  </div>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Right Deductions Log */}
      <aside className="w-80 shrink-0 bg-[#090f18]/96 border-l border-slate-800 p-5 flex flex-col gap-4 overflow-y-auto">
        <div>
          <div className="text-[10px] font-bold uppercase tracking-[0.26em] text-rose-400">
            Case Deductions
          </div>
          <h3 className="text-lg font-serif-noir font-bold text-slate-100 mt-0.5">
            Connected Threads
          </h3>
        </div>

        {feedback && !feedback.ok && (
          <motion.div
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            className="p-3.5 rounded-xl border text-xs space-y-1 bg-rose-950/50 border-rose-500/45 text-rose-200"
          >
            <div className="font-bold flex items-center gap-1.5">
              <AlertCircle className="w-4 h-4 text-rose-400 shrink-0" />
              {feedback.title}
            </div>
            <p className="leading-relaxed opacity-90">{feedback.text}</p>
          </motion.div>
        )}

        <div className="space-y-3">
          {BOARD_CONNECTIONS.map((conn) => {
            const solved = solvedConnections.includes(conn.id);
            const isRecent = recentSolvedId === conn.id && solved;
            return (
              <div
                key={conn.id}
                className={`p-3.5 rounded-xl border text-xs space-y-1.5 transition ${
                  solved
                    ? isRecent
                      ? 'bg-rose-950/35 border-rose-400/75 text-slate-100 shadow-[0_0_20px_rgba(225,29,72,0.22)]'
                      : 'bg-slate-900/90 border-rose-500/40 text-slate-200'
                    : 'bg-slate-950/65 border-slate-800/80 text-slate-500'
                }`}
              >
                <div className="flex items-center justify-between gap-2 font-bold">
                  <span className={solved ? 'text-rose-300' : 'text-slate-500'}>
                    {solved ? conn.deductionTitle : `Act ${conn.act} Deduction — Unlinked`}
                  </span>
                  {solved && <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 shrink-0" />}
                </div>
                <p className="leading-relaxed text-[11px]">
                  {solved
                    ? conn.deductionText
                    : 'Connect the matching pair of evidence exhibits on the board to prove this breakthrough.'}
                </p>
              </div>
            );
          })}
        </div>
      </aside>
    </div>
  );
};
