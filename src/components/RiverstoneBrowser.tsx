import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Globe,
  Lock,
  Terminal,
  Newspaper,
  MapPin,
  CheckCircle2,
  ShieldAlert,
  ShieldCheck,
  Radio,
  ChevronLeft,
  ChevronRight,
  RotateCw,
  FileCode2,
  Radar,
  Waves,
  Eye,
} from 'lucide-react';
import { useGameStore } from '../engine/store';
import { audioEngine } from '../engine/audioEngine';

type SiteId = 'gazette' | 'littlehamsters' | 'geoscope' | 'vault8';

interface GeoLandmark {
  id: string;
  name: string;
  shortLabel: string;
  coords: string;
  sector: string;
  x: number; // SVG 0..760
  y: number; // SVG 0..400
  accent: string;
  keywords: string[];
  telemetry: string;
  detail: string;
}

const GEO_LANDMARKS: GeoLandmark[] = [
  {
    id: 'elmwood',
    name: 'Elmwood Forest',
    shortLabel: 'ELMWOOD FOREST',
    coords: '46.191° N, 123.845° W',
    sector: 'NW TIMBER PERIMETER',
    x: 155,
    y: 122,
    accent: '#34d399',
    keywords: ['elmwood', 'forest', 'road', 'party', 'noah'],
    telemetry: 'SIGNAL: LOW CELLULAR COVERAGE • OLD TIMBER ACCESS ROAD',
    detail:
      'Secluded woods bordering Riverstone High. Site of the Dec 23 party and the unreported Elmwood Forest Road hit-and-run against Noah Sawyer.',
  },
  {
    id: 'treehouse',
    name: "Lily's Treehouse",
    shortLabel: "LILY'S TREEHOUSE",
    coords: '46.193° N, 123.849° W',
    sector: 'ELMWOOD CANOPY • VECTOR ORIGIN',
    x: 248,
    y: 196,
    accent: '#2dd4bf',
    keywords: ['lily', 'treehouse', 'magazine', 'tide'],
    telemetry: 'TRIANGULATION NODE • 4 TIDE-CHART MAGAZINE VECTORS ALIGNED',
    detail:
      'Built by Lily and her father off Elmwood Trail. Four Riverstone High magazine dates pinned here project a direct compass bearing southeast toward Pier 4.',
  },
  {
    id: 'north_ridge',
    name: 'North Ridge Estate',
    shortLabel: 'NORTH RIDGE ESTATE',
    coords: '46.188° N, 123.831° W',
    sector: 'PRIVATE LAKEFRONT COMPOUND',
    x: 418,
    y: 96,
    accent: '#f59e0b',
    keywords: ['north ridge', 'kyle', 'mansion', 'estate', 'boathouse'],
    telemetry: 'GPS BEACON PING: V8-TRACK-04 DETECTED AT PRIVATE BOATHOUSE',
    detail:
      'Kyle’s hillside estate and locked timber boathouse. Micro-beacon from Zoey’s swapped friendship bracelet transmitted from the wet dock planks at 11:42 PM.',
  },
  {
    id: 'windowless',
    name: 'Windowless House',
    shortLabel: 'WINDOWLESS HOUSE',
    coords: '1.1 North, 52.2 West',
    sector: 'ELMWOOD OUTER RIM • CONDUIT ENTRY',
    x: 368,
    y: 254,
    accent: '#a855f7',
    keywords: ['1.1', '52.2', 'windowless', 'house', 'cave', 'damon'],
    telemetry: 'MATCH: SUBTERRANEAN STORM CONDUIT RUNS 2.4 KM SOUTH-EAST TO PIER 4',
    detail:
      'Abandoned concrete structure near the old cave where Damon fractured his fibula trying to reach Zoey. Connects underground straight to Riverstone’s decommissioned harbor drains.',
  },
  {
    id: 'east_pier',
    name: 'East Pier / Pump Station',
    shortLabel: 'EAST PIER / PUMP STATION',
    coords: '46.174° N, 123.809° W • PIER 4',
    sector: 'SUBLEVEL B • ACTIVE POWER DRAW',
    x: 598,
    y: 304,
    accent: '#e11d48',
    keywords: ['pier', 'pump', 'harbor', 'east', '1012', 'sublevel', 'victoria'],
    telemetry: 'ANOMALY LOCK: DECOMMISSIONED 2013 • PRIVATE GENERATOR & 1.8 kHz TURBINE ACTIVE',
    detail:
      'Riverstone Harbor Pump Station beneath Pier 4—200 yards from where Victoria Cooper drowned in October 2012. Backup electrical load spiked tonight at 11:00 PM.',
  },
];

const GAZETTE_EDITIONS: Record<
  number,
  {
    editionLabel: string;
    timestamp: string;
    headline: string;
    subhead: string;
    leadParagraphs: string[];
    briefTitle: string;
    briefBody: string;
    ticker: string;
  }
> = {
  1: {
    editionLabel: 'LATE NIGHT EDITION • ACT I',
    timestamp: 'FEB 26, 2023 • 11:50 PM',
    headline: '65 Days Without Zoey Leonard: Town Council Rejects Reopening Search',
    subhead:
      'Authorities maintain Riverstone High senior vanished voluntarily after December 23 woods gathering as storm shutters harbor roads.',
    leadParagraphs: [
      'Despite renewed petitions from Joseph Leonard and dozens of classmates, Riverstone Police declined to reopen the active search grid surrounding Elmwood Forest late Sunday evening. Officials cited a lack of physical evidence connecting any local resident to the December 23 disappearance.',
      'Neighbors along North Ridge Road separately reported brief power fluctuations and patrol spotlight sweeps near private lakefront properties before heavy rain forced visibility down to twenty feet.',
    ],
    briefTitle: 'ELMWOOD FOREST ROAD COLD TRAIL',
    briefBody:
      'A damaged bicycle frame recovered forty-five days ago off Elmwood Road remains classified as an abandoned-property incident after Riverstone Forensics found no match in adult registries.',
  ticker: 'STORM WARNING: GALE GUSTS 48 MPH ALONG EAST PIER • NORTH RIDGE GATE POWER INTERMITTENT',
  },
  2: {
    editionLabel: 'BREAKING UPDATE • ACT II',
    timestamp: 'FEB 27, 2023 • 12:32 AM',
    headline: 'BREAKING: Police Dispatched to North Ridge After Boathouse Vehicle Discovery',
    subhead:
      'Forensic photos of a concealed midnight-slate sedan trigger emergency inquiry into unreported December hit-and-run.',
    leadParagraphs: [
      'Shockwaves rippled through Riverstone High past midnight after photographic proof of a concealed, front-damaged sedan surfaced from a private lakeside boathouse on North Ridge Estate. Forensics sources confirm paint traces align with a previously unmatched bicycle handlebar.',
      'School counselor Mr. Davis refused comment when reached by phone regarding a signed private repair agreement dated December 23. Investigators have quietly reopened the missing-juvenile file of foster student Noah Sawyer.',
    ],
    briefTitle: 'SCHOOL NETWORK RELAY ANOMALY',
    briefBody:
      'Riverstone High IT logged unauthorized late-night proxy traffic bouncing off lab workstation RH-LAB-PC09 toward an encrypted anonymous chat relay.',
    ticker: 'BREAKING: NORTH RIDGE COMPOUND UNDER QUESTIONING • NOAH SAWYER FILE REOPENED BY RIVERSTONE PD',
  },
  3: {
    editionLabel: 'URGENT DISPATCH • ACT III',
    timestamp: 'FEB 27, 2023 • 01:48 AM',
    headline: 'URGENT: Former ADA Detective Linked to "Vault8" Cyber-Blackmail Ledger',
    subhead:
      'Leaked offshore server headers tie decade-old vigilante site to vanished 2012 investigator as ADA Director Maxwell imposes midnight press embargo.',
    leadParagraphs: [
      'An encrypted dossier circulating through local tip lines has exposed "Vault8"—an underground coercion network registered in November 2012—bearing the administrative signature of a former ADA Special Cases detective who vanished weeks after the East Pier drowning.',
      'Former ADA Director Maxwell issued a terse statement warning newsrooms against publishing unverified claims tied to Case #11-049. Meanwhile, harbor telemetry detected unauthorized auxiliary power cycling beneath Pier 4.',
    ],
    briefTitle: 'EAST HARBOR STORM SURGE ALERT',
    briefBody:
      'Harbor Authority engineers warned that high tide at 03:15 AM could flood lower concrete drainage corridors linking Elmwood’s outer rim to the decommissioned East Pier pump house.',
    ticker: 'URGENT: ADA PRESS EMBARGO IN EFFECT • TIDE FLOODING EXPECTED AT EAST PIER SUBLEVELS BY 03:15 AM',
  },
  4: {
    editionLabel: 'FLASH BULLETIN • ACT IV FINALE',
    timestamp: 'FEB 27, 2023 • 03:04 AM',
    headline: 'FLASH BULLETIN: Coast Guard & Riverstone PD Converge on Pier 4 Storm Barriers',
    subhead:
      'Active emergency signal traced beneath decommissioned Harbor Pump Station as encrypted broadcast countdown nears zero.',
    leadParagraphs: [
      'Emergency response units and harbor patrol vessels moved toward Riverstone East Pier just after 3:00 AM following a triangulated distress trace pointing directly to Sublevel B of the decommissioned Harbor Pump Station.',
      'Local radio monitors report an automated broadcast queue armed on a municipal relay frequency—threatening to publish eleven years of sealed ADA and Riverstone High cover-ups across every county desk within minutes.',
    ],
    briefTitle: 'SUBLEVEL B ELECTRICAL SURGE',
    briefBody:
      'Municipal grid monitors confirm a private backup generator powering turbine pumps and sealed bulkhead doors beneath Pier 4—the first sustained draw since the facility closed in 2013.',
    ticker: 'FLASH BULLETIN: PIER 4 ACCESS BARRICADED • BROADCAST QUEUE ARMED FOR 03:15 AM • ALL UNITS RESPONDING',
  },
};

export const RiverstoneBrowser: React.FC = () => {
  const { currentAct, flags, setFlag, unlockEvidence, pushNotification } = useGameStore();
  const [activeSite, setActiveSite] = useState<SiteId>(
    flags.vault8_portal_unlocked ? 'vault8' : 'gazette'
  );

  // Vault8 Rose Gate puzzle state
  const [roseAnswer, setRoseAnswer] = useState('');
  const [yearAnswer, setYearAnswer] = useState('');
  const [vaultError, setVaultError] = useState('');
  const [activeLogTab, setActiveLogTab] = useState<'none' | 'log1' | 'log2'>('none');
  const [vaultIconFailed, setVaultIconFailed] = useState(false);

  // GeoScope lookup & interactive map state (starts EMPTY — no pre-filled spoiler!)
  const [geoInput, setGeoInput] = useState('');
  const [selectedLandmarkId, setSelectedLandmarkId] = useState<string | null>(
    flags.deduced_harbor_location ? 'east_pier' : null
  );
  const [geoScanMessage, setGeoScanMessage] = useState<string | null>(null);
  const [radarPulseKey, setRadarPulseKey] = useState(0);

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
        'ACCESS DENIED — Inspect the two encrypted terminal logs above to verify the witness rose color and the 4-digit year Vault8 was founded.'
      );
    }
  };

  const selectLandmark = (lm: GeoLandmark) => {
    audioEngine.playSfx('click');
    setSelectedLandmarkId(lm.id);
    setGeoScanMessage(`${lm.name.toUpperCase()} (${lm.coords}) — ${lm.telemetry}`);
    setRadarPulseKey((k) => k + 1);
  };

  const handleGeoLookup = () => {
    audioEngine.playSfx('click');
    const q = geoInput.trim().toLowerCase();
    if (!q) {
      setGeoScanMessage('Enter coordinates or a Riverstone landmark, or click any pin on the triangulation map.');
      return;
    }
    const matched = GEO_LANDMARKS.find(
      (lm) =>
        lm.name.toLowerCase().includes(q) ||
        lm.coords.toLowerCase().includes(q) ||
        lm.keywords.some((kw) => q.includes(kw))
    );
    if (matched) {
      setSelectedLandmarkId(matched.id);
      setGeoScanMessage(`LOCK ACQUIRED: ${matched.name} (${matched.coords}) — ${matched.telemetry}`);
      setRadarPulseKey((k) => k + 1);
    } else {
      setSelectedLandmarkId(null);
      setGeoScanMessage(
        'No registered telemetry match for that query. Try scanning coordinates from Valeria’s call or selecting a landmark pin on the map.'
      );
    }
  };

  const bookmarks: Array<{
    id: SiteId;
    url: string;
    label: string;
    security: string;
    locked?: boolean;
  }> = [
    {
      id: 'gazette',
      url: 'riverstonegazette.local/crime-desk',
      label: 'Riverstone Gazette',
      security: 'TLS 1.3 • LOCAL NEWS',
    },
    {
      id: 'littlehamsters',
      url: 'littlehamsters.com/relay/node-09',
      label: 'LittleHamsters',
      security: 'ONION RELAY • PROXY',
    },
    {
      id: 'geoscope',
      url: 'geoscope.com/riverstone-grid',
      label: 'GeoScope Map',
      security: 'TLS 1.3 • TELEMETRY',
    },
    {
      id: 'vault8',
      url: 'vault8.com/rose',
      label: 'Vault8 // ROSE',
      security: 'E2E CIPHER • RESTRICTED',
      locked: !flags.vault8_portal_unlocked,
    },
  ];

  const activeBookmark = bookmarks.find((b) => b.id === activeSite) ?? bookmarks[0];
  const activeLandmark = GEO_LANDMARKS.find((l) => l.id === selectedLandmarkId) ?? null;

  const editionStage =
    currentAct >= 4 || flags.deduced_harbor_location
      ? 4
      : currentAct >= 3 || flags.deduced_unknown_is_brian
      ? 3
      : currentAct >= 2 || flags.kyle_confessed
      ? 2
      : 1;
  const edition = GAZETTE_EDITIONS[editionStage];

  return (
    <div className="w-full h-full flex flex-col bg-[#060a11] p-3 md:p-4 overflow-hidden">
      {/* Authentic Desktop Detective Browser Chrome */}
      <div className="flex-1 min-h-0 flex flex-col rounded-2xl overflow-hidden border border-slate-800/95 bg-[#090e17] shadow-[0_24px_70px_rgba(0,0,0,0.75)]">
        {/* Top Window Strip & Browser Tabs */}
        <div className="px-4 pt-2.5 bg-[#0d1420] border-b border-slate-800/90 flex items-end justify-between gap-4 shrink-0">
          <div className="flex items-end gap-3 overflow-x-auto min-w-0">
            {/* macOS / Noir Desktop Window Dots */}
            <div className="flex items-center gap-1.5 pb-2.5 pr-2 shrink-0">
              <span className="w-2.5 h-2.5 rounded-full bg-rose-500/85 border border-rose-400/40" />
              <span className="w-2.5 h-2.5 rounded-full bg-amber-400/85 border border-amber-300/40" />
              <span className="w-2.5 h-2.5 rounded-full bg-emerald-500/80 border border-emerald-400/40" />
            </div>

            {/* Browser Tabs */}
            <div className="flex items-end gap-1">
              {bookmarks.map((bm) => {
                const isActive = activeSite === bm.id;
                return (
                  <button
                    key={bm.id}
                    disabled={bm.locked}
                    onClick={() => {
                      audioEngine.playSfx('click');
                      setActiveSite(bm.id);
                    }}
                    className={`flex items-center gap-2 px-3.5 py-2 rounded-t-xl text-xs font-semibold border-t border-x transition shrink-0 ${
                      bm.locked
                        ? 'bg-slate-950/35 border-slate-800/50 text-slate-600 cursor-not-allowed'
                        : isActive
                        ? 'bg-[#090e17] border-slate-700/90 text-amber-200 relative -mb-px pb-[9px]'
                        : 'bg-[#0a1019]/75 hover:bg-slate-900 border-transparent text-slate-400 hover:text-slate-200 cursor-pointer'
                    }`}
                  >
                    {bm.locked ? (
                      <Lock className="w-3 h-3 text-slate-600" />
                    ) : bm.id === 'vault8' ? (
                      <Terminal className="w-3.5 h-3.5 text-rose-400" />
                    ) : bm.id === 'gazette' ? (
                      <Newspaper className="w-3.5 h-3.5 text-amber-400" />
                    ) : bm.id === 'geoscope' ? (
                      <MapPin className="w-3.5 h-3.5 text-teal-400" />
                    ) : (
                      <Globe className="w-3.5 h-3.5 text-emerald-400" />
                    )}
                    <span>{bm.label}</span>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="hidden lg:flex items-center gap-1.5 pb-2.5 text-[10px] font-mono-terminal text-slate-500 shrink-0">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
            RIVERSTONE NET-CLIENT v3.4
          </div>
        </div>

        {/* Navigation & Live Security Address Bar */}
        <div className="px-4 py-2 bg-[#0a101a] border-b border-slate-800/80 flex items-center gap-3 shrink-0">
          <div className="flex items-center gap-1 text-slate-500 shrink-0">
            <span className="p-1 rounded hover:bg-slate-800/70">
              <ChevronLeft className="w-3.5 h-3.5" />
            </span>
            <span className="p-1 rounded hover:bg-slate-800/70">
              <ChevronRight className="w-3.5 h-3.5" />
            </span>
            <button
              onClick={() => audioEngine.playSfx('click')}
              className="p-1 rounded hover:bg-slate-800/70 hover:text-slate-200 transition cursor-pointer"
              title="Refresh Feed"
            >
              <RotateCw className="w-3.5 h-3.5" />
            </button>
          </div>

          <div className="flex-1 flex items-center justify-between gap-3 px-3.5 py-1.5 rounded-lg bg-[#05080f] border border-slate-800/90 text-xs font-mono-terminal">
            <div className="flex items-center gap-2 min-w-0">
              <Lock
                className={`w-3.5 h-3.5 shrink-0 ${
                  activeSite === 'vault8' ? 'text-rose-400' : 'text-teal-400'
                }`}
              />
              <span className="text-slate-500 select-none">https://</span>
              <span className="text-slate-200 truncate">{activeBookmark.url}</span>
            </div>

            <span
              className={`hidden sm:inline-flex items-center gap-1.5 px-2 py-0.5 rounded text-[10px] font-bold tracking-wider shrink-0 border ${
                activeSite === 'vault8'
                  ? 'bg-rose-950/60 border-rose-500/40 text-rose-300'
                  : activeSite === 'littlehamsters'
                  ? 'bg-emerald-950/55 border-emerald-500/35 text-emerald-300'
                  : 'bg-teal-950/50 border-teal-500/35 text-teal-300'
              }`}
            >
              <ShieldCheck className="w-3 h-3" />
              {activeBookmark.security}
            </span>
          </div>
        </div>

        {/* Main Site Viewport */}
        <div className="flex-1 overflow-y-auto p-5 md:p-6 bg-[#070b12]">
          {/* ================= VAULT8 // ROSE ================= */}
          {activeSite === 'vault8' && (
            <div className="max-w-3xl mx-auto rounded-2xl overflow-hidden border border-rose-500/40 bg-[#07050a] relative shadow-[0_0_50px_rgba(225,29,72,0.18)]">
              <div className="absolute inset-0 crt-scanlines pointer-events-none opacity-45" />
              <div className="p-6 md:p-7 font-mono-terminal space-y-5 relative z-10">
                <div className="flex items-center justify-between border-b border-rose-500/30 pb-4 gap-4">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-xl bg-rose-500/15 border border-rose-500/40 flex items-center justify-center">
                      <Terminal className="w-5 h-5 text-rose-400" />
                    </div>
                    <div>
                      <div className="text-xs font-bold tracking-[0.28em] text-rose-400">
                        VAULT8 // ROOT PROTOCOL — STAGE FINAL
                      </div>
                      <div className="text-[11px] text-slate-400 mt-0.5">
                        HOST: VALERIA_A • NODE: PIER-ZERO • ADMIN SIGNATURE: B.C.
                      </div>
                    </div>
                  </div>
                  {!vaultIconFailed && (
                    <img
                      src="./assets/images/app_icon.jpg"
                      alt="Vault8 Rose Emblem"
                      onError={() => setVaultIconFailed(true)}
                      className="w-12 h-12 rounded-lg border border-rose-500/40 object-cover shrink-0"
                    />
                  )}
                </div>

                <div className="p-4 rounded-xl bg-black/75 border border-rose-900/55 text-xs text-rose-100/90 space-y-2 leading-relaxed">
                  <p className="text-rose-400">&gt; WELCOME BACK, DETECTIVE ADAM LANE.</p>
                  <p>
                    &gt; YOU EXPOSED KYLE’S HIT-AND-RUN. TO UNLOCK VALERIA ALVAREZ’S ENCRYPTED
                    TESTIMONY, ENTER THE TWO TRUTHS OF THE ARCHITECT:
                  </p>
                  <p className="text-amber-300/95">
                    &gt; PROMPT: "Black Rose for the guilty we bury. _____ Rose for the witness we
                    swore to protect. Forged in the year Victoria Cooper drowned."
                  </p>
                </div>

                {/* Two Quick-Inspectable Encrypted Log Snippets */}
                <div className="space-y-2.5">
                  <div className="text-[10px] uppercase tracking-[0.24em] text-slate-400 flex items-center gap-1.5">
                    <FileCode2 className="w-3.5 h-3.5 text-amber-400" />
                    Intercepted Server Fragments (Click to Inspect)
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    <button
                      onClick={() => {
                        audioEngine.playSfx('click');
                        setActiveLogTab(activeLogTab === 'log1' ? 'none' : 'log1');
                      }}
                      className={`text-left px-3.5 py-2.5 rounded-xl border text-xs transition cursor-pointer flex items-center justify-between ${
                        activeLogTab === 'log1'
                          ? 'bg-amber-500/15 border-amber-400/60 text-amber-200'
                          : 'bg-black/65 hover:bg-rose-950/30 border-rose-900/50 text-slate-300'
                      }`}
                    >
                      <span className="flex items-center gap-2">
                        <Eye className="w-3.5 h-3.5 text-amber-400" />
                        ENC_01 // ROSE_PROTOCOL.log
                      </span>
                      <span className="text-[10px] text-slate-500">
                        {activeLogTab === 'log1' ? 'OPEN' : 'VIEW'}
                      </span>
                    </button>

                    <button
                      onClick={() => {
                        audioEngine.playSfx('click');
                        setActiveLogTab(activeLogTab === 'log2' ? 'none' : 'log2');
                      }}
                      className={`text-left px-3.5 py-2.5 rounded-xl border text-xs transition cursor-pointer flex items-center justify-between ${
                        activeLogTab === 'log2'
                          ? 'bg-amber-500/15 border-amber-400/60 text-amber-200'
                          : 'bg-black/65 hover:bg-rose-950/30 border-rose-900/50 text-slate-300'
                      }`}
                    >
                      <span className="flex items-center gap-2">
                        <Eye className="w-3.5 h-3.5 text-teal-400" />
                        ENC_02 // DOMAIN_WHOIS.dat
                      </span>
                      <span className="text-[10px] text-slate-500">
                        {activeLogTab === 'log2' ? 'OPEN' : 'VIEW'}
                      </span>
                    </button>
                  </div>

                  <AnimatePresence mode="wait">
                    {activeLogTab === 'log1' && (
                      <motion.div
                        key="log1"
                        initial={{ opacity: 0, y: -4 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -4 }}
                        className="p-3.5 rounded-xl bg-amber-950/25 border border-amber-500/35 text-xs text-amber-100/90 space-y-1 leading-relaxed"
                      >
                        <div className="text-[10px] text-amber-400 uppercase tracking-widest">
                          [DECRYPTED FRAGMENT — VALERIA’S HANDOFF NOTE]
                        </div>
                        <p>
                          "Every target in Riverstone receives one of two petals. Black for the
                          corrupt who signed off on a lie. Its pale opposite — unstained, pure white
                          as winter frost over Elmwood — for the innocent witness we pull out of
                          harm’s way."
                        </p>
                      </motion.div>
                    )}

                    {activeLogTab === 'log2' && (
                      <motion.div
                        key="log2"
                        initial={{ opacity: 0, y: -4 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -4 }}
                        className="p-3.5 rounded-xl bg-teal-950/25 border border-teal-500/35 text-xs text-teal-100/90 space-y-1 leading-relaxed"
                      >
                        <div className="text-[10px] text-teal-400 uppercase tracking-widest">
                          [WHOIS ARCHIVE — VAULT8.COM REGISTRAR RECORD]
                        </div>
                        <p>
                          DOMAIN: vault8.com • CREATED: November 2012 (14 days after ADA East Pier
                          Case #11-049 was ruled accidental on Oct 12, 2012) • OWNER_SIG: B.C.
                        </p>
                      </motion.div>
                    )}
                  </AnimatePresence>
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
                      Field Scene.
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
                          placeholder="ENTER ROSE COLOR"
                          className="w-full px-3.5 py-2.5 rounded-lg bg-black border border-rose-500/40 text-sm text-rose-100 placeholder:text-slate-600 uppercase tracking-widest focus:outline-none focus:border-amber-400"
                        />
                      </div>
                      <div className="space-y-1.5">
                        <label className="text-[11px] text-rose-300 uppercase tracking-wider">
                          2. Year Vault8 Was Founded
                        </label>
                        <input
                          value={yearAnswer}
                          onChange={(e) => setYearAnswer(e.target.value)}
                          onKeyDown={(e) => e.key === 'Enter' && handleVaultSubmit()}
                          maxLength={4}
                          placeholder="ENTER 4-DIGIT YEAR"
                          className="w-full px-3.5 py-2.5 rounded-lg bg-black border border-rose-500/40 text-sm text-rose-100 placeholder:text-slate-600 tracking-widest focus:outline-none focus:border-amber-400"
                        />
                      </div>
                    </div>

                    {vaultError && (
                      <div className="flex items-center gap-2 text-xs text-rose-400 bg-rose-950/45 border border-rose-500/40 p-3 rounded-lg">
                        <ShieldAlert className="w-4 h-4 shrink-0" />
                        <span>{vaultError}</span>
                      </div>
                    )}

                    <button
                      onClick={handleVaultSubmit}
                      className="w-full py-3 rounded-xl bg-gradient-to-r from-rose-600 to-rose-700 hover:from-rose-500 hover:to-rose-600 text-white font-bold text-xs uppercase tracking-[0.25em] transition shadow-lg shadow-rose-950/40 cursor-pointer"
                    >
                      Execute Rose Override
                    </button>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* ================= RIVERSTONE GAZETTE (2-COLUMN NOIR BROADSHEET) ================= */}
          {activeSite === 'gazette' && (
            <div className="max-w-6xl mx-auto rounded-2xl bg-[#0e1420] border border-slate-800/95 overflow-hidden shadow-2xl">
              {/* Newspaper Masthead */}
              <div className="px-7 py-5 border-b-2 border-double border-slate-700/80 bg-[#0b101a] flex flex-col md:flex-row md:items-center md:justify-between gap-3">
                <div className="flex items-center gap-3.5">
                  <div className="w-11 h-11 rounded-xl bg-amber-500/12 border border-amber-500/35 flex items-center justify-center shrink-0">
                    <Newspaper className="w-6 h-6 text-amber-400" />
                  </div>
                  <div>
                    <div className="text-[10px] font-mono-terminal uppercase tracking-[0.3em] text-slate-400">
                      VOL. XCIV • NO. 58 • {edition.editionLabel}
                    </div>
                    <h2 className="font-serif-noir text-2xl md:text-3xl font-bold text-slate-50 tracking-tight">
                      The Riverstone Gazette
                    </h2>
                  </div>
                </div>

                <div className="flex items-center gap-2.5 flex-wrap">
                  <span className="text-[11px] font-mono-terminal text-slate-400">
                    {edition.timestamp}
                  </span>
                  <span className="inline-flex items-center gap-1.5 text-[10px] px-2.5 py-1 rounded-full bg-rose-500/20 border border-rose-500/40 text-rose-300 font-bold tracking-wider">
                    <span className="w-1.5 h-1.5 rounded-full bg-rose-400 animate-pulse" />
                    LIVE DESK
                  </span>
                </div>
              </div>

              {/* Storm & Harbor Dispatch Ticker */}
              <div className="px-7 py-2 bg-amber-500/8 border-b border-slate-800/90 flex items-center gap-2.5 text-[11px] font-mono-terminal text-amber-200/90">
                <Radio className="w-3.5 h-3.5 text-amber-400 shrink-0" />
                <span className="truncate">{edition.ticker}</span>
              </div>

              {/* 2-Column Rich Noir Newspaper Grid */}
              <div className="grid grid-cols-1 lg:grid-cols-12 divide-y lg:divide-y-0 lg:divide-x divide-slate-800/90">
                {/* Main Lead Story Column */}
                <div className="lg:col-span-7 p-7 space-y-5">
                  <div className="space-y-2.5">
                    <div className="inline-flex items-center gap-2 text-[10px] font-bold uppercase tracking-[0.26em] text-amber-400">
                      <span>Front Page Dispatch</span>
                      <span className="text-slate-600">•</span>
                      <span>Crime & Harbor Bureau</span>
                    </div>
                    <h3 className="font-serif-noir text-2xl md:text-[26px] font-bold text-amber-100 leading-snug">
                      {edition.headline}
                    </h3>
                    <p className="text-sm font-serif-noir italic text-slate-300/95 leading-relaxed border-l-2 border-amber-500/50 pl-3.5">
                      {edition.subhead}
                    </p>
                  </div>

                  <div className="space-y-3.5 text-sm text-slate-300 leading-relaxed">
                    {edition.leadParagraphs.map((para, i) => (
                      <p key={i}>{para}</p>
                    ))}
                  </div>

                  <div className="p-4 rounded-xl bg-slate-950/75 border border-slate-800 space-y-1.5">
                    <div className="text-[10px] font-bold uppercase tracking-[0.22em] text-teal-400">
                      City Desk Brief — {edition.briefTitle}
                    </div>
                    <p className="text-xs text-slate-300 leading-relaxed">{edition.briefBody}</p>
                  </div>
                </div>

                {/* Right Archive & Harbor Telemetry Column */}
                <div className="lg:col-span-5 p-7 space-y-5 bg-[#0b1019]/55">
                  <article className="space-y-2.5 pb-5 border-b border-slate-800/90">
                    <div className="text-[10px] font-bold uppercase tracking-[0.25em] text-teal-400">
                      Archive Spotlight — October 12, 2012
                    </div>
                    <h4 className="font-serif-noir text-lg font-bold text-slate-100 leading-snug">
                      East Pier Tragedy Ruled Accidental; ADA Lead Investigator Resigns
                    </h4>
                    <p className="text-xs text-slate-400 leading-relaxed">
                      Following the sudden drowning of 21-year-old Victoria Cooper near Riverstone
                      East Pier during the Brown’s Murder inquiry, ADA Director Maxwell closed the
                      internal review. Junior detective Brian Cooper vanished from public records
                      weeks later, and lead investigator Adam Lane departed the agency shortly
                      thereafter.
                    </p>
                  </article>

                  <div className="space-y-2.5 pb-5 border-b border-slate-800/90">
                    <div className="text-[10px] font-bold uppercase tracking-[0.25em] text-rose-400">
                      Municipal Notice — Harbor Infrastructure
                    </div>
                    <h4 className="font-serif-noir text-base font-bold text-slate-100">
                      East Pier Pump Station Decommissioning (2013)
                    </h4>
                    <p className="text-xs text-slate-400 leading-relaxed">
                      Built in 1978 to drain stormwater from Elmwood’s outer rim into Riverstone
                      Bay, the subterranean pump chamber beneath Pier 4 remains sealed behind a
                      legacy four-digit keypad bulkhead.
                    </p>
                  </div>

                  <div className="rounded-xl bg-[#070b12] border border-slate-800 p-4 space-y-2">
                    <div className="flex items-center justify-between text-[10px] font-mono-terminal uppercase tracking-wider text-slate-400">
                      <span className="flex items-center gap-1.5 text-amber-300">
                        <Waves className="w-3.5 h-3.5" />
                        Harbor Tide & Weather
                      </span>
                      <span>38°F • HEAVY RAIN</span>
                    </div>
                    <div className="grid grid-cols-2 gap-2 text-[11px] font-mono-terminal">
                      <div className="p-2 rounded bg-slate-900/70 border border-slate-800/80">
                        <div className="text-slate-500 text-[10px]">HIGH TIDE</div>
                        <div className="text-slate-200 font-bold">03:15 AM</div>
                      </div>
                      <div className="p-2 rounded bg-slate-900/70 border border-slate-800/80">
                        <div className="text-slate-500 text-[10px]">FOGHORN INTERVAL</div>
                        <div className="text-slate-200 font-bold">EVERY 6 SEC</div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* ================= LITTLEHAMSTERS (DARK HACKER RELAY TERMINAL) ================= */}
          {activeSite === 'littlehamsters' && (
            <div className="max-w-4xl mx-auto rounded-2xl overflow-hidden bg-[#050b0f] border border-emerald-500/35 shadow-[0_0_45px_rgba(16,185,129,0.12)] relative">
              <div className="absolute inset-0 crt-scanlines pointer-events-none opacity-35" />
              <div className="relative z-10 p-6 md:p-7 font-mono-terminal space-y-5">
                <div className="flex items-center justify-between border-b border-emerald-500/25 pb-4 flex-wrap gap-3">
                  <div className="flex items-center gap-2.5 text-emerald-400 text-xs font-bold tracking-[0.22em]">
                    <Globe className="w-4 h-4" />
                    LITTLEHAMSTERS.COM // ANONYMOUS ONION RELAY v4.2
                  </div>
                  <span className="px-2.5 py-1 rounded bg-emerald-950/70 border border-emerald-500/40 text-[10px] text-emerald-300 font-bold">
                    SOCKET: ACTIVE • 3-HOP BOUNCE
                  </span>
                </div>

                {/* Routing Table */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-3 text-xs">
                  <div className="p-3.5 rounded-xl bg-black/70 border border-slate-800/90 space-y-1">
                    <div className="text-[10px] text-slate-500 uppercase tracking-wider">
                      HOP 01 — ORIGIN SUBNET
                    </div>
                    <div className="text-teal-300 font-bold">RIVERSTONE-HIGH-LAB</div>
                    <div className="text-[11px] text-slate-400">Workstation: RH-LAB-PC09</div>
                  </div>
                  <div className="p-3.5 rounded-xl bg-black/70 border border-slate-800/90 space-y-1">
                    <div className="text-[10px] text-slate-500 uppercase tracking-wider">
                      HOP 02 — ALIAS HANDLE
                    </div>
                    <div className="text-amber-300 font-bold">crossbar_36</div>
                    <div className="text-[11px] text-slate-400">Relay Key: LH-8841-PROXY</div>
                  </div>
                  <div className="p-3.5 rounded-xl bg-black/70 border border-slate-800/90 space-y-1">
                    <div className="text-[10px] text-slate-500 uppercase tracking-wider">
                      HOP 03 — RECIPIENT
                    </div>
                    <div className="text-emerald-300 font-bold">DETECTIVE_LANE</div>
                    <div className="text-[11px] text-slate-400">Encrypted Packet Verified</div>
                  </div>
                </div>

                {/* Live Packet Capture Log */}
                <div className="p-5 rounded-xl bg-black/80 border border-emerald-900/60 text-xs text-slate-300 space-y-2.5 leading-relaxed">
                  <div className="text-emerald-400 font-bold">
                    &gt; [RELAY TRACE — crossbar_36 // PACKET CAPTURE]
                  </div>
                  <p>
                    <span className="text-slate-500">00:14:09</span> Origin Subnet:{' '}
                    <span className="text-teal-300">RIVERSTONE-HIGH-LAB</span> (Node:{' '}
                    <code className="px-1.5 py-0.5 rounded bg-slate-900 border border-slate-700 text-amber-300">
                      RH-LAB-PC09
                    </code>
                    )
                  </p>
                  <p>
                    <span className="text-slate-500">00:14:12</span> Last Outbound Payload:
                    Extracted audio{' '}
                    <code className="px-2 py-0.5 rounded bg-emerald-950/80 border border-emerald-500/45 text-emerald-200 font-semibold">
                      2022_12_23.wav
                    </code>{' '}
                    → Adam Lane
                  </p>
                  <p>
                    <span className="text-slate-500">00:14:15</span> Secondary Header Ping:
                    Outbound probe detected toward{' '}
                    <code className="px-1.5 py-0.5 rounded bg-slate-900 border border-rose-500/35 text-rose-300">
                      vault8.com/rose
                    </code>
                  </p>
                  <div className="pt-2 border-t border-slate-800/90 flex items-center gap-2">
                    <span className="text-slate-500">OPERATOR STATUS:</span>
                    {flags.rajan_admitted_crossbar ? (
                      <span className="text-emerald-300 font-bold">
                        UNMASKED — Operator verified as Rajan (with Shane assisting).
                      </span>
                    ) : (
                      <span className="text-amber-300">
                        MASKED — Cross-reference subnet RH-LAB-PC09 against extracted evidence on
                        your Suspect Board.
                      </span>
                    )}
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* ================= GEOSCOPE (INTERACTIVE SVG TRIANGULATION MAP) ================= */}
          {activeSite === 'geoscope' && (
            <div className="max-w-6xl mx-auto space-y-4">
              {/* Top Search & Coordinate Bar */}
              <div className="rounded-2xl bg-[#0c131f] border border-slate-800/95 p-5 space-y-3.5 shadow-xl">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                  <div className="flex items-center gap-2.5">
                    <div className="w-9 h-9 rounded-xl bg-teal-500/12 border border-teal-500/35 flex items-center justify-center">
                      <Radar className="w-5 h-5 text-teal-400" />
                    </div>
                    <div>
                      <h3 className="text-base font-bold text-slate-100">
                        GeoScope — Riverstone Harbor & Elmwood Triangulation Grid
                      </h3>
                      <p className="text-[11px] text-slate-400">
                        Click any landmark pin or enter coordinates to trace underground harbor
                        conduits.
                      </p>
                    </div>
                  </div>
                  <span className="text-[10px] font-mono-terminal px-2.5 py-1 rounded-full bg-slate-950 border border-teal-500/35 text-teal-300 self-start sm:self-center">
                    GRID: 46.18°N / 123.83°W
                  </span>
                </div>

                <div className="flex gap-2">
                  <input
                    value={geoInput}
                    onChange={(e) => setGeoInput(e.target.value)}
                    onKeyDown={(e) => e.key === 'Enter' && handleGeoLookup()}
                    placeholder="Enter coordinates or landmark..."
                    className="flex-1 px-4 py-2.5 rounded-xl bg-[#060a11] border border-slate-700/90 text-xs font-mono-terminal text-slate-100 placeholder:text-slate-500 focus:outline-none focus:border-amber-400"
                  />
                  <button
                    onClick={handleGeoLookup}
                    className="px-5 py-2.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-xs uppercase tracking-wider cursor-pointer transition shrink-0"
                  >
                    Scan Grid
                  </button>
                </div>

                {geoScanMessage && (
                  <div className="px-3.5 py-2.5 rounded-xl bg-teal-950/40 border border-teal-500/35 text-xs font-mono-terminal text-teal-200 flex items-center gap-2">
                    <Radar className="w-3.5 h-3.5 text-teal-400 shrink-0" />
                    <span>{geoScanMessage}</span>
                  </div>
                )}
              </div>

              {/* Interactive SVG Map + Telemetry Details */}
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-stretch">
                {/* SVG Riverstone & Elmwood Map */}
                <div className="lg:col-span-8 rounded-2xl bg-[#060c14] border border-slate-800/95 p-3 relative overflow-hidden shadow-2xl">
                  <svg
                    viewBox="0 0 760 400"
                    className="w-full h-auto block rounded-xl bg-[#040910] select-none"
                    role="img"
                    aria-label="Interactive Riverstone Harbor and Elmwood Forest Triangulation Map"
                  >
                    <defs>
                      <pattern id="geoGrid" width="38" height="38" patternUnits="userSpaceOnUse">
                        <path
                          d="M 38 0 L 0 0 0 38"
                          fill="none"
                          stroke="rgba(45,212,191,0.08)"
                          strokeWidth="1"
                        />
                      </pattern>
                      <radialGradient id="waterGrad" cx="85%" cy="80%" r="65%">
                        <stop offset="0%" stopColor="#0d2538" stopOpacity="0.95" />
                        <stop offset="100%" stopColor="#06121e" stopOpacity="0.85" />
                      </radialGradient>
                      <radialGradient id="forestGrad" cx="20%" cy="30%" r="55%">
                        <stop offset="0%" stopColor="#0c2620" stopOpacity="0.7" />
                        <stop offset="100%" stopColor="#050c12" stopOpacity="0" />
                      </radialGradient>
                      <filter id="pinGlow" x="-40%" y="-40%" width="180%" height="180%">
                        <feGaussianBlur stdDeviation="3" result="blur" />
                        <feMerge>
                          <feMergeNode in="blur" />
                          <feMergeNode in="SourceGraphic" />
                        </feMerge>
                      </filter>
                    </defs>

                    {/* Base Topographic Grid */}
                    <rect width="760" height="400" fill="url(#geoGrid)" />

                    {/* Elmwood Forest Canopy Contour */}
                    <path
                      d="M 20 30 C 120 15, 290 25, 320 120 C 345 195, 295 290, 175 305 C 80 318, 25 250, 15 160 Z"
                      fill="url(#forestGrad)"
                      stroke="rgba(52,211,153,0.18)"
                      strokeWidth="1.2"
                      strokeDasharray="4 4"
                    />
                    <text
                      x="54"
                      y="72"
                      fill="rgba(52,211,153,0.38)"
                      fontSize="10"
                      fontFamily="monospace"
                      letterSpacing="3"
                    >
                      ELMWOOD TIMBER RESERVE
                    </text>

                    {/* Riverstone Harbor / Bay Water Mass */}
                    <path
                      d="M 465 400 C 485 335, 535 285, 588 260 C 640 235, 700 220, 760 212 L 760 400 Z"
                      fill="url(#waterGrad)"
                      stroke="rgba(56,189,248,0.35)"
                      strokeWidth="1.5"
                    />
                    {/* Shoreline Depth Contour */}
                    <path
                      d="M 498 400 C 518 352, 560 308, 610 286 C 655 266, 708 250, 760 245"
                      fill="none"
                      stroke="rgba(56,189,248,0.16)"
                      strokeWidth="1"
                      strokeDasharray="5 5"
                    />
                    <text
                      x="602"
                      y="372"
                      fill="rgba(56,189,248,0.45)"
                      fontSize="11"
                      fontFamily="monospace"
                      letterSpacing="3"
                    >
                      RIVERSTONE BAY
                    </text>

                    {/* Pier 4 Structural Docks */}
                    <g stroke="rgba(148,163,184,0.38)" strokeWidth="2">
                      <line x1="598" y1="304" x2="646" y2="322" />
                      <line x1="612" y1="286" x2="656" y2="302" />
                      <line x1="582" y1="322" x2="624" y2="340" />
                    </g>

                    {/* Surface Roads (Elmwood Road & North Ridge Loop) */}
                    <path
                      d="M 155 122 Q 285 95 418 96 Q 520 112 572 224 L 598 304"
                      fill="none"
                      stroke="rgba(148,163,184,0.2)"
                      strokeWidth="1.5"
                    />

                    {/* Triangulation Sightline from Lily's Treehouse -> East Pier */}
                    <line
                      x1="248"
                      y1="196"
                      x2="598"
                      y2="304"
                      stroke="rgba(45,212,191,0.32)"
                      strokeWidth="1.2"
                      strokeDasharray="3 6"
                    />

                    {/* Dashed Underground Storm Conduit: Windowless House -> East Pier / Pump Station */}
                    <path
                      d="M 368 254 Q 485 292 598 304"
                      fill="none"
                      stroke="#f43f5e"
                      strokeWidth="2.2"
                      strokeDasharray="7 5"
                      opacity="0.82"
                    />
                    <text
                      x="362"
                      y="268"
                      fill="rgba(251,113,133,0.88)"
                      fontSize="9"
                      fontFamily="monospace"
                      letterSpacing="1.4"
                    >
                      SUBTERRANEAN CONDUIT (2.4 KM)
                    </text>

                    {/* Animated Radar Lock-On Ring on Selected Landmark */}
                    {activeLandmark && (
                      <g key={`${activeLandmark.id}-${radarPulseKey}`}>
                        <circle
                          cx={activeLandmark.x}
                          cy={activeLandmark.y}
                          r="18"
                          fill="none"
                          stroke={activeLandmark.accent}
                          strokeWidth="1.8"
                          className="animate-radar-ring"
                        />
                        <circle
                          cx={activeLandmark.x}
                          cy={activeLandmark.y}
                          r="24"
                          fill="none"
                          stroke={activeLandmark.accent}
                          strokeWidth="1"
                          strokeDasharray="4 4"
                          opacity="0.7"
                        />
                        {/* Lock-on Crosshairs */}
                        <line
                          x1={activeLandmark.x - 30}
                          y1={activeLandmark.y}
                          x2={activeLandmark.x - 14}
                          y2={activeLandmark.y}
                          stroke={activeLandmark.accent}
                          strokeWidth="1.2"
                        />
                        <line
                          x1={activeLandmark.x + 14}
                          y1={activeLandmark.y}
                          x2={activeLandmark.x + 30}
                          y2={activeLandmark.y}
                          stroke={activeLandmark.accent}
                          strokeWidth="1.2"
                        />
                        <line
                          x1={activeLandmark.x}
                          y1={activeLandmark.y - 30}
                          x2={activeLandmark.x}
                          y2={activeLandmark.y - 14}
                          stroke={activeLandmark.accent}
                          strokeWidth="1.2"
                        />
                        <line
                          x1={activeLandmark.x}
                          y1={activeLandmark.y + 14}
                          x2={activeLandmark.x}
                          y2={activeLandmark.y + 30}
                          stroke={activeLandmark.accent}
                          strokeWidth="1.2"
                        />
                      </g>
                    )}

                    {/* Clickable Landmark Pins */}
                    {GEO_LANDMARKS.map((lm) => {
                      const isSelected = lm.id === selectedLandmarkId;
                      return (
                        <g
                          key={lm.id}
                          onClick={() => selectLandmark(lm)}
                          className="cursor-pointer group"
                        >
                          {/* Generous invisible click target */}
                          <circle cx={lm.x} cy={lm.y} r="22" fill="transparent" />
                          <circle
                            cx={lm.x}
                            cy={lm.y}
                            r={isSelected ? 10 : 7.5}
                            fill={lm.accent}
                            fillOpacity={isSelected ? 0.28 : 0.16}
                            stroke={lm.accent}
                            strokeWidth={isSelected ? 2 : 1.4}
                            filter="url(#pinGlow)"
                          />
                          <circle cx={lm.x} cy={lm.y} r={isSelected ? 4 : 3} fill="#ffffff" />

                          {/* Pin Label Pill */}
                          <g
                            transform={`translate(${
                              lm.x > 520 ? lm.x - 142 : lm.x + 14
                            }, ${lm.y - 11})`}
                          >
                            <rect
                              width="130"
                              height="20"
                              rx="5"
                              fill={isSelected ? 'rgba(15,23,42,0.95)' : 'rgba(6,11,18,0.82)'}
                              stroke={isSelected ? lm.accent : 'rgba(148,163,184,0.28)'}
                              strokeWidth="1"
                            />
                            <text
                              x="8"
                              y="13.5"
                              fill={isSelected ? '#f8fafc' : '#cbd5e1'}
                              fontSize="8.5"
                              fontFamily="monospace"
                              fontWeight="bold"
                            >
                              {lm.shortLabel}
                            </text>
                          </g>
                        </g>
                      );
                    })}

                    {/* Compass Rose Watermark */}
                    <g transform="translate(715, 42)" opacity="0.5">
                      <circle cx="0" cy="0" r="18" fill="none" stroke="#64748b" strokeWidth="1" />
                      <path d="M 0 -15 L 4 0 L 0 -3 L -4 0 Z" fill="#f59e0b" />
                      <text
                        x="-3.5"
                        y="-21"
                        fill="#f59e0b"
                        fontSize="9"
                        fontFamily="monospace"
                        fontWeight="bold"
                      >
                        N
                      </text>
                    </g>
                  </svg>
                </div>

                {/* Right Telemetry & Landmark Quick-Select Panel */}
                <div className="lg:col-span-4 rounded-2xl bg-[#0c131f] border border-slate-800/95 p-5 flex flex-col justify-between gap-4">
                  <div className="space-y-3">
                    <div className="text-[10px] font-bold uppercase tracking-[0.24em] text-amber-400">
                      Active Sector Telemetry
                    </div>

                    {activeLandmark ? (
                      <motion.div
                        key={activeLandmark.id}
                        initial={{ opacity: 0, y: 6 }}
                        animate={{ opacity: 1, y: 0 }}
                        className="p-4 rounded-xl bg-[#070b12] border space-y-2.5"
                        style={{ borderColor: `${activeLandmark.accent}66` }}
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-sm font-bold text-slate-100">
                            {activeLandmark.name}
                          </span>
                          <span
                            className="w-2.5 h-2.5 rounded-full shrink-0"
                            style={{ backgroundColor: activeLandmark.accent }}
                          />
                        </div>
                        <div className="text-[11px] font-mono-terminal text-teal-300">
                          {activeLandmark.coords}
                        </div>
                        <div className="text-[10px] font-mono-terminal uppercase tracking-wider text-amber-300/90">
                          {activeLandmark.sector}
                        </div>
                        <p className="text-xs text-slate-300 leading-relaxed pt-1 border-t border-slate-800">
                          {activeLandmark.detail}
                        </p>
                      </motion.div>
                    ) : (
                      <div className="p-4 rounded-xl bg-[#070b12] border border-slate-800 text-xs text-slate-400 leading-relaxed">
                        Select any pin on the Riverstone Triangulation Map or enter coordinates above
                        to lock radar telemetry and trace underground conduits.
                      </div>
                    )}
                  </div>

                  {/* Quick Pin Directory */}
                  <div className="space-y-1.5 border-t border-slate-800/90 pt-3.5">
                    <div className="text-[10px] font-bold uppercase tracking-[0.2em] text-slate-500">
                      Registered Grid Pins
                    </div>
                    <div className="flex flex-wrap gap-1.5">
                      {GEO_LANDMARKS.map((lm) => (
                        <button
                          key={lm.id}
                          onClick={() => selectLandmark(lm)}
                          className={`px-2.5 py-1 rounded-lg text-[11px] font-medium border transition cursor-pointer ${
                            selectedLandmarkId === lm.id
                              ? 'bg-amber-500/20 border-amber-400/60 text-amber-200'
                              : 'bg-slate-900/80 hover:bg-slate-800 border-slate-800 text-slate-300'
                          }`}
                        >
                          {lm.name}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
