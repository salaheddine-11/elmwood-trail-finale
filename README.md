# An Elmwood Trail: Episode 4 — *Shadows of Riverstone* (Private PC Finale)

A standalone, offline **Windows `.exe`** interactive detective thriller continuing directly from **An Elmwood Trail Episode 3's cliffhanger** outside Kyle's mansion—resolving every mystery across 4 gripping acts and 3 distinct endings.

## Features
- **True Standalone Windows `.exe`** (Setup Installer + Portable `.exe`) compiled automatically via GitHub Actions—zero browser chrome, offline local `%APPDATA%` saves (3 manual slots + auto-save).
- **Widescreen Detective Workstation:** View **Adam Lane's Phone** and **Zoey Leonard's Phone** side-by-side, inspect Zoey's locked final diary pages (11–12), and shatter suspect lies using the **Present Proof / Evidence Confrontation** system.
- **Interactive Field Scenes:** Real-time mouse-driven **Flashlight Sweep** inside Kyle's lakeside boathouse and the Riverstone Harbor Pump Station, plus a playable 11-year-ago **ADA Flashback** revealing Victoria Cooper's fate.
- **Tactile Evidence Desk & UV Blacklight:** Scan forensic exhibits under ultraviolet light to expose hidden ink, paint codes, and Maxwell's forged signature.
- **Red-String Suspect Board:** Stretch crimson thread between exhibits to unlock canon breakthroughs.
- **Riverstone Browser & Audio Forensics Lab:** Breach `vault8.com/rose`, check live updating headlines on `riverstonegazette.local`, and tune bandpass frequency sliders to uncover hidden clues in voiced recordings.
- **Episodes 1–3 Illustrated Recap & 3-Tier Hint System:** Never miss a beat or get frustratingly stuck.

## Downloading the Windows `.exe`
1. Open the **Actions** tab in this private GitHub repository (`Build Windows .exe`).
2. Click the latest green workflow run and download the **`An-Elmwood-Trail-Ep4-Windows`** artifact (contains both the Windows Installer `.exe` and Portable `.exe`).
3. Or tag a release (`git tag v1.0.0 && git push --tags`) to auto-publish directly under **GitHub Releases**.

## Adding Custom Gemini Portraits, Voice Acting & Music (Optional Part-by-Part)
The game ships **100% playable** with 11 custom Nano Banana 3 illustrations and a built-in Web Audio Neo-Noir rain & ambient score. To drop in custom character portraits (**Nano Banana 3**), voiced calls (**Gemini 3.8 Flash TTS**), or music loops (**Lyria 4**), follow [`docs/MANUAL_ASSET_GUIDE.md`](docs/MANUAL_ASSET_GUIDE.md) — no code changes required.

## Local Development
```bash
npm install
npm run dev          # Preview renderer locally
npm run electron:dev # Launch Electron desktop app locally
npm run dist:win     # Build Windows Setup & Portable .exe
```
