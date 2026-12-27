export interface RecapSlide {
  id: string;
  episode: string;
  title: string;
  date: string;
  image: string;
  lines: string[];
}

export const RECAP_SLIDES: RecapSlide[] = [
  {
    id: 'recap-1',
    episode: 'EPISODE 1 — THE TRAIL BEGINS',
    title: 'A Missing Girl & A Blackmailer’s Package',
    date: 'December 23, 2022 → Early 2023',
    image: './assets/images/scenes/main_menu.jpg',
    lines: [
      'Eighteen-year-old Zoey Leonard vanished after leaving a secluded party in Riverstone. Police brushed it off as a runaway.',
      'Weeks later, washed-up detective Adam Lane received Zoey’s phone in a box—and a threat from an Unknown number who knew Adam’s darkest secret: a name from his past, Victoria.',
      'Inside Zoey’s phone lay fractured friendships, cryptic red envelopes, and a second package containing a bloodied bicycle handlebar—whose DNA (2X4L81) did not match Zoey or anyone on file.',
    ],
  },
  {
    id: 'recap-2',
    episode: 'EPISODE 2 — PLAYING WITH FIRE',
    title: 'Vault8 & The Treehouse in Elmwood Forest',
    date: 'February 2023',
    image: './assets/images/evidence/magazine_cutouts.jpg',
    lines: [
      'Adam uncovered Vault8—an eerie underground game of riddles, surveillance, and White & Black Rose symbolism that had ensnared Zoey before she disappeared.',
      'Clues led deep into Elmwood Forest to Lily’s childhood treehouse, where Morse code spelled "LIES" and four hidden Riverstone High magazines waited in the dark.',
      'Zoey’s friend Kevin risked everything to follow coordinates from her phone to a cave and a windowless house—finding Unknown’s burner phone full of Zoey’s photos before being chased and left in a coma.',
    ],
  },
  {
    id: 'recap-3',
    episode: 'EPISODE 3 — THREADS OF CHAOS',
    title: 'Valeria, The Blackout, and A Stolen Bracelet',
    date: 'February 17–26, 2023',
    image: './assets/images/evidence/bracelet_map.jpg',
    lines: [
      'A recovered recording proved Riverstone newcomer Valeria Alvarez was the Vault8 host who sent Zoey the coordinates 1.1 North, 52.2 West.',
      'As Adam dug into Damon Reeves, Mr. Davis’s stonewalling, and his own haunted ADA flashbacks with Maxwell and rookie Brian Cooper, his wife Amanda abruptly took their son Jim and left.',
      'During an office blackout, an intruder leaving a crutch behind stole Adam’s Marked Locations map and Zoey’s friendship bracelet. Calling himself "Max", he guided Adam by phone straight to the bracelet’s GPS signal...',
    ],
  },
  {
    id: 'recap-4',
    episode: 'THE CLIFFHANGER — TONIGHT',
    title: 'Outside Kyle’s Mansion in the Rain',
    date: 'February 26, 2023 — 11:48 PM',
    image: './assets/images/scenes/kyle_mansion.jpg',
    lines: [
      'The GPS beacon led Adam straight through the rain to Kyle’s hillside mansion.',
      'Before Adam could step out of his car, Lily emerged from the soaked treeline, eyes wide in the headlights: "I know what they did to her, Adam."',
      'Episode 4 picks up right here. Every lie in Riverstone ends tonight.',
    ],
  },
];
