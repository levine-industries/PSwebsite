/* ============================================================================
   PHOTON SPEAR — ALL WRITTEN CONTENT
   ----------------------------------------------------------------------------
   This is the only file you need to edit to change what the site says.
   Every headline, paragraph, label, link, and email address on the page is
   here. There is no markup to work around.

   How to edit
     1. Change any text between the quote marks.
     2. Save.
     3. Reload http://localhost:5173 — the page rebuilds automatically.

   Rules of the file
     - Text is plain text, not HTML. Type real characters: an em dash (—), an
       ampersand (&), a less-than sign (<). They are escaped for you, so none
       of them can break the page.
     - Keep the "straight quotes" that wrap each line, and the trailing commas.
     - Apostrophes are safe: "we don't hedge" works as written.
     - To quote someone inside the text, use curly quotes — “like this”. A
       straight " would end the line early and break the file.
     - To remove an item from a list, delete it from { to }, including its
       trailing comma.
     - If you break something, the page keeps serving the last good version and
       the error appears in the terminal running the server.

   Rules of the prose
     Follow Strunk and White. Four of its rules do most of the work here:
       17. Omit needless words. Every sentence below has been cut to what it
           needs. Resist adding qualifiers back.
       14. Use the active voice. "We build the optics", not "the optics are
           built".
       15. Put statements in positive form. Say what is, not what is not.
       19. Express coordinate ideas in similar form. The three approach items
           are all imperatives; the three capability blurbs are all we-build
           statements. Keep new items parallel to their neighbours.

   Rules of capitalization and punctuation
     - Sentence case everywhere: capitalize the first word and proper nouns
       only. Acronyms stay uppercase (GNC). Kickers are rendered uppercase by
       the stylesheet, so write them in sentence case here too.
     - A full sentence takes a period. A fragment or noun phrase takes none.
       "Talk to us." has a verb; "Violent light" does not.
     - Em dashes close up against the words either side, American style. The
       three section labels are the exception: they use a spaced em dash as a
       separator, not as punctuation.
     - Serial comma throughout: "sensing, tracking, and aiming".

   Current posture: pre-announcement. No performance figures, no program
   names, no customer names, no delivery dates.
   ========================================================================== */

module.exports = {
  /* ------------------------------------------------------------------ brand */
  brand: {
    name: "Photon Spear",
    // Shown in the browser tab and as the social-share title.
    siteTitle: "Photon Spear",
    // Tab description and link previews. This one stands alone with no page
    // around it, so it carries the full "space-based" description.
    description:
      "Photon Spear builds space-based directed-energy systems for national security.",
    // Your live domain, used to build absolute social-share URLs.
    url: "https://photonspear.space/",
    email: "info@photonspear.space",
    location: "United States",
    founded: "Est. 2026",
  },

  /* -------------------------------------------------------------------- nav */
  nav: {
    // Only sections that exist on the page belong here. A link to a section
    // that has been commented out is dropped by build.js with a warning, so
    // uncommenting one below is all it takes to bring its link back.
    // links: [
    //   // { label: "Capabilities", href: "#capabilities" },
    //   // { label: "Approach", href: "#approach" },
    //   { label: "Contact", href: "#contact" },
    // ],
    cta: { label: "Get in touch", href: "#contact" },
  },

  /* ------------------------------------------------------------------- hero */
  hero: {
    // The eyebrow no longer repeats the sentence below it. When all three
    // lines said "directed energy", the phrase stopped carrying weight.
    // eyebrow: "Lasers",
    title: "PhotonSpear",
    sub: "Photon Spear builds directed-energy systems for defense.",
    scrollLabel: "Scroll",
  },

  /* The thesis section was removed. To bring it back, uncomment the object
     below. build.js renders the whole section only when `thesis` is present. */
  // /* --------------------------------------------------------------- thesis */
  // thesis: {
  //   label: "01 — Thesis",
  //   // The largest block of text on the page. One idea, stated positively, with
  //   // the emphatic word last.
  //   heading:
  //     "Without ubiquitous, zero-cost-per-shot interceptors, the days of unchallenged American military dominance are over.",
  //   paragraphs: ["We refuse to accept that."],
  // },

  /* ----------------------------------------------------------- capabilities
     Bands alternating image and text down the page. Add or remove entries and
     the numbering renumbers itself.

       kicker — the short tag next to the number, rendered uppercase
       title  — the heading, a noun phrase, no period
       text   — two or three sentences, no specifications
       image  — filename in assets/img/. These point at generated redacted
                plates. Drop a real photograph in under the same filename and
                it takes over with no other change.
       alt    — what a screen reader announces. Rewrite it if you swap in a
                real photograph.

     The kicker is printed inside the plate image. After changing one, run:
       node build.js && py tools/make-redacted-plates.py
     ------------------------------------------------------------------------ */
  // capabilities: {
  //   pillars: [
  //     {
  //       kicker: "Beam control",
  //       title: "Intensity at range",
  //       text: "We build the optics that keep beams concentrated and lethal at orbital range.",
  //       image: "pillar-01.jpg",
  //       alt: "Redacted technical plate: a wavefront schematic, most detail blacked out",
  //     },
  //     {
  //       kicker: "Fire control",
  //       title: "Integrated fire control and GNC",
  //       text: "Tightly integrated systems that fix, track, target, and engage.",
  //       image: "pillar-02.jpg",
  //       alt: "Redacted technical plate: a tracking reticle and target boxes, most detail blacked out",
  //     },
  //     {
  //       kicker: "Laser source",
  //       title: "Laser sources built for space and operational requirements",
  //       text: "We build laser sources with thermal management and electrical systems optimized for space and mission requirements.",
  //       image: "pillar-04.jpg",
  //       alt: "Redacted technical plate: stacked amplifier modules, most detail blacked out",
  //     },
  //   ],
  // },

  /* The approach section was removed. To bring it back, uncomment the object
     below. build.js renders the whole section only when `approach` is present.

     Three columns. Add a fourth and they redistribute on their own.
     Kickers are imperatives. Keep any new one in that form.
     ------------------------------------------------------------------------ */
  // approach: {
  //   label: "02 — Approach",
  //   heading: "How we build.",
  //   items: [
  //     {
  //       kicker: "Own the hard part",
  //       title: "Vertical where it counts",
  //       text: "We build the subsystems that decide whether the system works. We buy the rest off the shelf. Control of the critical path beats control for its own sake.",
  //     },
  //     {
  //       kicker: "Build to be tested",
  //       title: "If it isn't tested, it's broken.",
  //       text: "Simulation sets direction; hardware settles arguments. We build early, break things on purpose, and let measured results overrule the plan.",
  //     },
  //     {
  //       kicker: "Build to be made",
  //       title: "Manufacturable by design",
  //       text: "A capability you cannot build in quantity is a demonstration, not a deterrent. Cost and producibility are requirements from the first drawing.",
  //     },
  //   ],
  // },

  /* The statement band was removed. To bring it back, uncomment the
     object below. build.js renders the whole band only when
      is present. */
  // /* -------------------------------------------------------------- statement
  // Full-width band with one line over a photograph.
  // ------------------------------------------------------------------------ */
  // statement: {
  // label: "Photon Spear",
  // heading:
  // "We are early, and hiring the people who want the hardest version of this problem.",
  // image: "statement.jpg",
  // },

  /* ---------------------------------------------------------------- contact */
  contact: {
    // Renumber this if you bring earlier sections back: the numbers are read
    // top to bottom by a visitor, not tracked by the build.
    label: "01 — Contact",
    heading: "Talk to us.",
    text: "We say little publicly for now. If you are an engineer, a partner, or a program office, we would rather talk directly.",
  },

  /* ----------------------------------------------------------------- footer
     Link columns. `href` starting with # jumps to a section on this page;
     use "mailto:someone@photonspear.space" for an email link, or a full
     https:// address for an outside link.
     ------------------------------------------------------------------------ */
  footer: {
    columns: [
      {
        title: "Site",
        links: [
          // { label: "Capabilities", href: "#capabilities" },
          // { label: "Approach", href: "#approach" },
          { label: "Contact", href: "#contact" },
        ],
      },
      {
        title: "Contact",
        // NOTE: this is wes@, while the main contact link above uses info@.
        // Left as you had it -- changing it changes which inbox gets mail.
        links: [
          { label: "info@photonspear.space", href: "mailto:info@photonspear.space" },
        ],
      },
      {
        title: "Location",
        // No href means plain text rather than a link.
        links: [{ label: "United States" }],
      },
    ],
    rights: "All rights reserved",
  },
};
