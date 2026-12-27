import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Flashlight, ZoomIn, FileText, Sparkles, CheckCircle2 } from 'lucide-react';
import { EVIDENCE_ITEMS } from '../data/evidenceData';
import { useGameStore } from '../engine/store';
import { audioEngine } from '../engine/audioEngine';

export const EvidenceDesk: React.FC = () => {
  const { unlockedEvidence, inspectedUvIds, markUvInspected } = useGameStore();
  const visibleItems = EVIDENCE_ITEMS.filter((e) => unlockedEvidence.includes(e.id));
  const [selectedId, setSelectedId] = useState<string>(visibleItems[0]?.id ?? 'ev_bike_dna');
  const [uvActive, setUvActive] = useState(false);

  const activeItem = visibleItems.find((e) => e.id === selectedId) ?? visibleItems[0];

  const handleToggleUv = () => {
    const next = !uvActive;
    setUvActive(next);
    audioEngine.playSfx('click');
    if (next && activeItem?.uvSecret) {
      markUvInspected(activeItem.id);
    }
  };

  return (
    <div className="w-full h-full desk-wood-bg flex min-h-0 overflow-hidden">
      {/* Left Inventory Drawer */}
      <aside className="w-80 shrink-0 bg-[#090d14]/92 border-r border-slate-800/90 flex flex-col overflow-hidden">
        <div className="p-4 border-b border-slate-800">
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
            return (
              <button
                key={item.id}
                onClick={() => {
                  audioEngine.playSfx('click');
                  setSelectedId(item.id);
                  if (uvActive && item.uvSecret) markUvInspected(item.id);
                }}
                className={`w-full text-left p-3 rounded-xl border transition cursor-pointer flex items-center gap-3 ${
                  selected
                    ? 'bg-amber-500/15 border-amber-400/60 shadow-lg'
                    : 'bg-slate-900/70 hover:bg-slate-800/80 border-slate-800'
                }`}
              >
                {item.image && (
                  <img
                    src={item.image}
                    alt={item.title}
                    className="w-12 h-12 rounded-lg object-cover border border-slate-700 shrink-0"
                  />
                )}
                <div className="min-w-0 flex-1">
                  <div className="text-xs font-bold text-slate-100 truncate">{item.title}</div>
                  <div className="text-[11px] text-slate-400 truncate">{item.subtitle}</div>
                  {item.uvSecret && (
                    <div
                      className={`text-[10px] font-semibold mt-0.5 ${
                        uvFound ? 'text-violet-300' : 'text-amber-400/80'
                      }`}
                    >
                      {uvFound ? '✓ UV Secret Logged' : '• Supports UV Blacklight'}
                    </div>
                  )}
                </div>
              </button>
            );
          })}
        </div>
      </aside>

      {/* Main Desk Inspection Surface */}
      <div className="flex-1 relative p-7 overflow-y-auto flex flex-col gap-5">
        {activeItem && (
          <>
            <div className="flex items-center justify-between gap-4">
              <div>
                <div className="text-[11px] font-bold uppercase tracking-[0.25em] text-amber-400">
                  {activeItem.category} Exhibit • Act {activeItem.actFound}
                </div>
                <h3 className="text-2xl font-serif-noir font-bold text-slate-50 mt-0.5">
                  {activeItem.title}
                </h3>
              </div>

              <button
                onClick={handleToggleUv}
                className={`flex items-center gap-2 px-4 py-2.5 rounded-xl font-bold text-xs border transition cursor-pointer ${
                  uvActive
                    ? 'bg-violet-600/35 border-violet-400 text-violet-100 shadow-[0_0_24px_rgba(139,92,246,0.45)]'
                    : 'bg-slate-900/85 hover:bg-slate-800 border-slate-700 text-slate-200'
                }`}
              >
                <Flashlight className="w-4 h-4 text-violet-300" />
                {uvActive ? 'UV Blacklight: ACTIVE' : 'Toggle UV Blacklight'}
              </button>
            </div>

            <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
              {/* High-Res Evidence Photo with UV Light Filter */}
              <div className="xl:col-span-7 relative rounded-2xl overflow-hidden border border-slate-700/80 bg-black shadow-2xl">
                {activeItem.image && (
                  <img
                    src={activeItem.image}
                    alt={activeItem.title}
                    className={`w-full max-h-[430px] object-cover transition duration-500 ${
                      uvActive ? 'hue-rotate-[215deg] contrast-125 brightness-90 saturate-150' : ''
                    }`}
                  />
                )}
                {uvActive && (
                  <div className="absolute inset-0 bg-violet-700/20 mix-blend-screen pointer-events-none" />
                )}
                <div className="absolute bottom-3 left-3 px-3 py-1 rounded-full bg-black/70 backdrop-blur text-[11px] text-slate-200 flex items-center gap-1.5">
                  <ZoomIn className="w-3.5 h-3.5 text-amber-400" />
                  Forensic Desk View
                </div>
              </div>

              {/* Dossier Details & UV Reveal Card */}
              <div className="xl:col-span-5 space-y-4">
                <div className="rounded-2xl bg-[#0c121d]/90 border border-slate-800 p-5 space-y-3">
                  <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-teal-400">
                    <FileText className="w-4 h-4" />
                    Case Summary
                  </div>
                  <p className="text-sm text-slate-200 leading-relaxed">{activeItem.summary}</p>
                  <ul className="space-y-2 pt-2 border-t border-slate-800">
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
                      borderColor: uvActive ? 'rgba(167, 139, 250, 0.85)' : 'rgba(51, 65, 85, 0.6)',
                    }}
                    className={`rounded-2xl p-5 border transition ${
                      uvActive || inspectedUvIds.includes(activeItem.id)
                        ? 'bg-violet-950/55 shadow-[0_0_28px_rgba(139,92,246,0.22)]'
                        : 'bg-slate-950/75'
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <span className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-violet-300">
                        <Sparkles className="w-4 h-4" />
                        Ultraviolet Trace Layer
                      </span>
                      {inspectedUvIds.includes(activeItem.id) && (
                        <CheckCircle2 className="w-4 h-4 text-violet-300" />
                      )}
                    </div>

                    {uvActive || inspectedUvIds.includes(activeItem.id) ? (
                      <p className="text-xs text-violet-100 leading-relaxed mt-2.5 font-mono-terminal">
                        {activeItem.uvSecret}
                      </p>
                    ) : (
                      <p className="text-xs text-slate-500 italic mt-2">
                        Switch on the UV Blacklight above to scan this exhibit for hidden forensic ink or trace residue.
                      </p>
                    )}
                  </motion.div>
                ) : (
                  <div className="rounded-2xl bg-slate-950/60 border border-slate-800 p-4 text-xs text-slate-500">
                    No ultraviolet trace residue detected on this exhibit.
                  </div>
                )}
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  );
};
