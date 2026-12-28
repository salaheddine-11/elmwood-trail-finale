export type DlcSceneId =
  | 'dlc_apartment'
  | 'dlc_rooftops'
  | 'dlc_harbor_alley'
  | 'dlc_couple_reunion';

export type DlcVideoKey =
  | 'dlc_apartment_loop'
  | 'dlc_rooftops_loop'
  | 'dlc_alley_loop'
  | 'dlc_reunion_loop';

export type DlcSfxKey =
  | 'paper'
  | 'foil_crinkle'
  | 'collar_bell'
  | 'paw_step'
  | 'cat_mrrp'
  | 'cat_meow'
  | 'click';

export interface DlcHotspot {
  id: string;
  x: number;
  y: number;
  label: string;
  requiresScent?: boolean;
  normalText: string;
  scentText: string;
  clueTag?: string;
  sfx?: DlcSfxKey;
  unlocksFlag?: string;
  opensPhonePeek?: boolean;
}

export interface DlcChoice {
  id: string;
  title: string;
  subtitle: string;
  tone: 'stealth' | 'chaotic' | 'gentle' | 'playful';
  camaReaction: string;
  sfx?: DlcSfxKey;
  unlocksFlag?: string;
  clueTag?: string;
  followupLine?: {
    speaker: 'Nour El Imane' | 'Kawtar' | 'Salah-Eddine' | 'Cama';
    portrait: string;
    facet?: 'nour' | 'kawtar' | 'salah' | 'cama';
    text: string;
  };
}

export interface DlcPawLockTumbler {
  id: string;
  label: string;
  hintNour: string;
  bluffKawtar: string;
  symbols: [string, string, string, string];
  targetIndex: number;
  toneSfx: DlcSfxKey;
}

export interface DlcPawLockPuzzle {
  id: string;
  title: string;
  subtitle: string;
  introLine: string;
  nourWhisper: string;
  kawtarBluff: string;
  tumblers: [DlcPawLockTumbler, DlcPawLockTumbler, DlcPawLockTumbler];
  solvedTitle: string;
  solvedText: string;
  unlocksFlag: string;
}

export interface DlcScene {
  id: DlcSceneId;
  sceneNumber: number;
  actLabel: string;
  title: string;
  location: string;
  time: string;
  image: string;
  videoKey: DlcVideoKey;
  ambienceMode: 'indoor' | 'outdoor';
  introMonologue: string;
  scentHint: string;
  requiredClueCount: number;
  hotspots: DlcHotspot[];
  choicePrompt?: string;
  choices?: DlcChoice[];
  puzzle?: DlcPawLockPuzzle;
  nextSceneId?: DlcSceneId;
  transitionLabel: string;
}

export interface DlcCoupleMessage {
  id: string;
  senderId: 'salah' | 'nour' | 'kawtar' | 'adam';
  senderName: string;
  facetLabel?: string;
  portrait: string;
  text: string;
  timestamp: string;
  stage: 'act1' | 'reunion';
}

export interface DlcReunionBeat {
  id: string;
  speaker: 'Nour El Imane' | 'Kawtar' | 'Salah-Eddine' | 'Detective Adam Lane';
  facetLabel: string;
  portrait: string;
  text: string;
}

export interface DlcReunionStep {
  id: string;
  prompt: string;
  leadIn: DlcReunionBeat[];
  choices: DlcChoice[];
}

export interface DlcEpilogueLetter {
  eyebrow: string;
  title: string;
  salutation: string;
  paragraphs: string[];
  signOff: string;
  signature: string;
  camaFootnote: string;
}

export const DLC_PORTRAITS = {
  cama: './assets/images/portraits/cama.jpg',
  salah: './assets/images/portraits/salah.jpg',
  nour: './assets/images/portraits/nour.jpg',
  kawtar: './assets/images/portraits/kawtar.jpg',
  adam: './assets/images/portraits/adam.jpg',
} as const;

export const DLC_META = {
  caseNumber: 'BONUS CASE #05',
  title: 'The Midnight Whisker',
  subtitle: 'A Riverstone Nocturne — Starring Cama',
  featuring: 'Featuring Salah-Eddine, Nour El Imane & Kawtar',
  epigraph:
    '“Every detective has a lantern. The best one in Riverstone has pointed ears, amber-green eyes, and a sacred crinkly black plastic bag.”',
  camaPortrait: DLC_PORTRAITS.cama,
  coverImage: './assets/images/dlc/dlc_apartment.jpg',
} as const;

export const DLC_SCENE_ORDER: DlcSceneId[] = [
  'dlc_apartment',
  'dlc_rooftops',
  'dlc_harbor_alley',
  'dlc_couple_reunion',
];

export const DLC_SCENES: Record<DlcSceneId, DlcScene> = {
  dlc_apartment: {
    id: 'dlc_apartment',
    sceneNumber: 1,
    actLabel: 'CHAPTER I · THE ATTIC',
    title: 'The Crinkly Bag & The Empty Tin',
    location: 'Hillside Attic Above Riverstone Harbor',
    time: '11:42 PM',
    image: './assets/images/dlc/dlc_apartment.jpg',
    videoKey: 'dlc_apartment_loop',
    ambienceMode: 'indoor',
    introMonologue:
      'Rain drums politely against the attic skylight. Five minutes ago, a gloved intruder made two fatal errors: he slipped in through our roof hatch, and he stole Nour’s tin of 85% dark chocolate—with her silver keepsake locket tucked inside the foil. He never noticed the pair of amber-green eyes watching him from inside a crinkly black grocery bag. Amateur.',
    scentHint:
      'Toggle Feline Night-Sense to trace the bitter 85% cocoa dust and cold cedar rain drifting toward the skylight.',
    requiredClueCount: 3,
    hotspots: [
      {
        id: 'hs_chocolate_foil',
        x: 56,
        y: 65,
        label: '85% Dark Chocolate & Gold Foil',
        normalText:
          'Half-unfolded gold foil beneath the warm brass lamp, squares of 85% single-origin dark chocolate resting beside two steaming mugs. Nour was saving this for midnight. Taking a woman’s dark chocolate tin after eleven o’clock isn’t petty theft—it’s a declaration of war.',
        scentText:
          'Scent-Sense locks on instantly: sharp roasted 85% cocoa butter layered with wet dock grease and cedar rain. The thief’s glove brushed the table before bolting out the casement.',
        clueTag: '85% Cocoa Trail',
        sfx: 'foil_crinkle',
        unlocksFlag: 'dlc_inspected_chocolate',
      },
      {
        id: 'hs_love_fern',
        x: 39,
        y: 57,
        label: 'Windowsill Love Fern',
        normalText:
          'The thriving terracotta-potted fern on the sill carries a neat ink tag: “Our Love Fern — Rule #1: Never let it die. (Even past Day 10.)” I have considered knocking it over exactly forty-two times and refrained purely out of respect for the management.',
        scentText:
          'A damp charcoal wool thread from the courier’s cuff is snagged on a lower frond—smelling faintly of espresso soot and harbor mist.',
        clueTag: 'Courier Wool Thread',
        sfx: 'paw_step',
        unlocksFlag: 'dlc_inspected_fern',
      },
      {
        id: 'hs_black_bag',
        x: 74,
        y: 77,
        label: 'Cama’s Sacred Crinkly Black Bag',
        normalText:
          'My acoustic sanctuary on the woven rug. Humans buy overpriced plush cushions while ignoring the supreme tactical acoustics of a matte-black plastic bag. From inside this fortress, I clocked the intruder’s boots, his nervous breathing, and the brass polish on his knuckles.',
        scentText:
          'The crinkly handle holds a crisp signature: Harbor Roastery dark-roast oil mixed with fresh brass lock polish. He didn’t come far.',
        clueTag: 'Roastery & Brass Scent',
        sfx: 'foil_crinkle',
        unlocksFlag: 'dlc_inspected_bag',
      },
      {
        id: 'hs_wax_envelope',
        x: 89,
        y: 72,
        label: 'Wax-Sealed Brass Envelope',
        normalText:
          'Slid right beneath the attic door in crimson wax: “Vault8 Backup Key — Found in Building Mail Slot #4B. Took the tin to check the lining. Don’t follow.” Incredible. The courier mistook Nour’s silver keepsake locket for an old Vault8 cipher charm—and stole her chocolate tin along with it.',
        scentText:
          'Beeswax, cheap harbor ink, and a trace of Nour’s vanilla-cedar sweater lingering where the tin rested two minutes ago.',
        clueTag: 'Brass-Sealed Note',
        sfx: 'paper',
        unlocksFlag: 'dlc_inspected_envelope',
      },
      {
        id: 'hs_salah_phone',
        x: 66,
        y: 58,
        label: 'Salah-Eddine’s Buzzing Phone',
        normalText:
          'Beside the two steaming mugs, Salah-Eddine’s phone lights up—silent mode, frantic messages scrolling in. Shy Nour is trying not to panic over her locket, while Kawtar has clearly just seized the keyboard and drafted Salah-Eddine into a midnight manhunt. Tap to peek at their thread.',
        scentText:
          'Warm screen glass, thumbprints of a tall man who still checks his messages twice whenever Nour texts, and pure domestic comedy unfolding in real time.',
        clueTag: 'Couple’s Text Thread',
        sfx: 'click',
        unlocksFlag: 'phone_peek_unlocked',
        opensPhonePeek: true,
      },
      {
        id: 'hs_skylight_trail',
        x: 24,
        y: 35,
        label: 'Casement Cocoa-Rain Ribbon',
        requiresScent: true,
        normalText:
          'The rain-streaked attic casement window overlooking Riverstone Harbor.',
        scentText:
          'In Feline Night-Sense, a golden ribbon of 85% cocoa powder, cold cedar rain, and roasted espresso climbs cleanly past the brass window latch and spills onto the wet slate rooftops. Time to clock in.',
        clueTag: 'Rooftop Scent Lock',
        sfx: 'cat_mrrp',
        unlocksFlag: 'skylight_trail_found',
      },
    ],
    nextSceneId: 'dlc_rooftops',
    transitionLabel: 'Slip Out onto the Moonlit Rooftops',
  },

  dlc_rooftops: {
    id: 'dlc_rooftops',
    sceneNumber: 2,
    actLabel: 'CHAPTER II · THE SLATE ROOFS',
    title: 'Moonlit Rain Gutters',
    location: 'Hillside Eaves Above Riverstone Harbor',
    time: '11:53 PM',
    image: './assets/images/dlc/dlc_rooftops.jpg',
    videoKey: 'dlc_rooftops_loop',
    ambienceMode: 'outdoor',
    introMonologue:
      'Wet slate, cold harbor wind, and four stories of vertical drop—in other words, an average Tuesday evening. Below on the iron fire escape, our nervous courier clutches Nour’s chocolate tin like it’s radioactive. He has long legs and a trench coat. I have night vision, zero fear, and gravity on my payroll.',
    scentHint:
      'Switch on Feline Night-Sense to spot the warm cocoa-and-espresso scent ribbon drifting down into the sodium-lit lane.',
    requiredClueCount: 2,
    hotspots: [
      {
        id: 'hs_chimney_ledge',
        x: 20,
        y: 25,
        label: 'Warm Brick Chimney Stack',
        normalText:
          'Rain hisses softly off warm red brick above the bakery vents. My paws barely make a whisper across two inches of slick slate. Humans need grappling hooks for this; I just need mild irritation.',
        scentText:
          'Skid marks of wet rubber soles cross the adjacent dormer—the courier panicked when a stairwell light clicked on and scrambled onto the iron fire escape.',
        clueTag: 'Gable Skid Marks',
        sfx: 'paw_step',
      },
      {
        id: 'hs_dropped_wrapper',
        x: 37,
        y: 55,
        label: 'Gold Foil on the Slate Eaves',
        normalText:
          'A torn corner of 85% single-origin gold foil clings to the wet stone parapet right under my paws. He tried to open the tin while running and nearly dropped it. Zero finesse.',
        scentText:
          'Unmistakable 85% dark chocolate paired with Nour’s faint silver-locket polish. The locket is definitely still inside the tin.',
        clueTag: 'Torn Gold Foil',
        sfx: 'foil_crinkle',
        unlocksFlag: 'dlc_found_roof_foil',
      },
      {
        id: 'hs_alley_figure',
        x: 60,
        y: 72,
        label: 'The Courier Below',
        normalText:
          'Peering over the wet eaves, I spot him right on the iron fire escape—checking a folded receipt and heading toward the brick archway of HARBOR ROASTERY. A sleek black silhouette watching from above? He has no idea.',
        scentText:
          'Adrenaline, rain-soaked gabardine, and freshly ground espresso beans. He’s heading straight for the Roastery basement transom.',
        clueTag: 'Harbor Roastery Sighting',
        sfx: 'cat_mrrp',
        unlocksFlag: 'dlc_spotted_courier',
      },
      {
        id: 'hs_gutter_scent',
        x: 75,
        y: 71,
        label: 'Sodium-Lit Alley Trail',
        requiresScent: true,
        normalText: 'A rain-slick cobbled lane winding toward the harbor lamps.',
        scentText:
          'A luminous sepia-gold trail of roasted espresso oil, damp leather, and cocoa dust funnels straight past the streetlamp into the Harbor Roastery back alley.',
        clueTag: 'Alleyway Scent Lock',
        sfx: 'cat_mrrp',
        unlocksFlag: 'dlc_gutter_trail',
      },
    ],
    choicePrompt:
      'The courier pauses on the iron fire escape to check a folded delivery receipt. How does Cama secure the proof?',
    choices: [
      {
        id: 'choice_velvet_shadow',
        title: 'Velvet Shadow',
        subtitle: 'Glide silently along the rain gutter and snag the receipt from his pocket.',
        tone: 'stealth',
        sfx: 'paw_step',
        unlocksFlag: 'dlc_rooftop_choice_made',
        clueTag: 'Harbor Roastery Receipt (Silent)',
        camaReaction:
          'Four velvet paws, zero sound. As the courier turns to check the rain, I hook one curved claw cleanly into his cuff pocket, lift the folded Harbor Roastery receipt, and melt back into the shadow of the eaves. He checks his pocket three seconds later and blames the harbor wind. Textbook.',
      },
      {
        id: 'choice_chaotic_gremlin',
        title: 'Chaotic Gremlin',
        subtitle: 'Make deadpan eye contact with the moon and shove a loose tin off the chimney.',
        tone: 'chaotic',
        sfx: 'collar_bell',
        unlocksFlag: 'dlc_rooftop_choice_made',
        clueTag: 'Harbor Roastery Receipt (Chaos)',
        camaReaction:
          'I look calmly at the rusted sardine tin beside my paw. I look down at the courier. I nudge it off the brick with one delicate, unapologetic tap. CLANG. The man jumps three feet vertically, drops his Harbor Roastery receipt straight onto the cobbles, and sprints for the alley. Frankly, I deserve a raise—and three crinkly bags.',
      },
    ],
    nextSceneId: 'dlc_harbor_alley',
    transitionLabel: 'Drop into the Harbor Roastery Alley',
  },

  dlc_harbor_alley: {
    id: 'dlc_harbor_alley',
    sceneNumber: 3,
    actLabel: 'CHAPTER III · HARBOR ROASTERY',
    title: 'The Brass Paw-Lock',
    location: 'Harbor Roastery Back Alley & Basement Transom',
    time: '12:04 AM',
    image: './assets/images/dlc/dlc_harbor_alley.jpg',
    videoKey: 'dlc_alley_loop',
    ambienceMode: 'outdoor',
    introMonologue:
      'Rain beads along dark cobblestones behind Harbor Roastery. Right inside the glowing open basement transom sits an antique brass lockbox holding Nour’s tin—just within reach of a sleek black cat. Better yet, my two favorite humans have arrived at the doorway right on schedule: Kawtar is running an absolute masterclass bluff at the threshold while shy Nour slips softly to the alley wall to whisper the lock’s rhythm.',
    scentHint:
      'Use Feline Night-Sense to illuminate the warm steam grate and catch the three-symbol brass code from the brickwork and Nour’s whispers.',
    requiredClueCount: 2,
    hotspots: [
      {
        id: 'hs_roastery_sign',
        x: 34,
        y: 34,
        label: 'Harbor Roastery Brick Plaque',
        normalText:
          'An aged brass plate bolted into damp brick beside the drainpipe: “HARBOR ROASTERY · EST. 1918 · NIGHT DROP SEQUENCE.” Scratched beside the corner rivet by the courier’s key: “I. Sky over the Attic · II. The Living Leaf · III. Bitter 85%.” He practically wrote us a cheat sheet.',
        scentText:
          'Fresh brass filings cling to the courier’s scratch marks—matching the exact tumbler cylinder inside the basement transom box.',
        clueTag: 'Plaque Sequence Hint',
        sfx: 'click',
        unlocksFlag: 'dlc_read_plaque',
      },
      {
        id: 'hs_front_door_shadow',
        x: 57,
        y: 38,
        label: 'Awning Doorway (Kawtar & Salah-Eddine)',
        normalText:
          'Beneath the rain-soaked timber awning, Kawtar leans calmly against the green doorway while Salah-Eddine plays the deadpan straight man behind her. Her voice drifts crisp through the alley mist: “Relax, sir—I’m not even annoyed yet. Ask my monster here what happens if someone touches my dark chocolate after midnight.” The courier looks terrified.',
        scentText:
          'Warm laughter hiding beneath Kawtar’s fearless tone, and Salah-Eddine quietly grinning over her shoulder. An unstoppable partnership.',
        clueTag: 'Kawtar’s Diversion',
        sfx: 'cat_mrrp',
        unlocksFlag: 'dlc_saw_diversion',
      },
      {
        id: 'hs_transom_grate',
        x: 25,
        y: 62,
        label: 'Basement Transom & Brass Lockbox',
        normalText:
          'Inside the warm glowing basement window sits the courier’s three-tumbler brass lockbox right beside the cocoa tins. Nour’s gentle voice whispers down from the alley archway, soft and steady: “I’m right here, Cama… take your time. Listen for the sweet brass click on each dial.”',
        scentText:
          'Golden warmth radiates from inside the lockbox—85% dark cocoa, silver polish, and the familiar comfort of Nour’s grey knit sweater.',
        clueTag: 'Brass Paw-Lock',
        sfx: 'collar_bell',
        unlocksFlag: 'dlc_inspected_transom',
      },
      {
        id: 'hs_brass_scent',
        x: 64,
        y: 70,
        label: 'Steaming Grate Scent Trace',
        requiresScent: true,
        normalText: 'Warm mist rising through the iron alley grate.',
        scentText:
          'Feline Night-Sense traces the warm cellar draft straight from the brass box: three worn tumbler grooves polished smooth by the courier’s thumb—Crescent, Fern, and Cocoa. One velvet paw-tap each.',
        clueTag: 'Worn Brass Grooves',
        sfx: 'foil_crinkle',
        unlocksFlag: 'dlc_scented_lockbox',
      },
    ],
    puzzle: {
      id: 'paw_lock_puzzle',
      title: 'Acoustic Brass Paw-Lock',
      subtitle: 'Three-Tumbler Roastery Strongbox',
      introLine:
        'Tap each brushed-brass tumbler with Cama’s velvet paw until all three symbols lock into warm harmonic resonance.',
      nourWhisper:
        'Nour (softly by the grate): “Listen closely, Cama… Crescent for the midnight sky, Fern for our windowsill, and Cocoa for my tin. You’ve got this, sweetheart.”',
      kawtarBluff:
        'Kawtar (at the front door): “Honestly, sir, we’re just inspecting your late-night cocoa compliance. Don’t make my monster file paperwork—he hates paperwork.”',
      tumblers: [
        {
          id: 'tumbler_1',
          label: 'Dial I · The Watcher',
          hintNour: 'Nour’s whisper: “The first pin clicks sweetest under the Crescent—just like the moon over our attic.”',
          bluffKawtar: 'Kawtar’s bluff: “Nice Crescent engraving on your door knocker, by the way—very noir.”',
          symbols: ['Crescent', 'Anchor', 'Key', 'Rose'],
          targetIndex: 0,
          toneSfx: 'collar_bell',
        },
        {
          id: 'tumbler_2',
          label: 'Dial II · The Promise',
          hintNour: 'Nour’s whisper: “The second groove carries a tiny Fern leaf… don’t tell Salah-Eddine I noticed first.”',
          bluffKawtar: 'Kawtar’s bluff: “My monster is weirdly sentimental about potted Ferns. Ever seen How to Lose a Guy in 10 Days?”',
          symbols: ['Raindrop', 'Fern', 'Lantern', 'Bell'],
          targetIndex: 1,
          toneSfx: 'paw_step',
        },
        {
          id: 'tumbler_3',
          label: 'Dial III · The Sweetest Clue',
          hintNour: 'Nour’s whisper: “Last dial smells faintly of 85% dark Cocoa—one gentle tap right there.”',
          bluffKawtar: 'Kawtar’s bluff: “And if there’s an 85% dark Cocoa tin behind that counter, consider yourself outmatched.”',
          symbols: ['Spade', 'Compass', 'Crown', 'Cocoa'],
          targetIndex: 3,
          toneSfx: 'foil_crinkle',
        },
      ],
      solvedTitle: 'Brass Latch Sprung — Keepsake Reclaimed',
      solvedText:
        'Click. Click. Chime. The brass lid eases open without a squeak. Inside rests Nour’s intact 85% dark chocolate tin with her silver keepsake locket gleaming safely in the gold foil—beside a tiny stamped Vault8 backup micro-key. I scoop the locket and chocolate tin gently by the ribbon, then bat the stray Vault8 key disdainfully onto the Pier 4 steps. Detective Lane can handle his own lost-and-found.',
      unlocksFlag: 'dlc_paw_lock_solved',
    },
    nextSceneId: 'dlc_couple_reunion',
    transitionLabel: 'Carry the Keepsake Back to the Balcony',
  },

  dlc_couple_reunion: {
    id: 'dlc_couple_reunion',
    sceneNumber: 4,
    actLabel: 'CHAPTER IV · AFTER THE RAIN',
    title: 'Midnight Balcony Reunion',
    location: 'Hillside Attic Balcony Overlooking Riverstone Harbor',
    time: '12:19 AM',
    image: './assets/images/dlc/dlc_couple_reunion.jpg',
    videoKey: 'dlc_reunion_loop',
    ambienceMode: 'outdoor',
    introMonologue:
      'The storm has broken into silver harbor mist. Warm brass lantern light spills across the wet deck as I pad quietly onto the balcony and set the silver keepsake locket—and the untouched 85% dark chocolate—squarely between Salah-Eddine and Nour’s steaming mugs. Not a single tooth mark on the foil. Professionalism matters.',
    scentHint:
      'No mystery left to chase—only warm cedar, 85% dark cocoa, fresh harbor rain, and the people worth guarding.',
    requiredClueCount: 1,
    hotspots: [
      {
        id: 'hs_reclaimed_tin',
        x: 46,
        y: 74,
        label: 'Silver Locket & 85% Dark Chocolate',
        normalText:
          'Resting neatly on the balcony table beside the Love Fern and two steaming mugs: Nour’s open silver locket catching the lantern glow, and her 85% single-origin dark chocolate intact on the saucer. Case closed before twelve-twenty.',
        scentText:
          'Rich cocoa, cool silver, and clean rain—the scent of a night rescued right on time.',
        clueTag: 'Case Closed',
        sfx: 'foil_crinkle',
        unlocksFlag: 'dlc_reunion_ready',
      },
      {
        id: 'hs_lantern_glow',
        x: 48,
        y: 25,
        label: 'Warm Brass Balcony Lantern',
        normalText:
          'Below the balustrade, Riverstone Harbor finally sleeps without sirens. Up here, the hanging brass lantern paints everything in warm ivory and walnut shadow—the way midnight is supposed to feel.',
        scentText:
          'Warm lamp glass and crisp pine air drifting down from Elmwood Ridge.',
        sfx: 'click',
      },
      {
        id: 'hs_balcony_fern',
        x: 66,
        y: 48,
        label: 'Cama’s High Perch',
        normalText:
          'My official supervisory vantage point along the cedar railing. From here I can oversee Riverstone Harbor, monitor the Love Fern, and collect ear scratches at my discretion.',
        scentText:
          'Rain-washed timber and the quiet pride of a black cat who outperformed an entire police precinct.',
        sfx: 'cat_mrrp',
      },
    ],
    transitionLabel: 'Begin the Midnight Reunion',
  },
};

export const DLC_COUPLE_MESSAGES: DlcCoupleMessage[] = [
  {
    id: 'msg_1',
    senderId: 'nour',
    senderName: 'Nour El Imane',
    facetLabel: 'Nour · Quiet Light',
    portrait: DLC_PORTRAITS.nour,
    text: 'Salah-Eddine… don’t laugh at me, okay? I went to make tea and someone actually took my dark chocolate tin off the attic desk—and my silver locket was tucked inside the foil.',
    timestamp: '11:43 PM',
    stage: 'act1',
  },
  {
    id: 'msg_2',
    senderId: 'salah',
    senderName: 'Salah-Eddine',
    portrait: DLC_PORTRAITS.salah,
    text: 'Wait—someone came through the skylight?! Are you safe? Stay right there, I’m grabbing my jacket and coming straight up.',
    timestamp: '11:43 PM',
    stage: 'act1',
  },
  {
    id: 'msg_3',
    senderId: 'nour',
    senderName: 'Nour El Imane',
    facetLabel: 'Nour · Quiet Light',
    portrait: DLC_PORTRAITS.nour,
    text: 'I’m completely safe, I promise—he bolted the second the kettle clicked. And… Cama crawled out of her crinkly black bag, sniffed the gold foil once, and jumped straight out the skylight after him.',
    timestamp: '11:44 PM',
    stage: 'act1',
  },
  {
    id: 'msg_4',
    senderId: 'kawtar',
    senderName: 'Kawtar',
    facetLabel: 'Kawtar · Midnight Spark',
    portrait: DLC_PORTRAITS.kawtar,
    text: 'Okay, Nour is done being polite—Kawtar is taking over. First of all, stealing 85% dark chocolate at midnight is a felony. Second, meet me by Harbor Roastery in five minutes, my monster. Bring your best detective face.',
    timestamp: '11:45 PM',
    stage: 'act1',
  },
  {
    id: 'msg_5',
    senderId: 'salah',
    senderName: 'Salah-Eddine',
    portrait: DLC_PORTRAITS.salah,
    text: 'Already on the stairs. Did he at least leave the Love Fern alive, or do I need to worry about breaking our 10-day rule?',
    timestamp: '11:45 PM',
    stage: 'act1',
  },
  {
    id: 'msg_6',
    senderId: 'kawtar',
    senderName: 'Kawtar',
    facetLabel: 'Kawtar · Midnight Spark',
    portrait: DLC_PORTRAITS.kawtar,
    text: 'The Love Fern is thriving, thank you very much. Keep up, monster—otherwise I’m bringing up “Princess Sophia” in front of Detective Lane himself.',
    timestamp: '11:46 PM',
    stage: 'act1',
  },
  {
    id: 'msg_7',
    senderId: 'salah',
    senderName: 'Salah-Eddine',
    portrait: DLC_PORTRAITS.salah,
    text: 'Low blow. Running down the lane now—tell Cama to leave a single clue for the rest of us.',
    timestamp: '11:47 PM',
    stage: 'act1',
  },
  {
    id: 'msg_8',
    senderId: 'adam',
    senderName: 'Detective Adam Lane',
    facetLabel: 'Riverstone P.I. · Incoming',
    portrait: DLC_PORTRAITS.adam,
    text: 'Evening, neighbors. Someone just left the missing Vault8 backup micro-key on the Pier 4 steps wrapped in 85% dark chocolate foil with a single black cat hair on the wax seal. Whoever runs surveillance from that hillside attic… tell your cat she’s hired.',
    timestamp: '12:21 AM',
    stage: 'reunion',
  },
  {
    id: 'msg_9',
    senderId: 'kawtar',
    senderName: 'Kawtar',
    facetLabel: 'Kawtar · Midnight Spark',
    portrait: DLC_PORTRAITS.kawtar,
    text: 'Her consultation fee is two crinkly black grocery bags and uninterrupted windowsill custody, Detective. You’re welcome.',
    timestamp: '12:22 AM',
    stage: 'reunion',
  },
];

export const DLC_REUNION_SEQUENCE: DlcReunionStep[] = [
  {
    id: 'reunion_step_nour',
    prompt: 'Nour kneels gently beside the reclaimed locket, shy relief softening her eyes. How does Cama answer?',
    leadIn: [
      {
        id: 'beat_nour_1',
        speaker: 'Nour El Imane',
        facetLabel: 'Nour · Quiet Light',
        portrait: DLC_PORTRAITS.nour,
        text: 'Oh… Cama. You really crossed the wet roofs in the rain just to bring my locket back? Look, Salah-Eddine—she didn’t even dent the gold foil on the chocolate…',
      },
    ],
    choices: [
      {
        id: 'reunion_headbonk',
        title: 'Gentle Head-Bonk Against Her Hand',
        subtitle: 'Press your midnight-black forehead softly into Nour’s palm and start purring.',
        tone: 'gentle',
        sfx: 'cat_mrrp',
        camaReaction:
          'I lean calmly into her palm, ears tilted back just enough to admit—strictly off the record—that I would climb every wet roof in Riverstone for the quiet one in the grey knit sweater.',
        followupLine: {
          speaker: 'Nour El Imane',
          portrait: DLC_PORTRAITS.nour,
          facet: 'nour',
          text: 'She’s purring so loudly… thank you, my little midnight guardian. I knew you’d never let anything slip away from us.',
        },
      },
      {
        id: 'reunion_chocolate_lap',
        title: 'Slide the 85% Chocolate Square Into Her Lap',
        subtitle: 'Nudge one pristine dark square across the wood straight onto her sweater sleeve.',
        tone: 'playful',
        sfx: 'foil_crinkle',
        camaReaction:
          'With surgical paw precision, I slide the single-origin 85% square neatly onto her knee. A detective knows when a client needs dark chocolate more than speeches.',
        followupLine: {
          speaker: 'Nour El Imane',
          portrait: DLC_PORTRAITS.nour,
          facet: 'nour',
          text: 'Okay… now you’re officially spoiling me more than Salah-Eddine does. Don’t look so smug, both of you.',
        },
      },
    ],
  },
  {
    id: 'reunion_step_kawtar',
    prompt: 'The locket clicks softly around her neck—and Kawtar’s unmistakable spark steps right forward.',
    leadIn: [
      {
        id: 'beat_kawtar_1',
        speaker: 'Kawtar',
        facetLabel: 'Kawtar · Midnight Spark',
        portrait: DLC_PORTRAITS.kawtar,
        text: 'Admit it, my monster—between me bluffing that courier at the door, Nour catching the brass lock rhythm, and Cama running rooftop recon, we officially cracked a Riverstone case before midnight. And the Love Fern survived, which means you’re stuck with me way past Day 10.',
      },
      {
        id: 'beat_salah_1',
        speaker: 'Salah-Eddine',
        facetLabel: 'Salah-Eddine',
        portrait: DLC_PORTRAITS.salah,
        text: 'Ten days? Please—you knew I wasn’t going anywhere on Day 1. Just promise me one thing: no “Princess Sophia” jokes in front of Cama. She already judges me enough.',
      },
    ],
    choices: [
      {
        id: 'reunion_slow_blink',
        title: 'Imperious Slow-Blink from the Railing',
        subtitle: 'Bestow one regal amber-green slow blink that rules permanently in Kawtar’s favor.',
        tone: 'stealth',
        sfx: 'cat_meow',
        camaReaction:
          'I hop gracefully onto the balcony rail, fold my tail around my paws, and deliver one deliberate slow blink. Verdict entered into the record: Kawtar wins the banter, Nour keeps the chocolate, and the tall one looks ridiculously happy about both.',
        followupLine: {
          speaker: 'Kawtar',
          portrait: DLC_PORTRAITS.kawtar,
          facet: 'kawtar',
          text: 'See? Cama agrees. Official court ruling. Now break off two squares of that 85% dark chocolate and come sit with me, monster.',
        },
      },
      {
        id: 'reunion_paw_tap',
        title: 'Theatrical Paw-Tap on Salah-Eddine’s Knee',
        subtitle: 'Tap his knee once with a velvet paw as if to say: yield gracefully, tall one.',
        tone: 'playful',
        sfx: 'paw_step',
        camaReaction:
          'I place one solemn velvet paw on Salah-Eddine’s knee. Honestly, he never stood a chance against her—quiet Nour steals his breath, bold Kawtar steals his lines, and I steal the warmest spot on the sofa.',
        followupLine: {
          speaker: 'Salah-Eddine',
          portrait: DLC_PORTRAITS.salah,
          facet: 'salah',
          text: 'Alright, alright—outvoted two to one, three if we count Nour and Kawtar separately. Come here, you two.',
        },
      },
    ],
  },
];

export const DLC_ADAM_CAMEO: DlcReunionBeat = {
  id: 'adam_cameo_final',
  speaker: 'Detective Adam Lane',
  facetLabel: 'Incoming Text · 12:21 AM',
  portrait: DLC_PORTRAITS.adam,
  text: '“Someone just left the missing Vault8 backup micro-key on the Pier 4 steps wrapped in 85% dark chocolate foil with a single black cat hair on the wax seal. Whoever runs surveillance from that hillside attic… tell your cat she’s hired.”',
};

export const DLC_EPILOGUE_LETTER: DlcEpilogueLetter = {
  eyebrow: 'KEEPSAKE EPILOGUE · RIVERSTONE HARBOR',
  title: 'For Nour El Imane & Kawtar',
  salutation: 'My favorite light—and my favorite midnight spark,',
  paragraphs: [
    'Every good detective story ends when the fog finally clears and you see what was worth protecting all along. In mine, it was never a mystery—it was always both sides of you.',
    'The gentle, quietly observant Nour who curls up in her grey knit sweater with 85% dark chocolate and notices the softest truths nobody else hears—and the fearless, wickedly witty Kawtar who steps forward without blinking, calls me her monster, and turns every ordinary night into my favorite adventure.',
    'Our Love Fern is still green, we blew way past any ten-day rule a long time ago, and even with Cama judging us from inside a crinkly black plastic bag, there is nowhere on earth I would rather be than right beside you.',
  ],
  signOff: 'Always yours, past every midnight,',
  signature: 'Salah-Eddine',
  camaFootnote:
    'P.S. — Cama approves this message, provided the dark chocolate stays on the saucer and nobody throws away the good black grocery bag.',
};

export const DLC_PET_CAMA_REACTIONS: string[] = [
  'Cama leans her chin calmly into your fingers, purring like a miniature midnight engine.',
  'A soft “mrrp?” slips out as her pointed lynx-like ears tilt forward for one more scratch.',
  'Cama closes her amber-green eyes halfway—the highest honor a black cat can grant.',
  'Her fluffy tail curls neatly around her paws as she glances fondly toward her crinkly black bag.',
  'She gives one dignified slow blink, officially certifying Salah-Eddine, Nour, and Kawtar as her favorite humans.',
  'Deep, steady purring fills the quiet balcony while Riverstone’s rain fades into mist.',
];
