"""
Generate redacted technical plates for the four capability bands.

Modelled on how anduril.com handles withheld information: their `.redacted`
class squeezes block glyphs with letter-spacing:-0.1em so they fuse into a
solid censor bar. The idiom is blacked-out content, not blurred photography.

So each plate draws real technical content -- a schematic specific to that
capability, plus rows of tick marks that read as lines of specification text --
and then lays hard black bars over most of it. Enough shows through to register
as engineering material; the substance is gone.

Deliberately NOT used: government classification banners (SECRET, NOFORN, and
similar). Those denote a specific legal status, and stamping them on a public
marketing page would misrepresent it. "DETAIL WITHHELD" carries the same
visual weight honestly.

Rendered at 2x and downsampled, because ImageDraw does not antialias lines.
"""

from PIL import Image, ImageDraw, ImageFont
import os, math, random, json

OUT = r"assets/img"
W, H = 1600, 1200
S = 2  # supersample factor

# The plate sits noticeably above the page's #010101, for two reasons: black
# redaction bars need something to be black *against*, and it gives the image a
# visible edge instead of dissolving into the background. Values are chosen so
# that after grayscale(1) contrast(1.08) brightness(0.92) the plate still lands
# around 35/255 while the bars stay at 0.
BG_TOP = (44, 47, 52)
BG_BOT = (20, 22, 25)
GRID = (255, 255, 255, 15)
# Stroke values are set bright enough to survive the stylesheet's shared image
# treatment, which applies grayscale(1) contrast(1.08) brightness(0.92) to every
# photograph on the site. Tuned at the dimmer end of legible, post-filter.
LINE = (116, 122, 130)    # schematic strokes
LINE_DIM = (74, 79, 86)
LABEL = (224, 224, 220)   # --muted, lifted to survive brightness(0.92)
FAINT = (134, 139, 146)
BLACK = (0, 0, 0)
# No accent colour on these plates: grayscale(1) in the shared treatment would
# flatten it to grey anyway. The accent lives in the HTML labels beside the
# image instead.

F_LABEL = "C:/Windows/Fonts/arialbd.ttf"
F_MONO = "C:/Windows/Fonts/consola.ttf"


def tracked(draw, xy, text, font, fill, spacing):
    """Draw text with positive letter-spacing, the way the site's labels do."""
    x, y = xy
    for ch in text:
        draw.text((x, y), ch, font=font, fill=fill)
        x += draw.textlength(ch, font=font) + spacing
    return x


def corner_marks(d, box, size, color, width):
    """Registration ticks, as on a technical plate."""
    x0, y0, x1, y1 = box
    for cx, cy, sx, sy in ((x0, y0, 1, 1), (x1, y0, -1, 1), (x0, y1, 1, -1), (x1, y1, -1, -1)):
        d.line([(cx, cy), (cx + size * sx, cy)], fill=color, width=width)
        d.line([(cx, cy), (cx, cy + size * sy)], fill=color, width=width)


# ------------------------------------------------------------------ schematics
def schem_optics(d, box, rng):
    """01 Beam control: concentric wavefront rings with radial sample lines."""
    x0, y0, x1, y1 = box
    cx, cy = (x0 + x1) / 2, (y0 + y1) / 2
    rmax = min(x1 - x0, y1 - y0) * 0.46
    for i in range(9):
        r = rmax * (i + 1) / 9
        d.ellipse([cx - r, cy - r, cx + r, cy + r],
                  outline=LINE if i % 2 == 0 else LINE_DIM, width=2 * S)
    for k in range(24):
        a = k * math.pi / 12
        d.line([(cx + math.cos(a) * rmax * 0.18, cy + math.sin(a) * rmax * 0.18),
                (cx + math.cos(a) * rmax, cy + math.sin(a) * rmax)],
               fill=LINE_DIM, width=1 * S)
    # Deformable-mirror actuator lattice
    step = rmax / 4
    for gx in range(-3, 4):
        for gy in range(-3, 4):
            px, py = cx + gx * step, cy + gy * step
            if (px - cx) ** 2 + (py - cy) ** 2 < rmax ** 2:
                d.rectangle([px - 3 * S, py - 3 * S, px + 3 * S, py + 3 * S],
                            outline=LINE, width=1 * S)


def schem_laser(d, box, rng):
    """02 Laser subsystems: stacked amplifier modules on a common beam path."""
    x0, y0, x1, y1 = box
    n = 5
    h = (y1 - y0) / (n + 1.4)
    for i in range(n):
        ty = y0 + i * h * 1.12
        w = (x1 - x0) * (0.42 + 0.11 * i)
        d.rectangle([x0, ty, x0 + w, ty + h * 0.68], outline=LINE, width=2 * S)
        for k in range(6):
            fx = x0 + w * (k + 1) / 7
            d.line([(fx, ty + 4 * S), (fx, ty + h * 0.68 - 4 * S)], fill=LINE_DIM, width=1 * S)
    # Beam axis running through the stack
    axis = y0 + (y1 - y0) * 0.52
    d.line([(x0, axis), (x1, axis)], fill=LINE, width=2 * S)
    for k in range(28):
        tx = x0 + (x1 - x0) * k / 27
        d.line([(tx, axis - 7 * S), (tx, axis + 7 * S)], fill=LINE_DIM, width=1 * S)


def schem_track(d, box, rng):
    """03 Tracking: reticle with candidate track boxes."""
    x0, y0, x1, y1 = box
    cx, cy = (x0 + x1) / 2, (y0 + y1) / 2
    d.line([(x0, cy), (x1, cy)], fill=LINE_DIM, width=1 * S)
    d.line([(cx, y0), (cx, y1)], fill=LINE_DIM, width=1 * S)
    r = min(x1 - x0, y1 - y0) * 0.3
    d.ellipse([cx - r, cy - r, cx + r, cy + r], outline=LINE, width=2 * S)
    d.ellipse([cx - r * 0.4, cy - r * 0.4, cx + r * 0.4, cy + r * 0.4], outline=LINE, width=2 * S)
    for _ in range(7):
        bw = rng.randint(60, 190) * S
        bh = int(bw * rng.uniform(0.55, 1.0))
        bx = rng.randint(int(x0), int(x1 - bw))
        by = rng.randint(int(y0), int(y1 - bh))
        d.rectangle([bx, by, bx + bw, by + bh], outline=LINE_DIM, width=1 * S)
        d.line([(bx, by), (bx + 16 * S, by)], fill=LINE, width=2 * S)
        d.line([(bx, by), (bx, by + 16 * S)], fill=LINE, width=2 * S)
    # Scale ticks along the bottom edge
    for k in range(41):
        tx = x0 + (x1 - x0) * k / 40
        long = k % 5 == 0
        d.line([(tx, y1), (tx, y1 - (18 if long else 9) * S)],
               fill=LINE if long else LINE_DIM, width=1 * S)


def schem_thermal(d, box, rng):
    """04 Power and thermal: radiator fin array with a coolant manifold."""
    x0, y0, x1, y1 = box
    n = 26
    gap = (x1 - x0) / n
    for i in range(n):
        fx = x0 + i * gap
        d.line([(fx, y0 + 40 * S), (fx, y1 - 90 * S)],
               fill=LINE if i % 3 == 0 else LINE_DIM, width=2 * S)
    d.rectangle([x0, y0, x1, y0 + 34 * S], outline=LINE, width=2 * S)
    d.rectangle([x0, y1 - 84 * S, x1, y1 - 50 * S], outline=LINE, width=2 * S)
    for i in range(7):
        px = x0 + (x1 - x0) * (i + 0.5) / 7
        d.ellipse([px - 13 * S, y1 - 84 * S - 13 * S, px + 13 * S, y1 - 84 * S + 13 * S],
                  outline=LINE, width=2 * S)


# Which schematic suits a capability, matched on words in its kicker. Order
# matters: the first hit wins.
SCHEMATIC_FOR = [
    (("beam", "optic", "wavefront", "aperture"), schem_optics),
    (("track", "fire control", "guidance", "gnc", "sensor", "seeker"), schem_track),
    (("laser", "source", "amplifier", "emitter"), schem_laser),
    (("thermal", "power", "cool", "electrical"), schem_thermal),
]
FALLBACK = [schem_optics, schem_track, schem_laser, schem_thermal]


def pick_schematic(kicker, index):
    low = kicker.lower()
    for words, fn in SCHEMATIC_FOR:
        if any(w in low for w in words):
            return fn
    return FALLBACK[index % len(FALLBACK)]


# Read the capability list that build.js exported from content.js, so the text
# baked into each plate always matches the heading beside it on the page.
manifest_path = os.path.join(os.path.dirname(os.path.abspath(__file__)), "plates.json")
if not os.path.exists(manifest_path):
    raise SystemExit(
        "tools/plates.json is missing. Run `node build.js` first — it exports "
        "the capability list from content.js."
    )

with open(manifest_path, encoding="utf-8") as fh:
    manifest = json.load(fh)

PLATES = [
    (
        item["image"],
        item["n"],
        item["kicker"].upper(),
        pick_schematic(item["kicker"], i),
        11 + i * 12,  # fixed seed per position, so output is reproducible
    )
    for i, item in enumerate(manifest)
]


for fname, num, kicker, schematic, seed in PLATES:
    rng = random.Random(seed)
    w, h = W * S, H * S
    im = Image.new("RGB", (w, h), BG_BOT)
    d = ImageDraw.Draw(im, "RGBA")

    # Vertical gradient, lighter at the top
    for y in range(h):
        t = y / h
        d.line([(0, y), (w, y)], fill=tuple(
            round(BG_TOP[i] + (BG_BOT[i] - BG_TOP[i]) * t) for i in range(3)))

    # No grid is drawn here on purpose. The stylesheet already lays a 4rem grid
    # over every .media element, and a second grid baked into the image renders
    # at a different scale once downsampled, producing a moire-like double
    # pattern. Letting the CSS own the grid keeps one consistent scale across
    # these plates and the empty hero and statement panels.

    m = 96 * S
    frame = (m, m, w - m, h - m)
    corner_marks(d, frame, 34 * S, (255, 255, 255, 70), 2 * S)

    f_num = ImageFont.truetype(F_MONO, 30 * S)
    f_kick = ImageFont.truetype(F_LABEL, 27 * S)
    f_small = ImageFont.truetype(F_MONO, 23 * S)

    # Header: figure number, then the capability kicker
    d.text((m, m - 4 * S), f"FIG. {num}", font=f_num, fill=FAINT)
    tracked(d, (m + 150 * S, m), kicker, f_kick, LABEL, 3.4 * S)
    d.line([(m, m + 48 * S), (w - m, m + 48 * S)], fill=(255, 255, 255, 28), width=1 * S)

    d.rectangle([w - m - 26 * S, m - 2 * S, w - m, m + 4 * S], fill=LABEL)

    # The technical content that is about to be withheld
    sbox = (m + 40 * S, m + 130 * S, w - m - 40 * S, h - m - 250 * S)
    schematic(d, sbox, rng)

    # Rows of ticks reading as lines of specification text
    row_y = h - m - 210 * S
    for r in range(4):
        y = row_y + r * 44 * S
        x = m + 40 * S
        while x < w - m - 60 * S:
            seg = rng.randint(14, 46) * S
            d.line([(x, y), (x + seg, y)], fill=LINE, width=6 * S)
            x += seg + rng.randint(12, 26) * S

    # ---------------------------------------------------------------- redaction
    # Hard black bars. Widths vary and edges stay sharp, so they read as
    # deliberate removal rather than damage or a rendering fault.
    bars = []

    # Over the schematic: partial bands, staggered left and right. The point is
    # that the drawing still reads as a drawing -- bars wide enough to cover it
    # entirely just look like a broken image, so coverage stays near half and
    # every band leaves one end of the schematic exposed.
    sx0, sy0, sx1, sy1 = sbox
    sw = sx1 - sx0
    bands = [
        (0.06, 0.13, 0.00, 0.46),   # top,  height, left inset, right inset
        (0.34, 0.15, 0.30, 0.02),
        (0.61, 0.12, 0.00, 0.38),
        (0.82, 0.10, 0.44, 0.06),
    ]
    for top, height, li, ri in bands:
        by = sy0 + (sy1 - sy0) * top
        bh = (sy1 - sy0) * height
        bars.append((sx0 + sw * li, by, sx1 - sw * ri, by + bh))

    # A couple of small square blocks, as if individual components were removed
    for _ in range(2):
        bs = rng.randint(54, 88) * S
        bx = rng.randint(int(sx0), int(sx1 - bs))
        by = rng.randint(int(sy0), int(sy1 - bs))
        bars.append((bx, by, bx + bs, by + bs))

    # Over the spec rows: leave the first fragment of some lines visible, which
    # is what makes the rest read as removed.
    for r in range(4):
        y = row_y + r * 44 * S
        start = m + 40 * S + rng.choice([0, 90, 150, 240]) * S
        bars.append((start, y - 15 * S, w - m - rng.randint(40, 220) * S, y + 15 * S))

    for b in bars:
        d.rectangle(b, fill=BLACK)

    # Footer note, kept clear of the bars
    tracked(d, (m, h - m + 14 * S), "DETAIL WITHHELD", f_small, FAINT, 3.0 * S)
    tw = sum(d.textlength(c, font=f_small) + 3.0 * S for c in "PHOTON SPEAR")
    tracked(d, (w - m - tw, h - m + 14 * S), "PHOTON SPEAR", f_small, (70, 74, 80), 3.0 * S)

    im = im.resize((W, H), Image.LANCZOS)
    path = os.path.join(OUT, fname)
    im.save(path, "JPEG", quality=90, optimize=True, progressive=True)
    print(f"{fname}  {im.size[0]}x{im.size[1]}  {os.path.getsize(path)/1024:6.1f} KB")
