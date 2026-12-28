import { EndingId, ObjectiveDef } from '../engine/types';

export const ACT_TITLES: Record<
  number,
  { label: string; title: string; subtitle: string; dateLine: string; epigraph: string; image: string }
> = {
  1: {
    label: 'ACT I',
    title: 'The Swapped Bracelet',
    subtitle: 'North Ridge Estate & The Buried Hit-and-Run',
    dateLine: 'FEBRUARY 26, 2023 • 11:48 PM • NORTH RIDGE ESTATE',
    epigraph: '“Every quiet town keeps its graves beneath fresh paint and locked boathouses.”',
    image: './assets/images/scenes/kyle_mansion.jpg',
  },
  2: {
    label: 'ACT II',
    title: 'Crossbar & The White Rose',
    subtitle: 'Breaching Vault8 & The Ghost of October 2012',
    dateLine: 'FEBRUARY 27, 2023 • 12:25 AM • RIVERSTONE',
    epigraph: '“White for the witness we swore to guard. Black for every lie we signed to survive.”',
    image: './assets/images/scenes/ada_flashback.jpg',
  },
  3: {
    label: 'ACT III',
    title: 'The Puppets & The Puppeteer',
    subtitle: 'Damon’s Confession, Amanda’s Truth & The Harbor Map',
    dateLine: 'FEBRUARY 27, 2023 • 01:36 AM • ELMWOOD TRAIL',
    epigraph: '“You looked her in the eye and said you never make promises you can’t keep, Adam.”',
    image: './assets/images/evidence/bracelet_map.jpg',
  },
  4: {
    label: 'ACT IV — FINALE',
    title: 'Shadows of Riverstone',
    subtitle: 'High Tide Beneath Pier 4',
    dateLine: 'FEBRUARY 27, 2023 • 03:00 AM • RIVERSTONE HARBOR',
    epigraph: '“Before dawn touches the pines, every secret in Riverstone surfaces.”',
    image: './assets/images/scenes/harbor_pump.jpg',
  },
};

export const OBJECTIVES: ObjectiveDef[] = [
  {
    id: 'obj_1_gate',
    act: 1,
    title: 'Meet Lily outside Kyle’s gate',
    description: 'Answer Lily on Adam’s Phone to slip past Kyle’s estate perimeter.',
    targetTab: 'adam_phone',
    completedWhenFlag: 'lily_met_at_gate',
    hints: [
      'Pick up Adam’s Phone on your desk and open your unread thread with Lily.',
      'Decide how to respond to Lily outside Kyle’s gates so she guides you toward the lake.',
      'Send either reply in Lily’s thread—this unlocks Kyle’s Lakeside Boathouse on your Field Map.',
    ],
  },
  {
    id: 'obj_2_boathouse',
    act: 1,
    title: 'Sweep Kyle’s Boathouse with your flashlight',
    description: 'Search the dark boathouse via your Field Map for the GPS bracelet signal and hidden evidence.',
    targetTab: 'scene',
    completedWhenFlag: 'boathouse_completed',
    hints: [
      'Open the Field Map & car keys on the upper-right of your desk, then sweep your flashlight across the dark boathouse.',
      'Three physical leads hide in the dark: the tarped sedan bumper on the right, the blinking beacon on the dock planks, and the damp manila envelope on the crate to the left.',
      'Inspect all 3 glowing hotspots under your flashlight beam to photograph Brad’s Wrecked Sedan and Mr. Davis’s receipt.',
    ],
  },
  {
    id: 'obj_3_board_hitrun',
    act: 1,
    title: 'Connect the Bike DNA & Boathouse Sedan',
    description: 'Pin the bloodied handlebar and Brad’s hidden sedan together on your Suspect Corkboard.',
    targetTab: 'board',
    completedWhenFlag: 'deduced_hit_and_run',
    hints: [
      'Click the Suspect Corkboard along the top edge of your desk.',
      'Select "Bloodied Bicycle Handlebar & Lab 2X4L81", then select "Brad’s Wrecked Sedan (Kyle’s Boathouse)" to string red twine between them.',
      'Tip: Inspect the handlebar inside your Evidence Folder under the 365nm UV torch to confirm Brad’s midnight-slate paint code.',
    ],
  },
  {
    id: 'obj_4_confront_kyle',
    act: 1,
    title: 'Shatter Kyle & Betty’s alibi',
    description: 'Confront Kyle & Betty on Adam’s Phone and attach the right exhibit photo to break their lie.',
    targetTab: 'adam_phone',
    completedWhenFlag: 'kyle_confessed',
    hints: [
      'Open the "Kyle & Betty" group thread on Adam’s Phone.',
      'When prompted to present evidence, attach "Brad’s Wrecked Sedan (Kyle’s Boathouse)" from your evidence picker.',
      'Press them on December 23 to force the truth about Noah Sawyer and unlock Act II.',
    ],
  },
  {
    id: 'obj_5_crossbar',
    act: 2,
    title: 'Unmask crossbar_36 on the Suspect Corkboard',
    description: 'Link Noah Sawyer’s Hit-and-Run report with Rajan’s Hacked Call Log (2022_12_23) on your Suspect Corkboard.',
    targetTab: 'board',
    completedWhenFlag: 'deduced_crossbar',
    hints: [
      'Check Lily’s follow-up on Adam’s Phone or head straight to your Suspect Corkboard—Rajan’s Hacked Call Log is now pinned.',
      'Tie red string between "Noah Sawyer — Unreported Hit & Run" and "Rajan’s Hacked Call Log (2022_12_23)".',
      'Tip: Play Rajan’s Dec 23 tape on your Voice Recorder too—there is a hidden 1.8 kHz background hum buried under the static.',
    ],
  },
  {
    id: 'obj_6_rajan_portal',
    act: 2,
    title: 'Confront Rajan for Vault8 access',
    description: 'Expose Rajan as crossbar_36 on Adam’s Phone to obtain the vault8.com/rose root portal.',
    targetTab: 'adam_phone',
    completedWhenFlag: 'vault8_portal_unlocked',
    hints: [
      'Open Rajan’s chat on Adam’s Phone.',
      'Attach "Rajan’s Hacked Call Log (2022_12_23)" when Rajan denies routing traffic through an alias.',
      'Finish the exchange and Rajan will unlock vault8.com/rose on your Field Laptop.',
    ],
  },
  {
    id: 'obj_7_vault8_rose',
    act: 2,
    title: 'Breach vault8.com/rose on your Field Laptop',
    description: 'Crack the Vault8 Rose Gate cipher to reach Valeria Alvarez and uncover Vault8’s founder.',
    targetTab: 'browser',
    completedWhenFlag: 'vault8_terminal_cracked',
    hints: [
      'Open your Field Laptop on the upper-left of your desk and select the Vault8 tab (vault8.com/rose).',
      'Read the two intercepted server fragments (ROSE_PROTOCOL.log and DOMAIN_WHOIS.dat) to verify the innocent witness rose color and the 4-digit founding year.',
      'Enter WHITE for the rose color and 2012 for the founding year, then execute the Rose Override to trigger Valeria’s encrypted call.',
    ],
  },
  {
    id: 'obj_8_ada_flashback',
    act: 2,
    title: 'Open the dusty "BRIAN" box (ADA Flashback)',
    description: 'Relive October 12, 2012 via your Field Map to recover Victoria Cooper’s ADA case file.',
    targetTab: 'scene',
    completedWhenFlag: 'ada_flashback_completed',
    hints: [
      'Open the Field Map on your desk and select "Memory: ADA Special Cases (11 Years Ago)".',
      'Inspect all 3 memory points: Victoria’s Case Folder under the green banker’s lamp, the Rain-Streaked Pier View on the left, and Brian Cooper’s Desk Notebook on the right.',
      'Completing the memory logs ADA Case #11-049: Victoria Cooper into your Evidence Folder—scan it under the UV torch later for a critical truth.',
    ],
  },
  {
    id: 'obj_9_unmask_unknown',
    act: 2,
    title: 'Expose Unknown’s true identity',
    description: 'Connect the Vault8 Manifesto and Victoria Cooper’s ADA File on your Suspect Corkboard.',
    targetTab: 'board',
    completedWhenFlag: 'deduced_unknown_is_brian',
    hints: [
      'Click the Suspect Corkboard along the top edge of your desk.',
      'Tie red string between "Vault8 Manifesto — White & Black Rose" and "ADA Case #11-049: Victoria Cooper".',
      'That deduction unmasks Unknown as Brian Cooper and opens Act III.',
    ],
  },
  {
    id: 'obj_10_damon_map',
    act: 3,
    title: 'Answer Amanda & confront Max over the stolen map',
    description: 'Check Adam’s Phone to reconcile with Amanda and press Max for the map stolen during the blackout.',
    targetTab: 'adam_phone',
    completedWhenFlag: 'damon_gave_map',
    hints: [
      'Pick up Adam’s Phone—urgent new messages have arrived from Brian Cooper, Amanda, and Max.',
      'Reconcile honestly with Amanda (vital for the True Ending) and confront Max about the crutch left outside your office door during the blackout.',
      'Pressing Max unmasks him as Damon Reeves and earns his Harbor Tunnel Overlay. Bonus: Sweep the bandpass filter on Amanda’s voicemail in your Voice Recorder to catch Brian’s hidden code!',
    ],
  },
  {
    id: 'obj_11_triangulate',
    act: 3,
    title: 'Triangulate Zoey’s location on the Suspect Corkboard',
    description: 'Link the 4 Treehouse Magazines with Damon’s Harbor Tunnel Overlay on your Suspect Corkboard.',
    targetTab: 'board',
    completedWhenFlag: 'deduced_harbor_location',
    hints: [
      'Click the Suspect Corkboard along the top edge of your desk.',
      'Tie red string between "4 Treehouse Magazines & Harbor Clippings" and "Damon’s Harbor Tunnel Overlay".',
      'This locks onto Riverstone Harbor Pump Station beneath Pier 4 and unlocks the Act IV Finale.',
    ],
  },
  {
    id: 'obj_12_harbor_finale',
    act: 4,
    title: 'Infiltrate Harbor Pump Station & rescue Zoey',
    description: 'Descend beneath Pier 4 via your Field Map, reach Zoey, and face Brian Cooper in the Final Confrontation.',
    targetTab: 'scene',
    completedWhenFlag: 'ending_reached',
    hints: [
      'Open the Field Map on your desk and enter "Riverstone Harbor Pump Station — Sublevel B".',
      'Sweep your flashlight across all 3 finale points (The Painted White Rose, Brian’s Surveillance Rig, and the Sublevel Safe Room Door) to begin the Final Confrontation.',
      'For the True Ending ("The Trail Ends in Light"): reconcile with Amanda on Adam’s Phone, uncover Maxwell’s forged seal on Victoria’s ADA File under the UV torch in your Evidence Folder, enter bulkhead code 1012, and expose Maxwell’s forgery honestly.',
    ],
  },
];

export interface EndingDefinition {
  id: EndingId;
  badge: string;
  title: string;
  subtitle: string;
  image: string;
  accent: string;
  paragraphs: string[];
  epilogueLines: string[];
}

export const ENDINGS: Record<EndingId, EndingDefinition> = {
  true_light: {
    id: 'true_light',
    badge: 'TRUE ENDING • 1 OF 3',
    title: 'The Trail Ends in Light',
    subtitle: 'Every Lie Exposed. Every Promise Kept.',
    image: './assets/images/scenes/epilogue_dawn.jpg',
    accent: '#B8935A',
    paragraphs: [
      'You lower your flashlight and step out into the open—no gun, no bluff. You hold up Victoria Cooper’s forged coroner sheet and press the live broadcast switch yourself: sending Maxwell’s 2012 suppression, Kyle and Brad’s hit-and-run against Noah Sawyer, and your own signed confession across every news desk in Riverstone.',
      'For the first time in eleven years, Brian Cooper’s hand trembles. He lowers the kill-switch, keys clattering to the wet concrete: "You kept one, Adam."',
      'When the steel door swings open, Zoey Leonard runs straight out of the dark and collapses into Lily’s arms as dawn breaks over Elmwood Forest. Brian doesn’t run when the harbor sirens arrive—he leaves a single pressed white rose on the steel rail and walks calmly toward the morning light.',
    ],
    epilogueLines: [
      '7:12 AM — Riverstone General Hospital: Kevin’s eyelids flutter open as Declan calls out his name. Damon waits quietly in the corridor, crutches propped against the wall.',
      '8:05 AM — Kyle’s estate and Mr. Davis’s office are cordoned off. Noah Sawyer’s foster father finally receives the truth Riverstone tried to bury.',
      '9:30 AM — Amanda’s car pulls into your driveway. Jim runs up the steps holding a fresh box of electronics. For the first time in a decade, the shadow over Adam Lane’s desk is gone.',
      '11:42 PM — High above Riverstone Harbor, rain taps softly against a warm hillside attic skylight—where a sleek black cat with amber-green eyes is about to uncover one last brass-sealed secret.',
    ],
  },
  ashes_vault8: {
    id: 'ashes_vault8',
    badge: 'BITTERSWEET ENDING • 2 OF 3',
    title: 'Ashes of Vault8',
    subtitle: 'Zoey Survived — But The Fog Never Cleared.',
    image: './assets/images/scenes/harbor_pump.jpg',
    accent: '#88A88A',
    paragraphs: [
      'You override the steel door with code 1012 and pull Zoey safely through the floodwater corridor while Kyle’s hit-and-run evidence hits the Riverstone Gazette.',
      'In the chaos of the pump alarms, Brian Cooper slips past the catwalk into the harbor fog—his Vault8 servers wiped to ash before the police reach Pier 4. Maxwell quietly resigns from ADA the next morning, untouched by formal charges.',
      'Zoey is reunited with Joseph and Lily—alive, safe, and free. Yet three nights later, when you unlock your office door, a single white rose rests atop your desk beside a blank red envelope.',
    ],
    epilogueLines: [
      '7:40 AM — Pier 4 Search Called Off: Coast Guard divers find only charred server racks and a rusted catwalk rail leading into the fog.',
      '10:15 AM — ADA Press Release: Director Maxwell announces his immediate retirement "for personal reasons," sealing Case #11-049 behind closed doors.',
      'True Ending Lead: Reconcile with Amanda on Adam’s Phone, scan Victoria Cooper’s ADA File under the UV torch in your Evidence Folder, and broadcast Maxwell’s full truth honestly during the standoff.',
    ],
  },
  black_rose: {
    id: 'black_rose',
    badge: 'DARK ENDING • 3 OF 3',
    title: 'The Black Rose',
    subtitle: 'A Promise Paid In Full.',
    image: './assets/images/scenes/main_menu.jpg',
    accent: '#9B2C2C',
    paragraphs: [
      'Refusing to let Maxwell’s shadow destroy anyone else—or failing to sway Brian’s grief—you step across the catwalk and offer the only trade Brian will accept: Zoey’s freedom for your own full public downfall.',
      'Zoey Leonard walks out of Pier 4 into Lily and Damon’s arms just as dawn touches the harbor. Inside the pump station, Vault8’s final broadcast paints Adam Lane as the sole architect of the 2012 ADA cover-up.',
      'Weeks later, sitting alone in a rain-streaked apartment far from Riverstone, your burner phone vibrates on the table. One new message from an Unknown number: "Ready for the next trail, Detective?"',
    ],
    epilogueLines: [
      '6:55 AM — Riverstone Gazette Special Edition: Disgraced former ADA investigator Adam Lane named in sweeping 2012 corruption leak; Zoey Leonard found safe at Pier 4.',
      'Three Weeks Later — Amanda keeps Jim safe upstate while Maxwell walks free under sealed immunity—and a single black rose arrives beneath your hotel door.',
      'True Ending Lead: Replay the standoff—or return to your desk to uncover Maxwell’s UV forgery on Victoria’s file and reconcile with Amanda—to earn "The Trail Ends in Light".',
    ],
  },
};
