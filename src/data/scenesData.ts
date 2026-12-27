import { InteractiveScene } from '../engine/types';

export const INTERACTIVE_SCENES: InteractiveScene[] = [
  {
    id: 'scene_boathouse',
    act: 1,
    title: 'Kyle’s Lakeside Boathouse',
    location: 'North Ridge Estate — Private Dock',
    timestamp: 'Feb 26, 2023 • 11:54 PM',
    image: './assets/images/scenes/boathouse.jpg',
    mood: 'boathouse',
    flashlightMode: true,
    unlockedByFlag: 'lily_met_at_gate',
    lockedHint: 'Answer Lily on Adam’s Phone outside Kyle’s gates first so she can guide you past the perimeter.',
    introNarrative: [
      'Lily slips past the rusted padlock with you as freezing rain sheets across the lake.',
      'Your phone’s GPS tracker blinks bright crimson—right inside this timber boathouse. Sweep your flashlight across the dark to inspect every lead before Kyle notices the gate.',
    ],
    hotspots: [
      {
        id: 'hs_tarp_car',
        x: 64,
        y: 58,
        label: 'Tarped Sedan Bumper',
        description: 'Inspect the shattered headlight and dented grille beneath the grey tarp.',
        detailText:
          'You pull back the soaked canvas. Beneath it sits Brad’s midnight-slate sedan—right headlight pulverized, fresh rust and rubber grip marks ground into the front bumper at bicycle-handle height. Matches the bloody handlebar DNA report 2X4L81.',
        unlockEvidence: 'ev_boathouse_sedan',
        unlockFlag: 'found_boathouse_car',
        requiresFlashlight: true,
      },
      {
        id: 'hs_dock_bracelet',
        x: 34,
        y: 78,
        label: 'Glowing Beacon on Dock Planks',
        description: 'A faint amber LED pulses beside the wet mooring post.',
        detailText:
          'Wedged between the rain-slick dock boards lies Zoey’s woven friendship bracelet—its twin micro-beacon still transmitting. Lily gasps: "I didn’t drop mine here. Zoey came here looking for proof before the party ended!"',
        unlockFlag: 'found_boathouse_bracelet',
        requiresFlashlight: true,
      },
      {
        id: 'hs_crate_receipt',
        x: 16,
        y: 66,
        label: 'Damp Manila Envelope on Crate',
        description: 'A soaked document stamped with Riverstone High Counselor’s seal.',
        detailText:
          'An off-the-books repair invoice and silence agreement signed by Kyle’s father and Mr. Davis—dated 45 days ago, the exact night Noah Sawyer’s bicycle vanished on Elmwood Road.',
        unlockFlag: 'found_davis_receipt',
        requiresFlashlight: true,
      },
    ],
    completionFlag: 'boathouse_completed',
    completionText:
      'You photograph Brad’s wrecked sedan and Mr. Davis’s silence receipt before Kyle’s porch lights flare. This paint matches the bloodied handlebar from Elmwood Road—pin both exhibits on your Suspect Corkboard back at the desk, then corner Kyle & Betty.',
  },
  {
    id: 'scene_ada_flashback',
    act: 2,
    title: 'Memory: ADA Special Cases (11 Years Ago)',
    location: 'ADA Bullpen — October 12, 2012',
    timestamp: '11 Years Ago • 02:18 AM',
    image: './assets/images/scenes/ada_flashback.jpg',
    mood: 'flashback',
    unlockedByFlag: 'vault8_terminal_cracked',
    introNarrative: [
      'Valeria’s last words echo in your skull: "Check the dusty box in your own office storage room."',
      'As you lift the lid marked BRIAN, the rain outside your window blurs into October 2012—the night you lost your partner, and broke the one promise that mattered.',
    ],
    hotspots: [
      {
        id: 'hs_ada_lamp',
        x: 52,
        y: 55,
        label: 'Victoria’s Case Folder',
        description: 'The open dossier beneath the green banker’s lamp.',
        detailText:
          'ADA Case #11-049: Victoria Cooper—Brian’s 21-year-old sister. She had agreed to testify against Riverstone’s harbor syndicate after the Brown’s Murder Case. You promised her she’d be safe.',
        unlockEvidence: 'ev_victoria_file',
        unlockFlag: 'flashback_read_file',
      },
      {
        id: 'hs_ada_window',
        x: 22,
        y: 44,
        label: 'Rain-Streaked Pier View',
        description: 'Look out across Riverstone East Pier where Victoria was found.',
        detailText:
          'Maxwell stood right beside this window at 2 AM and laid a single photograph of toddler Jim on your desk: "Sign the accidental drowning report, Adam. Protect your family, or they’re next." You signed it. Brian never spoke to you again.',
        unlockFlag: 'flashback_maxwell_threat',
      },
      {
        id: 'hs_ada_badge',
        x: 78,
        y: 66,
        label: 'Brian Cooper’s Desk Notebook',
        description: 'A torn page left beside Brian’s empty coffee mug.',
        detailText:
          'Scrawled in Brian’s sharp handwriting: "If the law buries the innocent, I’ll build a vault that buries the guilty. White Rose for Victoria. Black Rose for every liar in Riverstone."',
        unlockFlag: 'flashback_brian_note',
      },
    ],
    completionFlag: 'ada_flashback_completed',
    completionText:
      'Eleven years of fog burn away in an instant. Back at your desk, pin the Vault8 Manifesto beside Victoria Cooper’s ADA file on the Suspect Corkboard—those B.C. initials belong to only one man.',
  },
  {
    id: 'scene_harbor_pump',
    act: 4,
    title: 'Riverstone Harbor Pump Station — Sublevel B',
    location: 'Beneath Pier 4 • Override Code Required',
    timestamp: 'Feb 27, 2023 • 03:05 AM',
    image: './assets/images/scenes/harbor_pump.jpg',
    mood: 'tension',
    flashlightMode: true,
    unlockedByFlag: 'deduced_harbor_location',
    introNarrative: [
      'Storm waves slam against the concrete breakwater overhead as you descend into the abandoned Harbor Pump Station beneath Pier 4.',
      'Emergency crimson lamps flicker over flooded concrete. Ahead, a towering White Rose is painted across the central pillar—and beyond the turbine catwalk, a steel door hums with keypad power.',
    ],
    hotspots: [
      {
        id: 'hs_rose_pillar',
        x: 72,
        y: 44,
        label: 'The Painted White Rose',
        description: 'Inspect Brian’s towering mural on the damp concrete pillar.',
        detailText:
          'Beneath the painted stem, carved into wet mortar: "FOR VICTORIA COOPER — OCTOBER 12, 2012. NO MORE PROMISES BROKEN." Every riddle, every Vault8 stage, led straight to this shrine.',
        unlockFlag: 'harbor_inspected_rose',
        requiresFlashlight: true,
      },
      {
        id: 'hs_catwalk_monitor',
        x: 24,
        y: 52,
        label: 'Brian’s Surveillance Rig',
        description: 'A bank of damp monitors tracking Kyle’s estate, Maxwell’s office, and Adam’s desk.',
        detailText:
          'Live feeds of Riverstone’s police scanner, Maxwell’s private email draft confessing to the 2012 suppression, and a queued public broadcast button labeled "EXPOSE ALL — 03:15 AM".',
        unlockFlag: 'harbor_inspected_monitors',
        requiresFlashlight: true,
      },
      {
        id: 'hs_vault_door',
        x: 55,
        y: 65,
        label: 'Sublevel Safe Room Door',
        description: 'A faint voice knocks from behind the reinforced steel door.',
        detailText:
          '"Detective Lane?! Is that you?!" — It’s Zoey! She’s alive and unharmed inside. Footsteps echo from the upper catwalk behind you: Brian Cooper steps into the crimson light.',
        unlockFlag: 'harbor_ready_confrontation',
        requiresFlashlight: true,
      },
    ],
    completionFlag: 'harbor_scene_completed',
    completionText:
      'Bootsteps ring across the wet iron catwalk. Brian Cooper steps out of the crimson mist above you, thumb poised over the broadcast kill-switch. Step forward to face your former partner—and decide the fate of Zoey, Brian, and Riverstone.',
  },
];
