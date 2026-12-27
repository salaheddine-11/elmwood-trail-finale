import React, { useState } from 'react';
import { Globe, Lock, Terminal, Newspaper, MapPin, CheckCircle2, ShieldAlert } from 'lucide-react';
import { useGameStore } from '../engine/store';
import { audioEngine } from '../engine/audioEngine';

type SiteId = 'vault8' | 'littlehamsters' | 'gazette' | 'geoscope';

export const RiverstoneBrowser: React.FC = () => {
  const { flags, setFlag, unlockEvidence, pushNotification } = useGameStore();
  const [activeSite, setActiveSite] = useState<SiteId>(
    flags.vault8_portal_unlocked ? 'vault8' : 'gazette'
  );

  // Vault8 Rose Gate puzzle state
  const [roseAnswer, setRoseAnswer] = useState('');
  const [yearAnswer, setYearAnswer] = useState('');
  const [vaultError, setVaultError] = useState('');

  // GeoScope lookup state
  const [geoInput, setGeoInput] = useState('1.1 North, 52.2 West');
  const [geoResult, setGeoResult] = useState<string | null>(null);

  const handleVaultSubmit = () => {
    const rose = roseAnswer.trim().toUpperCase();
    const yr = yearAnswer.trim();
    if (rose === 'WHITE' && yr === '2012') {
      audioEngine.playSfx('unlock');
      setVaultError('');
      unlockEvidence('ev_vault8_rose');
      setFlag('vault8_terminal_cracked', true);
      pushNotification(
        'VAULT8 BREACHED — Valeria Alvarez Calling',
        'Listen to Valeria’s Encrypted VoIP in the Audio Lab, then inspect the dusty BRIAN box in Field Scene!',
        'audio'
      );
    } else {
      audioEngine.playSfx('glitch');
      setVaultError(
        'ACCESS DENIED — Verify (1) Color of the innocent witness rose, and (2) Year Vault8 domain was registered (see server header).'
      );
    }
  };

  const handleGeoLookup = () => {
    audioEngine.playSfx('click');
    const q = geoInput.toLowerCase();
    if (q.includes('1.1') || q.includes('52.2')) {
      setGeoResult(
        'MATCH: Elmwood Outer Rim — Old Cave & Windowless House. Adjacent subterranean water conduit runs 2.4 km south straight to RIVERSTONE HARBOR PUMP STATION (Pier 4).'
      );
    } else if (q.includes('pier') || q.includes('1012') || q.includes('pump')) {
      setGeoResult(
        'MATCH: Riverstone Harbor Pump Station (Decommissioned 2013) — Sublevel B Access under Pier 4. Active power draw detected on private backup generator.'
      );
    } else {
      setGeoResult('No registered anomaly at those coordinates. Try "1.1 North, 52.2 West" or "Pier 4".');
    }
  };

  const bookmarks: Array<{ id: SiteId; url: string; label: string; locked?: boolean }> = [
    { id: 'gazette', url: 'riverstonegazette.local', label: 'Riverstone Gazette' },
    { id: 'littlehamsters', url: 'littlehamsters.com/relay', label: 'LittleHamsters' },
    { id: 'geoscope', url: 'geoscope.com', label: 'GeoScope Map' },
    {
      id: 'vault8',
      url: 'vault8.com/rose',
      label: 'Vault8 // ROSE',
      locked: !flags.vault8_portal_unlocked,
    },
  ];

  const activeBookmark = bookmarks.find((b) => b.id === activeSite)!;

  return (
    <div className="w-full h-full flex flex-col bg-[#080c13] overflow-hidden">
      {/* Browser Address & Bookmark Bar */}
      <div className="px-4 py-2.5 bg-[#0c121e] border-b border-slate-800 flex items-center gap-3 flex-wrap shrink-0">
        <div className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-slate-950 border border-slate-800 text-xs font-mono-terminal text-slate-300 min-w-[260px]">
          <Lock className="w-3.5 h-3.5 text-teal-400" />
          <span>https://{activeBookmark.url}</span>
        </div>

        <div className="flex items-center gap-1.5 flex-wrap">
          {bookmarks.map((bm) => (
            <button
              key={bm.id}
              disabled={bm.locked}
              onClick={() => {
                audioEngine.playSfx('click');
                setActiveSite(bm.id);
              }}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold border transition ${
                bm.locked
                  ? 'bg-slate-950/40 border-slate-800 text-slate-600 cursor-not-allowed'
                  : activeSite === bm.id
                  ? 'bg-amber-500/20 border-amber-400/60 text-amber-200 cursor-pointer'
                  : 'bg-slate-900 hover:bg-slate-800 border-slate-800 text-slate-300 cursor-pointer'
              }`}
            >
              {bm.locked ? `🔒 ${bm.label}` : bm.label}
            </button>
          ))}
        </div>
      </div>

      {/* Site Viewport */}
      <div className="flex-1 overflow-y-auto p-6">
        {activeSite === 'vault8' && (
          <div className="max-w-3xl mx-auto rounded-2xl overflow-hidden border border-rose-500/40 bg-[#07050a] relative shadow-[0_0_50px_rgba(225,29,72,0.18)]">
            <div className="absolute inset-0 crt-scanlines pointer-events-none opacity-45" />
            <div className="p-7 font-mono-terminal space-y-5 relative z-10">
              <div className="flex items-center justify-between border-b border-rose-500/30 pb-4">
                <div className="flex items-center gap-3">
                  <Terminal className="w-5 h-5 text-rose-500" />
                  <div>
                    <div className="text-xs font-bold tracking-[0.3em] text-rose-400">
                      VAULT8 // ROOT PROTOCOL — STAGE FINAL
                    </div>
                    <div className="text-[11px] text-slate-500">
                      HOST: VALERIA_A • DOMAIN CREATED: NOV 2012 • ADMIN SIGNATURE: B.C.
                    </div>
                  </div>
                </div>
                <img
                  src="./assets/images/app_icon.jpg"
                  alt="Vault8 Rose"
                  className="w-12 h-12 rounded-lg border border-rose-500/40 object-cover"
                />
              </div>

              <div className="p-4 rounded-xl bg-black/70 border border-rose-900/50 text-xs text-rose-100/90 space-y-2 leading-relaxed">
                <p>&gt; WELCOME BACK, DETECTIVE ADAM LANE.</p>
                <p>
                  &gt; YOU COMPLETED THE DINNER LEDGER. YOU EXPOSED KYLE’S HIT-AND-RUN. NOW ANSWER
                  THE TWO TRUTHS OF THE ARCHITECT TO HEAR VALERIA ALVAREZ’S TESTIMONY:
                </p>
                <p className="text-amber-300">
                  &gt; LEDGER NOTE: "Black Rose for the guilty we bury. _____ Rose for the witness
                  we swore to protect. Built in the year Victoria Cooper drowned."
                </p>
              </div>

              {flags.vault8_terminal_cracked ? (
                <div className="p-5 rounded-xl bg-emerald-950/50 border border-emerald-500/50 space-y-2">
                  <div className="flex items-center gap-2 text-sm font-bold text-emerald-300">
                    <CheckCircle2 className="w-5 h-5" />
                    ROSE GATE BREACHED — MANIFESTO DECRYPTED
                  </div>
                  <p className="text-xs text-emerald-100 leading-relaxed">
                    Vault8 Manifesto logged to your Evidence Desk. Valeria Alvarez’s encrypted VoIP
                    call is now unlocked in the Audio Lab, and the ADA Flashback is unlocked in
                    Field Scene!
                  </p>
                </div>
              ) : (
                <div className="space-y-4">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="space-y-1.5">
                      <label className="text-[11px] text-rose-300 uppercase tracking-wider">
                        1. Innocent Witness Rose Color
                      </label>
                      <input
                        value={roseAnswer}
                        onChange={(e) => setRoseAnswer(e.target.value)}
                        placeholder="e.g. WHITE"
                        className="w-full px-3.5 py-2.5 rounded-lg bg-black border border-rose-500/40 text-sm text-rose-100 uppercase tracking-widest focus:outline-none focus:border-amber-400"
                      />
                    </div>
                    <div className="space-y-1.5">
                      <label className="text-[11px] text-rose-300 uppercase tracking-wider">
                        2. Year Vault8 Was Founded (4 Digits)
                      </label>
                      <input
                        value={yearAnswer}
                        onChange={(e) => setYearAnswer(e.target.value)}
                        onKeyDown={(e) => e.key === 'Enter' && handleVaultSubmit()}
                        placeholder="e.g. 2012"
                        className="w-full px-3.5 py-2.5 rounded-lg bg-black border border-rose-500/40 text-sm text-rose-100 tracking-widest focus:outline-none focus:border-amber-400"
                      />
                    </div>
                  </div>

                  {vaultError && (
                    <div className="flex items-center gap-2 text-xs text-rose-400 bg-rose-950/40 border border-rose-500/40 p-3 rounded-lg">
                      <ShieldAlert className="w-4 h-4 shrink-0" />
                      {vaultError}
                    </div>
                  )}

                  <button
                    onClick={handleVaultSubmit}
                    className="w-full py-3 rounded-xl bg-rose-600 hover:bg-rose-500 text-white font-bold text-xs uppercase tracking-[0.25em] transition cursor-pointer"
                  >
                    Execute Rose Override
                  </button>
                </div>
              )}
            </div>
          </div>
        )}

        {activeSite === 'gazette' && (
          <div className="max-w-3xl mx-auto rounded-2xl bg-[#101622] border border-slate-800 p-7 space-y-5">
            <div className="border-b border-slate-700 pb-4 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <Newspaper className="w-6 h-6 text-amber-400" />
                <div>
                  <h2 className="font-serif-noir text-2xl font-bold text-slate-50">
                    The Riverstone Gazette
                  </h2>
                  <p className="text-xs text-slate-400">Local Crime & Harbor Desk • Feb 27, 2023</p>
                </div>
              </div>
              <span className="text-[11px] px-2.5 py-1 rounded bg-rose-500/20 text-rose-300 font-semibold">
                LIVE FEED
              </span>
            </div>

            <article className="space-y-3 border-b border-slate-800 pb-5">
              <h3 className="font-serif-noir text-xl font-bold text-amber-200">
                {flags.kyle_confessed
                  ? 'BREAKING: Police Dispatched to North Ridge After Boathouse Vehicle Discovery'
                  : '65 Days Without Zoey Leonard: Town Council Rejects Reopening Search'}
              </h3>
              <p className="text-sm text-slate-300 leading-relaxed">
                {flags.kyle_confessed
                  ? 'Anonymous forensic photographs linking a concealed sedan to an unreported hit-and-run on Elmwood Forest Road have sent shockwaves through Riverstone High. Counselor Mr. Davis declined comment late tonight.'
                  : 'Despite renewed petitions from Joseph Leonard and classmates, Riverstone authorities maintain 18-year-old Zoey Leonard left voluntarily following a December 23 gathering near Elmwood Forest.'}
              </p>
            </article>

            <article className="space-y-2">
              <div className="text-[11px] font-bold uppercase tracking-widest text-teal-400">
                Archive Spotlight — October 2012
              </div>
              <h4 className="font-serif-noir text-lg font-bold text-slate-100">
                East Pier Tragedy Ruled Accidental; ADA Lead Investigator Resigns
              </h4>
              <p className="text-xs text-slate-400 leading-relaxed">
                Following the sudden drowning of 21-year-old Victoria Cooper near Riverstone East
                Pier during the Brown’s Murder inquiry, ADA Director Maxwell closed the internal
                review. Junior detective Brian Cooper vanished from public records weeks later.
              </p>
            </article>
          </div>
        )}

        {activeSite === 'littlehamsters' && (
          <div className="max-w-3xl mx-auto rounded-2xl bg-[#0b131b] border border-teal-500/30 p-7 font-mono-terminal space-y-4">
            <div className="flex items-center gap-2 text-teal-400 text-xs font-bold tracking-widest">
              <Globe className="w-4 h-4" />
              LITTLEHAMSTERS.COM // ANONYMOUS CHAT RELAY LOGS
            </div>
            <div className="p-4 rounded-xl bg-black/60 border border-slate-800 text-xs text-slate-300 space-y-2">
              <p className="text-teal-300">[RELAY TRACE — crossbar_36]</p>
              <p>Origin Subnet: RIVERSTONE-HIGH-LAB (Node: RH-LAB-PC09)</p>
              <p>Last Outbound Packet: Extracted audio `2022_12_23.wav` → Adam Lane</p>
              <p>
                Status:{' '}
                {flags.rajan_admitted_crossbar
                  ? 'UNMASKED — Operator verified as Rajan (with Shane assisting).'
                  : 'MASKED — Compare subnet RH-LAB-PC09 against your extracted evidence.'}
              </p>
            </div>
          </div>
        )}

        {activeSite === 'geoscope' && (
          <div className="max-w-3xl mx-auto rounded-2xl bg-[#0e1520] border border-slate-800 p-7 space-y-5">
            <div className="flex items-center gap-2.5 text-amber-400">
              <MapPin className="w-5 h-5" />
              <h3 className="text-lg font-bold text-slate-100">
                GeoScope — Riverstone Coordinate & Tunnel Lookup
              </h3>
            </div>
            <div className="flex gap-2">
              <input
                value={geoInput}
                onChange={(e) => setGeoInput(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && handleGeoLookup()}
                placeholder="Enter coordinates or landmark (e.g. 1.1 North, 52.2 West or Pier 4)..."
                className="flex-1 px-4 py-2.5 rounded-xl bg-slate-950 border border-slate-700 text-xs text-slate-100 focus:outline-none focus:border-amber-400"
              />
              <button
                onClick={handleGeoLookup}
                className="px-5 py-2.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-xs cursor-pointer"
              >
                Scan
              </button>
            </div>
            {geoResult && (
              <div className="p-4 rounded-xl bg-teal-950/40 border border-teal-500/40 text-xs text-teal-100 leading-relaxed">
                {geoResult}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};
