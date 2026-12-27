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
      'Eighteen-year-old Zoey Leonard vanished after slipping out of a secluded woods party thrown by wealthy Riverstone High senior Kyle and his circle—Betty and Brad. Police wrote her off as a runaway.',
      'Weeks later, disgraced former ADA detective Adam Lane received Zoey’s cracked phone in an unmarked box—and a chilling threat from an Unknown number who knew the one name Adam buried eleven years ago: Victoria Cooper.',
      'Inside Zoey’s phone lay fractured ties with her best friend Lily, a warning call from classmate Rajan, and a second grim package: a bloodied bicycle handlebar whose DNA (2X4L81) matched nobody in adult registries.',
    ],
  },
  {
    id: 'recap-2',
    episode: 'EPISODE 2 — PLAYING WITH FIRE',
    title: 'Vault8 & The Treehouse in Elmwood Forest',
    date: 'February 2023',
    image: './assets/images/evidence/magazine_cutouts.jpg',
    lines: [
      'Digging deeper, Adam uncovered Vault8—an eerie underground web of riddles, surveillance, and White & Black Rose symbolism that had ensnared Zoey before she vanished, while an anonymous hacker called crossbar_36 fed Adam encrypted leads.',
      'The trail cut deep into Elmwood Forest to Lily’s childhood treehouse, where blinking Morse code spelled "LIES" and four marked Riverstone High magazines waited hidden in the dark.',
      'Zoey’s friend Kevin followed coordinates from her phone to a cave and a windowless house—discovering Unknown’s burner phone filled with Zoey’s photos before being pursued in the woods and left in a coma.',
    ],
  },
  {
    id: 'recap-3',
    episode: 'EPISODE 3 — THREADS OF CHAOS',
    title: 'Valeria, The Blackout, and A Stolen Bracelet',
    date: 'February 17–26, 2023',
    image: './assets/images/evidence/bracelet_map.jpg',
    lines: [
      'A recovered voice recording exposed Riverstone newcomer Valeria Alvarez as the Vault8 host who sent Zoey the coordinates 1.1 North, 52.2 West—while Brad spiraled with guilt and mailed Zoey’s friendship bracelet straight to Adam’s desk.',
      'As Adam pressed into Damon Reeves’s disappearance, counselor Mr. Davis’s quiet interference, and his own haunted ADA past beside Director Maxwell and vanished rookie partner Brian Cooper, Adam’s wife Amanda abruptly took their son Jim and fled.',
      'During a sudden office blackout, an intruder leaving a single crutch behind stole Adam’s Marked Locations map and Zoey’s bracelet. Calling from a distorted burner line as "Max", he guided Adam through the storm toward the bracelet’s live GPS ping…',
    ],
  },
  {
    id: 'recap-4',
    episode: 'THE CLIFFHANGER — TONIGHT',
    title: 'Outside Kyle’s Mansion in the Rain',
    date: 'February 26, 2023 — 11:48 PM',
    image: './assets/images/scenes/kyle_mansion.jpg',
    lines: [
      'The GPS beacon led Adam up North Ridge Road in pouring midnight rain, stopping dead outside the wrought-iron gates of Kyle’s hillside mansion.',
      'Before Adam could step out of his car, Lily emerged from the rain-soaked pine treeline, eyes wide in the headlights: "I know what they did to her, Adam."',
      'Episode 4 picks up in this exact heartbeat. Every cover-up in Riverstone—and every promise Adam Lane ever broke—surfaces before dawn.',
    ],
  },
];
