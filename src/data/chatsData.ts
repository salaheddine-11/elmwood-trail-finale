import { ChatThreadConfig } from '../engine/types';

export interface DiaryPage {
  id: string;
  pageNumber: number;
  date: string;
  title: string;
  riddle: string;
  hint: string;
  answer: string; // case-insensitive
  content: string[];
  unlockEvidence?: string;
  unlockFlag?: string;
}

export const ZOEY_DIARY_PAGES: DiaryPage[] = [
  {
    id: 'diary_11',
    pageNumber: 11,
    date: 'December 21, 2022',
    title: 'Page 11 — The Boy Who Never Came Home',
    riddle:
      'Password Clue: "Damon told me his first name by the campsite fire. Four letters. The boy whose bike never left Elmwood Road."',
    hint: 'Check the Recovered Chat with Damon on Zoey’s phone or the Noah Sawyer report — 4 letters.',
    answer: 'NOAH',
    content: [
      'My hands won’t stop shaking. Damon wasn’t imagining things. Mr. Sawyer’s foster son—Noah—didn’t run away.',
      'Brad was driving Kyle’s road that night. Betty was in the passenger seat. They panicked, hid the bike near the cave, and Mr. Davis made sure nobody at school asked questions.',
      'I swapped friendship bracelets with Lily tonight just in case. She doesn’t know what I found yet, and I’m terrified if I tell her they’ll come after her too. Tomorrow I’m going to that party—and I’m getting proof from Kyle’s boathouse.',
    ],
    unlockFlag: 'read_diary_11',
  },
  {
    id: 'diary_12',
    pageNumber: 12,
    date: 'December 23, 2022 — 9:58 PM',
    title: 'Page 12 — The White Rose',
    riddle:
      'Password Clue: "Valeria said Vault8 divides Riverstone into two flowers. Black for the guilty... and what color for the witness?"',
    hint: 'The opposite of Black in Vault8’s rose symbol (5 letters).',
    answer: 'WHITE',
    content: [
      'Betty knows. Brad spilled his drink on me on purpose so Kyle could grab my bag, and they jumped Rajan when he tried to stop them.',
      'I’m running up the trail past the pines. Valeria just called from the car wash number and gave me coordinates—she says the Architect behind Vault8 wants to expose Kyle and everyone protecting him.',
      'I don’t know if I can trust them. If someone finds my phone… look for the four magazines in Lily’s treehouse. And tell Detective Lane—if he’s the one reading this—please don’t let them bury me like Noah.',
    ],
    unlockFlag: 'read_diary_12',
  },
];

export const CHAT_THREADS: ChatThreadConfig[] = [
  // =========================================================================
  // ADAM'S PHONE — LILY
  // =========================================================================
  {
    id: 'chat_lily',
    phone: 'adam',
    contactId: 'lily',
    title: 'Lily',
    subtitle: 'Outside Kyle’s Estate • Active Now',
    initialMessages: [
      {
        id: 'lily_init_1',
        sender: 'lily',
        text: 'Adam, I’m right behind the iron gate by the pine hedge. Turn off your car dome light.',
        timestamp: '11:48 PM',
      },
      {
        id: 'lily_init_2',
        sender: 'lily',
        text: 'I wasn’t lying to you before—I just didn’t have proof until tonight. I followed Kyle’s brother’s keys down to their boathouse.',
        timestamp: '11:49 PM',
      },
    ],
    startNodeId: 'lily_act1_start',
    actTriggers: [
      { requiredFlag: 'kyle_confessed', nodeId: 'lily_act2_followup' },
      { requiredFlag: 'deduced_unknown_is_brian', nodeId: 'lily_act3_harbor' },
    ],
    nodes: {
      lily_act1_start: {
        id: 'lily_act1_start',
        messages: [
          {
            id: 'lily_m1',
            sender: 'lily',
            text: 'Did Max tell you the bracelet is pinging inside? Because Zoey and I swapped bracelets two days before the party—if mine is in there, she came here that night.',
            timestamp: '11:49 PM',
          },
        ],
        choices: [
          {
            id: 'c_lily_trust',
            label: 'Stay close to me, Lily. We check the boathouse together.',
            tone: 'empathetic',
            nextNodeId: 'lily_act1_together',
            trustDelta: { lily: 2 },
          },
          {
            id: 'c_lily_cautious',
            label: 'Wait—how did you know I was driving to Kyle’s estate tonight?',
            tone: 'sharp',
            nextNodeId: 'lily_act1_explain',
            trustDelta: { lily: 1 },
          },
        ],
      },
      lily_act1_together: {
        id: 'lily_act1_together',
        messages: [
          {
            id: 'lily_m2a',
            sender: 'adam',
            text: 'Stay right behind me, Lily. Keep your flashlight angled down. We sweep the boathouse together.',
            timestamp: '11:50 PM',
          },
          {
            id: 'lily_m2b',
            sender: 'lily',
            text: 'God… thank you for finally believing me. The rusted padlock already gave—duck inside and keep your beam off the windows. Hurry, Kyle’s porch light just clicked on!',
            timestamp: '11:50 PM',
          },
        ],
        unlockFlags: { lily_met_at_gate: true },
        triggerNotification: {
          title: 'Field Location Ready: Kyle’s Boathouse',
          body: 'Open the Field Map on your desk to sweep Kyle’s Boathouse with your flashlight.',
          tab: 'scene',
        },
      },
      lily_act1_explain: {
        id: 'lily_act1_explain',
        messages: [
          {
            id: 'lily_m3a',
            sender: 'adam',
            text: 'Hold on—only Max knew I was driving up to North Ridge. How did you step out of the pines at the exact same minute?',
            timestamp: '11:50 PM',
          },
          {
            id: 'lily_m3b',
            sender: 'lily',
            text: 'Because I’ve been freezing in these wet trees watching Kyle’s dock since ten! I saw your headlights cut through the fog. Look—I’m not Max and I’m not crossbar_36. Get down to that boathouse right now before Kyle sees the open gate!',
            timestamp: '11:51 PM',
          },
        ],
        unlockFlags: { lily_met_at_gate: true },
        triggerNotification: {
          title: 'Field Location Ready: Kyle’s Boathouse',
          body: 'Open the Field Map on your desk to sweep Kyle’s Boathouse with your flashlight.',
          tab: 'scene',
        },
      },
      lily_act2_followup: {
        id: 'lily_act2_followup',
        messages: [
          {
            id: 'lily_m4',
            sender: 'lily',
            text: 'Oh God… Noah Sawyer. All this time I thought Betty just hated me—she spent two months tearing Zoey away from me so nobody would ever connect that night.',
            timestamp: '12:24 AM',
          },
          {
            id: 'lily_m5',
            sender: 'lily',
            text: 'Adam—if Kyle didn’t drag her out of Elmwood Woods, then whoever reached her on that 10:14 PM call still has her. I forwarded Rajan’s extracted recording straight to your desk—run the tape and break his cover.',
            timestamp: '12:25 AM',
          },
        ],
        unlockEvidence: ['ev_rajan_recording'],
        triggerNotification: {
          title: 'New Tape Logged: Rajan’s Dec 23 Call',
          body: 'Play Rajan’s call on your Voice Recorder and cross-reference it on the Suspect Corkboard.',
          tab: 'audio',
        },
      },
      lily_act3_harbor: {
        id: 'lily_act3_harbor',
        messages: [
          {
            id: 'lily_m6',
            sender: 'lily',
            text: 'Adam, I just went back through the four magazines from my treehouse. Those dates Zoey circled in the margins… they line up with the Riverstone Harbor tide charts.',
            timestamp: '02:02 AM',
          },
          {
            id: 'lily_m7',
            sender: 'lily',
            text: 'Run your UV torch over the margins of that bracelet map, Adam—and press Max. Whoever broke into your office during the blackout took the missing half of those coordinates.',
            timestamp: '02:03 AM',
          },
        ],
        unlockEvidence: ['ev_magazine_cutouts'],
      },
    },
  },

  // =========================================================================
  // ADAM'S PHONE — KYLE & BETTY (EVIDENCE CONFRONTATION!)
  // =========================================================================
  {
    id: 'chat_kyle_betty',
    phone: 'adam',
    contactId: 'kyle',
    title: 'Kyle & Betty',
    subtitle: 'Group Thread • Act I Interrogation',
    initialMessages: [
      {
        id: 'kb_init_1',
        sender: 'betty',
        text: 'Detective, it’s midnight. Stop texting us about Damon and go solve a real case.',
        timestamp: '11:32 PM',
      },
      {
        id: 'kb_init_2',
        sender: 'kyle',
        text: 'Seriously. We already told you everything we know about Dec 23. Leave us alone.',
        timestamp: '11:33 PM',
      },
    ],
    actTriggers: [{ requiredFlag: 'deduced_hit_and_run', nodeId: 'kb_confront_start' }],
    nodes: {
      kb_confront_start: {
        id: 'kb_confront_start',
        messages: [
          {
            id: 'kb_m1',
            sender: 'adam',
            text: 'Funny how you’re still awake, Kyle. Especially with your boathouse padlock broken and a tarp hiding something very interesting inside.',
            timestamp: '12:06 AM',
          },
          {
            id: 'kb_m2',
            sender: 'kyle',
            text: 'Are you on my property?! I’m calling the police right now—there’s nothing in that boathouse except my dad’s old boat!',
            timestamp: '12:07 AM',
          },
          {
            id: 'kb_m3',
            sender: 'betty',
            text: 'You’re bluffing, Lane. Prove it—what did you supposedly find down there?',
            timestamp: '12:07 AM',
          },
        ],
        confrontation: {
          prompt: 'PRESENT PROOF to shatter Kyle & Betty’s lie about what is hidden in the boathouse:',
          expectedEvidenceId: 'ev_boathouse_sedan',
          wrongHint: 'Look for the photo of the hidden vehicle you uncovered inside Kyle’s lakeside boathouse.',
          successNodeId: 'kb_broken_alibi',
          setFlags: { kyle_alibi_shattered: true },
        },
      },
      kb_broken_alibi: {
        id: 'kb_broken_alibi',
        messages: [
          {
            id: 'kb_m4',
            sender: 'adam',
            text: 'Midnight-slate paint transfer ground straight into the cracked headlight. Matches the bloodied bicycle handlebar DNA 2X4L81—and Mr. Davis’s signed silence receipt was sitting right inside.',
            timestamp: '12:09 AM',
          },
          {
            id: 'kb_m5',
            sender: 'kyle',
            text: '…',
            timestamp: '12:10 AM',
          },
          {
            id: 'kb_m6',
            sender: 'betty',
            text: 'Kyle, don’t say another word. Don’t type—',
            timestamp: '12:10 AM',
          },
          {
            id: 'kb_m7',
            sender: 'kyle',
            text: 'STOP, BETTY! He has the car! Look, Detective—it was an ACCIDENT! Brad was drunk driving down Elmwood Road and the kid on the bike swerved out of the fog! We didn’t even know it was Noah Sawyer until Mr. Davis pulled the school files!',
            timestamp: '12:11 AM',
          },
        ],
        choices: [
          {
            id: 'c_kb_press_zoey',
            label: 'And when Zoey found out, you lured her to that party to silence her.',
            tone: 'confront',
            nextNodeId: 'kb_full_confession',
          },
          {
            id: 'c_kb_ask_after',
            label: 'Tell me the truth about December 23—did you hurt Zoey?',
            tone: 'calm',
            nextNodeId: 'kb_full_confession_calm',
          },
        ],
      },
      kb_full_confession: {
        id: 'kb_full_confession',
        messages: [
          {
            id: 'kb_m8',
            sender: 'betty',
            text: 'Don’t pin a disappearance on us, Lane! Yes—I pushed Lily away so Zoey wouldn’t talk! At the party, Brad spilled his drink on her so Kyle could grab her phone and wipe Damon’s messages.',
            timestamp: '12:13 AM',
          },
          {
            id: 'kb_m9',
            sender: 'kyle',
            text: 'We SWEAR we never touched her! She bolted out the back gate into Elmwood Forest while we were fighting Rajan. She took a phone call on the trail and vanished into the trees. That’s why Brad lost his mind and mailed you her bracelet!',
            timestamp: '12:14 AM',
          },
          {
            id: 'kb_m10',
            sender: 'adam',
            text: 'Stay put. When sunrise hits Riverstone, you’re answering for Noah Sawyer. Right now, I’m finding who took Zoey out of those woods.',
            timestamp: '12:15 AM',
          },
        ],
        unlockFlags: { kyle_confessed: true, act2_started: true },
        unlockEvidence: ['ev_rajan_recording'],
        journalEntry: {
          title: 'Confession: Kyle, Brad & Betty Covered Up Noah’s Crash',
          detail:
            'Cornered with photos of Brad’s wrecked sedan, Kyle broke—admitting Brad struck Noah Sawyer on Elmwood Road and Mr. Davis buried it. Betty staged the party trap to wipe Zoey’s phone, but Zoey escaped into the woods on a phone call.',
          tag: 'confession',
        },
        triggerNotification: {
          title: 'ACT II UNLOCKED — Crossbar & Vault8',
          body: 'Kyle confessed to the hit-and-run cover-up—but someone else took Zoey. Check Adam’s Phone for Lily & Rajan, and play the new tape on your Voice Recorder.',
          tab: 'adam_phone',
        },
      },
      kb_full_confession_calm: {
        id: 'kb_full_confession_calm',
        messages: [
          {
            id: 'kb_m8_calm',
            sender: 'betty',
            text: 'No—God, no, we never wanted her hurt. I only pulled her away from Lily so she wouldn’t go to the cops about Noah. At the party, Brad spilled his drink on her so Kyle could grab her phone and wipe Damon’s messages.',
            timestamp: '12:13 AM',
          },
          {
            id: 'kb_m9_calm',
            sender: 'kyle',
            text: 'We SWEAR we never laid a hand on her! She bolted out the back gate into Elmwood Forest while we were fighting Rajan. She took a phone call on the trail and vanished into the trees. That’s why Brad snapped and mailed you her bracelet!',
            timestamp: '12:14 AM',
          },
          {
            id: 'kb_m10_calm',
            sender: 'adam',
            text: 'Don’t leave town. Come sunrise, you’re answering for Noah Sawyer. Right now, I’m finding whoever pulled Zoey out of those woods.',
            timestamp: '12:15 AM',
          },
        ],
        unlockFlags: { kyle_confessed: true, act2_started: true },
        unlockEvidence: ['ev_rajan_recording'],
        journalEntry: {
          title: 'Confession: Kyle, Brad & Betty Covered Up Noah’s Crash',
          detail:
            'Cornered with photos of Brad’s wrecked sedan, Kyle broke—admitting Brad struck Noah Sawyer on Elmwood Road and Mr. Davis buried it. Betty admitted staging the party trap to wipe Zoey’s phone, swearing Zoey fled into the woods alive.',
          tag: 'confession',
        },
        triggerNotification: {
          title: 'ACT II UNLOCKED — Crossbar & Vault8',
          body: 'Kyle confessed to the hit-and-run cover-up—but someone else took Zoey. Check Adam’s Phone for Lily & Rajan, and play the new tape on your Voice Recorder.',
          tab: 'adam_phone',
        },
      },
    },
  },

  // =========================================================================
  // ADAM'S PHONE — RAJAN (UNMASKING CROSSBAR_36!)
  // =========================================================================
  {
    id: 'chat_rajan',
    phone: 'adam',
    contactId: 'rajan',
    title: 'Rajan',
    subtitle: 'Riverstone High • Last Call Dec 23',
    unlockedByFlag: 'act2_started',
    initialMessages: [
      {
        id: 'raj_init_1',
        sender: 'rajan',
        text: 'Detective Lane? Heard sirens near North Ridge… did something finally break at Kyle’s house?',
        timestamp: '12:28 AM',
      },
    ],
    actTriggers: [{ requiredFlag: 'deduced_crossbar', nodeId: 'raj_unmask_start' }],
    nodes: {
      raj_unmask_start: {
        id: 'raj_unmask_start',
        messages: [
          {
            id: 'raj_m1',
            sender: 'adam',
            text: 'Kyle and Betty just confessed to hiding Brad’s car and covering up Noah Sawyer’s hit-and-run. Now it’s your turn to stop hiding behind an alias.',
            timestamp: '12:32 AM',
          },
          {
            id: 'raj_m2',
            sender: 'rajan',
            text: 'Alias? What are you talking about? I got jumped at that party trying to help Zoey!',
            timestamp: '12:33 AM',
          },
        ],
        confrontation: {
          prompt: 'PRESENT PROOF proving Rajan’s real identity behind littlehamsters.com:',
          expectedEvidenceId: 'ev_rajan_recording',
          wrongHint: 'Present the extracted call log from Dec 23 showing the matching RH-LAB relay header.',
          successNodeId: 'raj_admits_crossbar',
          setFlags: { rajan_admitted_crossbar: true },
        },
      },
      raj_admits_crossbar: {
        id: 'raj_admits_crossbar',
        messages: [
          {
            id: 'raj_m3',
            sender: 'adam',
            text: 'Your own Dec 23 call log bounces through RH-LAB-PC09—the exact same proxy crossbar_36 used on littlehamsters.com. You staged the "hack" on your own phone so I’d hear that recording without burning your cover.',
            timestamp: '12:34 AM',
          },
          {
            id: 'raj_m4',
            sender: 'rajan',
            text: '…Damn. You really are as sharp as Zoey said.',
            timestamp: '12:35 AM',
          },
          {
            id: 'raj_m5',
            sender: 'rajan',
            text: 'Okay—yes. I’m crossbar_36. Shane helped me trace Vault8’s backdoors after Kyle’s crew started threatening anyone who asked about Noah. I couldn’t tell you straight because Vault8 monitors my school email.',
            timestamp: '12:36 AM',
          },
        ],
        choices: [
          {
            id: 'c_raj_ally',
            label: 'You risked your neck for Zoey. Help me breach Vault8’s final gate.',
            tone: 'empathetic',
            nextNodeId: 'raj_gives_vault8',
            trustDelta: { rajan: 2 },
          },
          {
            id: 'c_raj_strict',
            label: 'No more games, Rajan. Give me the Vault8 endpoint right now.',
            tone: 'sharp',
            nextNodeId: 'raj_gives_vault8_strict',
            trustDelta: { rajan: 1 },
          },
        ],
      },
      raj_gives_vault8: {
        id: 'raj_gives_vault8',
        messages: [
          {
            id: 'raj_m6',
            sender: 'rajan',
            text: 'Appreciate that, Detective. Seriously—half the adults in this town would’ve buried it. I just cracked their root portal: pull up vault8.com/rose on your laptop before they rotate the keys.',
            timestamp: '12:38 AM',
          },
          {
            id: 'raj_m7',
            sender: 'rajan',
            text: 'Be careful, Adam. The server logs go back eleven years—way before Zoey. Valeria Alvarez is waiting inside that terminal.',
            timestamp: '12:39 AM',
          },
        ],
        unlockFlags: { vault8_portal_unlocked: true },
        journalEntry: {
          title: 'Rajan Unmasked as crossbar_36 — Vault8 Portal Open',
          detail:
            'Rajan admitted operating crossbar_36 with Shane to feed you clues off Vault8’s radar. He cracked their eleven-year-old root portal at vault8.com/rose, where Valeria Alvarez is waiting.',
          tag: 'identity',
        },
        triggerNotification: {
          title: 'Vault8 Root Portal Unlocked',
          body: 'Open your Field Laptop and breach vault8.com/rose.',
          tab: 'browser',
        },
      },
      raj_gives_vault8_strict: {
        id: 'raj_gives_vault8_strict',
        messages: [
          {
            id: 'raj_m6_strict',
            sender: 'rajan',
            text: 'Message received. Just keep Shane’s name out of the police file. I cracked their root portal: pull up vault8.com/rose on your laptop before they rotate the keys.',
            timestamp: '12:38 AM',
          },
          {
            id: 'raj_m7_strict',
            sender: 'rajan',
            text: 'Watch yourself in there, Detective. Those server logs go back eleven years—long before Zoey. Valeria Alvarez is waiting inside that terminal.',
            timestamp: '12:39 AM',
          },
        ],
        unlockFlags: { vault8_portal_unlocked: true },
        journalEntry: {
          title: 'Rajan Unmasked as crossbar_36 — Vault8 Portal Open',
          detail:
            'Pressed with the RH-LAB-PC09 relay trace, Rajan admitted running crossbar_36 with Shane and unlocked Vault8’s eleven-year-old root portal at vault8.com/rose.',
          tag: 'identity',
        },
        triggerNotification: {
          title: 'Vault8 Root Portal Unlocked',
          body: 'Open your Field Laptop and breach vault8.com/rose.',
          tab: 'browser',
        },
      },
    },
  },

  // =========================================================================
  // ADAM'S PHONE — AMANDA (EMOTIONAL CORE — ACT III)
  // =========================================================================
  {
    id: 'chat_amanda',
    phone: 'adam',
    contactId: 'amanda',
    title: 'Amanda',
    subtitle: 'Wife • Encrypted Signal',
    unlockedByFlag: 'deduced_unknown_is_brian',
    initialMessages: [
      {
        id: 'ama_init_1',
        sender: 'amanda',
        text: 'Adam… please pick up or read this. I just left you a voicemail—please listen to it before you go anywhere near Maxwell.',
        timestamp: '01:41 AM',
      },
    ],
    startNodeId: 'ama_act3_talk',
    nodes: {
      ama_act3_talk: {
        id: 'ama_act3_talk',
        messages: [
          {
            id: 'ama_m1',
            sender: 'amanda',
            text: 'I didn’t pack a bag because I stopped loving you, Adam. Maxwell called me at dusk to say Brian Cooper was back in Riverstone—and an hour later, someone tucked a fresh photo of Jim beneath my windshield wiper.',
            timestamp: '01:42 AM',
          },
          {
            id: 'ama_m2',
            sender: 'amanda',
            text: 'Eleven years ago you signed Maxwell’s cover-up on Victoria so Jim would grow up safe. I drove Jim up to my sister’s tonight so nobody can ever put our son on your desk as leverage again.',
            timestamp: '01:43 AM',
          },
        ],
        choices: [
          {
            id: 'c_ama_promise',
            label: 'I’m not making Maxwell’s deal again, Amanda. I’m ending this for Victoria, for Zoey, and for us.',
            tone: 'empathetic',
            nextNodeId: 'ama_reconcile',
            setFlags: { promised_amanda_truth: true },
            trustDelta: { amanda: 2 },
          },
          {
            id: 'c_ama_protect',
            label: 'Keep Jim locked inside until sunrise. Once Zoey is safe, I’ll deal with Maxwell myself.',
            tone: 'calm',
            nextNodeId: 'ama_reconcile_protect',
            setFlags: { promised_amanda_truth: true },
            trustDelta: { amanda: 1 },
          },
        ],
      },
      ama_reconcile: {
        id: 'ama_reconcile',
        messages: [
          {
            id: 'ama_m3',
            sender: 'amanda',
            text: 'There he is—the man I married. Bring Zoey out of that dark, Adam. And if there is anything left of the partner who used to eat burnt toast at our kitchen table… don’t let Brian destroy himself tonight either.',
            timestamp: '01:45 AM',
          },
        ],
        unlockFlags: { amanda_reconciled: true },
        journalEntry: {
          title: 'Reconciled with Amanda — No More Deals with Maxwell',
          detail:
            'Amanda moved Jim upstate so Maxwell could never hold your family hostage again. With Jim out of reach, nothing stops you from tearing down the 2012 cover-up—and reaching Brian before he crosses the point of no return.',
          tag: 'lead',
        },
      },
      ama_reconcile_protect: {
        id: 'ama_reconcile_protect',
        messages: [
          {
            id: 'ama_m3_protect',
            sender: 'amanda',
            text: 'Every deadbolt is turned and Jim is sound asleep upstairs. Just promise me you’ll walk back out of Pier 4 breathing, Adam—and remember who Brian was before that October rain took his sister.',
            timestamp: '01:45 AM',
          },
        ],
        unlockFlags: { amanda_reconciled: true },
        journalEntry: {
          title: 'Reconciled with Amanda — Family Out of Maxwell’s Reach',
          detail:
            'Amanda and Jim are safe behind locked doors upstate. She urged you to bring Zoey home without losing yourself—or letting Brian burn down what’s left of his soul.',
          tag: 'lead',
        },
      },
    },
  },

  // =========================================================================
  // ADAM'S PHONE — MAX / DAMON REEVES (ACT III)
  // =========================================================================
  {
    id: 'chat_damon_max',
    phone: 'adam',
    contactId: 'damon',
    title: 'Max',
    subtitle: 'Burner Line • Active',
    dynamicTitle: {
      flag: 'damon_gave_map',
      title: 'Damon Reeves (Max)',
      subtitle: 'Unmasked Ally • Harbor Map Shared',
    },
    unlockedByFlag: 'deduced_unknown_is_brian',
    initialMessages: [
      {
        id: 'dm_init_1',
        sender: 'damon',
        text: 'You got Kyle’s confession. Good. Now stop looking for me—I’m finishing this myself.',
        timestamp: '01:52 AM',
      },
    ],
    startNodeId: 'dm_act3_start',
    nodes: {
      dm_act3_start: {
        id: 'dm_act3_start',
        messages: [
          {
            id: 'dm_m1',
            sender: 'adam',
            text: 'Drop the voice modulator, Damon. You left a single wet crutch leaning outside my office during the blackout—and nurses don’t forget who sits by Kevin’s bed at midnight.',
            timestamp: '01:53 AM',
          },
          {
            id: 'dm_m2',
            sender: 'damon',
            text: '…Damn it. Yeah, it’s me. I snapped my fibula jumping off the shale bluff outside the windowless house trying to reach Zoey on Dec 23. When Kevin went under swearing you were working for Unknown, I stole your map off your desk so you couldn’t hand her over!',
            timestamp: '01:54 AM',
          },
        ],
        choices: [
          {
            id: 'c_dm_trust',
            label: 'Unknown is my old partner, Brian Cooper—not my ally. Give me the stolen map so we bring Zoey out alive.',
            tone: 'empathetic',
            nextNodeId: 'dm_hands_map',
            trustDelta: { damon: 2 },
          },
          {
            id: 'c_dm_firm',
            label: 'You go down there on a broken leg alone and you’ll get both of you killed. Send the map now.',
            tone: 'sharp',
            nextNodeId: 'dm_hands_map_firm',
            trustDelta: { damon: 1 },
          },
        ],
      },
      dm_hands_map: {
        id: 'dm_hands_map',
        messages: [
          {
            id: 'dm_m3',
            sender: 'damon',
            text: 'Brian Cooper… the ADA detective? God, that explains why the silhouette at the windowless house moved like a ghost instead of some kid from Riverstone High. I’m sorry I took your map, Adam.',
            timestamp: '01:56 AM',
          },
          {
            id: 'dm_m4',
            sender: 'damon',
            text: 'Here—my full marked overlay of the Riverstone Harbor storm tunnels. Pin it against the tide dates in Lily’s four treehouse magazines—it locks straight onto where he’s holding her. And Adam… bring her home.',
            timestamp: '01:57 AM',
            image: './assets/images/evidence/bracelet_map.jpg',
            attachmentId: 'ev_damon_confession',
            attachmentTitle: 'Damon’s Harbor Tunnel Overlay',
          },
        ],
        unlockEvidence: ['ev_damon_confession', 'ev_magazine_cutouts'],
        unlockFlags: { damon_gave_map: true, act3_ready_triangulation: true },
        journalEntry: {
          title: 'Max Unmasked as Damon Reeves',
          detail: 'Damon fractured his fibula trying to save Zoey on Dec 23. Hearing Brian Cooper’s name convinced him you’re on Zoey’s side—he sent his full harbor tunnel overlay to triangulate her location.',
          tag: 'identity',
        },
        triggerNotification: {
          title: 'Damon’s Harbor Map Recovered',
          body: 'Pin the 4 Treehouse Magazines and Damon’s Harbor Tunnel Overlay together on your Suspect Corkboard to locate Zoey.',
          tab: 'board',
        },
      },
      dm_hands_map_firm: {
        id: 'dm_hands_map_firm',
        messages: [
          {
            id: 'dm_m3_firm',
            sender: 'damon',
            text: '…Fine. You’re right—my leg nearly gave out on your stairwell, let alone down flooded harbor concrete. If I can’t pull her out myself, you’d better.',
            timestamp: '01:56 AM',
          },
          {
            id: 'dm_m4_firm',
            sender: 'damon',
            text: 'Here’s my full marked overlay of the Riverstone Harbor tunnels. Pin it against the tide dates in Lily’s four treehouse magazines—it locks straight onto where he’s keeping her. Don’t fail her, Lane.',
            timestamp: '01:57 AM',
            image: './assets/images/evidence/bracelet_map.jpg',
            attachmentId: 'ev_damon_confession',
            attachmentTitle: 'Damon’s Harbor Tunnel Overlay',
          },
        ],
        unlockEvidence: ['ev_damon_confession', 'ev_magazine_cutouts'],
        unlockFlags: { damon_gave_map: true, act3_ready_triangulation: true },
        journalEntry: {
          title: 'Max Unmasked as Damon Reeves',
          detail: 'Damon fractured his fibula trying to pull Zoey from the windowless house on Dec 23. You talked him out of going down into Pier 4 alone and recovered his harbor tunnel overlay.',
          tag: 'identity',
        },
        triggerNotification: {
          title: 'Damon’s Harbor Map Recovered',
          body: 'Pin the 4 Treehouse Magazines and Damon’s Harbor Tunnel Overlay together on your Suspect Corkboard to locate Zoey.',
          tab: 'board',
        },
      },
    },
  },

  // =========================================================================
  // ADAM'S PHONE — UNKNOWN / BRIAN COOPER
  // =========================================================================
  {
    id: 'chat_unknown_brian',
    phone: 'adam',
    contactId: 'brian',
    title: 'Unknown',
    subtitle: 'Encrypted Line • Watching',
    dynamicTitle: {
      flag: 'deduced_unknown_is_brian',
      title: 'Brian Cooper',
      subtitle: 'Former ADA Partner • Vault8 Architect',
    },
    initialMessages: [
      {
        id: 'br_init_1',
        sender: 'brian',
        text: 'You’re late, Detective. The rain is already washing out the last tracks at Kyle’s estate. Don’t disappoint Victoria twice.',
        timestamp: '11:44 PM',
      },
    ],
    actTriggers: [
      { requiredFlag: 'found_boathouse_car', nodeId: 'br_act1_boathouse' },
      { requiredFlag: 'deduced_unknown_is_brian', nodeId: 'br_act3_unmasked' },
      { requiredFlag: 'deduced_harbor_location', nodeId: 'br_act4_invite' },
    ],
    nodes: {
      br_act1_boathouse: {
        id: 'br_act1_boathouse',
        messages: [
          {
            id: 'br_m0',
            sender: 'brian',
            text: 'Tick tock, Adam. You pulled back the tarp on Brad’s car. Do you finally see how easily Riverstone buries its dead beneath fresh paint?',
            timestamp: '11:59 PM',
          },
        ],
      },
      br_act3_unmasked: {
        id: 'br_act3_unmasked',
        messages: [
          {
            id: 'br_m1',
            sender: 'adam',
            text: 'Drop the mask, Brian. I opened your box in the storage room. I read Victoria’s file again—every word.',
            timestamp: '01:36 AM',
          },
          {
            id: 'br_m2',
            sender: 'brian',
            text: 'Eleven years, Adam. Eleven years since you looked my little sister in the eyes and said, "I don’t make promises I can’t keep." Then Maxwell laid a single photo across your blotter, and you signed her murder away as a slip on a wet pier.',
            timestamp: '01:37 AM',
          },
          {
            id: 'br_m3',
            sender: 'brian',
            text: 'I never laid a finger on Zoey Leonard. I pulled her out of Kyle’s reach before Riverstone could drown another witness. Find where I’m keeping her before the 3:15 AM tide—and bring the truth about Maxwell in your hands.',
            timestamp: '01:38 AM',
          },
        ],
        unlockFlags: { brian_unmasked_chat: true },
        journalEntry: {
          title: 'Brian Cooper Confirmed as Unknown',
          detail: 'Brian admitted he built Vault8 to expose Riverstone’s cover-ups and took Zoey to force the truth into the open before the 3:15 AM high tide.',
          tag: 'identity',
        },
      },
      br_act4_invite: {
        id: 'br_act4_invite',
        messages: [
          {
            id: 'br_m4',
            sender: 'brian',
            text: 'Sublevel B beneath Pier 4. You always were the sharpest investigator in Riverstone when you stopped running from your own shadow.',
            timestamp: '02:48 AM',
          },
          {
            id: 'br_m5',
            sender: 'brian',
            text: 'Come alone. The iron service grate beneath Pier 4 is unlatched. Let’s see whether Adam Lane finally keeps a promise when the water rises.',
            timestamp: '02:49 AM',
          },
        ],
        triggerNotification: {
          title: 'ACT IV — THE HARBOR PUMP STATION',
          body: 'Zoey’s recovered voice memo is ready on your Voice Recorder, and Pier 4 is unlocked on your Field Map.',
          tab: 'scene',
        },
      },
    },
  },

  // =========================================================================
  // ZOEY'S PHONE — RECOVERED CHATS (INSPECTABLE CLUES!)
  // =========================================================================
  {
    id: 'zoey_chat_damon',
    phone: 'zoey',
    contactId: 'damon',
    title: 'Damon (Recovered)',
    subtitle: 'Zoey’s Phone • Dec 20, 2022',
    initialMessages: [
      {
        id: 'zd_1',
        sender: 'damon',
        text: 'Zoey, promise me you won’t tell Betty what I showed you at the campsite.',
        timestamp: 'Dec 20 • 8:14 PM',
      },
      {
        id: 'zd_2',
        sender: 'zoey',
        text: 'Damon, Mr. Sawyer’s boy—Noah—was hit by Brad’s car?! Why didn’t you go to the police?!',
        timestamp: 'Dec 20 • 8:15 PM',
      },
      {
        id: 'zd_3',
        sender: 'damon',
        text: 'Because Mr. Davis and Kyle’s dad own half the town council! I’m laying low until I get photos of the car in Kyle’s boathouse. Please stay away from their party.',
        timestamp: 'Dec 20 • 8:17 PM',
      },
      {
        id: 'zd_4',
        sender: 'zoey',
        text: 'I can’t just pretend nothing happened. If something goes wrong, I hid the clues in Lily’s treehouse magazines. Diary password is his first name.',
        timestamp: 'Dec 20 • 8:19 PM',
      },
    ],
    nodes: {},
  },
  {
    id: 'zoey_chat_valeria',
    phone: 'zoey',
    contactId: 'valeria',
    title: 'Valeria Alvarez (Recovered)',
    subtitle: 'Zoey’s Phone • Dec 23, 2022',
    initialMessages: [
      {
        id: 'zv_1',
        sender: 'valeria',
        text: 'You passed Stage 3 of Vault8, Zoey. The Architect says you’re a White Rose—not a Black Rose.',
        timestamp: 'Dec 23 • 9:12 PM',
      },
      {
        id: 'zv_2',
        sender: 'zoey',
        text: 'Who is the Architect? Why does he know about Noah and Kyle’s boathouse?',
        timestamp: 'Dec 23 • 9:14 PM',
      },
      {
        id: 'zv_3',
        sender: 'valeria',
        text: 'He knows everything Riverstone tries to drown. Leave the party before 10:30 PM. Follow 1.1 North, 52.2 West—it’s the only way to survive tonight.',
        timestamp: 'Dec 23 • 9:16 PM',
      },
    ],
    nodes: {},
  },
];
