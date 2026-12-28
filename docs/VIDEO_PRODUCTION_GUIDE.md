# Cinematic Video & Keyframe Production Guide

`An Elmwood Trail: Episode 4 — Shadows of Riverstone` automatically detects and plays bundled `.mp4` (H.264) or `.webm` videos dropped into `public/assets/videos/` — **no code edits required**.

Whenever you upload one or more of the clips below into `public/assets/videos/` and push/tag a release, `scripts/build-asset-manifest.mjs` bundles them directly into the offline Windows `.exe`, and `<CinematicMedia>` smoothly crossfades from the matching high-res painting into the living video loop.

---

## Start-Frame Mood & Style Audit (Read Before Generating Videos!)

The game's signature art style is **hand-inked Pacific Northwest graphic-novel noir** (crisp dark ink outlines, moody watercolor/gouache washes, dark slate-blue rain, warm tungsten/amber highlights — as seen in `main_menu.jpg`, `kyle_mansion.jpg`, `boathouse.jpg`, `harbor_pump.jpg`, and all 4 Cama DLC scenes).

### Ready for Veo 3 Right Now (100% Consistent Hand-Inked Noir Style)
1. `public/assets/images/scenes/main_menu.jpg` -> `main_menu_loop.mp4`
2. `public/assets/images/dlc/dlc_apartment.jpg` -> `dlc_apartment_loop.mp4`
3. `public/assets/images/dlc/dlc_rooftops.jpg` -> `dlc_rooftops_loop.mp4`
4. `public/assets/images/dlc/dlc_harbor_alley.jpg` -> `dlc_alley_loop.mp4`
5. `public/assets/images/dlc/dlc_couple_reunion.jpg` -> `dlc_reunion_loop.mp4`

### Remake First in Nano Banana 3 (Currently Clash With the Game's Hand-Inked Style)
Upload `public/assets/images/scenes/main_menu.jpg` (or `kyle_mansion.jpg` / `harbor_pump.jpg`) as a **style reference** in Google Flow / Nano Banana 3 (`16:9`) so these match the exact hand-inked graphic-novel look BEFORE turning them into Veo 3 videos:

- **Remake 1 — `public/assets/images/scenes/car_windshield_gates.jpg`** *(currently a live-action DSLR photo)*
  - **Style Reference:** `kyle_mansion.jpg`
  - **Prompt:** `Hand-inked graphic novel noir illustration matching the EXACT bold ink outlines, moody watercolor-gouache wash, dark slate-blue rain, and warm amber lighting of the reference image. First-person midnight view from inside a detective's dark sedan parked in pouring Pacific Northwest rain, looking through a rain-streaked windshield and silhouetted wiper blades toward shadowy wrought-iron estate gates and towering pine trees lit by warm twin headlight beams; dark silhouetted steering wheel and warm amber glowing analog dashboard gauges at the bottom. Zero photorealistic photography, zero text, zero neon.`

- **Remake 2 — `public/assets/images/scenes/bulkhead_door.jpg`** *(currently a 3D CGI render)*
  - **Style Reference:** `harbor_pump.jpg`
  - **Prompt:** `Hand-inked graphic novel noir illustration matching the EXACT dark ink linework, weathered watercolor textures, crimson warning cage lamps, misty blue-slate shadows, and gritty industrial atmosphere of the reference image. Inside a flooded subterranean concrete harbor pump chamber facing a massive corroded riveted steel watertight bulkhead door with a heavy wheel valve and weathered metal lock panel beside it, dripping pipes overhead, a dim warm tungsten cage bulb and faint crimson industrial warning lamps reflecting across dark rippling floodwater and low mist. Zero 3D CGI look, zero text, zero numbers, zero neon.`

- **Remake 3 — `public/assets/images/scenes/ending_dark_truth.jpg`** *(currently a live-action photo with a 1940s fedora)*
  - **Style Reference:** `main_menu.jpg`
  - **Prompt:** `Hand-inked graphic novel noir illustration matching the EXACT bold ink outlines, moody watercolor-gouache wash, and dark slate-blue Pacific Northwest rain atmosphere of the reference image. Cold blue-hour wooden harbor pier in Riverstone after a midnight storm: a lone bareheaded detective (NO hat, NO fedora) with rain-damp dark hair in a weathered dark trenchcoat seen from behind standing by wet timber pilings overlooking misty black harbor water, distant muted crimson police taillights shimmering faintly along the foggy shoreline road. Melancholic detective graphic-novel finale, zero live-action photo look, zero text, zero neon.`

- **Optional Polish — `public/assets/images/scenes/epilogue_dawn.jpg`** *(matches ink style, just slightly too bright/storybook)*
  - **Style Reference:** `main_menu.jpg`
  - **Prompt:** `Hand-inked graphic novel noir illustration matching the EXACT crisp black ink linework and moody atmospheric watercolor wash of the reference image, now at early clearing dawn after a violent storm. Riverstone harbor and wooden fishing piers emerging from heavy silver-blue morning mist as low dramatic storm clouds part over the pine ridge to reveal a restrained, cinematic streak of warm muted amber-gold sunrise reflecting across wet dark dock planks and calm bay water, distant lighthouse quiet on the rocky point. Grounded moody neo-noir dawn (not bright pastel cartoon), zero text.`

---

## Recommended Veo 3 Image-to-Video Clips (16:9 · 5–8s · Muted Ambient Motion)

In **Google Flow / Gemini Veo 3**, upload the **Start Frame** already in this repository so the video matches the exact lighting and art style of the game with zero visual seam!

### 1. Main Menu Living Harbor (`public/assets/videos/main_menu_loop.mp4`)
- **Start Frame:** `public/assets/images/scenes/main_menu.jpg`
- **Motion Prompt:**
  > Subtle seamless cinematic loop of this rainy midnight Pacific Northwest harbor. Fine rain streaks drift steadily through warm streetlight glow, the distant lighthouse beam slowly sweeps across low fog over the bay, dark harbor water gently ripples around the wooden fishing piers, and the lone warm amber apartment window flickers softly. Locked static tripod camera, zero camera pan, atmospheric film noir realism, no people walking past, no text.

### 2. Prologue Inside Adam's Car (`public/assets/videos/prologue_drive.mp4`)
- **Start Frame:** `public/assets/images/scenes/car_windshield_gates.jpg`
- **Motion Prompt:**
  > Moody first-person midnight cinema shot from inside a parked sedan in pouring Pacific Northwest rain. Heavy raindrops run down the windshield glass while the wiper blades sweep slowly back and forth every few seconds, momentarily clearing the view of the shadowy wrought-iron mansion gates and swaying pine boughs illuminated by warm headlights. Subtle dashboard amber gauge glow, static camera inside car, atmospheric film noir thriller, no text.

### 3. Act IV Climax — Pier 4 Bulkhead (`public/assets/videos/harbor_breach.mp4`)
- **Start Frame:** `public/assets/images/scenes/bulkhead_door.jpg`
- **Motion Prompt:**
  > Tense atmospheric film noir loop inside a flooded underground concrete harbor pump station. Dark water drips steadily from rusted overhead pipes into shallow rippling black floodwater below, thin cold mist drifts slowly across the massive corroded riveted steel bulkhead door, and the single warm caged tungsten bulb overhead sways almost imperceptibly casting subtle shifting shadows. Locked tripod camera, grounded thriller realism, no text.

### 4. True Dawn Epilogue (`public/assets/videos/epilogue_dawn.mp4`)
- **Start Frame:** `public/assets/images/scenes/epilogue_dawn.jpg`
- **Motion Prompt:**
  > Peaceful cinematic dawn over Riverstone harbor after a long storm. Soft pale golden morning mist drifts slowly across calm bay water, faint clouds part gently along the pine ridge horizon, and warm dawn light shimmers softly on wet dock planks. Slow serene static camera, grounded film photography, no text.

### 5. Alternate Dark Truth Ending (`public/assets/videos/ending_dark_truth.mp4`)
- **Start Frame:** `public/assets/images/scenes/ending_dark_truth.jpg`
- **Motion Prompt:**
  > Melancholic blue-hour Pacific Northwest pier after midnight rain. Thin sea fog drifts slowly across dark rippling bay water while distant muted crimson police cruiser taillights pulse faintly along the far shore, and the lone detective's dark trenchcoat hem stirs gently in the harbor breeze. Locked static cinema camera, grounded noir realism, no text.

---

## Part 2: Bonus DLC — *The Midnight Whisker* (Starring Cama)

Upload each matching DLC start frame from `public/assets/images/dlc/` into **Google Flow / Gemini Veo 3** (16:9 · 5–8s · Muted Ambient Motion) and drop the exported `.mp4` files straight into `public/assets/videos/`.

### 6. Midnight Attic Apartment (`public/assets/videos/dlc_apartment_loop.mp4`)
- **Start Frame:** `public/assets/images/dlc/dlc_apartment.jpg`
- **Motion Prompt:**
  > Cozy atmospheric film noir interior loop of this midnight attic apartment overlooking rainy Riverstone harbor. Raindrops trickle steadily down the tall wooden-mullion window glass while distant harbor lights shimmer across dark misty water outside, delicate wisps of warm steam curl lazily up from the two ceramic mugs beside the unwrapped dark chocolate bar, the potted fern fronds shift almost imperceptibly, and the antique brass desk lamp casts a steady soft golden glow across the walnut table and the wax-sealed envelope by the door. Locked static tripod camera, zero camera pan, grounded painterly Pacific Northwest noir realism, no text.

### 7. Rain-Slicked Harbor Rooftops (`public/assets/videos/dlc_rooftops_loop.mp4`)
- **Start Frame:** `public/assets/images/dlc/dlc_rooftops.jpg`
- **Motion Prompt:**
  > Tense atmospheric cat's-eye-level midnight cinema loop across glistening wet slate rooftops overlooking misty Riverstone harbor. Soft silver rain streaks fall steadily through cool night air, splashes ripple on the wet stone cornice ledge, thin chimney smoke drifts across the distant pines while the far lighthouse beam slowly sweeps across the foggy bay, and the sleek black cat on the foreground ledge breathes subtly with a slow twitch of its pointed ear tips and tail tip as it watches the misty fire escape below. Locked static cinema camera, zero camera shake, grounded Pacific Northwest film noir realism, no text.

### 8. Roastery Back Alley & Transom Window (`public/assets/videos/dlc_alley_loop.mp4`)
- **Start Frame:** `public/assets/images/dlc/dlc_harbor_alley.jpg`
- **Motion Prompt:**
  > Moody midnight Pacific Northwest cobblestone alley loop behind an old brick harbor roastery. Soft rain falls diagonally through muted slate-blue air, rippling inside amber-lit puddles on the wet cobblestones, pale warm steam curls steadily upward from the iron street grate, thin rain water trickles from the rusted downspout, and the warm tungsten lantern light inside the ajar basement transom window flickers ever so softly over the antique brass lockbox and dark tins on the workbench. Locked static tripod camera, grounded film noir thriller realism, no text.

### 9. Attic Balcony Reunion (`public/assets/videos/dlc_reunion_loop.mp4`)
- **Start Frame:** `public/assets/images/dlc/dlc_couple_reunion.jpg`
- **Motion Prompt:**
  > Warm heartwarming midnight cinema loop on a sheltered wooden attic balcony overlooking calm misty Riverstone harbor just after the rain. Gentle warm steam rises slowly from the two ceramic mugs beside the dark chocolate squares, potted fern, and gleaming silver keepsake locket, the hanging antique brass lantern sways almost imperceptibly in the soft post-rain harbor breeze, calm bay water reflects distant golden pier lights through drifting mist, and the sleek black cat sitting proudly on the wooden railing gives a slow contented blink with a gentle sway of its tail tip. Locked static tripod camera, tender grounded film noir realism, no text.

---

## Technical Tips for Small, Crisp Offline `.exe` Bundles
- **Resolution:** `1280×720` (720p) at `24 fps` keeps each 6–8s H.264 `.mp4` around **3–6 MB**, so the 5 Main Story videos add ~20–25 MB (or ~35–45 MB for all 9 Main Story + Bonus DLC clips) while looking razor-sharp behind the game's UI and rain overlay.
- **Audio:** Videos play muted (`muted`) because the game's real-time Lyria 4 soundtrack, voiced calls, and dynamic indoor/outdoor rain soundscape handle all audio cleanly!

