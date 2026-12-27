# Manual Gemini Asset Kit (Organized Part-by-Part)

The game already ships **100% playable out of the box** with:
- All **11 core Neo-Noir illustrations** (App Icon, 6 widescreen scenes, 4 forensic evidence exhibits) already generated and bundled in `public/assets/images/`.
- Built-in **Web Audio Neo-Noir Soundscape** (midnight rain, dynamic minor-key ambient pads, and UI/phone sound effects).
- Styled **Neo-Noir Detective Dossier Avatars** for all 12 characters.

Whenever you want to upgrade portraits, voice acting, or music manually in **Google AI Studio** (or with `scripts/generate_gemini_assets.py`), simply drop the files into the exact paths below and push to GitHub—**zero code edits needed!** GitHub Actions will automatically rebuild your updated Windows `.exe`.

---

## PART 1 — Character Portraits (`gemini-nano-banana-3`, Aspect Ratio `1:1`)

Save each generated image into `public/assets/images/portraits/` using the exact filename below:

**Shared Art Style Suffix (append to every portrait prompt):**
> `Dark neo-noir graphic novel character portrait, hand-inked painterly indie mystery game style, moody slate blue midnight shadows with warm amber rim lighting, head and shoulders, no text, no watermark.`

| Target Filename | Character Prompt |
| :--- | :--- |
| `public/assets/images/portraits/adam.jpg` | Weary 38-year-old male private detective with tousled dark brown hair, short stubble, sharp tired hazel eyes, upturned dark trench coat collar. *(+ Style Suffix)* |
| `public/assets/images/portraits/zoey.jpg` | Expressive 18-year-old young woman with wavy warm chestnut hair, intelligent dark eyes, layered dark denim jacket over knit sweater, soft twilight amber glow. *(+ Style Suffix)* |
| `public/assets/images/portraits/lily.jpg` | Intense 18-year-old young woman with rain-damp dark shoulder-length hair, anxious determined eyes, oversized charcoal-olive hoodie, cold teal night rim light. *(+ Style Suffix)* |
| `public/assets/images/portraits/kyle.jpg` | Privileged 18-year-old wealthy young man with neatly styled dark hair, guarded defensive scowl, dark leather jacket over turtleneck. *(+ Style Suffix)* |
| `public/assets/images/portraits/betty.jpg` | Poised 18-year-old young woman with wavy honey-blonde hair, cool guarded gaze hiding unease, dark burgundy-black wool coat. *(+ Style Suffix)* |
| `public/assets/images/portraits/brad.jpg` | Guilt-ridden 18-year-old young man with messy sandy hair, dark circles under haunted eyes, rumpled flannel jacket. *(+ Style Suffix)* |
| `public/assets/images/portraits/rajan.jpg` | Clever 18-year-old South Asian young man with messy black hair and wire-frame glasses reflecting faint cyan computer light, dark zip hoodie. *(+ Style Suffix)* |
| `public/assets/images/portraits/damon.jpg` | Guarded 18-year-old young man with windswept dark hair, slight scar on eyebrow, dark weatherproof parka collar turned up in forest mist. *(+ Style Suffix)* |
| `public/assets/images/portraits/valeria.jpg` | Mysterious 19-year-old Latina woman with sleek dark hair, calm unreadable eyes, dark turtleneck, subtle crimson rim light. *(+ Style Suffix)* |
| `public/assets/images/portraits/amanda.jpg` | Warm yet emotionally strained 36-year-old woman with dark auburn hair pulled back loosely, soft amber interior window light, wool scarf. *(+ Style Suffix)* |
| `public/assets/images/portraits/brian.jpg` | Haunted 37-year-old former detective partially in shadow, intense calm eyes, dark overcoat, holding a faint white rose silhouette in dim crimson-teal light. *(+ Style Suffix)* |
| `public/assets/images/portraits/maxwell.jpg` | Commanding 58-year-old gray-haired agency director in tailored charcoal suit, stern calculating eyes, dramatic cold office blinds shadows. *(+ Style Suffix)* |

---

## PART 2 — Voiced Phone Calls & Recordings (`gemini-3.8-flash-tts`)

Generate each audio clip in Google AI Studio (**Speech Generation / `gemini-3.8-flash-tts`**) and save as `.mp3` into `public/assets/audio/voices/`:

### 1. `public/assets/audio/voices/call_max_arrival.mp3`
- **Speakers:** Max (tense, hushed young male, urgent) & Adam (weary, raspy 38yo male detective).
- **Script:**
  - **Max:** `[whispering urgently]` Kill your headlights, Detective. You’re right outside Kyle’s gates.
  - **Adam:** `[low, frustrated]` You broke into my office, stole evidence, and dragged me out here in a storm. Who the hell are you?
  - **Max:** Someone who actually wants Zoey alive. The bracelet signal is coming from the boathouse behind the pines. Don’t go in loud—and don’t trust Kyle for a second.

### 2. `public/assets/audio/voices/call_rajan_dec23.mp3`
- **Speakers:** Zoey (breathless 18yo female running outdoors) & Rajan (panicked 18yo male).
- **Script:**
  - **Zoey:** `[out of breath, wind rushing]` Rajan? Oh god, are you okay? Lily said Kyle’s guys jumped you—
  - **Rajan:** `[urgent]` Forget my lip, Zoey, listen to me! Don’t go back to the party. Betty didn’t spill that drink by accident—they know you saw Damon’s notes about Noah!
  - **Zoey:** I’m not going back. Valeria sent me coordinates—she said Vault8 has the proof I need to expose them.
  - **Rajan:** `[terrified]` Zoey, NO! Vault8 isn’t on your side! Get off Elmwood Road right now—Zoey?!

### 3. `public/assets/audio/voices/call_valeria_vault8.mp3`
- **Speakers:** Valeria (cool, eerie 19yo female) & Adam (sharp male detective).
- **Script:**
  - **Valeria:** You actually solved the Dinner ledger and the Rose gate. He said you would, Detective Lane.
  - **Adam:** Who is "he", Valeria? You lured an eighteen-year-old girl into Elmwood Forest on December twenty-third.
  - **Valeria:** `[voice tightening]` I saved her from Kyle’s trunk! Do you have any idea what Brad and Kyle would have done to her? The Architect doesn’t kill White Roses, Adam. He only collects debts. Check the dusty box in your own office storage room. Ask yourself why you buried Victoria Cooper eleven years ago.

### 4. `public/assets/audio/voices/call_amanda_truth.mp3`
- **Speakers:** Amanda (emotional, loving 36yo female on verge of tears).
- **Script:**
  - **Amanda:** `[softly, voice trembling]` Adam… please don’t hate me for leaving without saying goodbye. Maxwell called me the night the power went out. He told me Brian Cooper was back in Riverstone. And then someone slipped a photo of Jim outside school under our windshield wiper. I took Jim to my sister’s upstate so you wouldn’t have to choose between your son and the truth again. Finish it, Adam. Don’t make the same deal with Maxwell twice.

### 5. `public/assets/audio/voices/call_zoey_recovered.mp3`
- **Speakers:** Zoey (hushed, frightened but brave 18yo female whispering close to mic).
- **Script:**
  - **Zoey:** `[whispering softly]` If anyone ever recovers this—Lily, Dad, whoever finds my phone—I’m alive. I’m not hurt. The man who brought me here isn’t Kyle. He left food, blankets, and a white rose on the steel table. He said nobody in this town listens until someone disappears. I can hear the harbor foghorn right above the ceiling, and the big water pumps kicking on every hour. Please… tell Detective Lane to hurry.

---

## PART 3 — Original Atmospheric Soundtrack (`lyria-4`, Instrumental Loops)

Generate 48 kHz instrumental tracks in Google AI Studio (**Lyria 4**) and save as `.mp3` into `public/assets/audio/music/`:

| Target Filename | Lyria 4 Music Prompt |
| :--- | :--- |
| `public/assets/audio/music/riverstone_rain.mp3` | Moody dark neo-noir detective main theme, slow melancholic felt piano over distant Pacific Northwest rain ambiance, deep cello drones, atmospheric suspense, 72 BPM, instrumental loop |
| `public/assets/audio/music/midnight_investigation.mp3` | Subtle nocturnal investigative underscore, soft Rhodes electric piano chords, quiet pulsing sub-bass, misty minimal percussion, contemplative crime thriller mood, instrumental loop |
| `public/assets/audio/music/boathouse_stealth.mp3` | Tense stealth mystery ambient music, quiet metallic water drips, low bowed double bass suspense, delicate eerie synth shimmer, slow heartbeat pulse, instrumental loop |
| `public/assets/audio/music/vault8_terminal.mp3` | Dark cyber-thriller minimalist darkwave synth, cold analog arpeggios, haunting atmospheric pads, tense hacker terminal vibe, instrumental loop |
| `public/assets/audio/music/ghost_of_victoria.mp3` | Emotional nostalgic neo-noir flashback theme, solo mournful piano and warm melancholic strings, bittersweet memory of loss, slow expressive tempo, instrumental |
| `public/assets/audio/music/harbor_confrontation.mp3` | High-stakes cinematic detective finale tension score, urgent ostinato cello strings, heavy resonant drums, ominous brass swells, dramatic standoff atmosphere, instrumental |
| `public/assets/audio/music/trails_end.mp3` | Hopeful bittersweet dawn resolution score, warm acoustic piano, lifting airy strings, emotional catharsis after a long dark storm, gentle cinematic sunrise mood, instrumental |
