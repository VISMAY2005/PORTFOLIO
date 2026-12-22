#!/usr/bin/env python3
"""build-icons.py — prepares your icon packs for the browser.   Run from the project root:

        python tools/build-icons.py            (add --force to re-convert everything)

What it does
  1. scans  assets/icons-all/**      (drop your whole icon pack here — .psd .png .ico .gif .jpg .svg, any sub-folders)
            assets/icons/windows-xp/** (the curated, hand-placed icons; these always win)
  2. converts every .psd to a PNG (browsers cannot show PSD) and shrinks oversized PNG/JPG icons.
     Converted files go to assets/icons-all/_converted/ — your originals are never modified.
     Converter used, in order of preference:  psd-tools (pip install psd-tools)  ->  ImageMagick (magick / convert)  ->  Pillow
  3. writes data/icon-index.js, the list of available files. (A web page cannot list a folder by itself,
     so this index is how the project knows what you have dropped in.)
Run it again whenever you add or change icons."""
import argparse, json, os, shutil, subprocess, sys, time
from PIL import Image

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
ALL = os.path.join(ROOT, 'assets', 'icons-all'); CUR = os.path.join(ROOT, 'assets', 'icons', 'windows-xp')
OUT = os.path.join(ALL, '_converted'); INDEX = os.path.join(ROOT, 'data', 'icon-index.js')
RASTER = {'.png', '.jpg', '.jpeg', '.gif', '.bmp', '.webp'}; KEEP = {'.ico', '.svg'}; MAXPX = 256

def convert_psd(src, dst):
    os.makedirs(os.path.dirname(dst), exist_ok=True)
    # 1) psd-tools: composites all visible layers exactly as Photoshop shows them
    try:
        from psd_tools import PSDImage
        im = PSDImage.open(src).composite()
        if im is not None: return im.convert('RGBA')
    except ImportError: pass
    except Exception as e: print('   psd-tools failed (%s), trying ImageMagick' % e)
    # 2) ImageMagick: [0] = the merged, flattened image stored in the PSD
    for exe in ('magick', 'convert'):
        if shutil.which(exe):
            try:
                tmp = dst + '.tmp.png'
                subprocess.run([exe, src + '[0]', '-background', 'none', '-alpha', 'on', tmp], check=True, capture_output=True, timeout=120)
                im = Image.open(tmp).convert('RGBA'); im.load(); os.remove(tmp); return im
            except Exception as e: print('   %s failed: %s' % (exe, e))
    # 3) Pillow (reads the first layer only; last resort)
    return Image.open(src).convert('RGBA')

def save_small(im, dst):
    if max(im.size) > MAXPX:
        r = MAXPX / max(im.size); im = im.resize((max(1, round(im.size[0] * r)), max(1, round(im.size[1] * r))), Image.LANCZOS)
    os.makedirs(os.path.dirname(dst), exist_ok=True); im.save(dst, optimize=True)

def walk(base):
    for d, dirs, files in os.walk(base):
        dirs[:] = [x for x in dirs if not x.startswith('_') and not x.startswith('.')]
        for f in files:
            if not f.startswith('.'): yield os.path.join(d, f)

def main():
    ap = argparse.ArgumentParser(); ap.add_argument('--force', action='store_true'); a = ap.parse_args()
    files, conv, skipped, bad = [], 0, 0, []
    # curated icons: listed as they are
    for p in walk(CUR):
        if os.path.splitext(p)[1].lower() in RASTER | KEEP: files.append(os.path.relpath(p, ROOT).replace(os.sep, '/'))
    seen = set()
    for p in sorted(walk(ALL)):
        ext = os.path.splitext(p)[1].lower(); rel = os.path.relpath(p, ALL); stem = os.path.splitext(rel)[0]
        if ext == '.txt' or ext == '': continue
        key = stem.lower().replace(os.sep, '/')
        if ext in KEEP:
            files.append('assets/icons-all/' + rel.replace(os.sep, '/')); seen.add(key); continue
        if ext not in RASTER and ext not in ('.psd', '.psb'): continue
        if ext in RASTER:
            try:
                with Image.open(p) as im:
                    if max(im.size) <= MAXPX: files.append('assets/icons-all/' + rel.replace(os.sep, '/')); seen.add(key); continue
            except Exception as e: bad.append((rel, str(e))); continue
        dst = os.path.join(OUT, stem + '.png')
        if os.path.exists(dst) and os.path.getmtime(dst) >= os.path.getmtime(p) and not a.force:
            skipped += 1
        else:
            try:
                im = convert_psd(p, dst) if ext in ('.psd', '.psb') else Image.open(p).convert('RGBA')
                save_small(im, dst); conv += 1; print('converted', rel)
            except Exception as e: bad.append((rel, str(e))); print('FAILED   ', rel, e); continue
        if key + '' not in seen: files.append('assets/icons-all/_converted/' + stem.replace(os.sep, '/') + '.png')
        seen.add(key)
    # a ready-made png/ico next to a psd of the same name wins over the conversion
    ready = {f.lower() for f in files if '/_converted/' not in f}
    files = [f for f in files if not ('/_converted/' in f and any(r.rsplit('.', 1)[0] == ('assets/icons-all/' + f.split('/_converted/')[1]).rsplit('.', 1)[0].lower() for r in ready))]
    files = sorted(set(files))
    ui = sorted(f for f in os.listdir(os.path.join(ROOT, 'assets', 'ui')) if f.lower().endswith(('.png', '.ico', '.jpg', '.gif')))
    os.makedirs(os.path.dirname(INDEX), exist_ok=True)
    with open(INDEX, 'w', encoding='utf-8') as fh:
        fh.write('/* generated by tools/build-icons.py on %s - do not edit; re-run the tool instead */\n' % time.strftime('%Y-%m-%d %H:%M'))
        fh.write('window.XP_ICON_INDEX = ' + json.dumps({'files': files, 'ui': ui}, indent=0, ensure_ascii=False) + ';\n')
    print('\nindexed %d icon files (%d converted now, %d already up to date, %d problems)' % (len(files), conv, skipped, len(bad)))
    for r, e in bad: print('  PROBLEM:', r, e)
    print('next: open tools/icon-report.html in your browser (through your local server) to see matched / missing icons.')

if __name__ == '__main__': main()
