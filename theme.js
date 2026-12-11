/* ==========================================================================
   RK s VILLA — PREMIUM UX ENGINE (theme.js)
   Features:
     1. Scroll-Triggered Section Animations (IntersectionObserver)
     2. Smooth Page Transition Animations (fade-out/fade-in)
     3. Gold Progress Bar on Header
   ========================================================================== */

(function () {
  "use strict";

  /* FEATURE 1: SCROLL ANIMATIONS */
  function initScrollAnimations() {
    var selectors = [
      ".amenity-item", ".floor-card", ".exp-card", ".rate-card",
      ".guide-card", ".gallery-item", ".contact-method", ".value-item",
      ".highlight-card", ".feature-row", ".info-row", ".stat-item",
      ".beach-feature-banner", ".section-header", ".form-section", ".map-section"
    ];

    var elements = document.querySelectorAll(selectors.join(", "));
    if (!elements.length) return;

    var parentGroups = new Map();
    elements.forEach(function(el) {
      el.classList.add("scroll-reveal");
      var key = el.parentElement || document.body;
      if (!parentGroups.has(key)) parentGroups.set(key, []);
      parentGroups.get(key).push(el);
    });

    parentGroups.forEach(function(children) {
      children.forEach(function(el, i) {
        el.style.transitionDelay = (i * 65) + "ms";
      });
    });

    if (!("IntersectionObserver" in window)) {
      elements.forEach(function(el) { el.classList.add("scroll-revealed"); });
      return;
    }

    var observer = new IntersectionObserver(function(entries) {
      entries.forEach(function(entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add("scroll-revealed");
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.07, rootMargin: "0px 0px -50px 0px" });

    elements.forEach(function(el) { observer.observe(el); });
  }

  /* FEATURE 2: PAGE TRANSITIONS */
  function initPageTransitions() {
    document.documentElement.classList.add("page-loading");
    window.addEventListener("load", function() {
      requestAnimationFrame(function() {
        document.documentElement.classList.remove("page-loading");
        document.documentElement.classList.add("page-loaded");
      });
    });

    document.addEventListener("click", function(e) {
      var link = e.target.closest("a[href]");
      if (!link) return;
      var href = link.getAttribute("href");
      if (!href) return;
      if (href.startsWith("http") || href.startsWith("//") || href.startsWith("#") ||
          href.startsWith("mailto:") || href.startsWith("tel:") ||
          link.hasAttribute("download") || link.getAttribute("target") === "_blank") return;

      e.preventDefault();
      document.documentElement.classList.remove("page-loaded");
      document.documentElement.classList.add("page-loading");
      setTimeout(function() { window.location.href = href; }, 300);
    });
  }

  /* FEATURE 3: HEADER GOLD PROGRESS BAR */
  function initHeaderEnhancements() {
    var header = document.getElementById("site-header");
    if (!header) return;

    var bar = document.createElement("div");
    bar.id = "scroll-progress-bar";
    header.appendChild(bar);

    var ticking = false;
    window.addEventListener("scroll", function() {
      if (!ticking) {
        requestAnimationFrame(function() {
          var scrollTop = window.scrollY;
          var docHeight = document.documentElement.scrollHeight - window.innerHeight;
          var pct = docHeight > 0 ? Math.min((scrollTop / docHeight) * 100, 100) : 0;
          bar.style.width = pct + "%";
          ticking = false;
        });
        ticking = true;
      }
    }, { passive: true });
  }

  /* FEATURE 4: STAGGERED MENU DRAWER (Mobile-Optimised Layered Slide & Animated Hamburger) */
  function initStaggeredMenu() {
    var overlay = document.getElementById("mobile-menu-overlay");
    if (!overlay || overlay.dataset.smReady) return;
    overlay.dataset.smReady = "1";

    var mobileBtn = document.getElementById("mobile-menu-btn");
    if (mobileBtn && !mobileBtn.dataset.hmReady) {
      mobileBtn.dataset.hmReady = "1";
      mobileBtn.setAttribute("aria-expanded", "false");
      mobileBtn.innerHTML =
        '<span class="hm-lines" aria-hidden="true">' +
          '<span class="hm-line hm-line-1"></span>' +
          '<span class="hm-line hm-line-2"></span>' +
          '<span class="hm-line hm-line-3"></span>' +
        '</span>';
    }

    // Create 2 staggered underlay layers (Gold -> Warm Espresso Charcoal)
    var prelayers = document.createElement("div");
    prelayers.className = "sm-prelayers";
    prelayers.setAttribute("aria-hidden", "true");
    prelayers.innerHTML =
      '<div class="sm-prelayer sm-prelayer-1"></div>' +
      '<div class="sm-prelayer sm-prelayer-2"></div>';
    if (overlay.parentNode) {
      overlay.parentNode.insertBefore(prelayers, overlay);
    }

    // Wrap nav links for masked staggered slide-up
    var links = overlay.querySelectorAll(".mobile-nav-link");
    links.forEach(function (link, idx) {
      if (link.dataset.smEnhanced) return;
      link.dataset.smEnhanced = "1";
      var labelText = link.textContent.trim();
      link.innerHTML =
        '<span class="sm-item-wrap"><span class="sm-item-label" style="--sm-delay:' + (95 + idx * 40) + 'ms">' + labelText + '</span></span>';
    });

    // Keep prelayers, hamburger icon state & aria-expanded synced with .active
    var syncState = function () {
      var isOpen = overlay.classList.contains("active");
      prelayers.classList.toggle("active", isOpen);
      overlay.setAttribute("aria-hidden", isOpen ? "false" : "true");
      if (mobileBtn) {
        mobileBtn.classList.toggle("is-open", isOpen);
        mobileBtn.setAttribute("aria-expanded", isOpen ? "true" : "false");
      }
    };

    var observer = new MutationObserver(syncState);
    observer.observe(overlay, { attributes: true, attributeFilter: ["class"] });
    syncState();

    // Mobile swipe-right-to-close gesture
    var touchStartX = 0;
    var touchStartY = 0;
    overlay.addEventListener("touchstart", function (e) {
      if (!e.touches || !e.touches.length) return;
      touchStartX = e.touches[0].clientX;
      touchStartY = e.touches[0].clientY;
    }, { passive: true });
    overlay.addEventListener("touchend", function (e) {
      if (!overlay.classList.contains("active") || !e.changedTouches || !e.changedTouches.length) return;
      var dx = e.changedTouches[0].clientX - touchStartX;
      var dy = Math.abs(e.changedTouches[0].clientY - touchStartY);
      if (dx > 70 && dy < 60) {
        var closeBtn = document.getElementById("close-menu-btn");
        if (closeBtn) closeBtn.click();
      }
    }, { passive: true });

    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape" && overlay.classList.contains("active")) {
        var closeBtn = document.getElementById("close-menu-btn");
        if (closeBtn) closeBtn.click();
      }
    });
  }

  /* FEATURE 5: PILLNAV DESKTOP CAPSULE & RISING FILL */
  function initPillNav() {
    var nav = document.querySelector("#site-header .nav-links");
    if (!nav || nav.dataset.pnReady) return;
    nav.dataset.pnReady = "1";

    var links = nav.querySelectorAll("a");
    links.forEach(function (link) {
      if (link.dataset.pnEnhanced) return;
      link.dataset.pnEnhanced = "1";
      var label = link.textContent.trim();
      link.innerHTML =
        '<span class="pn-fill" aria-hidden="true"></span>' +
        '<span class="pn-face">' + label + '</span>' +
        '<span class="pn-face-alt" aria-hidden="true">' + label + '</span>';
    });

    var measureFills = function () {
      links.forEach(function (link) {
        var w = link.offsetWidth;
        var h = link.offsetHeight;
        if (!w || !h) return;
        var reach = Math.ceil(2 * Math.sqrt(Math.pow(w / 2, 2) + Math.pow(h, 2))) + 4;
        link.style.setProperty("--pn-fill", reach + "px");
      });
    };

    measureFills();
    if ("ResizeObserver" in window) {
      new ResizeObserver(measureFills).observe(nav);
    }
    if (document.fonts && document.fonts.ready) {
      document.fonts.ready.then(measureFills).catch(function () {});
    }

    // Subtle FluidGlass cursor-following specular reflection on the navbar capsule
    nav.addEventListener("pointermove", function (e) {
      var rect = nav.getBoundingClientRect();
      var x = Math.max(0, Math.min(100, ((e.clientX - rect.left) / rect.width) * 100));
      nav.style.setProperty("--fg-x", x.toFixed(1) + "%");
    }, { passive: true });
    nav.addEventListener("pointerleave", function () {
      nav.style.setProperty("--fg-x", "50%");
    });
  }

  function init() {
    initScrollAnimations();
    initPageTransitions();
    initHeaderEnhancements();
  }

  function scheduleInit() {
    initStaggeredMenu();
    initPillNav();
    if ("requestIdleCallback" in window) {
      requestIdleCallback(init, { timeout: 1200 });
    } else {
      setTimeout(init, 50);
    }
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", scheduleInit);
  } else {
    scheduleInit();
  }

})();
