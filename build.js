/**
 * Renders index.html from content.js + template.html.
 *
 *   node build.js
 *
 * Run directly, or let `node serve.js` do it for you — the dev server
 * rebuilds automatically whenever content.js or template.html is newer than
 * index.html, so the edit-and-reload loop needs no extra command.
 *
 * Why generate rather than edit HTML directly: it keeps every piece of copy in
 * one file (content.js) while still shipping plain static HTML. Search engines
 * and social-link scrapers see real text, which they would not if the page
 * were populated by JavaScript at runtime.
 */

"use strict";

const fs = require("node:fs");
const path = require("node:path");

const ROOT = __dirname;
const content = require("./content.js");

/* Everything from content.js is treated as plain text. Escaping here is what
   lets the copy contain &, <, or quotes without the author thinking about it. */
function esc(value) {
  return String(value == null ? "" : value)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

/* Two-digit section numbers: 01, 02 ... */
function pad(n) {
  return String(n).padStart(2, "0");
}

const c = content;

/* Warn about missing copy rather than silently rendering an empty heading.
   esc() turns undefined into "", which keeps the build alive but produces a
   blank <h4> that is easy to miss when scrolling past. Warnings, not errors:
   a half-finished content.js should still render so you can see your work. */
const warnings = [];

/* A whole section may be absent — commented out in content.js while you work
   on it. That should remove the section from the page, not crash the build,
   so every section is read through a default here and rendered conditionally
   further down. */
const pillars = (c.capabilities && c.capabilities.pillars) || [];
if (!c.capabilities) {
  warnings.push("capabilities section is absent — omitted from the page");
}

pillars.forEach((p, i) => {
  ["kicker", "title", "text", "image", "alt"].forEach((field) => {
    if (!p[field] || !String(p[field]).trim()) {
      warnings.push(`capabilities.pillars[${i}] is missing "${field}"`);
    }
  });
});

const approachItemList = (c.approach && c.approach.items) || [];
if (!c.approach) {
  warnings.push("approach section is absent — omitted from the page");
}

approachItemList.forEach((item, i) => {
  ["kicker", "title", "text"].forEach((field) => {
    if (!item[field] || !String(item[field]).trim()) {
      warnings.push(`approach.items[${i}] is missing "${field}"`);
    }
  });
});

if (!c.thesis) {
  warnings.push("thesis section is absent — omitted from the page");
}

[
  ["brand.name", c.brand.name],
  ["hero.title", c.hero.title],
  ["thesis.heading", c.thesis && c.thesis.heading],
  ["contact.heading", c.contact.heading],
].forEach(([name, value]) => {
  /* A section that is absent altogether is reported once, above. Only complain
     about an empty field when the section around it exists. */
  if (name === "thesis.heading" && !c.thesis) return;
  if (!value || !String(value).trim()) warnings.push(`${name} is empty`);
});

/* Sections that will actually exist in the finished page. Anything else linked
   with a #anchor would scroll nowhere, so those links are dropped rather than
   shipped broken. */
const sectionIds = new Set(["top", "main", "contact"]);
if (c.thesis) sectionIds.add("thesis");
if (pillars.length) sectionIds.add("capabilities");
if (approachItemList.length) sectionIds.add("approach");

function linkTargetExists(href) {
  if (!href || !href.startsWith("#")) return true; // mailto:, https:, etc.
  return sectionIds.has(href.slice(1));
}

function keepLink(link, where) {
  if (linkTargetExists(link.href)) return true;
  warnings.push(
    `${where} links to ${link.href}, which no longer exists — link dropped`
  );
  return false;
}

/* -------------------------------------------------------- section stepping
   Each section ends with a control that advances to the next one. The order is
   derived from which sections actually exist, so turning one off in content.js
   re-points the control before it rather than leaving a dead link. The last
   section returns to the top instead. */
const sectionOrder = [];
if (c.thesis) sectionOrder.push("thesis");
if (pillars.length) sectionOrder.push("capabilities");
if (approachItemList.length) sectionOrder.push("approach");
if (c.statement) sectionOrder.push("statement");
sectionOrder.push("contact");

if (c.statement) sectionIds.add("statement");

/* Reuse the labels already written in content.js ("01 — Thesis" -> "Thesis")
   so these controls stay in step with the section headings for free. */
function sectionTitle(id) {
  const afterDash = (label) => {
    if (!label) return null;
    const parts = String(label).split("—");
    return parts[parts.length - 1].trim() || null;
  };
  switch (id) {
    case "thesis":
      return afterDash(c.thesis && c.thesis.label) || "Thesis";
    case "capabilities": {
      const navEntry = ((c.nav && c.nav.links) || []).find(
        (l) => l.href === "#capabilities"
      );
      return (navEntry && navEntry.label) || "Capabilities";
    }
    case "statement":
      return c.brand.name;
    case "approach":
      return afterDash(c.approach && c.approach.label) || "Approach";
    case "contact":
      return afterDash(c.contact.label) || "Contact";
    default:
      return id;
  }
}

const ARROW_DOWN = 'M6 1 V11 M2 7 L6 11 L10 7';
const ARROW_UP = 'M6 11 V1 M2 5 L6 1 L10 5';

function stepControl(href, label, arrow, aria, indent) {
  const p = " ".repeat(indent);
  return `${p}<div class="section-next-wrap">
${p}  <a class="section-next" href="${href}" aria-label="${esc(aria)}">
${p}    <span class="label">${esc(label)}</span>
${p}    <span class="section-next__icon">
${p}      <svg viewBox="0 0 12 12" fill="none" aria-hidden="true">
${p}        <path d="${arrow}" stroke="currentColor" stroke-width="1.5" />
${p}      </svg>
${p}    </span>
${p}  </a>
${p}</div>`;
}

function nextControl(fromId, indent = 6) {
  const next = sectionOrder[sectionOrder.indexOf(fromId) + 1];
  if (next) {
    const title = sectionTitle(next);
    return stepControl(`#${next}`, title, ARROW_DOWN, `Next section: ${title}`, indent);
  }
  return stepControl("#top", "Back to top", ARROW_UP, "Back to top", indent);
}

/* --------------------------------------------------------------- nav links
   The centre group of the header. Optional, like the sections: comment out
   `nav.links` in content.js and the whole <nav> goes with it, rather than
   leaving an empty element between the brand and the CTA. The brand still sits
   left and the CTA still sits right — those are separate flex children. */
const navLinkList = (c.nav && c.nav.links) || [];
if (!c.nav || !c.nav.links) {
  warnings.push("nav.links is absent — header centre links omitted");
}

const navLinkAnchors = navLinkList
  .filter((l) => keepLink(l, "nav"))
  .map(
    (l) =>
      `    <a class="nav__link" href="${esc(l.href)}">${esc(l.label)}</a>`
  )
  .join("\n");

const navLinks = navLinkAnchors
  ? `  <nav class="nav__links" aria-label="Sections">
${navLinkAnchors}
  </nav>`
  : "";

/* ------------------------------------------------------------ hero eyebrow
   Also optional. An empty <p> would still carry the label's margin, so the
   headline would sit where it does now with a gap above it and nothing in the
   gap. Omitting the element closes it up. */
const heroEyebrow =
  c.hero.eyebrow && String(c.hero.eyebrow).trim()
    ? `        <p class="label label--accent hero__eyebrow reveal">${esc(
        c.hero.eyebrow
      )}</p>`
    : "";

if (!heroEyebrow) {
  warnings.push("hero.eyebrow is absent — omitted from the page");
}

/* ---------------------------------------------------------------- thesis
   Optional. Absent from content.js means absent from the page, wrapper and
   all, exactly like capabilities and statement. */
const thesisParagraphs = ((c.thesis && c.thesis.paragraphs) || [])
  .map(
    (text, i) =>
      `        <p class="reveal" data-delay="${i + 1}">${esc(text)}</p>`
  )
  .join("\n\n");

const thesisSection = c.thesis
  ? `  <section class="section wrap" id="thesis">
    <div class="grid">
      <p class="label thesis__label reveal">${esc(c.thesis.label)}</p>

      <div class="thesis__body">
        <h3 class="reveal">${esc(c.thesis.heading)}</h3>
${thesisParagraphs}
      </div>
    </div>

${nextControl("thesis")}
  </section>`
  : "";

/* ------------------------------------------------------------------ pillars
   Numbering is derived from position, so adding or removing a capability in
   content.js renumbers the rest automatically. */
const pillarBlocks = pillars
  .map(
    (p, i) => `      <article class="pillar">
        <div class="pillar__media media reveal">
          <img
            src="assets/img/${esc(p.image)}"
            alt="${esc(p.alt)}"
            loading="lazy"
            decoding="async"
          />
        </div>
        <div class="pillar__body">
          <p class="label label--index pillar__index reveal">
            <span class="num">${pad(i + 1)}</span>
            <span class="sep">/</span>
            <span>${esc(p.kicker)}</span>
          </p>
          <h4 class="pillar__title reveal" data-delay="1">${esc(p.title)}</h4>
          <p class="pillar__text reveal" data-delay="2">${esc(p.text)}</p>
        </div>
      </article>`
  )
  .join("\n\n");

/* No capabilities means no section at all, wrapper included. */
const capabilitiesSection = pillars.length
  ? `  <section class="pillars" id="capabilities">
    <div class="wrap">
${pillarBlocks}

${nextControl("capabilities")}
    </div>
  </section>`
  : "";

/* --------------------------------------------------------------- statement
   Optional band. Absent from content.js means absent from the page. */
const statementSection = c.statement
  ? `  <section class="statement" id="statement">
    <div class="statement__media media">
      <img
        src="assets/img/${esc(c.statement.image)}"
        alt=""
        aria-hidden="true"
        loading="lazy"
        decoding="async"
      />
    </div>
    <div class="statement__inner">
      <p class="label label--accent reveal">${esc(c.statement.label)}</p>
      <h2 class="reveal" data-delay="1">${esc(c.statement.heading)}</h2>

${nextControl("statement", 6)}
    </div>
  </section>`
  : "";

if (!c.statement) {
  warnings.push("statement section is absent — omitted from the page");
}

/* ----------------------------------------------------------- approach items */
const approachItems = approachItemList
  .map(
    (item, i) => `        <div class="approach__item reveal"${
      i > 0 ? ` data-delay="${i}"` : ""
    }>
          <p class="label label--accent">${esc(item.kicker)}</p>
          <h5>${esc(item.title)}</h5>
          <p>${esc(item.text)}</p>
        </div>`
  )
  .join("\n\n");

/* No approach items means no section at all, wrapper included. */
const approachSection = approachItemList.length
  ? `  <section class="section wrap" id="approach">
    <div class="grid">
      <div class="approach__head">
        <p class="label reveal">${esc(c.approach.label)}</p>
        <h2 class="approach__title reveal" data-delay="1">${esc(
          c.approach.heading
        )}</h2>
      </div>

      <div class="approach__list">
${approachItems}
      </div>
    </div>

${nextControl("approach")}
  </section>`
  : "";

/* ---------------------------------------------------------- footer columns
   A link without an href renders as plain text rather than an anchor. */
const footerColumns = c.footer.columns
  .map((col) => {
    const items = col.links
      .filter((l) => keepLink(l, `footer "${col.title}"`))
      .map((l) =>
        l.href
          ? `          <li><a href="${esc(l.href)}">${esc(l.label)}</a></li>`
          : `          <li><span>${esc(l.label)}</span></li>`
      )
      .join("\n");

    return `      <div class="footer__col">
        <p class="label">${esc(col.title)}</p>
        <ul>
${items}
        </ul>
      </div>`;
  })
  .join("\n\n");

/* ------------------------------------------------------------ substitutions */
const values = {
  SITE_TITLE: esc(c.brand.siteTitle),
  BRAND_NAME: esc(c.brand.name),
  DESCRIPTION: esc(c.brand.description),
  URL: esc(c.brand.url),
  EMAIL: esc(c.brand.email),
  FOUNDED: esc(c.brand.founded),
  YEAR: String(new Date().getFullYear()),

  CTA_LABEL: esc(c.nav.cta.label),
  CTA_HREF: esc(c.nav.cta.href),
  NAV_LINKS: navLinks,

  HERO_EYEBROW: heroEyebrow,
  HERO_TITLE: esc(c.hero.title),
  HERO_SUB: esc(c.hero.sub),
  HERO_SCROLL: esc(c.hero.scrollLabel),
  /* Points at whatever section actually comes first, so turning one off in
     content.js never leaves the hero scrolling to a dead anchor. */
  HERO_SCROLL_HREF: `#${sectionOrder[0]}`,

  THESIS_SECTION: thesisSection,
  CAPABILITIES_SECTION: capabilitiesSection,
  APPROACH_SECTION: approachSection,
  STATEMENT_SECTION: statementSection,

  CONTACT_NEXT: nextControl("contact"),

  CONTACT_LABEL: esc(c.contact.label),
  CONTACT_HEADING: esc(c.contact.heading),
  CONTACT_TEXT: esc(c.contact.text),

  FOOTER_COLUMNS: footerColumns,
  RIGHTS: esc(c.footer.rights),
};

let html = fs.readFileSync(path.join(ROOT, "template.html"), "utf8");

html = html.replace(/\{\{([A-Z_]+)\}\}/g, (match, key) => {
  if (!(key in values)) {
    throw new Error(
      `template.html uses {{${key}}}, which build.js does not provide.`
    );
  }
  return values[key];
});

/* An optional section that is switched off renders as an empty string, leaving
   the blank line that surrounded its token behind. Collapse those runs so the
   generated file stays as readable as the template it came from. */
html = html.replace(/\n{3,}/g, "\n\n");

/* Fail loudly rather than shipping a page with a literal {{TOKEN}} in it. */
const leftover = html.match(/\{\{[A-Z_]+\}\}/g);
if (leftover) {
  throw new Error(`Unfilled placeholders: ${leftover.join(", ")}`);
}

const banner = `<!-- GENERATED FILE — do not edit.
     Written by build.js from content.js + template.html.
     Edit content.js to change what this page says, then reload. -->
`;

fs.writeFileSync(path.join(ROOT, "index.html"), banner + html);

/* Manifest for tools/make-redacted-plates.py.
   The redacted plates carry their capability's kicker as text baked into the
   image, so renaming a capability here would otherwise leave the picture
   captioned with the old name. Emitting the mapping means the generator always
   reads the current content instead of a hardcoded copy of it. */
fs.writeFileSync(
  path.join(ROOT, "tools", "plates.json"),
  JSON.stringify(
    pillars.map((p, i) => ({
      n: pad(i + 1),
      kicker: p.kicker,
      image: p.image,
    })),
    null,
    2
  ) + "\n"
);

const words = [
  c.hero.title,
  c.hero.sub,
  c.thesis ? c.thesis.heading : "",
  ...((c.thesis && c.thesis.paragraphs) || []),
  ...pillars.map((p) => p.text),
  ...approachItemList.map((a) => a.text),
  c.statement ? c.statement.heading : "",
  c.contact.text,
]
  .join(" ")
  .split(/\s+/).length;

console.log(
  `  built index.html — ${sectionOrder.length + 1} sections, ` +
    `${pillars.length} capabilities, ` +
    `${approachItemList.length} approach items, ~${words} words of copy`
);

if (warnings.length) {
  console.log(`\n  ${warnings.length} note(s) about content.js:`);
  warnings.forEach((w) => console.log(`    - ${w}`));
  console.log("");
}
