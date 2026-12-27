# An Elmwood Trail: Episode 4 — Shadows of Riverstone
## Grounded Noir UI Art Direction & Anti-Slop Design Bible (v2.0)

**Creative North Star:** *An Elmwood Trail*, *L.A. Noire*, *Disco Elysium*, *Alan Wake 2*, *Firewatch*, *Simulacra*.  
**Design Mandate:** Every screen must feel like a **tactile, rain-soaked detective thriller** — physical dark walnut wood, aged manila paper, real dark-mode smartphones, matte charcoal hardware, brushed antique brass, and dried crimson ink. **Never** a SaaS dashboard, admin table, or neon cyberpunk webpage.

---

## 1. Strict Anti-Slop Rules (NON-NEGOTIABLE)

### Strictly Forbidden
- **NO neon colors:** Never use `cyan-*`, `teal-*`, `sky-400`, `amber-400/500` CTA fills, `orange-500`, `purple-*`, `fuchsia-*`, `pink-*`, or `rose-400/500` neon accents.
- **NO gradient headlines:** Never use `bg-clip-text text-transparent bg-gradient-to-*` on titles or headings.
- **NO glowing shadows:** Never use colored neon `box-shadow` or `drop-shadow` glows (`shadow-amber-*`, `shadow-teal-*`, `shadow-rose-*`, pulsing glow halos). Shadows must be realistic matte dark occlusion (`rgba(0,0,0,0.45–0.78)`).
- **NO SaaS / gamer pill badges:** Never render `KEY WITNESS`, `TRUST`, `SHARP`, `FORENSIC RECOVERY MODE`, `RIVERSTONE ENCRYPTED LINE`, or `[1]` / `[2]` boxed hotkey squares.
- **NO wide SaaS tables or 12-button navbars:** Navigation lives physically on the Detective's Desk (`DeskHub`), backed by a quiet minimal `h-11` top bar inside zoomed views.
- **NO telemetry clutter inside chat bubbles:** Do not print `• LILY` or `• DAMON` headers inside every 1-on-1 message bubble.

---

## 2. Grounded Noir Palette & CSS Custom Properties (`src/index.css`)

All tokens are defined on `:root` in `src/index.css`. Use these exact hex values (or CSS variables) across every component:

| Role | Token | Hex / Value | Usage |
| :--- | :--- | :--- | :--- |
| Obsidian Void | `--noir-void` | `#0B0C0E` | App canvas, deep backdrop, letterboxing |
| Dark Walnut Desk | `--noir-desk` | `#151210` | Desk Hub base surface, wood trim |
| Warm Lamp Walnut | `--noir-desk-lit` | `#1D1814` | Overhead lamp pool on desk |
| Matte Charcoal | `--noir-charcoal` | `#141518` | Primary UI panels, minimal HUD bar, drawers |
| Matte Surface | `--noir-surface` | `#1C1D21` | Elevated cards, browser chrome, hardware |
| Matte Elevated | `--noir-elevated` | `#23252A` | Hover states, active buttons, subtle dividers |
| Hairline Border | `--noir-border` | `rgba(234, 228, 217, 0.10)` | Crisp 1px structural framing |
| Strong Border | `--noir-border-strong` | `rgba(234, 228, 217, 0.18)` | Focused cards, modals, tactile edges |
| Warm Ivory Text | `--noir-ivory` | `#EAE4D9` | Primary headings, body copy, captions |
| Stone Secondary | `--noir-stone` | `#A39B8F` | Subtitles, metadata, secondary labels |
| Ash Muted | `--noir-ash` | `#6E685F` | Timestamps, placeholders, disabled states |
| Aged Paper | `--noir-paper` | `#E6DEC8` | Field notebook, lab reports, newspaper, Polaroid frame |
| Manila Folder | `--noir-paper-aged` | `#D9CEB2` | Case folders, tabbed envelopes, aged notes |
| Paper Ink | `--noir-ink` | `#1F1B18` | Primary text on aged paper / manila |
| Paper Ink Muted | `--noir-ink-muted` | `#524940` | Secondary metadata on paper |
| Muted Antique Brass | `--noir-brass` | `#B8935A` | Primary subtle accents, active rules, warm lamp highlight |
| Dim Brass | `--noir-brass-dim` | `#9A7843` | Hairlines, borders, subtle brass icons |
| Dried Crimson | `--noir-crimson` | `#9B2C2C` | Unread dots, red corkboard twine, danger/decline |
| Deep Crimson | `--noir-crimson-deep` | `#7F1D1D` | Pressed crimson states, wax seal accents |
| Muted Sage (Call Answer) | `--noir-sage` | `#3D6B52` | Authentic smartphone Answer Call button ONLY |

### Authentic Dark-Mode Smartphone Palette
| Role | Token | Hex |
| :--- | :--- | :--- |
| Phone Bezel / Chassis | `--phone-bezel` | `#0E0F11` |
| Phone Screen Canvas | `--phone-screen` | `#121316` |
| Incoming Bubble | `--phone-incoming` | `#222428` |
| Adam Outgoing Bubble | `--phone-adam` | `#2B4C7E` |
| Zoey Outgoing Bubble | `--phone-zoey` | `#4A3338` |
| Phone Timestamps | `--phone-timestamp` | `#7A756D` |

---

## 3. Typography & Hierarchy

- **Display / Chapter / Editorial Titles:** `.font-serif-noir` (`Georgia, Cambria, 'Palatino Linotype', 'Times New Roman', serif`) in Warm Ivory `#EAE4D9`, crisp letter-spacing (`tracking-tight` for large titles, `tracking-[0.28em]` uppercase for micro eyebrows).
- **UI & Smartphone Body:** Clean system sans-serif (`'Segoe UI', -apple-system, BlinkMacSystemFont, 'Inter', sans-serif`) for effortless readability in chats and modals.
- **Forensic Codes / Timestamps / Terminal:** `.font-mono-terminal` (`'Cascadia Code', 'JetBrains Mono', 'Consolas', monospace`) for case numbers (`CASE #04`), timestamps, EXIF metadata, and Vault8.
- **Case Notes / Typewriter Paper:** `.font-typewriter` (`'Courier New', 'Consolas', monospace`) for stamped case folders and typed field reports.

---

## 4. Shared Utility Classes (`src/index.css`)

- `.noir-vignette` — Soft radial darkness at viewport edges (neutral charcoal-black, zero blue/cyan tint).
- `.noir-film-grain` — Ultra-subtle analog film grain overlay (`opacity: 0.032`).
- `.desk-wood-bg` — Grounded dark walnut surface with subtle warm brass lamp falloff.
- `.corkboard-bg` — Warm dark corkboard texture (`#2A2118` / `#1F1812`) with organic grain.
- `.paper-surface` — Aged cream paper (`#E6DEC8`) with faint fiber noise and `#1F1B18` ink.
- `.manila-folder` — Manila cardstock (`#D9CEB2`) with warm folded edge depth.
- `.matte-panel` — Grounded charcoal modal/drawer surface (`#141518`, `1px solid var(--noir-border)`).
- `.polaroid-shadow` — Realistic dark physical paper shadow (zero neon glow).
- `.editorial-rule` — Delicate horizontal brass hairline divider.
- `.noir-slider` — Custom matte range slider with muted brass thumb.
- `.crt-scanlines` — Subtle dark neutral scanlines for Vault8 covert terminal.

---

## 5. Spatial Architecture & Interaction Principles

1. **Main Menu (`MainMenu.tsx`)**: Full-bleed Riverstone harbor key art (`main_menu.jpg`), warm ivory serif title (no gradient), borderless editorial left-aligned navigation links with a delicate left brass rule on hover, minimal bare icons top-right.
2. **Playable Cold Open (`PrologueIntro.tsx`)**: 4-beat atmospheric sequence outside Kyle's gates bridging Episodes 1–3 into Episode 4, featuring Max's real voiced call (`call_max_arrival.wav`) with synced subtitles and Lily's gate arrival choice before handing off to the Desk Hub.
3. **Detective's Desk Hub (`DeskHub.tsx`)**: Spatial physical desk lit by a warm overhead lamp. Clicking physical objects opens focused views:
   - Adam's Phone (`adam_phone`)
   - Zoey's Cracked Phone in Evidence Sleeve (`zoey_phone`)
   - Car Keys & Riverstone Field Map (`scene`)
   - Manila Case Folder (`evidence`)
   - Wall Corkboard Edge (`board`)
   - Brushed-Metal Dictaphone (`audio`)
   - Matte Field Laptop (`browser`)
   - Open Paper Field Notebook (Act, plain-English Current Objective, progressive Hints, Case Dossier)
4. **Zoomed Views**: Clean matte `h-11` top bar (`← Back to Desk`, quiet monochrome quick-switch icons with tiny `#9B2C2C` unread dots, clickable objective readout, top-right utility icons).
5. **Motion**: Measured, filmic pacing (`0.2s–0.6s`, `easeOut`). Never bouncy arcade springs or flashing neon alerts.
