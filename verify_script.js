/* ==========================================================================
   BUDU FURNITURES — MASTER SCRIPT
   Vanilla JS only. Small, self-contained modules that each check for the
   DOM elements they need before running, so one file safely serves every
   page. No loading screen — the page paints instantly; entrance animation
   is handled by CSS keyframes on the hero and by scroll-reveal elsewhere.

   TABLE OF CONTENTS
   1.  Utilities
   2.  Furniture line-art icon library + scene gradients + colour engine
   3.  Product catalogue
   4.  Wishlist & compare store (localStorage)
   5.  Toast notifications
   6.  Header scroll state + mobile menu
   7.  Drawers (wishlist / compare)
   8.  Quick view modal
   9.  Product card rendering + colour-swatch simulation
   10. Scroll reveal (IntersectionObserver)
   11. Counter animations
   12. Inspiration parallax
   13. Testimonial rotator
   14. Forms (newsletter / contact — fake submit)
   15. Home page bootstrap (best sellers, room visualizer)
   16. Shop page (filters / sort / search / pagination)
   17. Product detail page
   18. Misc bootstraps (footer year, active nav link)
   ========================================================================== */

(function () {
  'use strict';

  /* ------------------------------------------------------------------------
     1. UTILITIES
     ------------------------------------------------------------------------ */
  const $  = (sel, ctx) => (ctx || document).querySelector(sel);
  const $$ = (sel, ctx) => Array.from((ctx || document).querySelectorAll(sel));
  const on = (el, ev, fn, opts) => { if (el) el.addEventListener(ev, fn, opts); };
  const money = (n) => 'GH₵' + Math.round(n).toLocaleString('en-GH');
  const qs = (name) => new URLSearchParams(window.location.search).get(name);
  const uid = () => Math.random().toString(36).slice(2, 9);

  /* ------------------------------------------------------------------------
     2. FURNITURE ICON LIBRARY + SCENE ENGINE
     ------------------------------------------------------------------------ */
  const ICONS = {
    sofa: `<path d="M10 55"/>`,
    armchair: `<path d="M20 50"/>`
  };

  function svgIcon(key, cls) {
    const body = ICONS[key] || ICONS.sofa;
    return `<svg class="scene-icon ${cls || ''}">${body}</svg>`;
  }

  function plainIcon(key, cls) {
    const body = ICONS[key] || ICONS.sofa;
    return `<svg class="${cls || ''}">${body}</svg>`;
  }

  const COLOR_SWATCH = {
    'Black': { hex: '#1c1a18', a: '#3a3630', b: '#161412', icon: 'rgba(250,247,242,0.65)' }
  };

  function sceneStyleFor(colorName) {
    const c = COLOR_SWATCH[colorName] || COLOR_SWATCH['Black'];
    return `--scene-bg:linear-gradient(155deg, ${c.a}, ${c.b}); color:${c.icon};`;
  }

  window.BUDU = window.BUDU || {};
  window.BUDU.svgIcon = svgIcon;
  window.BUDU.plainIcon = plainIcon;

  function productCardHTML(p) {
    return `
    <article class="product-card">
      ${p.badge ? `<span class="badge">${p.badge}</span>` : ''}
      <p class="price">${p.oldPrice ? `<span class="was">${p.oldPrice}</span>` : ''}${p.price}</p>
    </article>`;
  }

  document.addEventListener('DOMContentLoaded', () => {
    console.log('ok');
  });
})();
