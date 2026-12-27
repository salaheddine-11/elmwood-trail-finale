import { EndingId, ObjectiveDef } from '../engine/types';

export const ACT_TITLES: Record<
  number,
  { label: string; title: string; subtitle: string; dateLine: string; epigraph: string; image: string }
> = {
  1: {
    label: 'ACT I',
    title: 'The Swapped Bracelet',
    subtitle: 'Kyle’s Mansion & The Hidden Hit-and-Run',
    dateLine: 'FEBRUARY 26, 2023 • 11:48 PM • NORTH RIDGE ESTATE',
    epigraph: '“Every small town keeps its graves beneath fresh paint.”',
    image: './assets/images/scenes/kyle_mansion.jpg',
  },
  2: {
    label: 'ACT II',
    title: 'Crossbar & The White Rose',
    subtitle: 'Unmasking Vault8 & The Ghost of Victoria',
    dateLine: 'FEBRUARY 27, 2023 • 12:25 AM • RIVERSTONE',
    epigraph: '“White for the witness we swore to protect. Black for the lie we signed.”',
    image: './assets/images/scenes/ada_flashback.jpg',
  },
  3: {
    label: 'ACT III',
    title: 'The Puppets & The Puppeteer',
    subtitle: 'Damon’s Map, Amanda’s Truth & Triangulation',
    dateLine: 'FEBRUARY 27, 2023 • 01:36 AM • ELMWOOD TRAIL',
    epigraph: '“You told her you never make promises you can’t keep, Adam.”',
    image: './assets/images/evidence/bracelet_map.jpg',
  },
  4: {
    label: 'ACT IV — FINALE',
    title: 'Shadows of Riverstone',
    subtitle: 'Sublevel B Beneath Pier 4',
    dateLine: 'FEBRUARY 27, 2023 • 03:00 AM • RIVERSTONE HARBOR',
    epigraph: '“Before sunrise, every secret in Elmwood surfaces.”',
    image: './assets/images/scenes/harbor_pump.jpg',
  },
};

export const OBJECTIVES: ObjectiveDef[] = [
  {
    id: 'obj_1_gate',
    act: 1,
    title: 'Meet Lily outside Kyle’s gate',
    description: 'Answer Lily on Adam’s Phone to coordinate entering Kyle’s estate.',
    targetTab: 'workstation',
    completedWhenFlag: 'lily_met_at_gate',
    hints: [
      'Open Adam’s Phone in the Detective Workstation and check your unread chat with Lily.',
      'Choose how to respond to Lily so she guides you toward Kyle’s lakeside boathouse.',
      'Select either response in Lily’s chat—this unlocks the Boathouse Field Scene.',
    ],
  },
  {
    id: 'obj_2_boathouse',
    act: 1,
    title: 'Sweep Kyle’s Boathouse with your flashlight',
    description: 'Search the dark boathouse for the GPS bracelet signal and hidden evidence.',
    targetTab: 'scene',
    completedWhenFlag: 'boathouse_completed',
    hints: [
      'Switch to the Field Scene tab at the top HUD and move your mouse to aim the flashlight beam.',
      'There are 3 interactive hotspots hidden in the boathouse: the tarped car bumper, the dock planks, and the crate on the left.',
      'Click all 3 glowing hotspots under your flashlight beam to collect Brad’s Wrecked Sedan evidence.',
    ],
  },
  {
    id: 'obj_3_board_hitrun',
    act: 1,
    title: 'Connect the Bike DNA & Boathouse Sedan',
    description: 'Use the Red-String Suspect Board to link the bloodied handlebar to Brad’s hidden car.',
    targetTab: 'board',
    completedWhenFlag: 'deduced_hit_and_run',
    hints: [
      'Open the Suspect Board tab at the top HUD.',
      'Click "Bloodied Bicycle Handlebar & Lab 2X4L81", then click "Brad’s Wrecked Sedan" to tie a red string between them.',
      'Bonus tip: You can also inspect the Handlebar with the UV Blacklight on Adam’s Desk to confirm the paint code!',
    ],
  },
  {
    id: 'obj_4_confront_kyle',
    act: 1,
    title: 'Shatter Kyle & Betty’s alibi',
    description: 'Confront Kyle & Betty in Adam’s Phone and slam the right evidence to break their lie.',
    targetTab: 'workstation',
    completedWhenFlag: 'kyle_confessed',
    hints: [
      'Open the "Kyle & Betty" group thread on Adam’s Phone.',
      'When prompted to Present Proof, select "Brad’s Wrecked Sedan (Kyle’s Boathouse)" from your evidence drawer.',
      'Press them on December 23 to hear the truth about Noah Sawyer and unlock Act II.',
    ],
  },
  {
    id: 'obj_5_crossbar',
    act: 2,
    title: 'Unmask crossbar_36 on the Suspect Board',
    description: 'Link Noah Sawyer’s Hit-and-Run report with Rajan’s Hacked Call Log (2022_12_23).',
    targetTab: 'board',
    completedWhenFlag: 'deduced_crossbar',
    hints: [
      'First open Lily’s new message or check the Suspect Board—Rajan’s Hacked Call Log is now pinned.',
      'Tie a red string between "Noah Sawyer — Unreported Hit & Run" and "Rajan’s Hacked Call Log (2022_12_23)".',
      'Once connected, confront Rajan in Adam’s Phone with his call log to get the Vault8 portal URL.',
    ],
  },
  {
    id: 'obj_6_rajan_portal',
    act: 2,
    title: 'Confront Rajan for Vault8 access',
    description: 'Expose Rajan as crossbar_36 in Adam’s Phone to unlock vault8.com/rose.',
    targetTab: 'workstation',
    completedWhenFlag: 'vault8_portal_unlocked',
    hints: [
      'Open Rajan’s chat on Adam’s Phone.',
      'Present "Rajan’s Hacked Call Log (2022_12_23)" as proof when Rajan denies using an alias.',
      'Finish the chat and Rajan will unlock vault8.com/rose in your Riverstone Browser.',
    ],
  },
  {
    id: 'obj_7_vault8_rose',
    act: 2,
    title: 'Breach vault8.com/rose in Riverstone Browser',
    description: 'Solve the Vault8 Rose Gate cipher to reach Valeria Alvarez and uncover Vault8’s founder.',
    targetTab: 'browser',
    completedWhenFlag: 'vault8_terminal_cracked',
    hints: [
      'Open the Browser tab and select vault8.com/rose from the bookmark bar.',
      'Vault8 asks two verification truths: (1) Color of the innocent witness rose (WHITE), and (2) The founder’s initials / year of creation shown in the server header (B.C. / 2012).',
      'Select WHITE and 2012 inside the Vault8 terminal to trigger Valeria’s call and unlock the ADA Flashback!',
    ],
  },
  {
    id: 'obj_8_ada_flashback',
    act: 2,
    title: 'Open the dusty "BRIAN" box (ADA Flashback)',
    description: 'Relive October 12, 2012 in the Field Scene to recover Victoria Cooper’s ADA case file.',
    targetTab: 'scene',
    completedWhenFlag: 'ada_flashback_completed',
    hints: [
      'Switch to the Field Scene tab and select "Memory: ADA Special Cases (11 Years Ago)".',
      'Inspect all 3 memory points: Victoria’s Folder under the green lamp, the Rain-Streaked Pier window, and Brian’s Notebook.',
      'Completing the flashback unlocks ADA Case #11-049: Victoria Cooper.',
    ],
  },
  {
    id: 'obj_9_unmask_unknown',
    act: 2,
    title: 'Expose Unknown’s true identity',
    description: 'Connect the Vault8 Manifesto and Victoria Cooper’s ADA File on the Suspect Board.',
    targetTab: 'board',
    completedWhenFlag: 'deduced_unknown_is_brian',
    hints: [
      'Open the Suspect Board tab.',
      'Tie a red string between "Vault8 Manifesto — White & Black Rose" and "ADA Case #11-049: Victoria Cooper".',
      'This unmasks Unknown as Brian Cooper and opens Act III!',
    ],
  },
  {
    id: 'obj_10_damon_map',
    act: 3,
    title: 'Talk to Amanda & earn Damon’s (Max’s) map',
    description: 'Answer Amanda and confront Max on Adam’s Phone to recover the stolen Harbor Map.',
    targetTab: 'workstation',
    completedWhenFlag: 'damon_gave_map',
    hints: [
      'Check Adam’s Phone—you have new messages from Unknown (Brian), Amanda, and Max (Damon Reeves).',
      'Reconcile with Amanda (crucial for the True Ending!) and reveal Max’s identity as Damon Reeves so he sends you his harbor map.',
      'Bonus: Isolate the hidden 1.8 kHz turbine hum in Rajan’s Dec 23 call inside the Audio Forensics Lab!',
    ],
  },
  {
    id: 'obj_11_triangulate',
    act: 3,
    title: 'Triangulate Zoey’s location on the Board',
    description: 'Link the 4 Treehouse Magazines with Damon’s Harbor Map on the Suspect Board.',
    targetTab: 'board',
    completedWhenFlag: 'deduced_harbor_location',
    hints: [
      'Open the Suspect Board tab.',
      'Tie a red string between "4 Treehouse Magazines & Harbor Triangulation" and "Damon’s Crutch & Windowless House Photo".',
      'This locks onto Riverstone Harbor Pump Station beneath Pier 4 and unlocks the Act IV Finale!',
    ],
  },
  {
    id: 'obj_12_harbor_finale',
    act: 4,
    title: 'Infiltrate Harbor Pump Station & rescue Zoey',
    description: 'Descend beneath Pier 4 in Field Scene, find Zoey, and face Brian Cooper in the Final Confrontation.',
    targetTab: 'scene',
    completedWhenFlag: 'ending_reached',
    hints: [
      'Open the Field Scene tab and select "Riverstone Harbor Pump Station — Sublevel B".',
      'Sweep your flashlight across all 3 finale hotspots (White Rose Pillar, Surveillance Rig, and Safe Room Door) to trigger the Final Confrontation with Brian Cooper.',
      'For the True Ending ("The Trail Ends in Light"): make sure you reconciled with Amanda, uncovered Victoria’s UV secret on Adam’s Desk, and choose to expose Maxwell live while owning Adam’s past honestly.',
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
    accent: '#f59e0b',
    paragraphs: [
      'You lower your flashlight and step out into the open—no gun, no bluff. You hold up Victoria Cooper’s forged coroner sheet and press the live broadcast switch yourself: broadcasting Maxwell’s 2012 suppression, Kyle and Brad’s hit-and-run against Noah Sawyer, and your own signed confession across every news desk in Riverstone.',
      'For the first time in eleven years, Brian Cooper’s hand trembles. He lowers the kill-switch, keys clattering to the wet concrete: "You kept one, Adam."',
      'When the steel door swings open, Zoey Leonard runs straight out of the dark and collapses into Lily’s arms as dawn breaks over Elmwood Forest. Brian doesn’t run when the harbor sirens arrive—he leaves a single pressed white rose on the steel rail and walks calmly toward the morning light.',
    ],
    epilogueLines: [
      '7:12 AM — Riverstone General Hospital: Kevin’s eyelids flutter open as Declan calls out his name.',
      '8:05 AM — Kyle’s estate and Mr. Davis’s office are cordoned off. Noah Sawyer’s family finally receives the truth.',
      '9:30 AM — Amanda’s car pulls into your driveway. Jim runs up the steps holding a fresh box of electronics. For the first time in a decade, the shadow over Adam Lane’s desk is gone.',
    ],
  },
  ashes_vault8: {
    id: 'ashes_vault8',
    badge: 'BITTERSWEET ENDING • 2 OF 3',
    title: 'Ashes of Vault8',
    subtitle: 'Zoey Survived — But The Fog Never Cleared.',
    image: './assets/images/scenes/harbor_pump.jpg',
    accent: '#2dd4bf',
    paragraphs: [
      'You override the steel door with code 1012 and pull Zoey safely through the floodwater corridor while Kyle’s hit-and-run evidence hits the Riverstone Gazette.',
      'In the chaos of the pump alarms, Brian Cooper slips past the catwalk into the harbor fog—his Vault8 servers wiped to ash before the police reach Pier 4. Maxwell quietly resigns from ADA the next morning, untouched by formal charges.',
      'Zoey is reunited with Joseph and Lily—alive, safe, and free. Yet three nights later, when you unlock your office door, a single white rose rests atop your desk beside a blank red envelope.',
    ],
    epilogueLines: [
      'Tip for the True Ending: Reconcile with Amanda, inspect Victoria’s ADA File under the UV Blacklight on your Desk, and choose to broadcast Maxwell’s full truth honestly during the standoff.',
    ],
  },
  black_rose: {
    id: 'black_rose',
    badge: 'DARK ENDING • 3 OF 3',
    title: 'The Black Rose',
    subtitle: 'A Promise Paid In Full.',
    image: './assets/images/scenes/main_menu.jpg',
    accent: '#e11d48',
    paragraphs: [
      'Refusing to let Maxwell’s shadow destroy anyone else—or failing to sway Brian’s grief—you step across the catwalk and offer the only trade Brian will accept: Zoey’s freedom for your own full public downfall.',
      'Zoey Leonard walks out of Pier 4 into Lily and Damon’s arms just as dawn touches the harbor. Inside the pump station, Vault8’s final broadcast paints Adam Lane as the sole architect of the 2012 ADA cover-up.',
      'Weeks later, sitting alone in a rain-streaked apartment far from Riverstone, your burner phone vibrates on the table. One new message from an Unknown number: "Ready for the next trail, Detective?"',
    ],
    epilogueLines: [
      'Tip: Replay Act IV or start a new slot to uncover all UV clues and earn the True Ending — "The Trail Ends in Light".',
    ],
  },
};
