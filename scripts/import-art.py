#!/usr/bin/env python3
"""Importe une illustration Gemini : recadre en 16:9 (centré), redimensionne en 640×360 et l'enregistre en webp.
Usage : python3 scripts/import-art.py <image> <dossier> <nom-sans-extension>
  ex. : python3 scripts/import-art.py ~/Downloads/x.png zeraora poing-plasma
"""
import sys
from pathlib import Path
from PIL import Image

src, folder, name = sys.argv[1], sys.argv[2], sys.argv[3].removesuffix('.webp')
im = Image.open(src).convert('RGB')
w, h = im.size
tw, th = (w, round(w * 9 / 16)) if w * 9 / 16 <= h else (round(h * 16 / 9), h)
im = im.crop(((w - tw) // 2, (h - th) // 2, (w - tw) // 2 + tw, (h - th) // 2 + th)).resize((640, 360), Image.LANCZOS)
out = Path(__file__).resolve().parent.parent / 'src/assets/cartes/illustrations' / folder / f'{name}.webp'
out.parent.mkdir(parents=True, exist_ok=True)
im.save(out, quality=85)
print(out)
