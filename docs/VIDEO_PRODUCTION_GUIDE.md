# Cinematic Video & Optional Bonus Media Production Guide

`An Elmwood Trail: Episode 4 — Shadows of Riverstone` automatically detects and plays bundled `.mp4` (H.264) or `.webm` videos dropped into `public/assets/videos/` — **no code edits required**.

Whenever you upload one or more of the clips below into `public/assets/videos/` and push/tag a release, `scripts/build-asset-manifest.mjs` bundles them directly into the offline Windows `.exe`, and `<CinematicMedia>` smoothly crossfades from the matching high-res painting into the living video loop.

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

## Technical Tips for Small, Crisp Offline `.exe` Bundles
- **Resolution:** `1280×720` (720p) at `24 fps` keeps each 6–8s H.264 `.mp4` around **3–6 MB**, so all 5 videos add only ~20–25 MB total while looking razor-sharp behind the game's UI and rain overlay.
- **Audio:** Videos play muted (`muted`) because the game's real-time Lyria 4 soundtrack, voiced calls, and dynamic indoor/outdoor rain soundscape handle all audio cleanly!
