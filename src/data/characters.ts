import { CharacterProfile } from '../engine/types';

export const CHARACTERS: Record<string, CharacterProfile> = {
  adam: {
    id: 'adam',
    name: 'Adam Lane',
    role: 'Private Detective (Former ADA)',
    phone: '555-0192',
    accentColor: '#f59e0b',
    initials: 'AL',
    portraitFile: './assets/images/portraits/adam.jpg',
    bio: 'Once Riverstone’s sharpest investigator at ADA. Haunted by the Victoria case eleven years ago, pulled back into the dark by an anonymous blackmailer.',
    statusTag: 'DETECTIVE',
    voicePersona: 'Weathered 38-year-old male detective, grounded raspy baritone, calm under pressure.',
  },
  zoey: {
    id: 'zoey',
    name: 'Zoey Leonard',
    role: 'Missing Student (18)',
    phone: '555-0148',
    accentColor: '#fbbf24',
    initials: 'ZL',
    portraitFile: './assets/images/portraits/zoey.jpg',
    bio: 'Vanished on December 23, 2022 after leaving a secluded party. Police wrote her off as a runaway. Her phone—and her diary—tell a darker story.',
    statusTag: 'MISSING — 65 DAYS',
    voicePersona: 'Expressive 18-year-old female, warm yet trembling with quiet resolve.',
    revealedBio: {
      flag: 'deduced_harbor_location',
      statusTag: 'LOCATED — PIER 4',
      bio: 'Alive inside Sublevel B beneath Riverstone Harbor Pump Station. Brian intercepted her from Kyle’s trap to keep her safe as a "White Rose" witness.',
    },
  },
  lily: {
    id: 'lily',
    name: 'Lily',
    role: 'Zoey’s Best Friend',
    phone: '555-0163',
    accentColor: '#2dd4bf',
    initials: 'LY',
    portraitFile: './assets/images/portraits/lily.jpg',
    bio: 'Fiercely loyal to Zoey despite months of distance engineered by Betty. Built the Elmwood treehouse with her father and stepped out of the rain outside Kyle’s estate.',
    statusTag: 'KEY WITNESS',
    voicePersona: 'Urgent, intelligent 18-year-old female, slightly breathless, fiercely protective.',
    revealedBio: {
      flag: 'kyle_confessed',
      statusTag: 'TRUSTED ALLY',
      bio: 'Cleared of suspicion. Betty systematically pushed Lily away to isolate Zoey. Lily’s treehouse magazines hold the final harbor tide coordinates.',
    },
  },
  kyle: {
    id: 'kyle',
    name: 'Kyle',
    role: 'Riverstone High Senior',
    phone: '555-0174',
    accentColor: '#ef4444',
    initials: 'KY',
    portraitFile: './assets/images/portraits/kyle.jpg',
    bio: 'Wealthy, entitled, and protected by family money. The GPS beacon on the friendship bracelet led directly to his hillside estate.',
    statusTag: 'PRIME SUSPECT',
    voicePersona: 'Defensive, slick 18-year-old male whose arrogance cracks into panic when cornered.',
    revealedBio: {
      flag: 'kyle_confessed',
      statusTag: 'CONFESSED — HIT & RUN',
      bio: 'Confessed to hiding Brad’s wrecked sedan in his boathouse and covering up Noah Sawyer’s hit-and-run with Mr. Davis—but swears Zoey escaped into the forest.',
    },
  },
  betty: {
    id: 'betty',
    name: 'Betty',
    role: 'Kyle’s Inner Circle',
    phone: '555-0181',
    accentColor: '#ec4899',
    initials: 'BT',
    portraitFile: './assets/images/portraits/betty.jpg',
    bio: 'Pulled Zoey away from Lily and into Kyle and Brad’s parties. Sharp-tongued and always two steps ahead—until the alibi breaks.',
    statusTag: 'SUSPECT',
    voicePersona: 'Poised, sharp-tongued 18-year-old female hiding deep guilt under sarcasm.',
    revealedBio: {
      flag: 'kyle_confessed',
      statusTag: 'IMPLICATED',
      bio: 'Admitted she deliberately isolated Zoey from Lily and staged the spilled drink at the Dec 23 party so Kyle could wipe Damon’s messages.',
    },
  },
  brad: {
    id: 'brad',
    name: 'Brad',
    role: 'Kyle’s Friend',
    phone: '555-0177',
    accentColor: '#f97316',
    initials: 'BR',
    portraitFile: './assets/images/portraits/brad.jpg',
    bio: 'Spiraled into drinking and guilt after December 23. Mailed Zoey’s bracelet to Adam’s desk before trying to vanish.',
    statusTag: 'UNSTABLE WITNESS',
    voicePersona: 'Shaky, guilt-ridden 18-year-old male on the edge of breaking down.',
    revealedBio: {
      flag: 'kyle_confessed',
      statusTag: 'DRIVER — NOAH SAWYER CRASH',
      bio: 'Was behind the wheel of the midnight-slate sedan that struck Noah Sawyer on Elmwood Road. Consumed by guilt after Zoey disappeared.',
    },
  },
  rajan: {
    id: 'rajan',
    name: 'Rajan',
    role: 'Riverstone Tech Student',
    phone: '555-0129',
    accentColor: '#38bdf8',
    initials: 'RJ',
    portraitFile: './assets/images/portraits/rajan.jpg',
    bio: 'Beaten up by Kyle’s crew at the December 23 party—and the last person Zoey spoke to before calling Zac. Secretly far more capable than anyone guessed.',
    statusTag: 'WITNESS',
    voicePersona: 'Quick-thinking 18-year-old male, cautious at first, sharp and intense when candid.',
    revealedBio: {
      flag: 'rajan_admitted_crossbar',
      displayName: 'Rajan (crossbar_36)',
      statusTag: 'HACKER ALLY',
      bio: 'Unmasked as crossbar_36 on littlehamsters.com. Worked with Shane to trace Vault8’s backdoors and handed Adam the vault8.com/rose root portal.',
    },
  },
  damon: {
    id: 'damon',
    name: 'Max',
    role: 'Office Intruder & Tracker',
    phone: 'BURNER LINE',
    accentColor: '#a855f7',
    initials: 'MX',
    portraitFile: './assets/images/portraits/damon.jpg',
    bio: 'Broke into Adam’s office during the Episode 3 blackout, left a crutch behind, and stole Zoey’s bracelet and Marked Locations map. Guided Adam to Kyle’s estate.',
    statusTag: 'UNKNOWN CALLER',
    voicePersona: 'Guarded, gravelly young male voice, tense and weary from hiding out.',
    revealedBio: {
      flag: 'damon_gave_map',
      displayName: 'Damon Reeves (Max)',
      statusTag: 'UNMASKED ALLY',
      bio: 'Former bandmate of Kevin who fractured his fibula trying to save Zoey at the windowless house. Stole Adam’s map fearing Adam worked for Unknown—now sharing his full harbor tunnel overlay.',
    },
  },
  valeria: {
    id: 'valeria',
    name: 'Valeria Alvarez',
    role: 'Vault8 Host',
    phone: '345-9807',
    accentColor: '#f43f5e',
    initials: 'VA',
    portraitFile: './assets/images/portraits/valeria.jpg',
    bio: 'Newcomer at Riverstone High whose voice gave Zoey the coordinates 1.1 North, 52.2 West. Host of Zoey’s Vault8 trial.',
    statusTag: 'VAULT8 HOST',
    voicePersona: 'Cool, haunting 19-year-old female voice, controlled until cracks of fear show.',
    revealedBio: {
      flag: 'vault8_terminal_cracked',
      statusTag: 'COERCED HOST',
      bio: 'Revealed she intercepted Zoey to keep her out of Kyle’s hands. Pointed Adam to the dusty "BRIAN" box in his own agency storage room.',
    },
  },
  amanda: {
    id: 'amanda',
    name: 'Amanda Lane',
    role: 'Adam’s Wife',
    phone: '555-0110',
    accentColor: '#34d399',
    initials: 'AM',
    portraitFile: './assets/images/portraits/amanda.jpg',
    bio: 'Stood by Adam through the fallout of ADA eleven years ago. Left abruptly in Episode 3 with their son Jim—leaving Adam terrified of what drove her away.',
    statusTag: 'SEPARATED',
    voicePersona: 'Warm, emotionally strained 36-year-old female balancing fierce maternal protection and love.',
    revealedBio: {
      flag: 'amanda_reconciled',
      statusTag: 'SAFE UPSTATE',
      bio: 'Moved Jim to her sister’s after Maxwell warned her Brian Cooper had returned—and someone left Jim’s photo on their windshield. Urging Adam not to cut another deal with Maxwell.',
    },
  },
  brian: {
    id: 'brian',
    name: 'Unknown',
    role: 'Anonymous Blackmailer',
    phone: 'RESTRICTED',
    accentColor: '#e11d48',
    initials: '??',
    portraitFile: './assets/images/portraits/brian.jpg',
    bio: 'Forced Adam onto Zoey’s case by threatening to expose the truth about Victoria. Left a single burner phone in the windowless house with only one saved contact: Adam.',
    statusTag: 'ENCRYPTED',
    voicePersona: 'Chillingly calm 37-year-old male, articulate, haunted by old grief and iron conviction.',
    revealedBio: {
      flag: 'deduced_unknown_is_brian',
      displayName: 'Brian Cooper',
      statusTag: 'VAULT8 ARCHITECT',
      bio: 'Adam’s vanished ADA partner from 2012 and older brother of Victoria Cooper. Built Vault8 to force Riverstone’s cover-ups—and Adam’s broken oath—into the open.',
    },
  },
  maxwell: {
    id: 'maxwell',
    name: 'Maxwell',
    role: 'Former ADA Director',
    phone: '555-0101',
    accentColor: '#94a3b8',
    initials: 'MW',
    portraitFile: './assets/images/portraits/maxwell.jpg',
    bio: 'Adam’s old superior at ADA who repeatedly warned him to drop Zoey’s investigation. Knows far more about Vault8—and Victoria—than he admits.',
    statusTag: 'ADA ARCHIVE',
    voicePersona: 'Commanding, gravelly 58-year-old male executive, smooth until cornered.',
    revealedBio: {
      flag: 'ada_flashback_completed',
      statusTag: 'CORRUPT DIRECTOR',
      bio: 'Used a photo of toddler Jim to coerce Adam into signing off on Victoria Cooper’s staged accidental drowning report in October 2012.',
    },
  },
};

export function getCharacterDisplay(
  id: string,
  flags: Record<string, boolean | string | number>
): {
  name: string;
  initials: string;
  statusTag: string;
  bio: string;
  accentColor: string;
  hidePortrait: boolean;
} {
  const c = CHARACTERS[id];
  if (!c) {
    return {
      name: id,
      initials: id.slice(0, 2).toUpperCase(),
      statusTag: 'RECORD',
      bio: '',
      accentColor: '#64748b',
      hidePortrait: true,
    };
  }
  const revealed = Boolean(c.revealedBio && flags[c.revealedBio.flag]);
  // Mask portrait of Unknown (Brian) and Max (Damon) until they are actually unmasked!
  const hidePortrait =
    (id === 'brian' && !flags.deduced_unknown_is_brian) ||
    (id === 'damon' && !flags.damon_gave_map);

  return {
    name: revealed && c.revealedBio?.displayName ? c.revealedBio.displayName : c.name,
    initials:
      id === 'brian' && !flags.deduced_unknown_is_brian
        ? '??'
        : id === 'damon' && !flags.damon_gave_map
        ? 'MX'
        : c.initials,
    statusTag: revealed && c.revealedBio ? c.revealedBio.statusTag : c.statusTag,
    bio: revealed && c.revealedBio ? c.revealedBio.bio : c.bio,
    accentColor: c.accentColor,
    hidePortrait,
  };
}
