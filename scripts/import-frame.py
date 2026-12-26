# Importe un cadre de carte Gemini (fenêtre et fond en vert #00FF00) : détourage, recadrage, 420×552.
# usage : python3 scripts/import-frame.py cadre.png riolu
import sys, numpy as np
from PIL import Image
from scipy import ndimage
src, name = sys.argv[1], sys.argv[2]
a = np.asarray(Image.open(src).convert('RGB')).astype(int)
r, g, b = a[..., 0], a[..., 1], a[..., 2]
green = (g > 150) & (g - np.maximum(r, b) > 60)
fg = ~green
fg = ndimage.binary_opening(fg, iterations=1)
edge = fg & ~ndimage.binary_erosion(fg, iterations=2)
m = edge & (g > np.maximum(r, b)); a2 = a.copy(); a2[..., 1][m] = np.maximum(r, b)[m]
im = Image.fromarray(np.dstack([a2.astype(np.uint8), (fg * 255).astype(np.uint8)]), 'RGBA')
im = im.crop(im.getbbox()).resize((420, 552), Image.LANCZOS)
im.save(f'src/assets/cartes/cadres/{name}.webp', quality=92)
print('ok', name)
