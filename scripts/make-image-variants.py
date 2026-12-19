"""Pre-resize every raster in public/ into public/_w/<path>-<width>.webp (D-097).
Vercel's image optimiser hit its plan limit (402), so the site serves these instead.
Run: python scripts/make-image-variants.py   (skips files already up to date)"""
import os
from PIL import Image
WIDTHS = [640, 1200]
ROOT = "public"
OUT = os.path.join(ROOT, "_w")
n = 0
for dp, dn, fn in os.walk(ROOT):
    if os.path.abspath(dp).startswith(os.path.abspath(OUT)):
        continue
    for f in fn:
        if not f.lower().endswith((".jpg", ".jpeg", ".png", ".webp")):
            continue
        src = os.path.join(dp, f)
        rel = os.path.splitext(os.path.relpath(src, ROOT))[0].replace("\\", "/")
        im = None
        for w in WIDTHS:
            dst = os.path.join(OUT, f"{rel}-{w}.webp")
            if os.path.exists(dst) and os.path.getmtime(dst) >= os.path.getmtime(src):
                continue
            if im is None:
                im = Image.open(src); im.load()
                if im.mode not in ("RGB", "RGBA"): im = im.convert("RGB")
            h = round(im.height * min(w, im.width) / im.width)
            os.makedirs(os.path.dirname(dst), exist_ok=True)
            im.resize((min(w, im.width), h), Image.LANCZOS).save(dst, "WEBP", quality=78, method=4)
            n += 1
print("written", n)
