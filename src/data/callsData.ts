import { AudioRecording } from '../engine/types';

export const AUDIO_RECORDINGS: AudioRecording[] = [
  {
    id: 'call_max_arrival',
    title: 'Incoming Call: Max — "Stop the Car"',
    callerId: 'damon',
    dateLabel: 'Feb 26, 2023 • 11:46 PM',
    durationSec: 22,
    voiceFile: './assets/audio/voices/call_max_arrival.wav',
    waveformSeed: 17,
    transcript: [
      {
        time: '0:02',
        speaker: 'Max (Filtered Voice)',
        line: 'Kill your headlights, Detective. You’re right outside Kyle’s gates.',
        stageDirection: 'Low static, rain drumming softly on a car roof',
      },
      {
        time: '0:09',
        speaker: 'Adam',
        line: 'You broke into my office, stole evidence, and dragged me out here in a storm. Who the hell are you?',
      },
      {
        time: '0:17',
        speaker: 'Max',
        line: 'Someone who actually wants Zoey alive. The bracelet signal is coming from the boathouse behind the pines. Don’t go in loud—and don’t trust Kyle for a second.',
      },
      {
        time: '0:21',
        speaker: 'System',
        line: '[Call disconnected. A flashlight beam sweeps across the wet hedges ahead...]',
      },
    ],
  },
  {
    id: 'call_rajan_dec23',
    title: 'Extracted Recording: Zoey & Rajan (Dec 23)',
    callerId: 'rajan',
    dateLabel: 'Dec 23, 2022 • 10:14 PM',
    durationSec: 27,
    voiceFile: './assets/audio/voices/call_rajan_dec23.wav',
    unlockedByFlag: 'act2_started',
    waveformSeed: 42,
    hasHiddenFrequency: {
      targetHz: 74,
      tolerance: 7,
      hiddenLabel: 'Isolated 1.8 kHz Background Signal — Harbor Foghorn & Pump Turbine',
      hiddenTranscript:
        '[STATIC CLEARED — DISTANT BACKGROUND]: A rhythmic industrial water pump hum + Riverstone East Harbor foghorn sounding every 6 seconds behind a third voice whispering: "Pier Four... bring her to the sublevel."',
      unlockFlag: 'audio_clue_harbor_hum',
      unlockEvidence: 'ev_magazine_cutouts',
    },
    transcript: [
      {
        time: '0:02',
        speaker: 'Zoey',
        line: 'Rajan? Oh god, are you okay? Lily said Kyle’s guys jumped you—',
        stageDirection: 'Wind rushing past microphone, hurried footsteps on wet gravel',
      },
      {
        time: '0:08',
        speaker: 'Rajan',
        line: 'Forget my lip, Zoey, listen to me! Don’t go back to the party. Betty didn’t spill that drink by accident—they know you saw Damon’s notes about Noah!',
      },
      {
        time: '0:16',
        speaker: 'Zoey',
        line: 'I’m not going back. Valeria sent me coordinates—she said Vault8 has the proof I need to expose them.',
      },
      {
        time: '0:22',
        speaker: 'Rajan',
        line: 'Zoey, NO! Vault8 isn’t on your side! Get off Elmwood Road right now—Zoey?!',
        stageDirection: 'Sharp screech of static; faint rhythmic industrial hum beneath the line',
      },
    ],
  },
  {
    id: 'call_valeria_vault8',
    title: 'Encrypted VoIP: Valeria Alvarez (Vault8 Host)',
    callerId: 'valeria',
    dateLabel: 'Feb 27, 2023 • 12:55 AM',
    durationSec: 36,
    voiceFile: './assets/audio/voices/call_valeria_vault8.wav',
    unlockedByFlag: 'vault8_terminal_cracked',
    waveformSeed: 63,
    transcript: [
      {
        time: '0:02',
        speaker: 'Valeria',
        line: 'You actually solved the Dinner ledger and the Rose gate. He said you would, Detective Lane.',
        stageDirection: 'Calm, slightly echoing VoIP audio',
      },
      {
        time: '0:11',
        speaker: 'Adam',
        line: 'Who is "he", Valeria? You lured an eighteen-year-old girl into Elmwood Forest on December 23rd.',
      },
      {
        time: '0:19',
        speaker: 'Valeria',
        line: 'I saved her from Kyle’s trunk! Do you have any idea what Brad and Kyle would have done to her? The Architect doesn’t kill White Roses, Adam. He only collects debts.',
      },
      {
        time: '0:29',
        speaker: 'Valeria',
        line: 'Check the dusty box in your own office storage room. Ask yourself why you buried Victoria Cooper eleven years ago.',
      },
    ],
  },
  {
    id: 'call_amanda_truth',
    title: 'Voicemail & Callback: Amanda Lane',
    callerId: 'amanda',
    dateLabel: 'Feb 27, 2023 • 01:40 AM',
    durationSec: 28,
    voiceFile: './assets/audio/voices/call_amanda_truth.wav',
    unlockedByFlag: 'deduced_unknown_is_brian',
    waveformSeed: 81,
    hasHiddenFrequency: {
      targetHz: 32,
      tolerance: 7,
      hiddenLabel: 'Filtered Voicemail Whisper — Brian’s Door Override Code',
      hiddenTranscript:
        '[LOW-END CLEANED — ATTACHED INTERCEPTED CLIP]: Brian’s voice overriding Amanda’s carrier tone for 2 seconds: "Tell Adam the door beneath Pier Four opens on the day he broke his oath: 1-0-1-2."',
      unlockFlag: 'audio_clue_override_code',
    },
    transcript: [
      {
        time: '0:02',
        speaker: 'Amanda',
        line: 'Adam… please don’t hate me for leaving without saying goodbye. Maxwell called me the night the power went out.',
        stageDirection: 'Soft, trembling voice; highway rain faintly audible',
      },
      {
        time: '0:11',
        speaker: 'Amanda',
        line: 'He told me Brian Cooper was back in Riverstone. And then someone slipped a photo of Jim outside school under our windshield wiper.',
      },
      {
        time: '0:20',
        speaker: 'Amanda',
        line: 'I took Jim to my sister’s upstate so you wouldn’t have to choose between your son and the truth again. Finish it, Adam. Don’t make the same deal with Maxwell twice.',
      },
    ],
  },
  {
    id: 'call_zoey_recovered',
    title: 'Recovered Voice Memo: Zoey’s Hidden Recording',
    callerId: 'zoey',
    dateLabel: 'Dec 24, 2022 • 03:12 AM',
    durationSec: 35,
    voiceFile: './assets/audio/voices/call_zoey_recovered.wav',
    unlockedByFlag: 'deduced_harbor_location',
    waveformSeed: 95,
    transcript: [
      {
        time: '0:02',
        speaker: 'Zoey',
        line: 'If anyone ever recovers this—Lily, Dad, whoever finds my phone—I’m alive. I’m not hurt.',
        stageDirection: 'Whispering close to mic; distant echoing water drips and metal creaks',
      },
      {
        time: '0:13',
        speaker: 'Zoey',
        line: 'The man who brought me here isn’t Kyle. He left food, blankets, and a white rose on the steel table. He said nobody in this town listens until someone disappears.',
      },
      {
        time: '0:24',
        speaker: 'Zoey',
        line: 'I can hear the harbor foghorn right above the ceiling. And the big water pumps kicking on at the top of every hour. Please… tell Detective Lane to hurry.',
      },
    ],
  },
];
