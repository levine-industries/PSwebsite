# Photon Spear — website

Static single-page site. No dependencies, no framework.

```
content.js            ← ALL WRITTEN CONTENT. This is the file you edit.
template.html         markup, no copy
build.js              renders content.js + template.html → index.html
index.html            GENERATED — do not edit by hand
assets/css/style.css  the entire design system
assets/js/main.js     smooth scroll, reveals, nav state
```

## Run it locally

```bash
npm run dev        # or: node serve.js
```

Then open **http://localhost:5173**. Edit any file, save, reload — that's the
whole loop. Nothing is cached in dev. There is nothing to `npm install`.

If 5173 is taken — usually a server still running in another terminal — the
server says so and moves up to 5174, 5175, and so on. Read the URL it prints
rather than assuming 5173.

To choose the port yourself:

```bash
npm run dev -- 8080     # the -- is what passes 8080 through npm
node serve.js 8080      # same thing without npm
PORT=8080 npm run dev    # or via the environment
```

`npm start` and `npm run build` are the other two scripts: `start` is an alias
for `dev`, and `build` regenerates `index.html` once without serving.

## Editing content

Open [`content.js`](content.js). Every headline, paragraph, label, link, and
email address on the site is in that one file, in the order it appears on the
page. Change the text between the quote marks, save, reload. You never touch
markup.

The dev server rebuilds automatically, so the loop is just **edit → save →
reload**. If you want to build without running the server: `node build.js`.

Two things worth knowing:

- **Content is plain text, not HTML.** Type real characters — `—` for a dash,
  `&` for an ampersand. They get escaped for you, so a stray `<` can't break
  the page.
- **`index.html` is generated.** Edits to it are overwritten on the next build.
  Change `content.js` for words, `template.html` for structure.

Lists renumber themselves. Delete a capability from `content.js` and the
remaining ones become 01, 02, 03 without any further edits.

To add photographs, see [`assets/img/README.md`](assets/img/README.md) for the
exact filenames and sizes the page expects.

## The design system

Layout and proportions are modelled on `anduril.com/space/space`, read from
their published stylesheet so they match rather than approximate. The colours
come from `PhotonSpear_v0.pptx`, so the site and the deck read as one identity.

| Token | Value | Where it comes from |
|---|---|---|
| Background | `#010101` | Deck slide background |
| Text | `#ffffff` | Deck headings |
| Muted text | `#b7b7bf` | Deck body copy |
| Accent | `#5843c6` | Deck violet — fills, borders, rules |
| Accent, bright | `#7d6ae8` | Same hue lifted for small text and icons |
| Accent ink | `#ffffff` | What sits on top of an accent fill |
| Hairline rule | `rgba(255,255,255,.16)` | |

The accent splits in two because the deck's violet is dark: at 3.1:1 against
black it carries a headline but not a 12px uppercase label. `--accent` does the
structural work and `--accent-bright` (5.1:1) carries the small text. Change
the brand colour and you change all three together.

The mechanic that defines the look is **fluid root sizing**:

```css
html { font-size: 14px; }
@media (min-width: 1280px) { html { font-size: calc(1.25vw - 2px); } }
```

Every heading is sized in `rem`, so above 1280px the entire type scale grows
with the viewport. If something looks wrong at a given width, that formula is
almost always where to look first.

Note the tracking inversion: large display type takes **negative** letter
spacing (`h1` is `-0.1rem`), while small uppercase labels take **positive**
spacing (`+0.03rem`). That contrast carries a lot of the feel.

### Fonts

Anduril licenses Helvetica Now Display and Elios, which can't be redistributed.
This site self-hosts free substitutes under the SIL Open Font License:

- **Inter Tight** → display and body
- **Space Grotesk** → small uppercase labels

If you license the originals, drop the `.woff2` files into `assets/fonts/` and
change the `src` URLs in the `@font-face` blocks at the top of `style.css`.
Nothing else references font filenames.

## Deploying to GitHub Pages

### 1. Create the repository and push

```bash
git init
git add -A
git commit -m "Photon Spear website"
git branch -M main
git remote add origin https://github.com/<your-username>/<repo-name>.git
git push -u origin main
```

### 2. Turn on Pages

Repo → **Settings** → **Pages** → under *Build and deployment*, set **Source**
to **GitHub Actions**.

The workflow in `.github/workflows/deploy.yml` publishes the repo root on every
push to `main`. No build step, so nothing to configure.

### 3. Point the domain

`CNAME` already contains `photonspear.space`. Add these records at your DNS
provider:

| Type | Name | Value |
|---|---|---|
| A | `@` | `185.199.108.153` |
| A | `@` | `185.199.109.153` |
| A | `@` | `185.199.110.153` |
| A | `@` | `185.199.111.153` |
| CNAME | `www` | `<your-username>.github.io` |

All four A records are needed — they're GitHub's redundant edge servers.

Then in **Settings → Pages**, enter `photonspear.space` as the custom domain and
wait for the TLS certificate to provision (usually minutes, occasionally up to
an hour). Once it's issued, tick **Enforce HTTPS**.

DNS propagation can take up to 24 hours. `dig photonspear.space +short` will
tell you when the A records are live.

### Deploying somewhere else instead?

The site is plain static files, so any host works — Netlify, Cloudflare Pages,
S3, or a plain nginx directory. Just serve the repo root. Delete `CNAME` if you
aren't using GitHub Pages, since other hosts may misread it.

## Notes

- **The contact link is a `mailto:`.** A static site has no backend, so there's
  no form. If you want one, a hosted service (Formspree, Basin, Tally) drops in
  where the anchor is in the Contact section.
- **Accessibility.** Inertial scrolling, reveal animations, and the scroll cue
  all switch off under `prefers-reduced-motion: reduce`. There's a skip link, and
  focus rings use the accent color. If you change the reveal logic, keep the
  `.js`-scoped CSS pattern — it's what stops content from being invisible if the
  script fails.
- **Update the pillar `alt` text** once you know what each photograph shows.
