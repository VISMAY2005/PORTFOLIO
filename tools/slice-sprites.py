#!/usr/bin/env python3
"""slice-sprites.py — cuts the two sprite sheets you supplied into individual transparent PNGs.

  assets/ui/_source/window-controls-sheet.png  ->  assets/ui/minimize.png, maximize.png, close.png
  assets/ui/_source/power-buttons-sheet.png    ->  assets/icons/windows-xp/system/hibernate.png, standby.png, shutdown.png, restart.png

Run:  python tools/slice-sprites.py        (needs: pip install pillow numpy scipy)
A sheet is an ordinary screenshot (no transparency), so each button is found as a connected blob and its
surroundings are made transparent. Nothing is redrawn; the pixels are yours."""
import os, sys
import numpy as np
from PIL import Image
from scipy import ndimage as ndi

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
def P(*a): return os.path.join(ROOT, *a)

def soft_alpha(mask):
    a = ndi.gaussian_filter(mask.astype(float), 0.7)
    return (np.clip((a - 0.25) / 0.5, 0, 1) * 255).astype(np.uint8)

def cut(img, mask, pad=1):
    ys, xs = np.where(mask)
    y0, y1, x0, x1 = max(ys.min() - pad, 0), ys.max() + pad + 1, max(xs.min() - pad, 0), xs.max() + pad + 1
    rgba = np.dstack([np.array(img.convert('RGB'))[y0:y1, x0:x1], soft_alpha(mask)[y0:y1, x0:x1]])
    return Image.fromarray(rgba, 'RGBA')

def segment(im, top_rows, thresh=45, count=3):
    """Find `count` button blobs. Background is estimated per column from the empty strip above the buttons
    (the sheets have a flat or horizontally-graded background), flooded in from the edges, and everything the
    flood cannot reach (the buttons, including their white rims) is the foreground."""
    a = np.array(im).astype(int); h, w, _ = a.shape
    a[:4] = a[4]; a[-4:] = a[-5]; a[:, :4] = a[:, 4:5]; a[:, -4:] = a[:, -5:-4]           # drop any frame of the screenshot
    bg = np.median(a[top_rows[0]:top_rows[1]], axis=0)                                 # one colour per column
    near = np.abs(a - bg[None, :, :]).sum(axis=2) < thresh
    lab, n = ndi.label(near)
    outside = np.zeros_like(near)
    for l in set(lab[0, :]) | set(lab[-1, :]) | set(lab[:, 0]) | set(lab[:, -1]):
        if l: outside |= lab == l
    solid = ndi.binary_fill_holes(~outside)
    solid = ndi.binary_opening(solid, iterations=1)
    blobs, n = ndi.label(solid)
    sizes = ndi.sum(solid, blobs, range(1, n + 1))
    keep = [i + 1 for i in np.argsort(sizes)[::-1][:count]]
    return blobs, sorted(keep, key=lambda l: np.where(blobs == l)[1].min()), sizes

def window_controls():
    im = Image.open(P('assets/ui/_source/window-controls-sheet.png')).convert('RGB')
    blobs, ids, _ = segment(im, (5, 11), count=3)
    for name, l in zip(['minimize', 'maximize', 'close'], ids):
        out = cut(im, blobs == l); out.save(P('assets/ui', name + '.png'), optimize=True); print('wrote assets/ui/%s.png %s' % (name, out.size))

def power_buttons():
    im = Image.open(P('assets/ui/_source/power-buttons-sheet.png')).convert('RGB')
    blobs, ids, _ = segment(im, (5, 18), count=4)
    for name, l in zip(['hibernate', 'standby', 'shutdown', 'restart'], ids):
        out = cut(im, blobs == l, pad=2); out.save(P('assets/icons/windows-xp/system', name + '.png'), optimize=True); print('wrote system/%s.png %s' % (name, out.size))

if __name__ == '__main__':
    os.makedirs(P('assets/icons/windows-xp/system'), exist_ok=True)
    window_controls(); power_buttons()
