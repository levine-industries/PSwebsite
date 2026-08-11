/* ==========================================================================
   PHOTON SPEAR — behaviour
   --------------------------------------------------------------------------
   Three jobs: inertial scrolling, scroll-triggered reveals, and nav state.
   Everything here is progressive enhancement — with JS disabled the page is
   fully readable and navigable, and the reveal styles never apply because
   they are scoped behind the .js class this file adds.
   ========================================================================== */

(function () {
  "use strict";

  var root = document.documentElement;
  var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)");

  /* Gate the reveal CSS on JS being present, so content is never left
     invisible if this script fails to load or throws. */
  root.classList.add("js");

  /* ----------------------------------------------------------------------
     Inertial scrolling
     Lenis gives the weighted, slightly-lagging scroll feel of the reference
     site. It is opt-out: anyone who has asked for reduced motion gets native
     scrolling, since hijacking the scroll wheel without an escape hatch is a
     genuine accessibility problem.
     ---------------------------------------------------------------------- */
  var lenis = null;

  function startLenis() {
    if (lenis || reduceMotion.matches || typeof window.Lenis !== "function") {
      return;
    }

    lenis = new window.Lenis({
      duration: 1.1,
      easing: function (t) {
        // expo-out: fast departure, long settle
        return Math.min(1, 1.001 - Math.pow(2, -10 * t));
      },
      smoothWheel: true,
      // Touch devices already have native momentum; overriding it feels wrong.
      smoothTouch: false
    });

    function raf(time) {
      lenis.raf(time);
      requestAnimationFrame(raf);
    }
    requestAnimationFrame(raf);
  }

  function stopLenis() {
    if (!lenis) return;
    lenis.destroy();
    lenis = null;
  }

  startLenis();

  /* React if the preference changes mid-session */
  reduceMotion.addEventListener("change", function () {
    if (reduceMotion.matches) {
      stopLenis();
      root.style.scrollBehavior = "auto";
    } else {
      startLenis();
    }
  });

  /* ----------------------------------------------------------------------
     Anchor navigation
     Lenis owns the scroll position, so anchors must be routed through it —
     otherwise the browser jumps and Lenis fights it back.
     ---------------------------------------------------------------------- */
  document.addEventListener("click", function (event) {
    var link = event.target.closest('a[href^="#"]');
    if (!link) return;

    var hash = link.getAttribute("href");
    if (!hash || hash === "#") return;

    var target = document.querySelector(hash);
    if (!target) return;

    event.preventDefault();

    if (lenis) {
      lenis.scrollTo(target, { offset: 0, duration: 1.2 });
    } else {
      target.scrollIntoView({
        behavior: reduceMotion.matches ? "auto" : "smooth"
      });
    }

    /* Keep the URL and focus in sync so the jump is real for keyboard and
       screen-reader users, not just visual. */
    history.replaceState(null, "", hash);
    target.setAttribute("tabindex", "-1");
    target.focus({ preventScroll: true });
  });

  /* ----------------------------------------------------------------------
     Scroll reveals
     ---------------------------------------------------------------------- */
  var revealables = document.querySelectorAll(".reveal");

  if (!("IntersectionObserver" in window) || reduceMotion.matches) {
    /* No observer support, or motion is unwelcome: show everything at once. */
    revealables.forEach(function (el) {
      el.classList.add("is-in");
    });
  } else {
    var observer = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (!entry.isIntersecting) return;
          entry.target.classList.add("is-in");
          /* One-shot: elements do not re-hide on scroll back up. */
          observer.unobserve(entry.target);
        });
      },
      {
        /* Trigger a little before the element is fully on screen, and ignore
           the bottom sliver of the viewport so things do not animate in
           already-visible. */
        rootMargin: "0px 0px -12% 0px",
        threshold: 0.1
      }
    );

    revealables.forEach(function (el) {
      observer.observe(el);
    });

    /* Anything already in view on load (the hero) should not wait for a
       scroll event to appear. */
    requestAnimationFrame(function () {
      revealables.forEach(function (el) {
        var box = el.getBoundingClientRect();
        if (box.top < window.innerHeight) {
          el.classList.add("is-in");
          observer.unobserve(el);
        }
      });
    });
  }

  /* ----------------------------------------------------------------------
     Nav state — transparent over the hero, solid once scrolled past it
     ---------------------------------------------------------------------- */
  var nav = document.getElementById("nav");

  if (nav) {
    var scrolled = false;

    var updateNav = function () {
      var next = window.scrollY > 24;
      if (next === scrolled) return; // avoid touching the DOM every frame
      scrolled = next;
      nav.classList.toggle("is-scrolled", scrolled);
    };

    updateNav();
    window.addEventListener("scroll", updateNav, { passive: true });
  }

  /* ----------------------------------------------------------------------
     Missing images
     A failed <img> renders the browser's broken-image glyph, which reads as a
     bug. Flagging the wrapper lets CSS hide the image and show a deliberate
     dark panel instead. This matters twice: before real photography is added,
     and later if a filename is ever mistyped in production.
     ---------------------------------------------------------------------- */
  document.querySelectorAll(".media img").forEach(function (img) {
    function markEmpty() {
      var wrapper = img.closest(".media");
      if (wrapper) wrapper.classList.add("media--empty");
    }

    /* A load may already have failed before this script ran — a complete image
       with zero intrinsic width is the reliable signal for that. */
    if (img.complete && img.naturalWidth === 0) {
      markEmpty();
    }

    img.addEventListener("error", markEmpty);
  });

  /* ----------------------------------------------------------------------
     Footer year — so the copyright never goes stale
     ---------------------------------------------------------------------- */
  var year = document.getElementById("year");
  if (year) {
    year.textContent = String(new Date().getFullYear());
  }
})();
