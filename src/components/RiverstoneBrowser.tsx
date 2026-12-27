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
  Radio,
  ChevronLeft,
  ChevronRight,
  RotateCw,
  FileCode2,
  Compass,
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
  pinColor: string;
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
    pinColor: '#88A88A',
    keywords: ['elmwood', 'forest', 'road', 'party', 'noah'],
    telemetry: 'SIGNAL: LOW CELLULAR COVERAGE · OLD TIMBER ACCESS ROAD',
    detail:
      'Secluded woods bordering Riverstone High. Site of the Dec 23 party and the unreported Elmwood Forest Road hit-and-run against Noah Sawyer.',
  },
  {
    id: 'treehouse',
    name: "Lily's Treehouse",
    shortLabel: "LILY'S TREEHOUSE",
    coords: '46.193° N, 123.849° W',
    sector: 'ELMWOOD CANOPY · VECTOR ORIGIN',
    x: 248,
    y: 196,
    pinColor: '#B8935A',
    keywords: ['lily', 'treehouse', 'magazine', 'tide'],
    telemetry: 'TRIANGULATION NODE · 4 TIDE-CHART MAGAZINE VECTORS ALIGNED',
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
    pinColor: '#C29B61',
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
    sector: 'ELMWOOD OUTER RIM · CONDUIT ENTRY',
    x: 368,
    y: 254,
    pinColor: '#A39B8F',
    keywords: ['1.1', '52.2', 'windowless', 'house', 'cave', 'damon'],
    telemetry: 'MATCH: SUBTERRANEAN STORM CONDUIT RUNS 2.4 KM SOUTH-EAST TO PIER 4',
    detail:
      'Abandoned concrete structure near the old cave where Damon fractured his fibula trying to reach Zoey. Connects underground straight to Riverstone’s decommissioned harbor drains.',
  },
  {
    id: 'east_pier',
    name: 'East Pier / Pump Station',
    shortLabel: 'EAST PIER / PUMP STATION',
    coords: '46.174° N, 123.809° W · PIER 4',
    sector: 'SUBLEVEL B · ACTIVE POWER DRAW',
    x: 598,
    y: 304,
    pinColor: '#9B2C2C',
    keywords: ['pier', 'pump', 'harbor', 'east', '1012', 'sublevel', 'victoria'],
    telemetry: 'ANOMALY LOCK: DECOMMISSIONED 2013 · PRIVATE GENERATOR & 1.8 KHZ TURBINE ACTIVE',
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
    editionLabel: 'LATE NIGHT EDITION · ACT I',
    timestamp: 'FEB 26, 2023 · 11:50 PM',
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
    ticker:
      'STORM WARNING: GALE GUSTS 48 MPH ALONG EAST PIER · NORTH RIDGE GATE POWER INTERMITTENT',
  },
  2: {
    editionLabel: 'BREAKING UPDATE · ACT II',
    timestamp: 'FEB 27, 2023 · 12:32 AM',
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
    ticker:
      'BREAKING: NORTH RIDGE COMPOUND UNDER QUESTIONING · NOAH SAWYER FILE REOPENED BY RIVERSTONE PD',
  },
  3: {
    editionLabel: 'URGENT DISPATCH · ACT III',
    timestamp: 'FEB 27, 2023 · 01:48 AM',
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
    ticker:
      'URGENT: ADA PRESS EMBARGO IN EFFECT · TIDE FLOODING EXPECTED AT EAST PIER SUBLEVELS BY 03:15 AM',
  },
  4: {
    editionLabel: 'FLASH BULLETIN · ACT IV FINALE',
    timestamp: 'FEB 27, 2023 · 03:04 AM',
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
    ticker:
      'FLASH BULLETIN: PIER 4 ACCESS BARRICADED · BROADCAST QUEUE ARMED FOR 03:15 AM · ALL UNITS RESPONDING',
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

  // GeoScope lookup & interactive map state (starts EMPTY — no pre-filled spoiler)
  const [geoInput, setGeoInput] = useState('');
  const [selectedLandmarkId, setSelectedLandmarkId] = useState<string | null>(
    flags.deduced_harbor_location ? 'east_pier' : null
  );
  const [geoScanMessage, setGeoScanMessage] = useState<string | null>(null);

  const handleVaultSubmit = () => {
    const rose = roseAnswer.trim().toUpperCase();
    const yr = yearAnswer.trim();
    if (rose === 'WHITE' && yr === '2012') {
      audioEngine.playSfx('unlock');
      setVaultError('');
      unlockEvidence('ev_vault8_rose');
      setFlag('vault8_terminal_cracked', true);
      pushNotification(
        'Vault8 Breached — Valeria Alvarez Calling',
        'Listen to Valeria’s Encrypted VoIP on your Voice Recorder, then inspect the dusty BRIAN box in Field Scene.',
        'audio'
      );
    } else {
      audioEngine.playSfx('glitch');
      setVaultError(
        'ACCESS DENIED — Inspect the two intercepted terminal logs above to verify the witness rose color and the 4-digit year Vault8 was founded.'
      );
    }
  };

  const selectLandmark = (lm: GeoLandmark) => {
    audioEngine.playSfx('click');
    setSelectedLandmarkId(lm.id);
    setGeoScanMessage(`${lm.name.toUpperCase()} (${lm.coords}) — ${lm.telemetry}`);
  };

  const handleGeoLookup = () => {
    audioEngine.playSfx('click');
    const q = geoInput.trim().toLowerCase();
    if (!q) {
      setGeoScanMessage(
        'Enter coordinates or a Riverstone landmark, or select any pin on the survey chart.'
      );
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
      setGeoScanMessage(`SURVEY LOCK: ${matched.name} (${matched.coords}) — ${matched.telemetry}`);
    } else {
      setSelectedLandmarkId(null);
      setGeoScanMessage(
        'No registered survey match for that query. Try coordinates from Valeria’s call or click a landmark pin directly.'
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
      security: 'LOCAL ARCHIVE',
    },
    {
      id: 'littlehamsters',
      url: 'littlehamsters.com/relay/node-09',
      label: 'LittleHamsters',
      security: 'PROXY RELAY',
    },
    {
      id: 'geoscope',
      url: 'geoscope.com/riverstone-grid',
      label: 'GeoScope',
      security: 'SURVEY GRID',
    },
    {
      id: 'vault8',
      url: 'vault8.com/rose',
      label: 'Vault8',
      security: 'RESTRICTED',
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
    <div className="w-full h-full flex flex-col bg-[#0B0C0E] p-3 md:p-4 overflow-hidden text-[#EAE4D9]">
      {/* Grounded Matte Desktop Browser Window */}
      <div className="flex-1 min-h-0 flex flex-col rounded-md overflow-hidden border border-white/12 bg-[#141518] shadow-[0_24px_65px_rgba(0,0,0,0.75)]">
        {/* Minimal Dark Titlebar & Calm Tabs */}
        <div className="px-3.5 pt-2 bg-[#1C1D21] border-b border-white/10 flex items-end justify-between gap-4 shrink-0">
          <div className="flex items-end gap-3 overflow-x-auto min-w-0">
            {/* Muted Hardware Window Controls */}
            <div className="flex items-center gap-1.5 pb-2.5 pr-1 shrink-0 opacity-65">
              <span className="w-2.5 h-2.5 rounded-full bg-[#4A4B50]" />
              <span className="w-2.5 h-2.5 rounded-full bg-[#4A4B50]" />
              <span className="w-2.5 h-2.5 rounded-full bg-[#4A4B50]" />
            </div>

            {/* Calm Desktop Tabs */}
            <div className="flex items-end gap-1">
              {bookmarks.map((bm) => {
                const isActive = activeSite === bm.id;
                return (
                  <button
                    key={bm.id}
                    type="button"
                    disabled={bm.locked}
                    onClick={() => {
                      audioEngine.playSfx('click');
                      setActiveSite(bm.id);
                    }}
                    className={`flex items-center gap-2 px-3.5 py-2 rounded-t-[4px] text-xs font-medium border-t border-x transition shrink-0 ${
                      bm.locked
                        ? 'bg-[#17181B] border-transparent text-[#57544F] cursor-not-allowed'
                        : isActive
                        ? 'bg-[#141518] border-white/12 text-[#EAE4D9] relative -mb-px pb-[9px]'
                        : 'bg-[#18191D] hover:bg-[#23252A] border-transparent text-[#A39B8F] hover:text-[#EAE4D9] cursor-pointer'
                    }`}
                  >
                    {bm.locked ? (
                      <Lock className="w-3 h-3 text-[#57544F]" />
                    ) : bm.id === 'vault8' ? (
                      <Terminal className="w-3.5 h-3.5 text-[#9B2C2C]" />
                    ) : bm.id === 'gazette' ? (
                      <Newspaper className="w-3.5 h-3.5 text-[#B8935A]" />
                    ) : bm.id === 'geoscope' ? (
                      <MapPin className="w-3.5 h-3.5 text-[#A39B8F]" />
                    ) : (
                      <Globe className="w-3.5 h-3.5 text-[#88A88A]" />
                    )}
                    <span>{bm.label}</span>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="hidden lg:flex items-center gap-2 pb-2 text-[10px] font-mono-terminal text-[#6E685F] shrink-0">
            RIVERSTONE LOCAL NET
          </div>
        </div>

        {/* Clean Address Bar */}
        <div className="px-3.5 py-2 bg-[#141518] border-b border-white/8 flex items-center gap-2.5 shrink-0">
          <div className="flex items-center gap-1 text-[#6E685F] shrink-0">
            <span className="p-1">
              <ChevronLeft className="w-3.5 h-3.5" />
            </span>
            <span className="p-1">
              <ChevronRight className="w-3.5 h-3.5" />
            </span>
            <button
              type="button"
              onClick={() => audioEngine.playSfx('click')}
              className="p-1 rounded hover:bg-white/5 hover:text-[#EAE4D9] transition cursor-pointer"
              title="Refresh page"
            >
              <RotateCw className="w-3.5 h-3.5" />
            </button>
          </div>

          <div className="flex-1 flex items-center justify-between gap-3 px-3 py-1.5 rounded-sm bg-[#0E0F11] border border-white/10 text-xs font-mono-terminal">
            <div className="flex items-center gap-2 min-w-0">
              <Lock className="w-3 h-3 shrink-0 text-[#6E685F]" />
              <span className="text-[#6E685F] select-none">https://</span>
              <span className="text-[#EAE4D9] truncate">{activeBookmark.url}</span>
            </div>
            <span className="hidden sm:inline text-[10px] tracking-wider text-[#6E685F] shrink-0">
              {activeBookmark.security}
            </span>
          </div>
        </div>

        {/* Main Viewport */}
        <div className="flex-1 overflow-y-auto p-5 md:p-6 bg-[#101114]">
          {/* ================= RIVERSTONE GAZETTE (AUTHENTIC WARM BROADSHEET) ================= */}
          {activeSite === 'gazette' && (
            <div className="max-w-5xl mx-auto rounded-[2px] bg-[#EBE4D5] text-[#1F1B18] border border-[#C6B797] overflow-hidden shadow-[0_20px_50px_rgba(0,0,0,0.6)]">
              {/* Classic Broadsheet Masthead */}
              <div className="px-7 py-5 border-b-2 border-double border-[#1F1B18]/45 bg-[#E6DEC8] flex flex-col md:flex-row md:items-end md:justify-between gap-3">
                <div>
                  <div className="text-[10px] font-mono-terminal uppercase tracking-[0.26em] text-[#524940]">
                    Vol. XCIV · No. 58 · {edition.editionLabel}
                  </div>
                  <h2 className="font-serif-noir text-3xl md:text-4xl font-bold text-[#1A1613] tracking-tight mt-0.5">
                    The Riverstone Gazette
                  </h2>
                </div>

                <div className="flex items-center gap-3 flex-wrap">
                  <span className="text-[11px] font-mono-terminal text-[#524940]">
                    {edition.timestamp}
                  </span>
                  <span className="text-[10px] px-2 py-0.5 border border-[#7F1D1D] text-[#7F1D1D] font-mono-terminal font-bold uppercase tracking-widest">
                    City Edition
                  </span>
                </div>
              </div>

              {/* Inked Wire Bulletin Strip */}
              <div className="px-7 py-2 bg-[#DFD6C0] border-b border-[#1F1B18]/20 flex items-center gap-2.5 text-[11px] font-mono-terminal text-[#38312B]">
                <Radio className="w-3.5 h-3.5 text-[#7F1D1D] shrink-0" />
                <span className="truncate">{edition.ticker}</span>
              </div>

              {/* 2-Column Broadsheet Grid with Column Rule */}
              <div className="grid grid-cols-1 lg:grid-cols-12 divide-y lg:divide-y-0 lg:divide-x divide-[#1F1B18]/20">
                {/* Main Lead Story Column */}
                <div className="lg:col-span-7 p-7 space-y-5">
                  <div className="space-y-2.5">
                    <div className="text-[10px] font-mono-terminal font-bold uppercase tracking-[0.24em] text-[#7F1D1D]">
                      Front Page · Crime & Harbor Bureau
                    </div>
                    <h3 className="font-serif-noir text-2xl md:text-[28px] font-bold text-[#1A1613] leading-snug">
                      {edition.headline}
                    </h3>
                    <p className="text-sm font-serif-noir italic text-[#423A32] leading-relaxed border-l-2 border-[#7F1D1D]/70 pl-3.5">
                      {edition.subhead}
                    </p>
                  </div>

                  <div className="space-y-3.5 text-[14px] text-[#26211D] leading-relaxed font-serif-noir">
                    {edition.leadParagraphs.map((para, i) => (
                      <p key={i}>{para}</p>
                    ))}
                  </div>

                  <div className="p-4 bg-[#E2D9C4] border border-[#1F1B18]/20 space-y-1.5">
                    <div className="text-[10px] font-mono-terminal font-bold uppercase tracking-[0.2em] text-[#1F1B18]">
                      City Desk Brief — {edition.briefTitle}
                    </div>
                    <p className="text-xs text-[#38312B] leading-relaxed">{edition.briefBody}</p>
                  </div>
                </div>

                {/* Right Archive & Harbor Almanac Column */}
                <div className="lg:col-span-5 p-7 space-y-5 bg-[#E6DEC8]/65">
                  <article className="space-y-2 pb-5 border-b border-[#1F1B18]/20">
                    <div className="text-[10px] font-mono-terminal font-bold uppercase tracking-[0.22em] text-[#524940]">
                      Archive Clipping · October 12, 2012
                    </div>
                    <h4 className="font-serif-noir text-lg font-bold text-[#1A1613] leading-snug">
                      East Pier Tragedy Ruled Accidental; ADA Lead Investigator Resigns
                    </h4>
                    <p className="text-xs text-[#38312B] leading-relaxed font-serif-noir">
                      Following the sudden drowning of 21-year-old Victoria Cooper near Riverstone
                      East Pier during the Brown’s Murder inquiry, ADA Director Maxwell closed the
                      internal review. Junior detective Brian Cooper vanished from public records
                      weeks later, and lead investigator Adam Lane departed the agency shortly
                      thereafter.
                    </p>
                  </article>

                  <div className="space-y-2 pb-5 border-b border-[#1F1B18]/20">
                    <div className="text-[10px] font-mono-terminal font-bold uppercase tracking-[0.22em] text-[#7F1D1D]">
                      Municipal Notice · Harbor Infrastructure
                    </div>
                    <h4 className="font-serif-noir text-base font-bold text-[#1A1613]">
                      East Pier Pump Station Decommissioning (2013)
                    </h4>
                    <p className="text-xs text-[#38312B] leading-relaxed font-serif-noir">
                      Built in 1978 to drain stormwater from Elmwood’s outer rim into Riverstone
                      Bay, the subterranean pump chamber beneath Pier 4 remains sealed behind a
                      legacy four-digit keypad bulkhead.
                    </p>
                  </div>

                  <div className="bg-[#DFD6C0] border border-[#1F1B18]/20 p-4 space-y-2.5">
                    <div className="flex items-center justify-between text-[10px] font-mono-terminal uppercase tracking-wider text-[#524940]">
                      <span className="flex items-center gap-1.5 font-bold text-[#1F1B18]">
                        <Waves className="w-3.5 h-3.5 text-[#524940]" />
                        Harbor Tide Almanac
                      </span>
                      <span>38°F · Heavy Rain</span>
                    </div>
                    <div className="grid grid-cols-2 gap-2 text-[11px] font-mono-terminal">
                      <div className="p-2 bg-[#EBE4D5] border border-[#1F1B18]/15">
                        <div className="text-[#6B6153] text-[9px] uppercase">High Tide</div>
                        <div className="text-[#1F1B18] font-bold">03:15 AM</div>
                      </div>
                      <div className="p-2 bg-[#EBE4D5] border border-[#1F1B18]/15">
                        <div className="text-[#6B6153] text-[9px] uppercase">Foghorn Interval</div>
                        <div className="text-[#1F1B18] font-bold">Every 6 Sec</div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* ================= VAULT8 (AUSTERE COVERT DARK-WEB TERMINAL) ================= */}
          {activeSite === 'vault8' && (
            <div className="max-w-3xl mx-auto rounded-[2px] overflow-hidden border border-[#88A88A]/25 bg-[#0D0F0E] relative shadow-[0_24px_60px_rgba(0,0,0,0.75)]">
              <div className="absolute inset-0 crt-scanlines pointer-events-none opacity-30" />
              <div className="p-6 md:p-7 font-mono-terminal space-y-5 relative z-10">
                <div className="flex items-center justify-between border-b border-white/10 pb-4 gap-4">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-[2px] bg-[#161918] border border-white/12 flex items-center justify-center">
                      <Terminal className="w-4 h-4 text-[#88A88A]" />
                    </div>
                    <div>
                      <div className="text-xs font-bold tracking-[0.24em] text-[#EAE4D9]">
                        VAULT8 // ROOT PROTOCOL
                      </div>
                      <div className="text-[11px] text-[#88A88A]/80 mt-0.5">
                        HOST: VALERIA_A · NODE: PIER-ZERO · ADMIN_SIG: B.C.
                      </div>
                    </div>
                  </div>
                  {!vaultIconFailed && (
                    <img
                      src="./assets/images/app_icon.jpg"
                      alt="Vault8 Rose Emblem"
                      onError={() => setVaultIconFailed(true)}
                      className="w-11 h-11 rounded-[2px] border border-white/15 object-cover shrink-0 opacity-85"
                    />
                  )}
                </div>

                <div className="p-4 bg-[#090B0A] border border-white/10 text-xs text-[#C9D2C9] space-y-2 leading-relaxed">
                  <p className="text-[#88A88A]">&gt; SESSION RESTORED: DETECTIVE ADAM LANE.</p>
                  <p>
                    &gt; YOU EXPOSED KYLE’S HIT-AND-RUN. TO UNLOCK VALERIA ALVAREZ’S ENCRYPTED
                    TESTIMONY, ENTER THE TWO TRUTHS OF THE ARCHITECT:
                  </p>
                  <p className="text-[#C28B4E]">
                    &gt; PROMPT: &quot;Black Rose for the guilty we bury. _____ Rose for the witness
                    we swore to protect. Forged in the year Victoria Cooper drowned.&quot;
                  </p>
                </div>

                {/* Intercepted Log Fragments */}
                <div className="space-y-2.5">
                  <div className="text-[10px] uppercase tracking-[0.22em] text-[#6E685F] flex items-center gap-1.5">
                    <FileCode2 className="w-3.5 h-3.5 text-[#C28B4E]" />
                    Intercepted Server Fragments
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    <button
                      type="button"
                      onClick={() => {
                        audioEngine.playSfx('click');
                        setActiveLogTab(activeLogTab === 'log1' ? 'none' : 'log1');
                      }}
                      className={`text-left px-3.5 py-2.5 rounded-[2px] border text-xs transition cursor-pointer flex items-center justify-between ${
                        activeLogTab === 'log1'
                          ? 'bg-[#181B19] border-[#C28B4E]/60 text-[#EAE4D9]'
                          : 'bg-[#111312] hover:bg-[#171A18] border-white/10 text-[#A39B8F]'
                      }`}
                    >
                      <span className="flex items-center gap-2">
                        <Eye className="w-3.5 h-3.5 text-[#C28B4E]" />
                        ENC_01 // ROSE_PROTOCOL.log
                      </span>
                      <span className="text-[10px] text-[#6E685F]">
                        {activeLogTab === 'log1' ? 'OPEN' : 'VIEW'}
                      </span>
                    </button>

                    <button
                      type="button"
                      onClick={() => {
                        audioEngine.playSfx('click');
                        setActiveLogTab(activeLogTab === 'log2' ? 'none' : 'log2');
                      }}
                      className={`text-left px-3.5 py-2.5 rounded-[2px] border text-xs transition cursor-pointer flex items-center justify-between ${
                        activeLogTab === 'log2'
                          ? 'bg-[#181B19] border-[#88A88A]/60 text-[#EAE4D9]'
                          : 'bg-[#111312] hover:bg-[#171A18] border-white/10 text-[#A39B8F]'
                      }`}
                    >
                      <span className="flex items-center gap-2">
                        <Eye className="w-3.5 h-3.5 text-[#88A88A]" />
                        ENC_02 // DOMAIN_WHOIS.dat
                      </span>
                      <span className="text-[10px] text-[#6E685F]">
                        {activeLogTab === 'log2' ? 'OPEN' : 'VIEW'}
                      </span>
                    </button>
                  </div>

                  <AnimatePresence mode="wait">
                    {activeLogTab === 'log1' && (
                      <motion.div
                        key="log1"
                        initial={{ opacity: 0, y: -3 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -3 }}
                        className="p-3.5 bg-[#121412] border border-[#C28B4E]/35 text-xs text-[#DDD5C4] space-y-1 leading-relaxed"
                      >
                        <div className="text-[10px] text-[#C28B4E] uppercase tracking-widest">
                          [DECRYPTED FRAGMENT — VALERIA’S HANDOFF NOTE]
                        </div>
                        <p>
                          &quot;Every target in Riverstone receives one of two petals. Black for the
                          corrupt who signed off on a lie. Its pale opposite — unstained, pure white
                          as winter frost over Elmwood — for the innocent witness we pull out of
                          harm’s way.&quot;
                        </p>
                      </motion.div>
                    )}

                    {activeLogTab === 'log2' && (
                      <motion.div
                        key="log2"
                        initial={{ opacity: 0, y: -3 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -3 }}
                        className="p-3.5 bg-[#121513] border border-[#88A88A]/35 text-xs text-[#D1DCD1] space-y-1 leading-relaxed"
                      >
                        <div className="text-[10px] text-[#88A88A] uppercase tracking-widest">
                          [WHOIS ARCHIVE — VAULT8.COM REGISTRAR RECORD]
                        </div>
                        <p>
                          DOMAIN: vault8.com · CREATED: November 2012 (14 days after ADA East Pier
                          Case #11-049 was ruled accidental on Oct 12, 2012) · OWNER_SIG: B.C.
                        </p>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>

                {flags.vault8_terminal_cracked ? (
                  <div className="p-4 bg-[#141C16] border border-[#88A88A]/45 space-y-1.5">
                    <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#A8C9A8]">
                      <CheckCircle2 className="w-4 h-4" />
                      Rose Gate Breached — Manifesto Decrypted
                    </div>
                    <p className="text-xs text-[#D5E0D5] leading-relaxed">
                      Vault8 Manifesto logged to your Evidence Folder. Valeria Alvarez’s encrypted
                      VoIP call is unlocked on your Voice Recorder, and the 2012 ADA Flashback is
                      available in Field Scene.
                    </p>
                  </div>
                ) : (
                  <div className="space-y-4">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div className="space-y-1.5">
                        <label className="text-[10px] text-[#A39B8F] uppercase tracking-wider">
                          1. Innocent Witness Rose Color
                        </label>
                        <input
                          value={roseAnswer}
                          onChange={(e) => setRoseAnswer(e.target.value)}
                          placeholder="ENTER ROSE COLOR"
                          className="w-full px-3.5 py-2.5 rounded-[2px] bg-[#080A09] border border-white/15 text-sm text-[#EAE4D9] placeholder:text-[#4F534F] uppercase tracking-widest focus:outline-none focus:border-[#C28B4E]"
                        />
                      </div>
                      <div className="space-y-1.5">
                        <label className="text-[10px] text-[#A39B8F] uppercase tracking-wider">
                          2. Year Vault8 Was Founded
                        </label>
                        <input
                          value={yearAnswer}
                          onChange={(e) => setYearAnswer(e.target.value)}
                          onKeyDown={(e) => e.key === 'Enter' && handleVaultSubmit()}
                          maxLength={4}
                          placeholder="ENTER 4-DIGIT YEAR"
                          className="w-full px-3.5 py-2.5 rounded-[2px] bg-[#080A09] border border-white/15 text-sm text-[#EAE4D9] placeholder:text-[#4F534F] tracking-widest focus:outline-none focus:border-[#C28B4E]"
                        />
                      </div>
                    </div>

                    {vaultError && (
                      <div className="flex items-start gap-2 text-xs text-[#E3C6C6] bg-[#211414] border border-[#9B2C2C]/50 p-3">
                        <ShieldAlert className="w-4 h-4 shrink-0 mt-0.5 text-[#B85050]" />
                        <span>{vaultError}</span>
                      </div>
                    )}

                    <button
                      type="button"
                      onClick={handleVaultSubmit}
                      className="w-full py-3 rounded-[2px] bg-[#7F1D1D] hover:bg-[#9B2C2C] border border-[#B34B4B]/40 text-[#EAE4D9] font-bold text-xs uppercase tracking-[0.24em] transition cursor-pointer"
                    >
                      Execute Rose Override
                    </button>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* ================= LITTLEHAMSTERS (AUSTERE PROXY LOG) ================= */}
          {activeSite === 'littlehamsters' && (
            <div className="max-w-4xl mx-auto rounded-[2px] overflow-hidden bg-[#0E100F] border border-[#88A88A]/25 relative shadow-[0_20px_50px_rgba(0,0,0,0.65)]">
              <div className="absolute inset-0 crt-scanlines pointer-events-none opacity-25" />
              <div className="relative z-10 p-6 md:p-7 font-mono-terminal space-y-5">
                <div className="flex items-center justify-between border-b border-white/10 pb-4 flex-wrap gap-3">
                  <div className="flex items-center gap-2.5 text-[#88A88A] text-xs font-bold tracking-[0.2em]">
                    <Globe className="w-4 h-4" />
                    LITTLEHAMSTERS.COM // ANONYMOUS RELAY LOG
                  </div>
                  <span className="px-2.5 py-0.5 bg-[#151B16] border border-[#88A88A]/35 text-[10px] text-[#A8C9A8]">
                    SOCKET ACTIVE · 3-HOP BOUNCE
                  </span>
                </div>

                {/* Routing Table */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-3 text-xs">
                  <div className="p-3.5 bg-[#0A0C0B] border border-white/10 space-y-1">
                    <div className="text-[10px] text-[#6E685F] uppercase tracking-wider">
                      Hop 01 — Origin Subnet
                    </div>
                    <div className="text-[#EAE4D9] font-bold">RIVERSTONE-HIGH-LAB</div>
                    <div className="text-[11px] text-[#A39B8F]">Workstation: RH-LAB-PC09</div>
                  </div>
                  <div className="p-3.5 bg-[#0A0C0B] border border-white/10 space-y-1">
                    <div className="text-[10px] text-[#6E685F] uppercase tracking-wider">
                      Hop 02 — Alias Handle
                    </div>
                    <div className="text-[#C28B4E] font-bold">crossbar_36</div>
                    <div className="text-[11px] text-[#A39B8F]">Relay Key: LH-8841-PROXY</div>
                  </div>
                  <div className="p-3.5 bg-[#0A0C0B] border border-white/10 space-y-1">
                    <div className="text-[10px] text-[#6E685F] uppercase tracking-wider">
                      Hop 03 — Recipient
                    </div>
                    <div className="text-[#88A88A] font-bold">DETECTIVE_LANE</div>
                    <div className="text-[11px] text-[#A39B8F]">Encrypted Packet Verified</div>
                  </div>
                </div>

                {/* Packet Capture Log */}
                <div className="p-5 bg-[#090B0A] border border-white/10 text-xs text-[#C7CEC7] space-y-2.5 leading-relaxed">
                  <div className="text-[#88A88A] font-bold">
                    &gt; [RELAY TRACE — crossbar_36 // PACKET CAPTURE]
                  </div>
                  <p>
                    <span className="text-[#6E685F]">00:14:09</span> Origin Subnet:{' '}
                    <span className="text-[#EAE4D9]">RIVERSTONE-HIGH-LAB</span> (Node:{' '}
                    <code className="px-1.5 py-0.5 bg-[#151716] border border-white/10 text-[#C28B4E]">
                      RH-LAB-PC09
                    </code>
                    )
                  </p>
                  <p>
                    <span className="text-[#6E685F]">00:14:12</span> Last Outbound Payload:
                    Extracted audio{' '}
                    <code className="px-2 py-0.5 bg-[#151D17] border border-[#88A88A]/35 text-[#B9D4B9]">
                      2022_12_23.wav
                    </code>{' '}
                    → Adam Lane
                  </p>
                  <p>
                    <span className="text-[#6E685F]">00:14:15</span> Secondary Header Ping: Outbound
                    probe detected toward{' '}
                    <code className="px-1.5 py-0.5 bg-[#1B1414] border border-[#9B2C2C]/40 text-[#E0B8B8]">
                      vault8.com/rose
                    </code>
                  </p>
                  <div className="pt-2.5 border-t border-white/10 flex items-center gap-2">
                    <span className="text-[#6E685F]">OPERATOR STATUS:</span>
                    {flags.rajan_admitted_crossbar ? (
                      <span className="text-[#88A88A] font-semibold">
                        UNMASKED — Operator verified as Rajan (with Shane assisting).
                      </span>
                    ) : (
                      <span className="text-[#C28B4E]">
                        MASKED — Cross-reference subnet RH-LAB-PC09 against extracted evidence on
                        your Suspect Board.
                      </span>
                    )}
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* ================= GEOSCOPE (GROUNDED CARTOGRAPHIC TOPOGRAPHIC MAP) ================= */}
          {activeSite === 'geoscope' && (
            <div className="max-w-6xl mx-auto space-y-4">
              {/* Top Coordinate & Survey Lookup Bar */}
              <div className="rounded-[2px] bg-[#18191D] border border-white/10 p-4 space-y-3">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                  <div className="flex items-center gap-2.5">
                    <div className="w-9 h-9 rounded-[2px] bg-[#141518] border border-white/12 flex items-center justify-center">
                      <Compass className="w-4 h-4 text-[#B8935A]" />
                    </div>
                    <div>
                      <h3 className="text-base font-serif-noir font-semibold text-[#EAE4D9]">
                        GeoScope — Riverstone Harbor & Elmwood Topographic Survey
                      </h3>
                      <p className="text-[11px] text-[#A39B8F]">
                        Select any map pin or enter coordinates to trace drainage conduits and
                        triangulation bearings.
                      </p>
                    </div>
                  </div>
                  <span className="text-[10px] font-mono-terminal px-2.5 py-1 bg-[#121316] border border-white/10 text-[#A39B8F] self-start sm:self-center">
                    DATUM 46.18°N · 123.83°W
                  </span>
                </div>

                <div className="flex gap-2">
                  <input
                    value={geoInput}
                    onChange={(e) => setGeoInput(e.target.value)}
                    onKeyDown={(e) => e.key === 'Enter' && handleGeoLookup()}
                    placeholder="Enter coordinates or landmark name..."
                    className="flex-1 px-3.5 py-2 rounded-[2px] bg-[#0E0F11] border border-white/12 text-xs font-mono-terminal text-[#EAE4D9] placeholder:text-[#6E685F] focus:outline-none focus:border-[#B8935A]"
                  />
                  <button
                    type="button"
                    onClick={handleGeoLookup}
                    className="px-4 py-2 rounded-[2px] bg-[#2B251C] hover:bg-[#382F22] border border-[#B8935A]/60 text-[#EAE4D9] font-mono-terminal text-xs uppercase tracking-wider cursor-pointer transition shrink-0"
                  >
                    Plot Grid
                  </button>
                </div>

                {geoScanMessage && (
                  <div className="px-3.5 py-2 bg-[#141518] border-l-2 border-[#B8935A] text-xs font-mono-terminal text-[#EAE4D9]">
                    {geoScanMessage}
                  </div>
                )}
              </div>

              {/* Cartographic Map + Survey Notes */}
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-stretch">
                {/* Muted Slate / Parchment Topographic SVG Chart */}
                <div className="lg:col-span-8 rounded-[2px] bg-[#16171A] border border-white/12 p-3 relative overflow-hidden">
                  <svg
                    viewBox="0 0 760 400"
                    className="w-full h-auto block bg-[#1B1D20] border border-white/8 select-none"
                    role="img"
                    aria-label="Interactive Riverstone Harbor and Elmwood Forest Topographic Chart"
                  >
                    <defs>
                      <pattern id="surveyGrid" width="38" height="38" patternUnits="userSpaceOnUse">
                        <path
                          d="M 38 0 L 0 0 0 38"
                          fill="none"
                          stroke="rgba(234,228,217,0.06)"
                          strokeWidth="1"
                        />
                      </pattern>
                    </defs>

                    {/* Base Survey Grid */}
                    <rect width="760" height="400" fill="url(#surveyGrid)" />

                    {/* Elmwood Forest Contour */}
                    <path
                      d="M 20 30 C 120 15, 290 25, 320 120 C 345 195, 295 290, 175 305 C 80 318, 25 250, 15 160 Z"
                      fill="#1F2621"
                      stroke="rgba(136,168,138,0.28)"
                      strokeWidth="1.2"
                      strokeDasharray="4 4"
                    />
                    <text
                      x="54"
                      y="72"
                      fill="rgba(234,228,217,0.34)"
                      fontSize="10"
                      fontFamily="monospace"
                      letterSpacing="2.5"
                    >
                      ELMWOOD TIMBER RESERVE
                    </text>

                    {/* Riverstone Bay Water Mass (Muted Slate Navy) */}
                    <path
                      d="M 465 400 C 485 335, 535 285, 588 260 C 640 235, 700 220, 760 212 L 760 400 Z"
                      fill="#18222B"
                      stroke="rgba(163,155,143,0.32)"
                      strokeWidth="1.4"
                    />
                    <path
                      d="M 498 400 C 518 352, 560 308, 610 286 C 655 266, 708 250, 760 245"
                      fill="none"
                      stroke="rgba(234,228,217,0.14)"
                      strokeWidth="1"
                      strokeDasharray="5 5"
                    />
                    <text
                      x="600"
                      y="372"
                      fill="rgba(234,228,217,0.36)"
                      fontSize="11"
                      fontFamily="monospace"
                      letterSpacing="2.5"
                    >
                      RIVERSTONE BAY
                    </text>

                    {/* Pier 4 Structural Docks */}
                    <g stroke="rgba(234,228,217,0.35)" strokeWidth="2">
                      <line x1="598" y1="304" x2="646" y2="322" />
                      <line x1="612" y1="286" x2="656" y2="302" />
                      <line x1="582" y1="322" x2="624" y2="340" />
                    </g>

                    {/* Surface Roads */}
                    <path
                      d="M 155 122 Q 285 95 418 96 Q 520 112 572 224 L 598 304"
                      fill="none"
                      stroke="rgba(234,228,217,0.22)"
                      strokeWidth="1.4"
                    />

                    {/* Compass Bearing from Lily's Treehouse -> East Pier */}
                    <line
                      x1="248"
                      y1="196"
                      x2="598"
                      y2="304"
                      stroke="rgba(184,147,90,0.42)"
                      strokeWidth="1.2"
                      strokeDasharray="4 6"
                    />

                    {/* Subterranean Storm Conduit: Windowless House -> Pier 4 */}
                    <path
                      d="M 368 254 Q 485 292 598 304"
                      fill="none"
                      stroke="#9B2C2C"
                      strokeWidth="2.2"
                      strokeDasharray="6 4"
                    />
                    <text
                      x="312"
                      y="283"
                      fill="#C98A8A"
                      fontSize="8.5"
                      fontFamily="monospace"
                      letterSpacing="1.1"
                    >
                      STORM CONDUIT (2.4 KM)
                    </text>

                    {/* Static Precision Surveyor Crosshair on Active Landmark */}
                    {activeLandmark && (
                      <g>
                        <circle
                          cx={activeLandmark.x}
                          cy={activeLandmark.y}
                          r="20"
                          fill="none"
                          stroke={activeLandmark.pinColor}
                          strokeWidth="1.2"
                          strokeDasharray="3 3"
                          opacity="0.85"
                        />
                        <line
                          x1={activeLandmark.x - 28}
                          y1={activeLandmark.y}
                          x2={activeLandmark.x - 12}
                          y2={activeLandmark.y}
                          stroke={activeLandmark.pinColor}
                          strokeWidth="1.2"
                        />
                        <line
                          x1={activeLandmark.x + 12}
                          y1={activeLandmark.y}
                          x2={activeLandmark.x + 28}
                          y2={activeLandmark.y}
                          stroke={activeLandmark.pinColor}
                          strokeWidth="1.2"
                        />
                        <line
                          x1={activeLandmark.x}
                          y1={activeLandmark.y - 28}
                          x2={activeLandmark.x}
                          y2={activeLandmark.y - 12}
                          stroke={activeLandmark.pinColor}
                          strokeWidth="1.2"
                        />
                        <line
                          x1={activeLandmark.x}
                          y1={activeLandmark.y + 12}
                          x2={activeLandmark.x}
                          y2={activeLandmark.y + 28}
                          stroke={activeLandmark.pinColor}
                          strokeWidth="1.2"
                        />
                      </g>
                    )}

                    {/* Clickable Brass & Crimson Map Pins */}
                    {GEO_LANDMARKS.map((lm) => {
                      const isSelected = lm.id === selectedLandmarkId;
                      return (
                        <g
                          key={lm.id}
                          onClick={() => selectLandmark(lm)}
                          className="cursor-pointer"
                        >
                          <circle cx={lm.x} cy={lm.y} r="22" fill="transparent" />
                          <circle
                            cx={lm.x}
                            cy={lm.y}
                            r={isSelected ? 9 : 7}
                            fill={lm.pinColor}
                            fillOpacity={isSelected ? 0.35 : 0.22}
                            stroke={lm.pinColor}
                            strokeWidth={isSelected ? 2 : 1.3}
                          />
                          <circle cx={lm.x} cy={lm.y} r={isSelected ? 3.5 : 2.8} fill="#EAE4D9" />

                          {/* Map Label Tag */}
                          <g
                            transform={`translate(${
                              lm.x > 520 ? lm.x - 142 : lm.x + 14
                            }, ${lm.y - 10})`}
                          >
                            <rect
                              width="130"
                              height="19"
                              rx="2"
                              fill={isSelected ? '#E6DEC8' : 'rgba(20,21,24,0.9)'}
                              stroke={isSelected ? lm.pinColor : 'rgba(234,228,217,0.2)'}
                              strokeWidth="1"
                            />
                            <text
                              x="7"
                              y="12.8"
                              fill={isSelected ? '#1F1B18' : '#EAE4D9'}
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

                    {/* Brass Compass Rose */}
                    <g transform="translate(716, 42)" opacity="0.65">
                      <circle cx="0" cy="0" r="16" fill="none" stroke="#6E685F" strokeWidth="1" />
                      <path d="M 0 -13 L 3.5 0 L 0 -2.5 L -3.5 0 Z" fill="#B8935A" />
                      <text
                        x="-3.5"
                        y="-19"
                        fill="#B8935A"
                        fontSize="9"
                        fontFamily="monospace"
                        fontWeight="bold"
                      >
                        N
                      </text>
                    </g>
                  </svg>
                </div>

                {/* Right Survey Notes & Pin Directory */}
                <div className="lg:col-span-4 rounded-[2px] bg-[#18191D] border border-white/10 p-5 flex flex-col justify-between gap-4">
                  <div className="space-y-3">
                    <div className="text-[10px] font-mono-terminal uppercase tracking-[0.22em] text-[#B8935A]">
                      Survey Sector Readout
                    </div>

                    {activeLandmark ? (
                      <motion.div
                        key={activeLandmark.id}
                        initial={{ opacity: 0, y: 4 }}
                        animate={{ opacity: 1, y: 0 }}
                        className="p-4 rounded-[2px] bg-[#121316] border border-white/12 space-y-2"
                        style={{ borderLeftColor: activeLandmark.pinColor, borderLeftWidth: '3px' }}
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-sm font-serif-noir font-semibold text-[#EAE4D9]">
                            {activeLandmark.name}
                          </span>
                          <span
                            className="w-2.5 h-2.5 rounded-full shrink-0"
                            style={{ backgroundColor: activeLandmark.pinColor }}
                          />
                        </div>
                        <div className="text-[11px] font-mono-terminal text-[#B8935A]">
                          {activeLandmark.coords}
                        </div>
                        <div className="text-[10px] font-mono-terminal uppercase tracking-wider text-[#A39B8F]">
                          {activeLandmark.sector}
                        </div>
                        <p className="text-xs text-[#D5CEC2] leading-relaxed pt-2 border-t border-white/8">
                          {activeLandmark.detail}
                        </p>
                      </motion.div>
                    ) : (
                      <div className="p-4 rounded-[2px] bg-[#121316] border border-white/8 text-xs text-[#A39B8F] leading-relaxed">
                        Select any pin on the Riverstone Topographic Survey or enter coordinates
                        above to inspect terrain notes and storm conduits.
                      </div>
                    )}
                  </div>

                  {/* Quick Pin Directory */}
                  <div className="space-y-2 border-t border-white/10 pt-3.5">
                    <div className="text-[10px] font-mono-terminal uppercase tracking-[0.2em] text-[#6E685F]">
                      Registered Landmarks
                    </div>
                    <div className="flex flex-wrap gap-1.5">
                      {GEO_LANDMARKS.map((lm) => (
                        <button
                          key={lm.id}
                          type="button"
                          onClick={() => selectLandmark(lm)}
                          className={`px-2.5 py-1 rounded-[2px] text-[11px] border transition cursor-pointer ${
                            selectedLandmarkId === lm.id
                              ? 'bg-[#2B251C] border-[#B8935A]/65 text-[#EAE4D9]'
                              : 'bg-[#141518] hover:bg-[#1E2025] border-white/10 text-[#A39B8F]'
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
