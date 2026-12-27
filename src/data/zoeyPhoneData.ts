import { ZoeyNoteItem, ZoeyPhotoItem } from '../engine/types';

export const ZOEY_GALLERY_PHOTOS: ZoeyPhotoItem[] = [
  {
    id: 'zphoto_mansion',
    title: 'IMG_2041 — North Ridge Gates',
    date: 'Dec 22, 2022 • 10:42 PM',
    location: 'North Ridge Estate Perimeter',
    image: './assets/images/scenes/kyle_mansion.jpg',
    camera: 'iPhone 13 • f/1.6 • ISO 1600',
    gps: '46.1884° N, 123.8312° W',
    exifNote: 'Shot from the pine treeline 24 hours before the December 23 party—fresh tire tracks veer off toward the locked boathouse lane.',
    clueHighlight: 'Zoey was already watching Kyle’s driveway and boathouse the night before she vanished.',
  },
  {
    id: 'zphoto_bracelet',
    title: 'IMG_2048 — Swapped Bracelets',
    date: 'Dec 23, 2022 • 04:15 PM',
    location: 'Lily’s Porch — Riverstone',
    image: './assets/images/evidence/bracelet_map.jpg',
    camera: 'iPhone 13 • f/1.6 • ISO 200',
    gps: '46.1821° N, 123.8205° W',
    exifNote: 'Macro photo showing a tiny metallic glint inside the red-and-blue braid.',
    clueHighlight: 'Micro-beacon V8-TRACK-04 was already sewn inside before the party.',
  },
  {
    id: 'zphoto_magazines',
    title: 'IMG_2052 — Treehouse Clippings',
    date: 'Dec 23, 2022 • 06:08 PM',
    location: 'Elmwood Forest — Lily’s Treehouse',
    image: './assets/images/evidence/magazine_cutouts.jpg',
    camera: 'iPhone 13 • Flash Fired',
    gps: '46.1930° N, 123.8491° W',
    exifNote: 'Four Riverstone High magazines arranged in tide-chart sequence.',
    clueHighlight: 'Hand-drawn white rose margin links the four circled dates to Pier 4.',
  },
  {
    id: 'zphoto_harbor',
    title: 'IMG_2059 — Corrupted Frame (Last Capture)',
    date: 'Dec 23, 2022 • 11:02 PM',
    location: 'Unknown Sublevel • Signal Lost',
    image: './assets/images/scenes/harbor_pump.jpg',
    camera: 'iPhone 13 • Emergency Shutter',
    gps: 'GPS BLOCKED (Underground Concrete)',
    exifNote: 'Recovered from deleted cache. Red emergency bulkhead lights visible along rusted storm-drain pipes.',
    clueHighlight: 'Matches Riverstone’s decommissioned East Harbor Pump Station beneath Pier 4.',
  },
];

export const ZOEY_NOTES: ZoeyNoteItem[] = [
  {
    id: 'znote_timeline',
    title: 'Don’t Forget — Night of Dec 23',
    date: 'Dec 23, 2022 • 8:40 PM',
    pinned: true,
    body: [
      '• Betty keeps asking if Damon texted me. Act normal. Do NOT mention Noah Sawyer.',
      '• Swapped bracelets with Lily so she has mine if anything goes sideways.',
      '• If Kyle grabs my bag, Rajan promised he mirrored my contacts onto the school relay.',
      '• Treehouse rope sequence: short, long, short-short / short-short / short / short-short-short (L-I-E-S).',
    ],
  },
  {
    id: 'znote_vault8',
    title: 'Vault8 Rules (From Valeria)',
    date: 'Dec 23, 2022 • 9:22 PM',
    body: [
      'Valeria sounded terrified on the car wash line. She described the twin-rose ledger and repeated two rules:',
      '1) White Rose = Witnesses the town tried to silence.',
      '2) Black Rose = Everyone who signed off on the cover-up.',
      'She said the Architect started Vault8 eleven years ago after someone named Victoria drowned at East Pier.',
    ],
  },
  {
    id: 'znote_draft',
    title: '[Unsent Draft to Lily]',
    date: 'Dec 23, 2022 • 10:04 PM',
    body: [
      'Lily, I’m so sorry I pushed you away the last two months. Betty made me think you were jealous, and by the time I realized she was isolating me I was already too deep into Damon’s notes.',
      'If I don’t make it back before midnight, find Detective Adam Lane. Tell him Vault8 knows his name.',
    ],
  },
];
