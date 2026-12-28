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
      'Freezing rain sheets across the black lake as Lily slips past the rusted padlock beside you, breath clouding in the dark.',
      'Your phone’s GPS tracker pulses crimson against the wet timber—smelling of bilge oil, soaked canvas, and secrets. Sweep your flashlight across the boathouse before Kyle’s porch lights come on.',
    ],
    hotspots: [
      {
        id: 'hs_tarp_car',
        x: 64,
        y: 58,
        label: 'Tarped Sedan Bumper',
        description: 'Inspect the shattered headlight and dented grille beneath the grey tarp.',
        detailText:
          'You peel back the rain-heavy canvas. Beneath it sits Brad’s midnight-slate sedan—right headlight spiderwebbed into dark shards, cold rust and black rubber grip marks ground into the front bumper at exact bicycle-handle height. Matches the bloodied handlebar DNA report 2X4L81.',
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
          'Wedged between the rain-slick dock boards lies Zoey’s woven friendship bracelet—its twin micro-beacon still stubbornly transmitting through the storm. Lily’s hand flies to her mouth: "I didn’t drop mine here, Adam. Zoey came down to this dock hunting for proof before the party even ended!"',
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
          'An off-the-books body-shop invoice and silence agreement signed in damp blue ink by Kyle’s father and Mr. Davis—dated forty-five days ago, the exact night Noah Sawyer’s bicycle vanished into the fog on Elmwood Road.',
        unlockFlag: 'found_davis_receipt',
        requiresFlashlight: true,
      },
    ],
    completionFlag: 'boathouse_completed',
    completionText:
      'Your shutter clicks over Brad’s wrecked sedan and Mr. Davis’s silence receipt just as Kyle’s distant porch floodlight flares through the pines. This paint matches the bloodied handlebar from Elmwood Road—pin both exhibits on your Suspect Corkboard back at the desk, then break Kyle & Betty’s alibi.',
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
      'Valeria’s quiet warning still rings in your ears: "Check the dusty box in your own office storage room."',
      'The second you lift the cardboard lid marked BRIAN, stale cigar smoke and cold October rain flood back—the night you lost your partner, and broke the one promise a badge is supposed to mean.',
    ],
    hotspots: [
      {
        id: 'hs_ada_lamp',
        x: 52,
        y: 55,
        label: 'Victoria’s Case Folder',
        description: 'The open dossier beneath the green banker’s lamp.',
        detailText:
          'ADA Case #11-049: Victoria Cooper—Brian’s 21-year-old sister. Under the humming green glass lamp, her sworn witness statement still smells of damp ink. She agreed to testify against Riverstone’s harbor syndicate after the Brown’s Murder Case—because you looked her in the eye and promised she’d be safe.',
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
          'Maxwell stood right beside this rain-streaked glass at 2 AM and slid a single candid photograph of toddler Jim across your blotter: "Sign the accidental drowning report, Adam. Protect your family, or they’re next." Your pen shook, but you signed it. Brian packed his desk before sunrise and never spoke your name again.',
        unlockFlag: 'flashback_maxwell_threat',
      },
      {
        id: 'hs_ada_badge',
        x: 78,
        y: 66,
        label: 'Brian Cooper’s Desk Notebook',
        description: 'A torn page left beside Brian’s empty coffee mug.',
        detailText:
          'Pressed hard enough into the legal pad to tear the paper—Brian’s unmistakable angular hand: "If the law buries the innocent, I’ll build a vault that buries the guilty. White Rose for Victoria. Black Rose for every liar in Riverstone."',
        unlockFlag: 'flashback_brian_note',
      },
    ],
    completionFlag: 'ada_flashback_completed',
    completionText:
      'Eleven years of fog burn away in a single heartbeat. Back at your desk, pin the Vault8 Manifesto beside Victoria Cooper’s ADA file on the Suspect Corkboard—those B.C. initials have only ever belonged to one ghost.',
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
      'Storm swells hammer the concrete breakwater overhead as you descend into the flooded gut of Pier 4. A sleek black cat with pointed ears watches silently from the Pier 4 piling—amber-green eyes glinting once in the fog before vanishing toward the hillside attics.',
      'Below the grate, emergency crimson lamps bleed across dark standing water. Ahead, a towering White Rose covers the central concrete pillar—and beyond the turbine catwalk, a reinforced steel door hums with live keypad power.',
    ],
    hotspots: [
      {
        id: 'hs_rose_pillar',
        x: 72,
        y: 44,
        label: 'The Painted White Rose',
        description: 'Inspect Brian’s towering mural on the damp concrete pillar.',
        detailText:
          'Beneath the white petals, carved deep into sweating mortar with a pocketknife: "FOR VICTORIA COOPER — OCTOBER 12, 2012. NO MORE PROMISES BROKEN." Every cipher, every midnight message, every Vault8 stage was built to drag you straight to this altar.',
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
          'Salt-crusted monitors cast pale light over the catwalk: Riverstone’s police scanner, Maxwell’s intercepted email confessing to the 2012 suppression, and a live public broadcast switch armed for "EXPOSE ALL — 03:15 AM".',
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
          '"Detective Lane?! Is that you?!" — It’s Zoey, breathless and alive behind the bulkhead. Before you can answer, slow bootsteps ring across the wet iron catwalk behind you: Brian Cooper steps out of the crimson mist.',
        unlockFlag: 'harbor_ready_confrontation',
        requiresFlashlight: true,
      },
    ],
    completionFlag: 'harbor_scene_completed',
    completionText:
      'Steel boots ring down the rain-slick catwalk. Brian Cooper steps into the crimson spill overhead, thumb hovering over the broadcast kill-switch. Step forward to face your former partner—and decide whether Riverstone’s darkest night ends in ruin or light.',
  },
];
