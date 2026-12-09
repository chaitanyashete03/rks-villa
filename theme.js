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

  /* FEATURE 4: STAGGERED MENU DRAWER (Vanilla GSAP-style Transition) */
  function initStaggeredMenu() {
    var overlay = document.getElementById("mobile-menu-overlay");
    if (!overlay || overlay.dataset.smReady) return;
    overlay.dataset.smReady = "1";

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
        '<span class="sm-item-wrap"><span class="sm-item-label" style="--sm-delay:' + (110 + idx * 35) + 'ms">' + labelText + '</span></span>';
    });

    // Keep prelayers & Escape key synced with existing .active toggle on all pages
    var syncState = function () {
      var isOpen = overlay.classList.contains("active");
      prelayers.classList.toggle("active", isOpen);
      overlay.setAttribute("aria-hidden", isOpen ? "false" : "true");
    };

    var observer = new MutationObserver(syncState);
    observer.observe(overlay, { attributes: true, attributeFilter: ["class"] });
    syncState();

    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape" && overlay.classList.contains("active")) {
        var closeBtn = document.getElementById("close-menu-btn");
        if (closeBtn) closeBtn.click();
      }
    });
  }

  function init() {
    initScrollAnimations();
    initPageTransitions();
    initHeaderEnhancements();
  }

  function scheduleInit() {
    initStaggeredMenu();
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
