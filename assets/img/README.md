# Images

## Logo assets (already generated — don't overwrite)

These were derived from `assets/brand/logo-source.png`, the master logo:

| File | Where it's used | Notes |
|---|---|---|
| `logo-mark.png` | Nav and footer, next to the wordmark | White glow on transparency |
| `logo-hero.png` | Large mark in the hero | Same, at higher resolution |
| `favicon-32.png`, `icon-180.png`, `icon-512.png` | Browser tab, phone home screen | Keeps the dark plate |
| `og.jpg` | Social share preview | 1200×630 |

Two details worth knowing if you ever regenerate them:

- **The on-page marks are alpha-keyed, the icons are not.** The master has a
  near-black background baked in. For the marks, luminance was converted to
  the alpha channel (the mark is an achromatic glow, so luminance *is* opacity)
  — otherwise the logo would show as a faint navy square against the page. The
  favicons deliberately keep the dark plate, because a white-on-transparent
  icon vanishes against the light browser tab strip.
- **To remove the big hero spear**, delete the `.hero__logo` image block from
  `template.html`. Nothing else depends on it. Worth considering once you add a
  real `hero.jpg`, since a busy photograph plus the mark can fight each other.

## Redacted plates (generated — in place now)

`pillar-01.jpg` … `pillar-04.jpg` are generated technical plates: a schematic
specific to each capability, with hard black bars laid over most of it. Enough
shows through to read as engineering material; the substance is gone.

This follows how anduril.com handles withheld information — their `.redacted`
class squeezes block glyphs with `letter-spacing: -0.1em` so they fuse into a
solid censor bar. The idiom is blacked-out content, not blurred photography.

They are **not** stamped with government classification markings (SECRET,
NOFORN, and so on). Those denote a specific legal status, and putting them on a
public marketing page would misrepresent it. `DETAIL WITHHELD` carries the same
visual weight honestly.

To regenerate — after changing a kicker, say — run from the repo root:

```bash
py tools/make-redacted-plates.py     # needs Python + Pillow
```

Output is deterministic: same input, same bytes. The kicker text inside each
plate is set in that script, so update it there if you rename a capability in
`content.js`.

## Photographs (optional — these replace the plates)

Drop a file in **this folder** with the matching filename and it takes over.
No other change needed. The site already looks finished without them: the four
capability slots have the plates above, and `hero.jpg` / `statement.jpg` fall
back to dark panels that read as intentional rather than broken.

| Filename | Where it appears | Aspect | Minimum width |
|---|---|---|---|
| `hero.jpg` | Full-screen hero behind the headline — **present**, see below | 16:9 | 2400px |
| `pillar-01.jpg` | Beam control & adaptive optics | 4:3 | 1600px |
| `pillar-02.jpg` | High-energy laser subsystems | 4:3 | 1600px |
| `pillar-03.jpg` | Precision tracking & fire control | 4:3 | 1600px |
| `pillar-04.jpg` | Thermal & power management | 4:3 | 1600px |
| `statement.jpg` | Full-width band above Contact | 16:9 | 2400px |

If you replace a plate with a real photo, rewrite that capability's `alt` text
in `content.js` — it currently describes the plate.

`.png` and `.webp` work too — just update the `src` in `index.html` to match.

### `hero.jpg`

Lifted from the title slide of `PhotonSpear_v0.pptx` (`ppt/media/image2.png`),
converted to progressive JPEG at quality 82 — 1680×936, 142KB. It is 1680px
rather than the 2400px above because that is the native size in the deck;
upscaling would add weight without adding detail. If a larger original turns
up, drop it in under the same name.

It is also the one image on the site that keeps its colour. Everything else is
desaturated by `.media img` in the stylesheet; the hero is exempted just below
that rule, because the warm dome against the violet accent is the pairing the
deck itself makes. Delete that block to put it back in monochrome.

## What works well here

Every image is automatically desaturated and slightly contrast-lifted so that
photos from different sources read as one deliberate set. That means:

- **Don't pre-edit for color.** The treatment handles it. Supply the best
  original you have.
- **Dark, high-contrast subjects work best.** Hardware against dark
  backgrounds, night operations, lab shots with strong directional light.
- **Leave room in the frame.** The hero headline sits over the lower-left of
  `hero.jpg`, and `statement.jpg` gets centered text over it. Busy detail in
  those areas will fight the type.
- **Avoid images with baked-in text or logos** — they'll clash with the
  typography.

## Before committing

Compress them. Large JPEGs are the main thing that makes a site like this feel
slow, and GitHub Pages won't optimize them for you. Aim for **under 400KB** for
the full-bleed images and under 200KB for the pillars — [Squoosh](https://squoosh.app)
does this in the browser with no install.

If you want to keep full-resolution originals in the repo, put them in
`assets/img/_source/` — that path is gitignored so they won't bloat the
deployed site.

## Alt text

`index.html` has placeholder `alt` attributes on the four pillar images
describing generic hardware. Once you know what each photo actually shows,
update them — it's what screen readers announce, and it's a two-minute edit
that materially improves the site.
