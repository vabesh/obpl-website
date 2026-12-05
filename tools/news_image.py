# -*- coding: utf-8 -*-
"""Prepare a photo for the News page.

    python tools/news_image.py <photo> <name> [--enhance] [--focus 0.5]

Writes assets/news/<name>.jpg (longest side 2000 px, opened in the photo viewer) and assets/news/<name>-s.jpg
(1000 px wide, shown on the page). Phone rotation is applied, and the camera metadata (location, device, time) is dropped.
Then list the photo in a NEWS post in build_pages.py as ("assets/news/<name>.jpg", "caption").

--enhance   gentle clean-up for dull or soft photos (forwarded phone pictures): tone, colour and sharpness.
            It cannot add detail the file does not have; the original camera file always looks better.
--focus F   upright photos are cut to the 4:3 frame the page uses; F says which part to keep,
            0 = top, 0.5 = middle (default), 1 = bottom. The photo viewer still shows the whole picture.
"""
import argparse, os
from PIL import Image, ImageEnhance, ImageFilter, ImageOps

def enhance(im):
    im = ImageOps.autocontrast(im, cutoff=(0.2, 0.2), preserve_tone=True)
    im = ImageEnhance.Color(im).enhance(1.08)
    im = ImageEnhance.Contrast(im).enhance(1.04)
    return im.filter(ImageFilter.UnsharpMask(radius=1.6, percent=70, threshold=2))

def main(src, name, do_enhance=False, focus=0.5):
    out = os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), "assets", "news")
    os.makedirs(out, exist_ok=True)
    im = ImageOps.exif_transpose(Image.open(src)).convert("RGB")
    if do_enhance:
        im = enhance(im)
    w, h = im.size
    page = im
    if h > w:  # upright photo: the page frame is 4:3, so keep the part around the focus point
        ch = round(w * 3 / 4)
        top = round((h - ch) * min(max(focus, 0), 1))
        page = im.crop((0, top, w, top + ch))
    for suffix, pic, side, q in (("", im, 2000, 86), ("-s", page, 1000, 82)):
        c = pic.copy()
        c.thumbnail((side, side), Image.LANCZOS)
        p = os.path.join(out, name + suffix + ".jpg")
        c.save(p, "JPEG", quality=q, optimize=True, progressive=True)
        print("wrote", os.path.relpath(p), c.size, "%d KB" % (os.path.getsize(p) // 1024))

if __name__ == "__main__":
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("photo"); ap.add_argument("name")
    ap.add_argument("--enhance", action="store_true"); ap.add_argument("--focus", type=float, default=0.5)
    a = ap.parse_args()
    main(a.photo, a.name, a.enhance, a.focus)
