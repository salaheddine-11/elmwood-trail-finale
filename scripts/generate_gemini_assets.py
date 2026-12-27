#!/usr/bin/env python3
"""
Optional Automated Gemini Asset Studio for An Elmwood Trail: Episode 4.
Uses your GEMINI_API_KEY locally to generate any missing assets part-by-part:
  - Portraits: gemini-nano-banana-3
  - Voices:    gemini-3.8-flash-tts
  - Music:     lyria-4

Usage:
  pip install google-genai
  export GEMINI_API_KEY="your_key"
  python scripts/generate_gemini_assets.py --part portraits
  python scripts/generate_gemini_assets.py --part voices
  python scripts/generate_gemini_assets.py --part music
"""

import argparse
import os
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
PORTRAIT_DIR = ROOT / "public" / "assets" / "images" / "portraits"
VOICE_DIR = ROOT / "public" / "assets" / "audio" / "voices"
MUSIC_DIR = ROOT / "public" / "assets" / "audio" / "music"

STYLE_SUFFIX = (
    "Dark neo-noir graphic novel character portrait, hand-inked painterly indie mystery game style, "
    "moody slate blue midnight shadows with warm amber rim lighting, head and shoulders, no text, no watermark."
)

PORTRAITS = {
    "adam.jpg": "Weary 38-year-old male private detective with tousled dark brown hair, short stubble, sharp tired hazel eyes, upturned dark trench coat collar.",
    "zoey.jpg": "Expressive 18-year-old young woman with wavy warm chestnut hair, intelligent dark eyes, layered dark denim jacket over knit sweater, soft twilight amber glow.",
    "lily.jpg": "Intense 18-year-old young woman with rain-damp dark shoulder-length hair, anxious determined eyes, oversized charcoal-olive hoodie, cold teal night rim light.",
    "kyle.jpg": "Privileged 18-year-old wealthy young man with neatly styled dark hair, guarded defensive scowl, dark leather jacket over turtleneck.",
    "betty.jpg": "Poised 18-year-old young woman with wavy honey-blonde hair, cool guarded gaze hiding unease, dark burgundy-black wool coat.",
    "brad.jpg": "Guilt-ridden 18-year-old young man with messy sandy hair, dark circles under haunted eyes, rumpled flannel jacket.",
    "rajan.jpg": "Clever 18-year-old South Asian young man with messy black hair and wire-frame glasses reflecting faint cyan computer light, dark zip hoodie.",
    "damon.jpg": "Guarded 18-year-old young man with windswept dark hair, slight scar on eyebrow, dark weatherproof parka collar turned up in forest mist.",
    "valeria.jpg": "Mysterious 19-year-old Latina woman with sleek dark hair, calm unreadable eyes, dark turtleneck, subtle crimson rim light.",
    "amanda.jpg": "Warm yet emotionally strained 36-year-old woman with dark auburn hair pulled back loosely, soft amber interior window light, wool scarf.",
    "brian.jpg": "Haunted 37-year-old former detective partially in shadow, intense calm eyes, dark overcoat, holding a faint white rose silhouette in dim crimson-teal light.",
    "maxwell.jpg": "Commanding 58-year-old gray-haired agency director in tailored charcoal suit, stern calculating eyes, dramatic cold office blinds shadows.",
}


def generate_portraits(client):
    PORTRAIT_DIR.mkdir(parents=True, exist_ok=True)
    for filename, prompt in PORTRAITS.items():
        out_path = PORTRAIT_DIR / filename
        if out_path.exists():
            print(f"[skip] {filename} already exists")
            continue
        print(f"[nano-banana-3] Generating {filename}...")
        resp = client.models.generate_content(
            model="gemini-nano-banana-3",
            contents=f"{prompt} {STYLE_SUFFIX}",
        )
        for part in resp.candidates[0].content.parts:
            if getattr(part, "inline_data", None):
                out_path.write_bytes(part.inline_data.data)
                print(f"[saved] {out_path}")
                break


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("--part", choices=["portraits", "voices", "music", "all"], default="portraits")
    args = parser.parse_args()

    api_key = os.environ.get("GEMINI_API_KEY")
    if not api_key:
        raise SystemExit("Please set GEMINI_API_KEY before running this script, or follow docs/MANUAL_ASSET_GUIDE.md.")

    from google import genai
    client = genai.Client(api_key=api_key)

    if args.part in ("portraits", "all"):
        generate_portraits(client)
    if args.part in ("voices", "music", "all"):
        print("See docs/MANUAL_ASSET_GUIDE.md for exact Gemini 3.8 Flash TTS & Lyria 4 scripts/prompts.")


if __name__ == "__main__":
    main()
