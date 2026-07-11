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
     Every product "photograph" on this site is an original gradient scene
     with a centred line-art icon — deliberate editorial art direction
     rather than stock photography, so nothing is hot-linked and nothing
     can ever render as a broken image. Colour swatches simulate a real
     finish/material change by recomputing the gradient and icon tone.
     ------------------------------------------------------------------------ */
  const ICONS = {
    sofa: `<path d="M10 55 Q10 45 20 45 L80 45 Q90 45 90 55 L90 75 L82 75 L82 68 L18 68 L18 75 L10 75 Z"/>
           <path d="M18 45 L18 30 Q18 25 24 25 L76 25 Q82 25 82 30 L82 45"/>
           <line x1="18" y1="75" x2="18" y2="83"/><line x1="82" y1="75" x2="82" y2="83"/>`,
    armchair: `<path d="M20 50 Q20 40 28 40 L72 40 Q80 40 80 50 L80 72 L70 72 L70 62 L30 62 L30 72 L20 72 Z"/>
           <path d="M28 40 L28 24 Q28 20 33 20 L67 20 Q72 20 72 24 L72 40"/>
           <path d="M20 50 L14 50 Q10 50 10 54 L10 66 Q10 70 14 70 L20 70"/>
           <path d="M80 50 L86 50 Q90 50 90 54 L90 66 Q90 70 86 70 L80 70"/>`,
    diningTable: `<rect x="15" y="35" width="70" height="8" rx="3"/>
           <line x1="22" y1="43" x2="18" y2="80"/><line x1="78" y1="43" x2="82" y2="80"/>
           <line x1="30" y1="43" x2="27" y2="78"/><line x1="70" y1="43" x2="73" y2="78"/>`,
    bed: `<rect x="10" y="28" width="80" height="14" rx="3"/>
           <rect x="10" y="45" width="80" height="30" rx="6"/>
           <rect x="18" y="40" width="20" height="10" rx="4"/><rect x="42" y="40" width="20" height="10" rx="4"/>
           <line x1="15" y1="75" x2="15" y2="85"/><line x1="85" y1="75" x2="85" y2="85"/>`,
    bookshelf: `<rect x="15" y="15" width="70" height="70" rx="4"/>
           <line x1="15" y1="38" x2="85" y2="38"/><line x1="15" y1="61" x2="85" y2="61"/>
           <line x1="50" y1="15" x2="50" y2="85"/>`,
    pendant: `<line x1="50" y1="8" x2="50" y2="35"/>
           <path d="M28 35 Q28 58 50 58 Q72 58 72 35 Z"/>`,
    coffeeTable: `<rect x="15" y="45" width="70" height="8" rx="3"/>
           <line x1="22" y1="53" x2="20" y2="75"/><line x1="78" y1="53" x2="80" y2="75"/>
           <line x1="35" y1="53" x2="34" y2="72"/><line x1="65" y1="53" x2="66" y2="72"/>`,
    lounger: `<path d="M10 60 L30 40 L85 40 Q90 40 90 45 L90 55 Q90 60 85 60 L15 60 Q10 60 10 65 Z"/>
           <line x1="20" y1="65" x2="20" y2="78"/><line x1="80" y1="60" x2="80" y2="78"/>`,
    kidsChair: `<path d="M32 50 L32 25 Q32 20 38 20 L62 20 Q68 20 68 25 L68 50"/>
           <rect x="30" y="50" width="40" height="7" rx="2"/>
           <line x1="35" y1="57" x2="35" y2="78"/><line x1="65" y1="57" x2="65" y2="78"/>`,
    wardrobe: `<rect x="20" y="10" width="60" height="80" rx="4"/>
           <line x1="50" y1="10" x2="50" y2="90"/>
           <line x1="43" y1="45" x2="43" y2="55"/><line x1="57" y1="45" x2="57" y2="55"/>`,
    sideboard: `<rect x="10" y="35" width="80" height="35" rx="5"/>
           <line x1="10" y1="52" x2="90" y2="52"/>
           <line x1="35" y1="35" x2="35" y2="70"/><line x1="65" y1="35" x2="65" y2="70"/>
           <line x1="15" y1="70" x2="15" y2="80"/><line x1="85" y1="70" x2="85" y2="80"/>`,
    diningChair: `<path d="M30 45 L30 20 Q30 16 34 16 L66 16 Q70 16 70 20 L70 45"/>
           <rect x="28" y="45" width="44" height="8" rx="3"/>
           <line x1="32" y1="53" x2="30" y2="80"/><line x1="68" y1="53" x2="70" y2="80"/>`,
    barStool: `<ellipse cx="50" cy="32" rx="24" ry="7"/>
           <line x1="34" y1="38" x2="29" y2="80"/><line x1="66" y1="38" x2="71" y2="80"/>
           <line x1="31" y1="60" x2="69" y2="60"/>`,
    ottoman: `<rect x="20" y="35" width="60" height="35" rx="12"/>
           <line x1="28" y1="70" x2="28" y2="82"/><line x1="72" y1="70" x2="72" y2="82"/>`,
    desk: `<rect x="10" y="35" width="80" height="7" rx="2"/>
           <rect x="15" y="42" width="20" height="35"/>
           <line x1="80" y1="42" x2="80" y2="77"/>`,
    console: `<rect x="15" y="40" width="70" height="6" rx="2"/>
           <line x1="20" y1="46" x2="20" y2="78"/><line x1="80" y1="46" x2="80" y2="78"/>
           <line x1="35" y1="46" x2="35" y2="70"/><line x1="65" y1="46" x2="65" y2="70"/>`
  };

  function svgIcon(key, cls) {
    const body = ICONS[key] || ICONS.sofa;
    return `<svg class="scene-icon ${cls || ''}" viewBox="0 0 100 100" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${body}</svg>`;
  }

  // Plain (non-absolutely-positioned) variant for use outside a .scene
  // context — category tiles, footer glyphs, and similar inline usage.
  function plainIcon(key, cls) {
    const body = ICONS[key] || ICONS.sofa;
    return `<svg class="${cls || ''}" viewBox="0 0 100 100" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${body}</svg>`;
  }

  // Colour swatches: hex for the little dot UI, plus the two-stop gradient
  // and icon tone used to simulate that finish on the scene art.
  const COLOR_SWATCH = {
    'Black':        { hex: '#1c1a18', a: '#3a3630', b: '#161412', icon: 'rgba(250,247,242,0.65)' },
    'White':        { hex: '#f5f2ec', a: '#faf8f4', b: '#e6dfd0', icon: 'rgba(54,42,34,0.4)' },
    'Walnut':       { hex: '#5b4230', a: '#8a6a4a', b: '#43301f', icon: 'rgba(54,42,34,0.55)' },
    'Oak':          { hex: '#c8a878', a: '#e3cba0', b: '#b8956a', icon: 'rgba(54,42,34,0.5)' },
    'Mahogany':     { hex: '#5e2a23', a: '#8a4436', b: '#3a1a14', icon: 'rgba(250,247,242,0.55)' },
    'Ash':          { hex: '#b4b2aa', a: '#d6d3c8', b: '#a19d90', icon: 'rgba(54,42,34,0.5)' },
    'Dark Grey':    { hex: '#3c3c3e', a: '#5c5c5e', b: '#232324', icon: 'rgba(250,247,242,0.6)' },
    'Cream':        { hex: '#eee6d6', a: '#f5efe2', b: '#ddd0b8', icon: 'rgba(54,42,34,0.42)' },
    'Natural Wood': { hex: '#c8aa82', a: '#ddc39c', b: '#b8956a', icon: 'rgba(54,42,34,0.48)' }
  };

  function sceneStyleFor(colorName) {
    const c = COLOR_SWATCH[colorName] || COLOR_SWATCH['Walnut'];
    return `--scene-bg:linear-gradient(155deg, ${c.a}, ${c.b}); color:${c.icon};`;
  }

  window.BUDU = window.BUDU || {};
  window.BUDU.svgIcon = svgIcon;
  window.BUDU.plainIcon = plainIcon;
  window.BUDU.COLOR_SWATCH = COLOR_SWATCH;
  window.BUDU.sceneStyleFor = sceneStyleFor;
  window.BUDU.money = money;

  /* ------------------------------------------------------------------------
     3. PRODUCT CATALOGUE
     ------------------------------------------------------------------------ */
  const PRODUCTS = [
    { id: 1, name: 'Aalto Three-Seater Sofa', category: 'Sofas', room: 'living-room', style: 'modern', collection: 'Studio Modern', price: 3240, badge: 'Bestseller', icon: 'sofa', colors: ['Ash','Walnut','Dark Grey','Cream'], materials: ['Boucle Fabric','Linen Blend','Leather'], dims: { w: 220, d: 95, h: 80 }, rating: 4.9, reviews: 84, tags: ['bestseller','featured'], desc: 'A deep, low-slung three-seater built around a solid beech frame and high-resilience foam. The kind of sofa a room gets designed around.' },
    { id: 2, name: 'Marrow Lounge Armchair', category: 'Chairs', room: 'living-room', style: 'luxury', collection: 'The Heritage Collection', price: 1680, badge: 'New', icon: 'armchair', colors: ['Walnut','Black','Mahogany'], materials: ['Leather','Velvet'], dims: { w: 85, d: 90, h: 100 }, rating: 4.8, reviews: 47, tags: ['new','featured'], desc: 'A generous wingback silhouette finished by hand, upholstered in full-grain leather over a hardwood frame built to outlast a generation.' },
    { id: 3, name: 'Solaris Dining Table', category: 'Tables', room: 'dining-room', style: 'minimal', collection: 'Studio Modern', price: 2890, icon: 'diningTable', colors: ['Oak','Walnut','Natural Wood'], materials: ['Solid Oak','Solid Walnut'], dims: { w: 220, d: 100, h: 75 }, rating: 4.9, reviews: 61, tags: ['featured'], desc: 'A single-slab tabletop with softened edges, seated on a sculptural trestle base that seats eight without a centre leg in the way.' },
    { id: 4, name: 'Haven Upholstered Bed Frame', category: 'Beds', room: 'bedroom', style: 'scandinavian', collection: 'Studio Modern', price: 2150, badge: 'Bestseller', icon: 'bed', colors: ['Ash','Cream','Dark Grey'], materials: ['Boucle Fabric','Linen'], dims: { w: 180, d: 210, h: 110 }, rating: 4.7, reviews: 39, tags: ['bestseller'], desc: 'A tall, channel-tufted headboard and a low, quiet frame — designed to make an ordinary bedroom feel like a considered retreat.' },
    { id: 5, name: 'Kessler Bookshelf', category: 'Storage', room: 'office', style: 'industrial', collection: 'The Foundry Edit', price: 1240, icon: 'bookshelf', colors: ['Black','Walnut','Dark Grey'], materials: ['Blackened Steel + Oak','Blackened Steel + Walnut'], dims: { w: 100, d: 35, h: 210 }, rating: 4.6, reviews: 28, tags: [], desc: 'Blackened steel uprights carry solid wood shelving that can be reconfigured as your collection grows.' },
    { id: 6, name: 'Ferro Pendant Light', category: 'Lighting', room: 'dining-room', style: 'industrial', collection: 'The Foundry Edit', price: 480, icon: 'pendant', colors: ['Black','Natural Wood'], materials: ['Matte Steel','Brass'], dims: { w: 40, d: 40, h: 35 }, rating: 4.5, reviews: 33, tags: [], desc: 'A spun-metal dome shade that throws a warm, directional pool of light — the anchor piece over a dining table.' },
    { id: 7, name: 'Linden Coffee Table', category: 'Tables', room: 'living-room', style: 'modern', collection: 'Studio Modern', price: 980, badge: 'New', icon: 'coffeeTable', colors: ['Oak','Walnut','White'], materials: ['Solid Oak','Solid Walnut'], dims: { w: 110, d: 60, h: 38 }, rating: 4.7, reviews: 52, tags: ['new','featured'], desc: 'A gently waisted silhouette in solid wood, with a lower shelf for the books you actually reach for.' },
    { id: 8, name: 'Cove Outdoor Lounger', category: 'Outdoor', room: 'outdoor', style: 'modern', collection: 'Coastal Living', price: 1560, icon: 'lounger', colors: ['Ash','Natural Wood'], materials: ['Teak + Rope','Teak + Cushion'], dims: { w: 190, d: 70, h: 85 }, rating: 4.6, reviews: 21, tags: ['featured'], desc: 'Weatherproof teak and marine-grade rope, built for a covered terrace or a garden that sees real sun.' },
    { id: 9, name: 'Bramble Kids Chair', category: 'Kids', room: 'kids-room', style: 'scandinavian', collection: 'Little Studio', price: 340, icon: 'kidsChair', colors: ['White','Natural Wood','Cream'], materials: ['Solid Beech'], dims: { w: 40, d: 40, h: 60 }, rating: 4.8, reviews: 19, tags: [], desc: 'Solid beech, rounded edges throughout, and a proportion built specifically for smaller rooms and smaller people.' },
    { id: 10, name: 'Ono Sideboard', category: 'Storage', room: 'dining-room', style: 'classic', collection: 'The Heritage Collection', price: 2470, oldPrice: 2890, badge: 'Sale', icon: 'sideboard', colors: ['Mahogany','Walnut','Black'], materials: ['Solid Mahogany','Solid Walnut'], dims: { w: 180, d: 45, h: 80 }, rating: 4.9, reviews: 44, tags: ['sale'], desc: 'Hand-joined solid wood with soft-close hardware throughout — storage substantial enough to become a room\'s focal point.' },
    { id: 11, name: 'Verdant Dining Chair', category: 'Chairs', room: 'dining-room', style: 'minimal', collection: 'Studio Modern', price: 445, icon: 'diningChair', colors: ['Oak','Ash','Black'], materials: ['Solid Oak','Solid Ash'], dims: { w: 48, d: 55, h: 82 }, rating: 4.5, reviews: 37, tags: [], desc: 'A steam-bent backrest and a woven seat that stays comfortable through a long dinner.' },
    { id: 12, name: 'Thane Wardrobe', category: 'Storage', room: 'bedroom', style: 'classic', collection: 'The Heritage Collection', price: 3650, badge: 'New', icon: 'wardrobe', colors: ['Walnut','Mahogany','Dark Grey'], materials: ['Solid Walnut','Solid Mahogany'], dims: { w: 200, d: 60, h: 220 }, rating: 5.0, reviews: 12, tags: ['new'], desc: 'A floor-to-ceiling wardrobe with an internal cedar lining and brass hardware, built to be the last one you buy.' },
    { id: 13, name: 'Pier Console Table', category: 'Tables', room: 'living-room', style: 'luxury', collection: 'The Heritage Collection', price: 1340, icon: 'console', colors: ['Walnut','Black','Natural Wood'], materials: ['Solid Walnut + Brass'], dims: { w: 140, d: 35, h: 80 }, rating: 4.7, reviews: 18, tags: ['featured'], desc: 'A slim entry-hall console with a brass inlay detail along the leading edge, catching the light as you pass.' },
    { id: 14, name: 'Nomad Bar Stool', category: 'Chairs', room: 'dining-room', style: 'industrial', collection: 'The Foundry Edit', price: 310, icon: 'barStool', colors: ['Black','Natural Wood'], materials: ['Steel + Oak','Steel + Walnut'], dims: { w: 40, d: 40, h: 75 }, rating: 4.4, reviews: 26, tags: [], desc: 'A raw steel frame with a solid wood seat, finished to take on a lived-in patina over time.' },
    { id: 15, name: 'Solace Ottoman', category: 'Chairs', room: 'living-room', style: 'luxury', collection: 'The Heritage Collection', price: 780, icon: 'ottoman', colors: ['Cream','Dark Grey','Walnut'], materials: ['Boucle','Velvet','Leather'], dims: { w: 70, d: 70, h: 42 }, rating: 4.8, reviews: 29, tags: [], desc: 'A deep-buttoned ottoman that doubles as extra seating or a considered footrest, upholstered to match any lounge chair in the collection.' },
    { id: 16, name: 'Birch Office Desk', category: 'Tables', room: 'office', style: 'scandinavian', collection: 'Studio Modern', price: 1890, badge: 'Bestseller', icon: 'desk', colors: ['Oak','White','Ash'], materials: ['Solid Oak','Solid Ash'], dims: { w: 140, d: 70, h: 75 }, rating: 4.7, reviews: 41, tags: ['bestseller','featured'], desc: 'A quiet, uncluttered desk with an integrated cable channel and a single soft-close drawer.' },
    { id: 17, name: 'Meridian Outdoor Sofa', category: 'Outdoor', room: 'outdoor', style: 'modern', collection: 'Coastal Living', price: 2980, icon: 'sofa', colors: ['Ash','Natural Wood'], materials: ['Teak + All-Weather Fabric'], dims: { w: 210, d: 90, h: 80 }, rating: 4.6, reviews: 15, tags: ['featured'], desc: 'A modular outdoor sofa in teak and quick-dry fabric, rated for sun and rain without losing its shape.' },
    { id: 18, name: 'Hollow Kids Bed', category: 'Kids', room: 'kids-room', style: 'scandinavian', collection: 'Little Studio', price: 1450, badge: 'New', icon: 'bed', colors: ['White','Natural Wood','Cream'], materials: ['Solid Beech'], dims: { w: 140, d: 200, h: 95 }, rating: 4.9, reviews: 9, tags: ['new'], desc: 'A low-to-the-ground bed frame with rounded corners throughout and an optional guard rail for smaller sleepers.' }
  ];

  window.BUDU.PRODUCTS = PRODUCTS;

  /* ------------------------------------------------------------------------
     4. WISHLIST & COMPARE STORE
     ------------------------------------------------------------------------ */
  const WISH_KEY = 'budu_wishlist';
  const COMPARE_KEY = 'budu_compare';

  const Wishlist = {
    get() { try { return JSON.parse(localStorage.getItem(WISH_KEY)) || []; } catch (e) { return []; } },
    save(ids) { try { localStorage.setItem(WISH_KEY, JSON.stringify(ids)); } catch (e) {} Wishlist.renderBadge(); },
    has(id) { return Wishlist.get().includes(id); },
    toggle(id) {
      let ids = Wishlist.get();
      if (ids.includes(id)) ids = ids.filter(x => x !== id); else ids.push(id);
      Wishlist.save(ids);
      return ids.includes(id);
    },
    renderBadge() {
      $$('.js-wish-count').forEach(el => { const n = Wishlist.get().length; el.textContent = n; el.style.display = n > 0 ? 'flex' : 'none'; });
    }
  };

  const Compare = {
    get() { try { return JSON.parse(localStorage.getItem(COMPARE_KEY)) || []; } catch (e) { return []; } },
    save(ids) { try { localStorage.setItem(COMPARE_KEY, JSON.stringify(ids)); } catch (e) {} Compare.renderBadge(); },
    has(id) { return Compare.get().includes(id); },
    toggle(id) {
      let ids = Compare.get();
      if (ids.includes(id)) { ids = ids.filter(x => x !== id); }
      else {
        if (ids.length >= 4) { window.BUDU.showToast('You can compare up to 4 pieces at a time'); return Compare.has(id); }
        ids.push(id);
      }
      Compare.save(ids);
      return ids.includes(id);
    },
    renderBadge() {
      $$('.js-compare-count').forEach(el => { const n = Compare.get().length; el.textContent = n; el.style.display = n > 0 ? 'flex' : 'none'; });
    }
  };

  window.BUDU.Wishlist = Wishlist;
  window.BUDU.Compare = Compare;

  /* ------------------------------------------------------------------------
     5. TOAST NOTIFICATIONS
     ------------------------------------------------------------------------ */
  function ensureToastStack() {
    let stack = $('.toast-stack');
    if (!stack) { stack = document.createElement('div'); stack.className = 'toast-stack'; stack.setAttribute('aria-live', 'polite'); document.body.appendChild(stack); }
    return stack;
  }
  function showToast(message) {
    const stack = ensureToastStack();
    const toast = document.createElement('div');
    toast.className = 'toast';
    toast.innerHTML = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M5 13l4 4L19 7"/></svg><span>${message}</span>`;
    stack.appendChild(toast);
    requestAnimationFrame(() => toast.classList.add('is-visible'));
    setTimeout(() => { toast.classList.remove('is-visible'); setTimeout(() => toast.remove(), 400); }, 2800);
  }
  window.BUDU.showToast = showToast;

  /* ------------------------------------------------------------------------
     6. HEADER SCROLL STATE + MOBILE MENU
     ------------------------------------------------------------------------ */
  function initHeader() {
    const header = $('.site-header');
    if (header) {
      const onScroll = () => header.classList.toggle('is-scrolled', window.scrollY > 10);
      onScroll();
      window.addEventListener('scroll', onScroll, { passive: true });
    }
    const toggle = $('.nav-toggle');
    const menu = $('.mobile-menu');
    if (toggle && menu) {
      on(toggle, 'click', () => {
        const open = menu.classList.toggle('is-open');
        toggle.classList.toggle('is-open', open);
        document.body.classList.toggle('no-scroll', open);
        toggle.setAttribute('aria-expanded', open);
      });
      $$('.mobile-menu-links a').forEach(a => on(a, 'click', () => {
        menu.classList.remove('is-open'); toggle.classList.remove('is-open'); document.body.classList.remove('no-scroll');
      }));
    }
  }

  /* ------------------------------------------------------------------------
     7. DRAWERS (wishlist / compare)
     ------------------------------------------------------------------------ */
  function wishDrawerItem(p) {
    return `
    <div class="drawer-item" data-id="${p.id}">
      <div class="drawer-item-thumb product-media" style="height:92px;">
        <div class="scene" style="${sceneStyleFor(p.colors[0])}"></div>${svgIcon(p.icon)}
      </div>
      <div class="drawer-item-info">
        <h4>${p.name}</h4>
        <p>${p.category}</p>
        <span class="drawer-item-price">${money(p.price)}</span>
        <div><button class="drawer-item-remove" data-unwish="${p.id}">Remove</button></div>
      </div>
    </div>`;
  }

  function renderWishDrawer() {
    const body = $('#wishDrawerBody');
    if (!body) return;
    const ids = Wishlist.get();
    if (!ids.length) {
      body.innerHTML = `<div class="drawer-empty">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.4"><path d="M12 21s-7.5-4.6-10-9.3C.4 8 2 4 6 4c2.2 0 3.7 1.2 6 3.6C14.3 5.2 15.8 4 18 4c4 0 5.6 4 4 7.7C19.5 16.4 12 21 12 21z"/></svg>
        <p>Nothing saved yet.</p>
        <a href="shop.html" class="btn btn--solid">Browse the Showroom</a>
      </div>`;
      return;
    }
    body.innerHTML = ids.map(id => PRODUCTS.find(p => p.id === id)).filter(Boolean).map(wishDrawerItem).join('');
    $$('[data-unwish]', body).forEach(btn => on(btn, 'click', () => { Wishlist.toggle(parseInt(btn.dataset.unwish, 10)); renderWishDrawer(); syncButtons(); }));
  }

  function renderCompareDrawer() {
    const body = $('#compareDrawerBody');
    if (!body) return;
    const ids = Compare.get();
    if (!ids.length) {
      body.innerHTML = `<div class="drawer-empty">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.4"><rect x="3" y="4" width="8" height="16" rx="2"/><rect x="13" y="4" width="8" height="16" rx="2"/></svg>
        <p>Add pieces to compare dimensions, price and materials side by side.</p>
        <a href="shop.html" class="btn btn--solid">Browse the Showroom</a>
      </div>`;
      return;
    }
    const items = ids.map(id => PRODUCTS.find(p => p.id === id)).filter(Boolean);
    body.innerHTML = `
      <div style="display:flex; flex-direction:column; gap:1.5rem; margin-bottom:1.5rem;">
        ${items.map(p => `<div class="drawer-item" data-id="${p.id}">
          <div class="drawer-item-thumb product-media" style="height:92px;"><div class="scene" style="${sceneStyleFor(p.colors[0])}"></div>${svgIcon(p.icon)}</div>
          <div class="drawer-item-info"><h4>${p.name}</h4><p>${p.category}</p><span class="drawer-item-price">${money(p.price)}</span>
          <div><button class="drawer-item-remove" data-uncompare="${p.id}">Remove</button></div></div>
        </div>`).join('')}
      </div>
      <table class="compare-table">
        <tr><th>Price</th>${items.map(p => `<td>${money(p.price)}</td>`).join('')}</tr>
        <tr><th>Dimensions</th>${items.map(p => `<td>${p.dims.w} × ${p.dims.d} × ${p.dims.h} cm</td>`).join('')}</tr>
        <tr><th>Materials</th>${items.map(p => `<td>${p.materials.join(', ')}</td>`).join('')}</tr>
        <tr><th>Rating</th>${items.map(p => `<td>${p.rating} ★ (${p.reviews})</td>`).join('')}</tr>
      </table>`;
    $$('[data-uncompare]', body).forEach(btn => on(btn, 'click', () => { Compare.toggle(parseInt(btn.dataset.uncompare, 10)); renderCompareDrawer(); syncButtons(); }));
  }

  function initDrawers() {
    const scrim = $('.overlay-scrim');
    const wishDrawer = $('#wishDrawer');
    const compareDrawer = $('#compareDrawer');
    function openDrawer(drawer) {
      if (!drawer) return;
      $$('.drawer.is-open').forEach(d => d.classList.remove('is-open'));
      drawer.classList.add('is-open');
      if (scrim) scrim.classList.add('is-open');
      document.body.classList.add('no-scroll');
    }
    function closeDrawers() { $$('.drawer').forEach(d => d.classList.remove('is-open')); if (scrim) scrim.classList.remove('is-open'); document.body.classList.remove('no-scroll'); }
    $$('[data-open="wishlist"]').forEach(btn => on(btn, 'click', (e) => { e.preventDefault(); renderWishDrawer(); openDrawer(wishDrawer); }));
    $$('[data-open="compare"]').forEach(btn => on(btn, 'click', (e) => { e.preventDefault(); renderCompareDrawer(); openDrawer(compareDrawer); }));
    $$('[data-close-drawer]').forEach(btn => on(btn, 'click', closeDrawers));
    on(scrim, 'click', closeDrawers);
    on(document, 'keydown', (e) => { if (e.key === 'Escape') closeDrawers(); });
    Wishlist.renderBadge();
    Compare.renderBadge();
  }

  function syncButtons() {
    $$('[data-wish-btn]').forEach(btn => btn.classList.toggle('is-active', Wishlist.has(parseInt(btn.dataset.wishBtn, 10))));
    $$('[data-compare-btn]').forEach(btn => btn.classList.toggle('is-active', Compare.has(parseInt(btn.dataset.compareBtn, 10))));
  }

  function bindCardActions(scope) {
    $$('[data-wish-btn]', scope || document).forEach(btn => on(btn, 'click', (e) => {
      e.preventDefault();
      const id = parseInt(btn.dataset.wishBtn, 10);
      const active = Wishlist.toggle(id);
      btn.classList.toggle('is-active', active);
      showToast(active ? 'Saved to your wishlist' : 'Removed from wishlist');
    }));
    $$('[data-compare-btn]', scope || document).forEach(btn => on(btn, 'click', (e) => {
      e.preventDefault();
      const id = parseInt(btn.dataset.compareBtn, 10);
      const active = Compare.toggle(id);
      btn.classList.toggle('is-active', active);
      showToast(active ? 'Added to compare' : 'Removed from compare');
    }));
    // Colour swatch simulation on cards
    $$('.product-swatches i', scope || document).forEach(sw => on(sw, 'click', (e) => {
      e.preventDefault();
      const card = sw.closest('.product-card');
      const scene = $('.scene', card);
      const color = sw.dataset.color;
      if (scene) scene.style.cssText += sceneStyleFor(color);
      $$('.product-swatches i', card).forEach(x => x.classList.remove('is-active'));
      sw.classList.add('is-active');
    }));
  }

  /* ------------------------------------------------------------------------
     8. QUICK VIEW MODAL
     ------------------------------------------------------------------------ */
  function initQuickView() {
    const scrim = $('#quickViewScrim');
    if (!scrim) return;
    const modal = $('.quickview-modal', scrim);

    function open(product) {
      let selectedColor = product.colors[0];
      modal.innerHTML = `
        <button class="quickview-close" data-close-modal aria-label="Close quick view">
          <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2"><path d="M6 6l12 12M18 6L6 18"/></svg>
        </button>
        <div class="quickview-media product-media">
          <div class="scene" style="${sceneStyleFor(selectedColor)}"></div>${svgIcon(product.icon)}
          <span class="scene-tag">Editorial render</span>
        </div>
        <div class="quickview-info">
          <span class="eyebrow">${product.collection}</span>
          <h3>${product.name}</h3>
          <div class="quickview-price">${money(product.price)}</div>
          <p class="lede" style="margin-bottom:1.5rem;">${product.desc}</p>
          <div class="option-group">
            <div class="option-group-head"><h4>Finish</h4><span class="selected-value" data-qv-color-label>${selectedColor}</span></div>
            <div class="color-options" data-qv-colors>
              ${product.colors.map((c, i) => `<button class="color-swatch ${i === 0 ? 'is-active' : ''}" style="background:${COLOR_SWATCH[c].hex}" data-color="${c}" aria-label="${c}"></button>`).join('')}
            </div>
          </div>
          <div class="product-actions">
            <a href="product.html?id=${product.id}" class="btn btn--solid">View Full Details <span class="btn-arrow">→</span></a>
            <button class="btn btn--outline btn--icon" data-qv-wish aria-label="Add to wishlist">
              <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M12 21s-7.5-4.6-10-9.3C.4 8 2 4 6 4c2.2 0 3.7 1.2 6 3.6C14.3 5.2 15.8 4 18 4c4 0 5.6 4 4 7.7C19.5 16.4 12 21 12 21z"/></svg>
            </button>
          </div>
        </div>`;

      const qvScene = $('.quickview-media .scene', modal);
      $$('[data-qv-colors] .color-swatch', modal).forEach(sw => on(sw, 'click', () => {
        $$('[data-qv-colors] .color-swatch', modal).forEach(x => x.classList.remove('is-active'));
        sw.classList.add('is-active');
        selectedColor = sw.dataset.color;
        $('[data-qv-color-label]', modal).textContent = selectedColor;
        qvScene.style.cssText += sceneStyleFor(selectedColor);
      }));
      const wishBtn = $('[data-qv-wish]', modal);
      wishBtn.classList.toggle('is-active', Wishlist.has(product.id));
      on(wishBtn, 'click', () => {
        const active = Wishlist.toggle(product.id);
        wishBtn.classList.toggle('is-active', active);
        showToast(active ? 'Saved to your wishlist' : 'Removed from wishlist');
        syncButtons();
      });

      scrim.classList.add('is-open');
      document.body.classList.add('no-scroll');
    }
    function close() { scrim.classList.remove('is-open'); document.body.classList.remove('no-scroll'); }

    document.addEventListener('click', (e) => {
      const trigger = e.target.closest('[data-quickview]');
      if (trigger) { e.preventDefault(); const product = PRODUCTS.find(p => p.id === parseInt(trigger.dataset.quickview, 10)); if (product) open(product); }
      if (e.target.closest('[data-close-modal]')) close();
    });
    on(scrim, 'click', (e) => { if (e.target === scrim) close(); });
    on(document, 'keydown', (e) => { if (e.key === 'Escape') close(); });
  }

  /* ------------------------------------------------------------------------
     9. PRODUCT CARD RENDERING
     ------------------------------------------------------------------------ */
  function productCardHTML(p) {
    const wished = Wishlist.has(p.id);
    const compared = Compare.has(p.id);
    return `
    <article class="product-card" data-reveal="up">
      <div class="product-media">
        <div class="scene" style="${sceneStyleFor(p.colors[0])}"></div>
        ${svgIcon(p.icon)}
        <span class="scene-tag">Editorial render</span>
        ${p.badge ? `<span class="product-badge ${p.badge === 'Sale' ? 'product-badge--sale' : (p.badge === 'New' ? 'product-badge--new' : '')}">${p.badge}</span>` : ''}
        <button class="product-wishlist ${wished ? 'is-active' : ''}" data-wish-btn="${p.id}" aria-label="Add ${p.name} to wishlist">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M12 21s-7.5-4.6-10-9.3C.4 8 2 4 6 4c2.2 0 3.7 1.2 6 3.6C14.3 5.2 15.8 4 18 4c4 0 5.6 4 4 7.7C19.5 16.4 12 21 12 21z"/></svg>
        </button>
        <a href="product.html?id=${p.id}" aria-label="View ${p.name}" style="position:absolute; inset:0; z-index:2;"></a>
        <div class="product-quickview">
          <button class="btn btn--solid btn--sm" data-quickview="${p.id}" style="position:relative; z-index:3;">Quick View</button>
          <button class="product-compare-add ${compared ? 'is-active' : ''}" data-compare-btn="${p.id}" style="position:relative; z-index:3;" aria-label="Add to compare" title="Add to compare">
            <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.8"><rect x="3" y="4" width="8" height="16" rx="2"/><rect x="13" y="4" width="8" height="16" rx="2"/></svg>
          </button>
        </div>
      </div>
      <div class="product-info">
        <div class="product-info-top">
          <div>
            <h3 class="product-name"><a href="product.html?id=${p.id}">${p.name}</a></h3>
            <p class="product-cat">${p.category} · ${p.materials[0]}</p>
          </div>
          <p class="product-price">${p.oldPrice ? `<span class="was">${money(p.oldPrice)}</span>` : ''}${money(p.price)}</p>
        </div>
        <div class="product-swatches">${p.colors.map((c, i) => `<i class="${i === 0 ? 'is-active' : ''}" style="background:${COLOR_SWATCH[c].hex}" data-color="${c}" title="${c}"></i>`).join('')}</div>
      </div>
    </article>`;
  }
  window.BUDU.productCardHTML = productCardHTML;

  function renderProductGrid(container, products) {
    if (!container) return;
    container.innerHTML = products.map(productCardHTML).join('');
    bindCardActions(container);
    initRevealFor(container);
  }
  window.BUDU.renderProductGrid = renderProductGrid;

  /* ------------------------------------------------------------------------
     10. SCROLL REVEAL
     ------------------------------------------------------------------------ */
  let revealObserver;
  function getRevealObserver() {
    if (revealObserver) return revealObserver;
    if (typeof IntersectionObserver === 'undefined') return null;
    revealObserver = new IntersectionObserver((entries) => {
      entries.forEach(entry => { if (entry.isIntersecting) { entry.target.classList.add('is-revealed'); revealObserver.unobserve(entry.target); } });
    }, { threshold: 0.14, rootMargin: '0px 0px -60px 0px' });
    return revealObserver;
  }
  function initRevealFor(scope) {
    const obs = getRevealObserver();
    const els = $$('[data-reveal]', scope || document);
    if (!obs) { els.forEach(el => el.classList.add('is-revealed')); return; }
    els.forEach((el, i) => { el.style.setProperty('--stagger', i % 8); obs.observe(el); });
  }

  /* ------------------------------------------------------------------------
     11. COUNTER ANIMATIONS
     ------------------------------------------------------------------------ */
  function initCounters() {
    const counters = $$('[data-counter]');
    if (!counters.length || typeof IntersectionObserver === 'undefined') return;
    const obs = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (!entry.isIntersecting) return;
        const el = entry.target;
        const target = parseFloat(el.dataset.counter);
        const decimals = el.dataset.decimals ? parseInt(el.dataset.decimals, 10) : 0;
        const duration = 1700;
        const start = performance.now();
        function tick(now) {
          const progress = Math.min((now - start) / duration, 1);
          const eased = 1 - Math.pow(1 - progress, 3);
          const value = target * eased;
          el.textContent = decimals ? value.toFixed(decimals) : Math.floor(value).toLocaleString();
          if (progress < 1) requestAnimationFrame(tick); else el.textContent = decimals ? target.toFixed(decimals) : target.toLocaleString();
        }
        requestAnimationFrame(tick);
        obs.unobserve(el);
      });
    }, { threshold: 0.5 });
    counters.forEach(c => obs.observe(c));
  }

  /* ------------------------------------------------------------------------
     12. INSPIRATION PARALLAX
     ------------------------------------------------------------------------ */
  function initParallax() {
    const items = $$('[data-parallax]');
    if (!items.length) return;
    window.addEventListener('scroll', () => {
      const vh = window.innerHeight;
      items.forEach(el => {
        const rect = el.getBoundingClientRect();
        const progress = (rect.top - vh) / (vh + rect.height);
        const shift = Math.max(-1, Math.min(1, progress)) * 22;
        el.style.transform = `translateY(${shift}px)`;
      });
    }, { passive: true });
  }

  /* ------------------------------------------------------------------------
     13. TESTIMONIAL ROTATOR
     ------------------------------------------------------------------------ */
  function initTestimonials() {
    const slides = $$('.testimonial-slide');
    const dots = $$('.testimonial-dots button');
    if (!slides.length) return;
    let index = 0;
    function show(i) {
      slides.forEach((s, si) => s.classList.toggle('is-active', si === i));
      dots.forEach((d, di) => d.classList.toggle('is-active', di === i));
      index = i;
    }
    dots.forEach((d, i) => on(d, 'click', () => show(i)));
    setInterval(() => show((index + 1) % slides.length), 6000);
  }

  /* ------------------------------------------------------------------------
     14. FORMS
     ------------------------------------------------------------------------ */
  function initFakeForms() {
    $$('form[data-fake-submit]').forEach(form => on(form, 'submit', (e) => {
      e.preventDefault();
      showToast(form.dataset.fakeSubmit || 'Thank you — we’ll be in touch shortly.');
      form.reset();
    }));
  }

  /* ------------------------------------------------------------------------
     15. HOME PAGE BOOTSTRAP
     ------------------------------------------------------------------------ */
  function initHomePage() {
    const bestSellers = $('#bestSellersGrid');
    const featured = $('#featuredGrid');
    const visualizerGrid = $('#visualizerGrid');
    if (!bestSellers && !featured && !visualizerGrid) return;

    if (bestSellers) renderProductGrid(bestSellers, PRODUCTS.filter(p => p.tags.includes('bestseller')).slice(0, 4));
    if (featured) renderProductGrid(featured, PRODUCTS.filter(p => p.tags.includes('featured')).slice(0, 8));

    // Room Visualizer — switching a style tab updates the mood banner and grid
    if (visualizerGrid) {
      const STYLE_COPY = {
        modern:       { title: 'Clean lines, quiet confidence.', desc: 'Low profiles, straight grain and a restrained palette — furniture that lets the architecture speak.' },
        minimal:      { title: 'Only what earns its place.', desc: 'Pared back to essential form. Every piece here does one thing, and does it exceptionally well.' },
        luxury:       { title: 'Considered, unhurried, rich.', desc: 'Leather, brass and dense hardwoods. Pieces built to be inherited, not replaced.' },
        scandinavian: { title: 'Light wood, softened corners.', desc: 'Pale oak and ash, gentle curves and a palette drawn from Nordic daylight.' },
        industrial:   { title: 'Raw material, honest joinery.', desc: 'Blackened steel meets solid wood — structure left visible rather than hidden.' },
        classic:      { title: 'Timeless proportion, hand-finished.', desc: 'Traditional joinery and rich, dark timbers for rooms built to feel established.' }
      };
      const tabs = $$('.visualizer-tab');
      const titleEl = $('#visualizerTitle');
      const descEl = $('#visualizerDesc');
      const bannerEl = $('#visualizerBanner');

      function apply(style) {
        tabs.forEach(t => t.classList.toggle('is-active', t.dataset.style === style));
        const copy = STYLE_COPY[style];
        if (titleEl) titleEl.textContent = copy.title;
        if (descEl) descEl.textContent = copy.desc;
        if (bannerEl) {
          const gradients = {
            modern: ['#e6d9c8', '#a9967c'], minimal: ['#f1eae0', '#c9b8a4'], luxury: ['#4a3226', '#241712'],
            scandinavian: ['#f5efe2', '#ddcaa8'], industrial: ['#8a8478', '#3c3a34'], classic: ['#5b4230', '#2a1c12']
          };
          const g = gradients[style];
          bannerEl.style.background = `linear-gradient(135deg, ${g[0]}, ${g[1]})`;
        }
        const matches = PRODUCTS.filter(p => p.style === style).slice(0, 4);
        renderProductGrid(visualizerGrid, matches.length ? matches : PRODUCTS.slice(0, 4));
      }
      tabs.forEach(t => on(t, 'click', () => apply(t.dataset.style)));
      apply('modern');
    }
  }

  /* ------------------------------------------------------------------------
     16. SHOP PAGE
     ------------------------------------------------------------------------ */
  function initShopPage() {
    const grid = $('#shopGrid');
    if (!grid) return;

    const state = { room: new Set(), category: new Set(), color: new Set(), maxPrice: 4000, sort: 'featured', search: qs('q') || '', page: 1, perPage: 9 };

    const params = new URLSearchParams(window.location.search);
    if (params.get('room')) state.room.add(params.get('room'));
    if (params.get('cat')) state.category.add(params.get('cat'));

    const searchInput = $('#shopSearchInput');
    if (searchInput && state.search) searchInput.value = state.search;

    function applyFilters() {
      let list = PRODUCTS.slice();
      if (state.room.size) list = list.filter(p => state.room.has(p.room));
      if (state.category.size) list = list.filter(p => state.category.has(p.category));
      if (state.color.size) list = list.filter(p => p.colors.some(c => state.color.has(c)));
      list = list.filter(p => p.price <= state.maxPrice);
      if (state.search) {
        const q = state.search.toLowerCase();
        list = list.filter(p => p.name.toLowerCase().includes(q) || p.category.toLowerCase().includes(q) || p.collection.toLowerCase().includes(q));
      }
      switch (state.sort) {
        case 'price-low': list.sort((a, b) => a.price - b.price); break;
        case 'price-high': list.sort((a, b) => b.price - a.price); break;
        case 'newest': list.sort((a, b) => b.id - a.id); break;
        default: list.sort((a, b) => b.reviews - a.reviews);
      }
      return list;
    }

    function syncFilterUI() {
      $$('input[data-filter-room]').forEach(el => { el.checked = state.room.has(el.dataset.filterRoom); });
      $$('input[data-filter-category]').forEach(el => { el.checked = state.category.has(el.dataset.filterCategory); });
      $$('.filter-swatch[data-filter-color]').forEach(el => el.classList.toggle('is-active', state.color.has(el.dataset.filterColor)));
    }

    function renderActivePills() {
      const wrap = $('#activeFilters');
      if (!wrap) return;
      const pills = [];
      state.room.forEach(v => pills.push({ type: 'room', v }));
      state.category.forEach(v => pills.push({ type: 'category', v }));
      state.color.forEach(v => pills.push({ type: 'color', v }));
      wrap.innerHTML = pills.map(p => `<span class="active-filter-pill" data-pill-type="${p.type}" data-pill-value="${p.v}">${p.v}<button aria-label="Remove filter">×</button></span>`).join('');
      $$('.active-filter-pill button', wrap).forEach(btn => on(btn, 'click', () => {
        const pill = btn.closest('.active-filter-pill');
        state[pill.dataset.pillType].delete(pill.dataset.pillValue);
        syncFilterUI(); render();
      }));
    }

    function renderPagination(totalPages) {
      const wrap = $('#pagination');
      if (!wrap) return;
      if (totalPages <= 1) { wrap.innerHTML = ''; return; }
      let html = '';
      for (let i = 1; i <= totalPages; i++) html += `<button class="${i === state.page ? 'is-active' : ''}" data-page="${i}">${i}</button>`;
      wrap.innerHTML = html;
      $$('button', wrap).forEach(btn => on(btn, 'click', () => { state.page = parseInt(btn.dataset.page, 10); render(); grid.scrollIntoView({ behavior: 'smooth', block: 'start' }); }));
    }

    function render() {
      const filtered = applyFilters();
      const totalPages = Math.max(1, Math.ceil(filtered.length / state.perPage));
      state.page = Math.min(state.page, totalPages);
      const start = (state.page - 1) * state.perPage;
      renderProductGrid(grid, filtered.slice(start, start + state.perPage));
      const noResults = $('#noResults');
      if (noResults) noResults.classList.toggle('is-visible', filtered.length === 0);
      const countEl = $('#resultsCount');
      if (countEl) countEl.textContent = `${filtered.length} piece${filtered.length !== 1 ? 's' : ''}`;
      renderActivePills();
      renderPagination(totalPages);
    }

    $$('input[data-filter-room]').forEach(cb => on(cb, 'change', () => { cb.checked ? state.room.add(cb.dataset.filterRoom) : state.room.delete(cb.dataset.filterRoom); state.page = 1; render(); }));
    $$('input[data-filter-category]').forEach(cb => on(cb, 'change', () => { cb.checked ? state.category.add(cb.dataset.filterCategory) : state.category.delete(cb.dataset.filterCategory); state.page = 1; render(); }));
    $$('.filter-swatch[data-filter-color]').forEach(btn => on(btn, 'click', () => {
      const c = btn.dataset.filterColor; btn.classList.toggle('is-active');
      state.color.has(c) ? state.color.delete(c) : state.color.add(c); state.page = 1; render();
    }));
    const priceRange = $('#priceRange');
    if (priceRange) {
      state.maxPrice = parseInt(priceRange.value, 10);
      on(priceRange, 'input', () => { state.maxPrice = parseInt(priceRange.value, 10); const label = $('#priceRangeValue'); if (label) label.textContent = money(state.maxPrice); state.page = 1; render(); });
    }
    const sortSelect = $('#sortSelect');
    if (sortSelect) on(sortSelect, 'change', () => { state.sort = sortSelect.value; render(); });
    if (searchInput) on(searchInput, 'input', () => { state.search = searchInput.value; state.page = 1; render(); });
    const clearBtn = $('#clearFilters');
    if (clearBtn) on(clearBtn, 'click', () => {
      state.room.clear(); state.category.clear(); state.color.clear(); state.maxPrice = 4000; state.search = '';
      if (searchInput) searchInput.value = ''; if (priceRange) priceRange.value = 4000;
      syncFilterUI(); state.page = 1; render();
    });

    syncFilterUI();
    render();
  }

  /* ------------------------------------------------------------------------
     17. PRODUCT DETAIL PAGE
     ------------------------------------------------------------------------ */
  function initProductPage() {
    const wrap = $('#productDetail');
    if (!wrap) return;
    const id = parseInt(qs('id'), 10) || PRODUCTS[0].id;
    const product = PRODUCTS.find(p => p.id === id) || PRODUCTS[0];

    document.title = `${product.name} — Budu Furnitures`;
    $('#pdEyebrow').textContent = product.collection;
    $('#pdTitle').textContent = product.name;
    $('#pdPrice').innerHTML = product.oldPrice ? `<span class="was">${money(product.oldPrice)}</span>${money(product.price)}` : money(product.price);
    $('#pdDesc').textContent = product.desc;
    $('#pdReviewCount').textContent = `${product.reviews} reviews`;
    $('#breadcrumbCurrent').textContent = product.name;

    let selectedColor = product.colors[0];

    // Gallery — four simulated angles built from the same scene art so the
    // "360° style" carousel is always internally consistent.
    const angleLabels = ['Front', 'Angle', 'Detail', 'In the Room'];
    const galleryMain = $('#galleryMain');
    const galleryThumbs = $('#galleryThumbs');
    function setMain(index) {
      galleryMain.innerHTML = `<div class="scene" style="${sceneStyleFor(selectedColor)}"></div>${svgIcon(product.icon)}<span class="scene-tag">Editorial render — ${angleLabels[index]}</span>
        <span class="gallery-360-hint"><svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2"><path d="M21 12a9 9 0 1 1-3-6.7"/><path d="M21 3v6h-6"/></svg>Drag thumbnails to rotate</span>`;
      $$('.gallery-thumb', galleryThumbs).forEach((t, i) => t.classList.toggle('is-active', i === index));
    }
    galleryThumbs.innerHTML = angleLabels.map((label, i) => `
      <button class="gallery-thumb" data-thumb="${i}" aria-label="View ${label}">
        <div class="scene" style="${sceneStyleFor(selectedColor)}"></div>${svgIcon(product.icon, 'gallery-thumb-icon')}
      </button>`).join('');
    setMain(0);
    let currentAngle = 0;
    $$('.gallery-thumb', galleryThumbs).forEach(t => on(t, 'click', () => { currentAngle = parseInt(t.dataset.thumb, 10); setMain(currentAngle); }));
    on(galleryMain, 'mouseenter', () => galleryMain.classList.add('is-zoomed'));
    on(galleryMain, 'mouseleave', () => galleryMain.classList.remove('is-zoomed'));
    on(galleryMain, 'click', () => galleryMain.classList.toggle('is-zoomed'));

    function refreshGalleryColor() {
      $$('.gallery-main .scene, .gallery-thumb .scene').forEach(s => { s.style.cssText += sceneStyleFor(selectedColor); });
    }

    // Colour selector
    const colorWrap = $('#pdColors');
    colorWrap.innerHTML = product.colors.map((c, i) => `<button class="color-swatch ${i === 0 ? 'is-active' : ''}" style="background:${COLOR_SWATCH[c].hex}" data-color="${c}" aria-label="${c}"></button>`).join('');
    $('#pdColorLabel').textContent = selectedColor;
    $$('.color-swatch', colorWrap).forEach(sw => on(sw, 'click', () => {
      $$('.color-swatch', colorWrap).forEach(x => x.classList.remove('is-active'));
      sw.classList.add('is-active');
      selectedColor = sw.dataset.color;
      $('#pdColorLabel').textContent = selectedColor;
      refreshGalleryColor();
    }));

    // Material selector
    const materialWrap = $('#pdMaterials');
    let selectedMaterial = product.materials[0];
    materialWrap.innerHTML = product.materials.map((m, i) => `<button class="${i === 0 ? 'is-active' : ''}" data-material="${m}">${m}</button>`).join('');
    $('#pdMaterialLabel').textContent = selectedMaterial;
    $$('button', materialWrap).forEach(mb => on(mb, 'click', () => {
      $$('button', materialWrap).forEach(x => x.classList.remove('is-active'));
      mb.classList.add('is-active');
      selectedMaterial = mb.dataset.material;
      $('#pdMaterialLabel').textContent = selectedMaterial;
    }));

    // Dimensions
    $('#pdDimensions').innerHTML = `
      <tr><td>Width</td><td>${product.dims.w} cm</td></tr>
      <tr><td>Depth</td><td>${product.dims.d} cm</td></tr>
      <tr><td>Height</td><td>${product.dims.h} cm</td></tr>`;

    // Wishlist / compare buttons
    const wishBtn = $('#pdWishlist');
    wishBtn.classList.toggle('is-active', Wishlist.has(product.id));
    on(wishBtn, 'click', () => { const active = Wishlist.toggle(product.id); wishBtn.classList.toggle('is-active', active); showToast(active ? 'Saved to your wishlist' : 'Removed from wishlist'); });
    const compareBtn = $('#pdCompare');
    if (compareBtn) {
      compareBtn.classList.toggle('is-active', Compare.has(product.id));
      on(compareBtn, 'click', () => { const active = Compare.toggle(product.id); compareBtn.classList.toggle('is-active', active); showToast(active ? 'Added to compare' : 'Removed from compare'); });
    }
    on($('#pdEnquire'), 'click', () => showToast('Enquiry noted — our showroom team will follow up by email.'));

    // Accordions
    $$('.accordion-trigger').forEach(trigger => on(trigger, 'click', () => {
      const item = trigger.closest('.accordion-item');
      const panel = $('.accordion-panel', item);
      const isOpen = item.classList.contains('is-open');
      $$('.accordion-item').forEach(i => { i.classList.remove('is-open'); $('.accordion-panel', i).style.maxHeight = null; });
      if (!isOpen) { item.classList.add('is-open'); panel.style.maxHeight = panel.scrollHeight + 'px'; }
    }));

    // Related products
    const related = PRODUCTS.filter(p => p.category === product.category && p.id !== product.id).slice(0, 4);
    renderProductGrid($('#relatedGrid'), related.length ? related : PRODUCTS.filter(p => p.id !== product.id).slice(0, 4));

    // Frequently bought together — same room, different category
    const fbt = PRODUCTS.filter(p => p.room === product.room && p.category !== product.category && p.id !== product.id).slice(0, 3);
    renderProductGrid($('#fbtGrid'), fbt.length ? fbt : PRODUCTS.filter(p => p.id !== product.id).slice(4, 7));

    // Recently viewed — stored in sessionStorage as a simple trail
    try {
      let trail = JSON.parse(sessionStorage.getItem('budu_recent') || '[]').filter(x => x !== product.id);
      trail.unshift(product.id);
      trail = trail.slice(0, 8);
      sessionStorage.setItem('budu_recent', JSON.stringify(trail));
      const recentIds = trail.filter(x => x !== product.id).slice(0, 4);
      const recentWrap = $('#recentGrid');
      if (recentWrap) {
        const recentProducts = recentIds.map(rid => PRODUCTS.find(p => p.id === rid)).filter(Boolean);
        const recentSection = $('#recentSection');
        if (recentProducts.length) { renderProductGrid(recentWrap, recentProducts); if (recentSection) recentSection.style.display = 'block'; }
        else if (recentSection) { recentSection.style.display = 'none'; }
      }
    } catch (e) { /* sessionStorage unavailable — skip recently viewed */ }
  }

  /* ------------------------------------------------------------------------
     18. MISC BOOTSTRAPS
     ------------------------------------------------------------------------ */
  function initFooterYear() { $$('[data-year]').forEach(el => { el.textContent = new Date().getFullYear(); }); }
  function initActiveNavLink() {
    const path = window.location.pathname.split('/').pop() || 'index.html';
    $$('.nav-links a, .mobile-menu-links a').forEach(a => {
      const href = a.getAttribute('href');
      if (href === path || (path === '' && href === 'index.html')) a.classList.add('is-active');
    });
  }

  /* ------------------------------------------------------------------------
     BOOTSTRAP
     ------------------------------------------------------------------------ */
  document.addEventListener('DOMContentLoaded', () => {
    initHeader();
    initDrawers();
    initQuickView();
    initCounters();
    initParallax();
    initTestimonials();
    initFakeForms();
    initFooterYear();
    initActiveNavLink();

    initHomePage();
    initShopPage();
    initProductPage();

    syncButtons();
    initRevealFor(document);
  });
})();
