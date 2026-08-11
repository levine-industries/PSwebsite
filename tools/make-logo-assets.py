"""
Derive site assets from the Photon Spear logo.

The source is a glowing white mark on a baked-in near-black background
(sampled max ~(6,6,15), corners pure black). Two different treatments are
needed:

  * On-page mark  -> the dark background must become real transparency, or the
    logo shows as a faint navy square against the #010101 page. Because the
    mark is an achromatic glow, luminance IS the alpha channel: set RGB to
    white and A to the (floor-subtracted) luminance. That converts an additive
    glow into correct alpha compositing.

  * Favicon -> keep the dark background. A white-on-transparent icon would
    disappear against the light browser tab strip in light mode, so the dark
    plate is what guarantees contrast in both themes.
"""

from PIL import Image, ImageDraw
import os

SRC = r"assets/brand/logo-source.png"
OUT = r"assets/img"

# Background floor to subtract. Sampled max was 15 in blue; 20 clears the
# vignette without eating into the glow, which is far brighter.
FLOOR = 20

src = Image.open(SRC).convert("RGB")
w, h = src.size


# ---------------------------------------------------------------- transparent
def keyed(image):
    """Luminance -> alpha, RGB forced to white, background floor removed."""
    out = Image.new("RGBA", image.size)
    sp = image.load()
    op = out.load()
    span = 255 - FLOOR
    for y in range(image.height):
        for x in range(image.width):
            r, g, b = sp[x, y]
            lum = max(r, g, b)
            a = 0 if lum <= FLOOR else min(255, round((lum - FLOOR) * 255 / span))
            op[x, y] = (255, 255, 255, a)
    return out


mark = keyed(src)

# Trim to the mark itself so it can be sized by its own bounds rather than by
# the empty square it was exported in.
bbox = mark.getbbox()
mark = mark.crop(bbox)
print("trimmed bbox:", bbox, "->", mark.size)

# The mark is a tall spear; height is the meaningful dimension.
TARGET_H = 720
scale = TARGET_H / mark.height
mark_small = mark.resize(
    (max(1, round(mark.width * scale)), TARGET_H), Image.LANCZOS
)
mark_small.save(os.path.join(OUT, "logo-mark.png"), optimize=True)
print("logo-mark.png", mark_small.size)


# -------------------------------------------------------------------- favicon
# Keep the dark plate. Recrop the original square tightly around the mark with
# breathing room, so the spear reads at 32px instead of floating in space.
cx = (bbox[0] + bbox[2]) // 2
cy = (bbox[1] + bbox[3]) // 2
half = int(max(bbox[2] - bbox[0], bbox[3] - bbox[1]) * 0.62)
plate = src.crop(
    (max(0, cx - half), max(0, cy - half), min(w, cx + half), min(h, cy + half))
)

for size in (32, 180, 512):
    icon = plate.resize((size, size), Image.LANCZOS)
    name = "favicon-32.png" if size == 32 else f"icon-{size}.png"
    icon.save(os.path.join(OUT, name), optimize=True)
    print(name, icon.size)


# ------------------------------------------------------------------- og image
# 1200x630 social card: the mark on the site background, sized to leave room
# and positioned left of centre so it reads as a composed card, not a sticker.
og = Image.new("RGB", (1200, 630), (1, 1, 1))

card_h = 470
cs = card_h / mark.height
card_mark = mark.resize((max(1, round(mark.width * cs)), card_h), Image.LANCZOS)
og.paste(card_mark, (150, (630 - card_h) // 2), card_mark)

# Hairline rule, matching the site's rgba(255,255,255,.16) dividers.
d = ImageDraw.Draw(og)
d.line([(150, 560), (1050, 560)], fill=(42, 42, 42), width=1)

og.save(os.path.join(OUT, "og.jpg"), "JPEG", quality=88, optimize=True)
print("og.jpg", og.size)

for f in ("logo-mark.png", "favicon-32.png", "icon-180.png", "icon-512.png", "og.jpg"):
    p = os.path.join(OUT, f)
    print(f"{f:20s} {os.path.getsize(p)/1024:8.1f} KB")
