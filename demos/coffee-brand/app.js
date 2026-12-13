(() => {
  'use strict';
  function saveText(name, text) {
    const link = document.createElement('a');
    link.href = URL.createObjectURL(new Blob([text],{type:'text/plain;charset=utf-8'}));
    link.download = name;
    link.click();
    setTimeout(() => URL.revokeObjectURL(link.href), 5000);
  }

  // Hide floating Twoframe Studio return badge when rendered inside portfolio iframe
  const demoPill = document.getElementById('tf-demo-pill');
  if (demoPill && window.self !== window.top) {
    demoPill.hidden = true;
  }

  const STORAGE_KEY = 'sunroom_cart_v2';

  const PRODUCTS = [
    {
      id: 'dalston-espresso',
      title: 'Dalston House Espresso',
      category: 'espresso',
      categoryLabel: 'Espresso',
      roastRank: 2,
      roastLabel: 'Medium',
      roastPercent: 56,
      basePrice: 12.50,
      image: 'assets/sunroom-bag-espresso.jpg',
      alt: 'Matte white Sunroom pouch with navy label for Dalston House Espresso',
      origin: 'Brazil & Colombia · Blend',
      notes: 'Milk chocolate, toasted hazelnut, salted caramel',
      description: 'Our daily bar workhorse built for clean milk drinks and syrupy morning shots. Sweet, rounded acidity with lingering dark cocoa.',
      sensory: { acidity: 42, sweetness: 86, body: 82 },
      ledger: {
        Region: 'Cerrado Mineiro & Huila',
        Process: 'Pulped Natural & Washed',
        Elevation: '1,150 – 1,750 m',
        Varietal: 'Yellow Bourbon, Caturra',
        Harvest: 'Autumn 2026 Lot'
      },
      recipe: '19g dry dose -> 38g espresso out in 28 seconds at 93°C (1:2 ratio). Rest beans 10 days off roast for cremiest extraction.'
    },
    {
      id: 'ethiopia-guji',
      title: 'Ethiopia Guji Uraga',
      category: 'filter',
      categoryLabel: 'Filter',
      roastRank: 1,
      roastLabel: 'Light',
      roastPercent: 26,
      basePrice: 14.50,
      image: 'assets/sunroom-bag-filter.jpg',
      alt: 'Sunroom white bag with gold linework label for Ethiopia Guji Uraga filter coffee',
      origin: 'Uraga, Guji · Single Origin',
      notes: 'Bergamot tea, jasmine blossom, ripe white apricot',
      description: 'High-grown washed Ethiopian selection from smallholders delivering cherries to the Uraga washing station at 2,200 metres.',
      sensory: { acidity: 84, sweetness: 78, body: 54 },
      ledger: {
        Region: 'Uraga, Guji Zone',
        Process: '72h Fermented Washed',
        Elevation: '2,150 – 2,250 m',
        Varietal: 'Ethiopian Heirloom (74110)',
        Harvest: 'Fresh Arrival · Lot 14'
      },
      recipe: '18g medium-fine grind -> 290ml water at 95°C. 50g bloom for 40s, then two gentle spiral pours ending around 2:45.'
    },
    {
      id: 'colombia-bourbon',
      title: 'Colombia Huila Pink Bourbon',
      category: 'filter',
      categoryLabel: 'Filter',
      roastRank: 1,
      roastLabel: 'Light-Medium',
      roastPercent: 34,
      basePrice: 15.00,
      image: 'assets/sunroom-bag-filter.jpg',
      alt: 'Sunroom pouch for Colombia Huila Pink Bourbon',
      origin: 'Palestina, Huila · Single Estate',
      notes: 'Blood orange, panela sugar, floral honey',
      description: 'Cultivated by Finca El Mirador in southern Huila. Vibrant citrus structure balanced by silky brown-sugar sweetness as it cools.',
      sensory: { acidity: 80, sweetness: 84, body: 64 },
      ledger: {
        Region: 'Palestina, Huila',
        Process: 'Washed Honey Rest',
        Elevation: '1,850 m',
        Varietal: 'Pink Bourbon',
        Harvest: 'Micro-lot · 320 bags'
      },
      recipe: '16g filter grind -> 260ml at 94°C. Works especially well flashed over ice for warm afternoons (160ml hot over 100g clear ice).'
    },
    {
      id: 'brighton-blend',
      title: 'Brighton Seafront Blend',
      category: 'espresso',
      categoryLabel: 'Espresso / AeroPress',
      roastRank: 2,
      roastLabel: 'Medium',
      roastPercent: 60,
      basePrice: 13.00,
      image: 'assets/sunroom-bag-espresso.jpg',
      alt: 'Sunroom navy-labeled coffee pouch for Brighton Seafront Blend',
      origin: 'Guatemala & Ethiopia · Seasonal',
      notes: 'Dark cherry, roasted almond, cocoa nibs',
      description: 'Created for our North Laine espresso machine. Combines chocolate depth from Huehuetenango with subtle berry lift.',
      sensory: { acidity: 56, sweetness: 82, body: 80 },
      ledger: {
        Region: 'Huehuetenango & Sidama',
        Process: 'Fully Washed',
        Elevation: '1,650 – 1,950 m',
        Varietal: 'Catuai, Heirloom',
        Harvest: 'Winter 2026 Roast'
      },
      recipe: '18.5g dose -> 39g yield in 29s at 93°C, or brew 15g in an AeroPress with 225ml water steeped 1:45.'
    },
    {
      id: 'huila-decaf',
      title: 'Huila Sugarcane Decaf',
      category: 'decaf-bundle',
      categoryLabel: 'Decaf',
      roastRank: 2,
      roastLabel: 'Medium-Light',
      roastPercent: 48,
      basePrice: 13.50,
      image: 'assets/sunroom-bag-filter.jpg',
      alt: 'Sunroom pouch for Huila Sugarcane Decaf',
      origin: 'Tolima & Huila · EA Process',
      notes: 'Cinnamon bun, baked apple, milk chocolate',
      description: 'Naturally decaffeinated in Colombia using fermented ethyl acetate from local sugarcane, preserving fruit clarity without solvent bitterness.',
      sensory: { acidity: 54, sweetness: 88, body: 72 },
      ledger: {
        Region: 'Pitalito, Huila',
        Process: 'Sugarcane EA Natural Decaf',
        Elevation: '1,700 m',
        Varietal: 'Castillo, Caturra',
        Harvest: 'Year-round Standing Lot'
      },
      recipe: 'Brews cleanly both as flat-bottom filter (1:16 at 92°C) and as evening espresso (18g -> 36g in 26s).'
    },
    {
      id: 'tasting-duo',
      title: 'Morning Ritual Tasting Duo (2 x 250g)',
      category: 'decaf-bundle',
      categoryLabel: 'Tasting Box',
      roastRank: 1,
      roastLabel: 'Mixed Roast',
      roastPercent: 40,
      basePrice: 24.00,
      image: 'assets/sunroom-bag-espresso.jpg',
      alt: 'Pair of freshly roasted Sunroom bags packed for tasting',
      origin: 'Filter + House Espresso Pair',
      notes: 'Dalston House Espresso + Ethiopia Guji Uraga',
      description: 'Two 250g bags packed together with printed brew cards so you can taste our classic chocolate-led bar roast beside a bright single-origin filter.',
      sensory: { acidity: 64, sweetness: 85, body: 70 },
      ledger: {
        Contents: '2 x 250g Whole or Ground',
        Roast: 'Light + Medium Pair',
        Shipping: '10% Bundle Saving Included',
        Dispatch: 'Roasted Mon & Thu',
        Packaging: 'Gift-ready Kraft Box'
      },
      recipe: 'Includes laminated dial-in recipe cards for both V60 pour-over and home espresso / moka pot.'
    }
  ];

  const BREW_RECIPES = {
    v60: {
      ratios: { bright: 17, balanced: 16, rich: 15 },
      temp: '94°C',
      cue: 'Medium-Fine',
      time: '2:45',
      unitLabel: 'Water',
      steps: (dose, totalWater) => {
        const bloom = Math.round(dose * 2.5);
        const mid = Math.round((totalWater - bloom) * 0.55 + bloom);
        return [
          `0:00 — Rinse paper filter with hot water, add ${dose}g coffee, pour ${bloom}ml gently to wet all grounds and bloom for 40 seconds.`,
          `0:40 — Pour steadily in slow concentric circles up to ${mid}ml by 1:15.`,
          `1:35 — Top up smoothly to ${totalWater}ml total, swirl once cleanly, and finish drawdown around 2:45.`
        ];
      }
    },
    espresso: {
      ratios: { bright: 2.3, balanced: 2.0, rich: 1.75 },
      temp: '93°C',
      cue: 'Fine (Espresso)',
      time: '0:28',
      unitLabel: 'Yield',
      steps: (dose, totalOut) => [
        `0:00 — Purge group head for 2s, distribute ${dose}g evenly in basket and tamp level with firm, steady pressure.`,
        `0:06 — First amber drops land on preheated cup after 5–7s pre-infusion.`,
        `0:28 — Cut shot cleanly right as stream blondes at ${totalOut}g total liquid yield.`
      ]
    },
    frenchpress: {
      ratios: { bright: 16, balanced: 15, rich: 13.5 },
      temp: '96°C',
      cue: 'Coarse',
      time: '4:30',
      unitLabel: 'Water',
      steps: (dose, totalWater) => [
        `0:00 — Add ${dose}g coarse coffee to warm carafe and pour all ${totalWater}ml water briskly to saturate evenly.`,
        `4:00 — Stir crust lightly from top, scoop off surface foam with two spoons so cup stays clean.`,
        `4:30 — Rest 30s, place mesh just at water surface without crushing grounds, and pour slowly.`
      ]
    },
    aeropress: {
      ratios: { bright: 16, balanced: 15, rich: 14 },
      temp: '92°C',
      cue: 'Medium',
      time: '2:00',
      unitLabel: 'Water',
      steps: (dose, totalWater) => [
        `0:00 — Standard upright setup: rinse paper, add ${dose}g grounds, pour ${totalWater}ml evenly within 15 seconds.`,
        `0:20 — Stir back-to-front 3 times cleanly, insert plunger slightly to seal vacuum.`,
        `1:30 — Press gently over 30 seconds stopping right when the hiss begins.`
      ]
    }
  };

  const SIZE_MULTIPLIERS = { '250g': 1, '500g': 1.9, '1kg': 3.55 };

  const state = {
    filter: 'all',
    sort: 'featured',
    cart: [],
    promoApplied: false,
    pdp: { productId: null, mode: 'once', cadence: 'Every 2 weeks', size: '250g', grind: 'Whole Bean', qty: 1 },
    brew: { method: 'v60', dose: 18, strength: 'balanced' },
    sub: { profile: 'seasonal-filter', bags: 2 }
  };

  function formatGBP(val) {
    return `\u00A3${val.toFixed(2)}`;
  }

  function loadCart() {
    try {
      const saved = JSON.parse(localStorage.getItem(STORAGE_KEY));
      if (Array.isArray(saved)) state.cart = saved;
    } catch {
      state.cart = [];
    }
  }

  function saveCart() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state.cart));
    } catch {
      // Ignore storage errors
    }
  }

  // Mobile header menu
  const navToggle = document.getElementById('nav-toggle');
  const mobileDrawer = document.getElementById('mobile-nav-drawer');
  if (navToggle && mobileDrawer) {
    navToggle.addEventListener('click', () => {
      const expanded = navToggle.getAttribute('aria-expanded') === 'true';
      navToggle.setAttribute('aria-expanded', String(!expanded));
      mobileDrawer.hidden = expanded;
    });
    mobileDrawer.addEventListener('click', (e) => {
      if (e.target.closest('a')) {
        navToggle.setAttribute('aria-expanded', 'false');
        mobileDrawer.hidden = true;
      }
    });
  }

  // Render Product Grid
  const productGrid = document.getElementById('product-grid');

  function renderProducts() {
    if (!productGrid) return;
    let items = PRODUCTS.slice();

    if (state.filter !== 'all') {
      items = items.filter((p) => p.category === state.filter);
    }
    if (state.sort === 'price-asc') {
      items.sort((a, b) => a.basePrice - b.basePrice);
    } else if (state.sort === 'roast-asc') {
      items.sort((a, b) => a.roastRank - b.roastRank || a.basePrice - b.basePrice);
    }

    productGrid.innerHTML = '';
    items.forEach((product) => {
      const card = document.createElement('article');
      card.className = 'product-card';
      card.innerHTML = `
        <button type="button" class="product-thumb-btn" data-open-pdp="${product.id}" aria-label="View ${product.title}">
          <img src="${product.image}" alt="${product.alt}" width="1200" height="900" loading="lazy">
        </button>
        <div class="product-info">
          <div class="product-topline">
            <span>${product.categoryLabel}</span>
            <span>${product.roastLabel} Roast</span>
          </div>
          <button type="button" class="product-title-btn" data-open-pdp="${product.id}">${product.title}</button>
          <p class="product-notes">${product.notes}</p>
          <div class="product-meta-bar">
            <span class="product-price">From ${formatGBP(product.basePrice)}</span>
            <div class="product-card-actions">
              <button type="button" class="btn-card-outline" data-open-pdp="${product.id}">Details</button>
              <button type="button" class="btn-card-add" data-quick-add="${product.id}">+ Quick Add</button>
            </div>
          </div>
        </div>
      `;
      productGrid.appendChild(card);
    });
  }

  document.querySelectorAll('[data-shop-filter]').forEach((btn) => {
    btn.addEventListener('click', () => {
      state.filter = btn.dataset.shopFilter;
      document.querySelectorAll('[data-shop-filter]').forEach((b) => b.setAttribute('aria-pressed', String(b === btn)));
      renderProducts();
    });
  });

  const shopSort = document.getElementById('shop-sort');
  if (shopSort) {
    shopSort.addEventListener('change', () => {
      state.sort = shopSort.value;
      renderProducts();
    });
  }

  // Native Dialog Helper (Modern Web Guidance light-dismiss + returnValue reset)
  function wireDialogDismiss(dialogEl) {
    if (!dialogEl) return;
    let downOnBackdrop = false;
    dialogEl.addEventListener('pointerdown', (e) => {
      downOnBackdrop = e.target === dialogEl;
    });
    dialogEl.addEventListener('pointerup', (e) => {
      if (downOnBackdrop && e.target === dialogEl) {
        dialogEl.close('backdrop');
      }
      downOnBackdrop = false;
    });
    dialogEl.addEventListener('close', () => {
      dialogEl.returnValue = '';
    });
  }

  // PDP Modal
  const pdpDialog = document.getElementById('pdp-dialog');
  const closePdpBtn = document.getElementById('close-pdp-btn');
  wireDialogDismiss(pdpDialog);
  if (closePdpBtn) closePdpBtn.addEventListener('click', () => pdpDialog.close());

  function getCurrentPdpUnitPrice() {
    const product = PRODUCTS.find((p) => p.id === state.pdp.productId);
    if (!product) return 0;
    const raw = product.basePrice * (SIZE_MULTIPLIERS[state.pdp.size] || 1);
    return state.pdp.mode === 'sub' ? +(raw * 0.85).toFixed(2) : +raw.toFixed(2);
  }

  function updatePdpPriceUI() {
    const product = PRODUCTS.find((p) => p.id === state.pdp.productId);
    if (!product) return;
    const raw = +(product.basePrice * (SIZE_MULTIPLIERS[state.pdp.size] || 1)).toFixed(2);
    const unit = getCurrentPdpUnitPrice();
    const total = +(unit * state.pdp.qty).toFixed(2);

    const livePriceEl = document.getElementById('pdp-live-price');
    const wasPriceEl = document.getElementById('pdp-was-price');
    const cadenceWrap = document.getElementById('pdp-cadence-wrap');
    const addBtn = document.getElementById('pdp-add-btn');

    if (livePriceEl) livePriceEl.textContent = formatGBP(unit);
    if (wasPriceEl) {
      if (state.pdp.mode === 'sub') {
        wasPriceEl.hidden = false;
        wasPriceEl.textContent = formatGBP(raw);
      } else {
        wasPriceEl.hidden = true;
      }
    }
    if (cadenceWrap) cadenceWrap.hidden = state.pdp.mode !== 'sub';
    if (addBtn) addBtn.textContent = `Add to bag · ${formatGBP(total)}`;
  }

  function openPdp(productId) {
    const product = PRODUCTS.find((p) => p.id === productId);
    if (!product || !pdpDialog) return;

    state.pdp = {
      productId,
      mode: 'once',
      cadence: 'Every 2 weeks',
      size: '250g',
      grind: product.category === 'espresso' ? 'Espresso' : 'Whole Bean',
      qty: 1
    };

    document.getElementById('pdp-img').src = product.image;
    document.getElementById('pdp-img').alt = product.alt;
    document.getElementById('pdp-origin').textContent = `${product.origin} · ${product.categoryLabel}`;
    document.getElementById('pdp-title').textContent = product.title;
    document.getElementById('pdp-notes').textContent = `Tasting Notes: ${product.notes}`;
    document.getElementById('pdp-desc').textContent = product.description;
    document.getElementById('pdp-roast-label').textContent = product.roastLabel;
    document.getElementById('pdp-roast-marker').style.left = `${product.roastPercent}%`;
    document.getElementById('pdp-recipe-text').textContent = product.recipe;

    // Sensory bars
    const meters = document.getElementById('pdp-flavor-meters');
    meters.innerHTML = [
      ['Acidity', product.sensory.acidity],
      ['Sweetness', product.sensory.sweetness],
      ['Body', product.sensory.body]
    ].map(([label, val]) => `
      <div class="flavor-meter-row">
        <span>${label}</span>
        <div class="meter-bar-bg"><div class="meter-bar-fill" style="width:${val}%"></div></div>
        <strong>${(val / 20).toFixed(1)}/5</strong>
      </div>
    `).join('');

    // Farm ledger
    const ledger = document.getElementById('pdp-farm-ledger');
    ledger.innerHTML = Object.entries(product.ledger).map(([k, v]) => `
      <div><dt>${k}</dt><dd>${v}</dd></div>
    `).join('');

    // Reset controls
    document.querySelectorAll('input[name="pdp-mode"]').forEach((r) => { r.checked = r.value === 'once'; });
    document.querySelectorAll('.size-pill').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.size === '250g')));
    const grindSelect = document.getElementById('pdp-grind');
    if (grindSelect) grindSelect.value = state.pdp.grind;
    document.getElementById('pdp-qty-val').textContent = '1';

    updatePdpPriceUI();
    pdpDialog.showModal();
  }

  document.addEventListener('click', (e) => {
    const pdpTrigger = e.target.closest('[data-open-pdp]');
    if (pdpTrigger) {
      openPdp(pdpTrigger.dataset.openPdp);
      return;
    }
    const quickAdd = e.target.closest('[data-quick-add]');
    if (quickAdd) {
      const product = PRODUCTS.find((p) => p.id === quickAdd.dataset.quickAdd);
      if (product) {
        addToCart({
          key: `${product.id}|250g|Whole Bean|once`,
          id: product.id,
          title: product.title,
          image: product.image,
          size: '250g',
          grind: 'Whole Bean',
          mode: 'once',
          cadence: '',
          unitPrice: product.basePrice,
          qty: 1
        });
        openBagDrawer();
      }
    }
  });

  document.querySelectorAll('input[name="pdp-mode"]').forEach((radio) => {
    radio.addEventListener('change', () => {
      state.pdp.mode = radio.value;
      updatePdpPriceUI();
    });
  });

  const pdpCadence = document.getElementById('pdp-cadence');
  if (pdpCadence) {
    pdpCadence.addEventListener('change', () => {
      state.pdp.cadence = pdpCadence.value;
    });
  }

  document.querySelectorAll('.size-pill').forEach((btn) => {
    btn.addEventListener('click', () => {
      state.pdp.size = btn.dataset.size;
      document.querySelectorAll('.size-pill').forEach((b) => b.setAttribute('aria-pressed', String(b === btn)));
      updatePdpPriceUI();
    });
  });

  const pdpGrind = document.getElementById('pdp-grind');
  if (pdpGrind) {
    pdpGrind.addEventListener('change', () => {
      state.pdp.grind = pdpGrind.value;
    });
  }

  document.getElementById('pdp-qty-minus').addEventListener('click', () => {
    if (state.pdp.qty > 1) {
      state.pdp.qty -= 1;
      document.getElementById('pdp-qty-val').textContent = String(state.pdp.qty);
      updatePdpPriceUI();
    }
  });

  document.getElementById('pdp-qty-plus').addEventListener('click', () => {
    if (state.pdp.qty < 12) {
      state.pdp.qty += 1;
      document.getElementById('pdp-qty-val').textContent = String(state.pdp.qty);
      updatePdpPriceUI();
    }
  });

  document.getElementById('pdp-add-btn').addEventListener('click', () => {
    const product = PRODUCTS.find((p) => p.id === state.pdp.productId);
    if (!product) return;
    const unitPrice = getCurrentPdpUnitPrice();
    const cadence = state.pdp.mode === 'sub' ? state.pdp.cadence : '';
    addToCart({
      key: `${product.id}|${state.pdp.size}|${state.pdp.grind}|${state.pdp.mode}|${cadence}`,
      id: product.id,
      title: product.title,
      image: product.image,
      size: state.pdp.size,
      grind: state.pdp.grind,
      mode: state.pdp.mode,
      cadence,
      unitPrice,
      qty: state.pdp.qty
    });
    pdpDialog.close();
    openBagDrawer();
  });

  // Bag Drawer & Cart State
  const bagDialog = document.getElementById('bag-dialog');
  const openBagBtn = document.getElementById('open-bag-btn');
  const closeBagBtn = document.getElementById('close-bag-btn');
  wireDialogDismiss(bagDialog);

  function addToCart(entry) {
    const existing = state.cart.find((c) => c.key === entry.key);
    if (existing) {
      existing.qty += entry.qty;
    } else {
      state.cart.push(entry);
    }
    saveCart();
    renderBag();
  }

  function openBagDrawer() {
    renderBag();
    if (bagDialog && !bagDialog.open) bagDialog.showModal();
  }

  if (openBagBtn) openBagBtn.addEventListener('click', openBagDrawer);
  if (closeBagBtn) closeBagBtn.addEventListener('click', () => bagDialog.close());

  function renderBag() {
    const itemsEl = document.getElementById('bag-items');
    const countEl = document.getElementById('bag-count');
    const progressEl = document.getElementById('shipping-progress-bar');
    const shipCopyEl = document.getElementById('bag-shipping-copy');
    const subtotalEl = document.getElementById('bag-subtotal');
    const discountLine = document.getElementById('bag-discount-line');
    const discountEl = document.getElementById('bag-discount');
    const shipEl = document.getElementById('bag-shipping');
    const totalEl = document.getElementById('bag-total');
    const upsellEl = document.getElementById('bag-upsell');

    const totalItems = state.cart.reduce((sum, item) => sum + item.qty, 0);
    if (countEl) countEl.textContent = String(totalItems);

    if (!itemsEl) return;

    if (state.cart.length === 0) {
      itemsEl.innerHTML = '<p class="bag-empty-msg">Your bag is currently empty. Add fresh coffee or configure a standing subscription.</p>';
    } else {
      itemsEl.innerHTML = state.cart.map((item, idx) => `
        <div class="bag-item">
          <img src="${item.image}" alt="" width="80" height="80">
          <div>
            <p class="bag-item-title">${item.title}</p>
            <p class="bag-item-meta">${item.size} · ${item.grind}</p>
            ${item.mode === 'sub' ? `<span class="bag-item-subtag">Subscribe &amp; Save 15% · ${item.cadence}</span>` : ''}
            <div class="bag-item-controls">
              <div class="mini-qty">
                <button type="button" data-bag-dec="${idx}" aria-label="Decrease quantity">&minus;</button>
                <span>${item.qty}</span>
                <button type="button" data-bag-inc="${idx}" aria-label="Increase quantity">+</button>
              </div>
              <strong>${formatGBP(item.unitPrice * item.qty)}</strong>
              <button type="button" class="remove-item-btn" data-bag-remove="${idx}">Remove</button>
            </div>
          </div>
        </div>
      `).join('');
    }

    const hasFilters = state.cart.some((c) => c.id === 'v60-filters');
    if (upsellEl) upsellEl.hidden = hasFilters;

    const subtotal = state.cart.reduce((sum, item) => sum + item.unitPrice * item.qty, 0);
    const discount = state.promoApplied ? +(subtotal * 0.10).toFixed(2) : 0;
    const afterDiscount = Math.max(0, subtotal - discount);
    const freeShipThreshold = 28;
    const pct = Math.min(100, Math.round((afterDiscount / freeShipThreshold) * 100));
    const shipping = subtotal === 0 ? 0 : (afterDiscount >= freeShipThreshold ? 0 : 3.50);

    if (progressEl) progressEl.style.width = `${pct}%`;
    if (shipCopyEl) {
      if (subtotal === 0) {
        shipCopyEl.textContent = 'Free UK tracked shipping over £28';
      } else if (afterDiscount >= freeShipThreshold) {
        shipCopyEl.textContent = 'Unlocked free UK tracked dispatch.';
      } else {
        shipCopyEl.textContent = `Add ${formatGBP(freeShipThreshold - afterDiscount)} more for free UK tracked dispatch`;
      }
    }

    if (subtotalEl) subtotalEl.textContent = formatGBP(subtotal);
    if (discountLine && discountEl) {
      discountLine.hidden = !state.promoApplied || subtotal === 0;
      discountEl.textContent = `-${formatGBP(discount)}`;
    }
    if (shipEl) shipEl.textContent = subtotal === 0 ? formatGBP(0) : (shipping === 0 ? 'Free' : formatGBP(shipping));
    if (totalEl) totalEl.textContent = formatGBP(afterDiscount + shipping);
  }

  document.getElementById('bag-items').addEventListener('click', (e) => {
    const inc = e.target.closest('[data-bag-inc]');
    const dec = e.target.closest('[data-bag-dec]');
    const rem = e.target.closest('[data-bag-remove]');
    if (inc) {
      const idx = Number(inc.dataset.bagInc);
      state.cart[idx].qty += 1;
    } else if (dec) {
      const idx = Number(dec.dataset.bagDec);
      if (state.cart[idx].qty > 1) state.cart[idx].qty -= 1;
      else state.cart.splice(idx, 1);
    } else if (rem) {
      state.cart.splice(Number(rem.dataset.bagRemove), 1);
    } else {
      return;
    }
    saveCart();
    renderBag();
  });

  document.getElementById('add-upsell-btn').addEventListener('click', () => {
    addToCart({
      key: 'v60-filters|100pk|Paper',
      id: 'v60-filters',
      title: 'V60 02 Unbleached Filters',
      image: 'assets/sunroom-pourover.jpg',
      size: '100 pack',
      grind: 'Accessory',
      mode: 'once',
      cadence: '',
      unitPrice: 6.50,
      qty: 1
    });
  });

  const promoForm = document.getElementById('promo-form');
  const promoStatus = document.getElementById('promo-status');
  promoForm.addEventListener('submit', (e) => {
    e.preventDefault();
    const code = document.getElementById('promo-input').value.trim().toUpperCase();
    if (code === 'MORNING10') {
      state.promoApplied = true;
      promoStatus.style.color = 'var(--success)';
      promoStatus.textContent = 'MORNING10 applied: 10% roastery discount active.';
      renderBag();
    } else if (!code) {
      state.promoApplied = false;
      promoStatus.textContent = '';
      renderBag();
    } else {
      promoStatus.style.color = '#A63A2B';
      promoStatus.textContent = 'Code not recognised. Try MORNING10 for demo discount.';
    }
  });

  document.getElementById('demo-checkout-btn').addEventListener('click', () => {
    const msg = document.getElementById('bag-checkout-confirmation');
    msg.hidden = false;
    if (state.cart.length === 0) {
      msg.textContent = 'Add at least one coffee bag before running the demo checkout preview.';
      return;
    }
    msg.textContent = 'Demo checkout complete. No order has been placed or payment taken.';
    state.cart = [];
    saveCart();
    renderBag();
  });

  // Interactive Brew Ratio Calculator
  const doseSlider = document.getElementById('brew-dose-slider');
  const toggle = document.getElementById('timer-toggle');
  const clock = document.getElementById('timer-clock');
  const done = document.getElementById('brew-done');
  let remaining, deadline, timer;
  function paintTime() {
    const sec = Math.ceil(remaining / 1000);
    clock.textContent = Math.floor(sec / 60) + ':' + String(sec % 60).padStart(2, '0');
  }
  function resetClock() {
    clearInterval(timer);
    timer = null;
    const [m, s] = BREW_RECIPES[state.brew.method].time.split(':').map(Number);
    remaining = (m * 60 + s) * 1000;
    done.textContent = '';
    toggle.textContent = 'Start timer';
    paintTime();
  }
  function tick() {
    remaining = Math.max(0, deadline - Date.now());
    paintTime();
    if (!remaining) {
      clearInterval(timer);
      timer = null;
      done.textContent = 'Time’s up. Your brew is ready.';
      toggle.textContent = 'Brew again';
    }
  }
  toggle.addEventListener('click', () => {
    if (timer) {
      clearInterval(timer);
      timer = null;
      tick();
      if (remaining) toggle.textContent = 'Resume';
    } else {
      if (!remaining) resetClock();
      deadline = Date.now() + remaining;
      toggle.textContent = 'Pause';
      timer = setInterval(tick, 200);
    }
  });
  document.getElementById('timer-reset').onclick = resetClock;
  document.getElementById('save-recipe').onclick = () => {
    const spec = BREW_RECIPES[state.brew.method];
    const {method, strength, dose} = state.brew;
    const ratio = spec.ratios[strength];
    const lines = ['SUNROOM / ' + method.toUpperCase(), strength + ' · 1:' + ratio,
      dose + 'g coffee · ' + spec.temp + ' · ' + spec.cue + ' · ' + spec.time,
      ...spec.steps(dose, Math.round(dose * ratio))];
    saveText('sunroom-recipe.txt', lines.join(String.fromCharCode(10)));
  };
  resetClock();
  function updateBrewCalculator() {
    const spec = BREW_RECIPES[state.brew.method];
    const ratio = spec.ratios[state.brew.strength];
    const dose = state.brew.dose;
    const totalLiquid = Math.round(dose * ratio);
    const cups = Math.max(1, Math.round(totalLiquid / 240));
    const servingWord = state.brew.method === 'espresso'
      ? (dose >= 32 ? 'double+ shot' : 'double shot')
      : (cups === 1 ? '1 mug' : `${cups} mugs`);

    document.getElementById('dose-readout').textContent = `${dose}g · ${servingWord}`;
    document.getElementById('out-dose').textContent = `${dose}g`;
    document.getElementById('out-yield-label').textContent = spec.unitLabel;
    document.getElementById('out-water').textContent = `${totalLiquid}${state.brew.method === 'espresso' ? 'g' : 'ml'}`;
    document.getElementById('out-temp').textContent = spec.temp;
    document.getElementById('out-time').textContent = `${spec.cue} · ${spec.time}`;
    document.getElementById('pour-steps-title').textContent = `3-Step Schedule (1:${ratio})`;
    document.getElementById('pour-steps-list').innerHTML = spec.steps(dose, totalLiquid)
      .map((s) => `<li>${s}</li>`).join('');
  }

  document.querySelectorAll('[data-method]').forEach((btn) => {
    btn.addEventListener('click', () => {
      state.brew.method = btn.dataset.method;
      resetClock();
      document.querySelectorAll('[data-method]').forEach((b) => b.setAttribute('aria-pressed', String(b === btn)));
      updateBrewCalculator();
    });
  });

  document.querySelectorAll('[data-strength]').forEach((btn) => {
    btn.addEventListener('click', () => {
      state.brew.strength = btn.dataset.strength;
      document.querySelectorAll('[data-strength]').forEach((b) => b.setAttribute('aria-pressed', String(b === btn)));
      updateBrewCalculator();
    });
  });

  if (doseSlider) {
    doseSlider.addEventListener('input', () => {
      state.brew.dose = Number(doseSlider.value);
      updateBrewCalculator();
    });
  }

  // Subscription Builder
  const SUB_PROFILES = {
    'seasonal-filter': { title: 'Seasonal Filter Subscription', unit: 14.50, img: 'assets/sunroom-bag-filter.jpg' },
    'house-espresso': { title: 'Dalston House Espresso Subscription', unit: 12.50, img: 'assets/sunroom-bag-espresso.jpg' },
    'roasters-mix': { title: "Roaster's Pair Subscription", unit: 13.50, img: 'assets/sunroom-bag-filter.jpg' }
  };

  function updateSubUI() {
    const prof = SUB_PROFILES[state.sub.profile];
    const regular = prof.unit * state.sub.bags;
    const discounted = +(regular * 0.85).toFixed(2);
    const saved = +(regular - discounted).toFixed(2);
    document.getElementById('sub-total-price').textContent = `${formatGBP(discounted)} / delivery`;
    document.getElementById('sub-savings-note').textContent = `15% subscriber savings (${formatGBP(saved)} off) · ${state.sub.bags >= 2 ? 'Free UK shipping' : '+£3.50 delivery'}`;
  }

  document.querySelectorAll('[data-sub-profile]').forEach((btn) => {
    btn.addEventListener('click', () => {
      state.sub.profile = btn.dataset.subProfile;
      document.querySelectorAll('[data-sub-profile]').forEach((b) => b.setAttribute('aria-pressed', String(b === btn)));
      updateSubUI();
    });
  });

  document.querySelectorAll('[data-sub-bags]').forEach((btn) => {
    btn.addEventListener('click', () => {
      state.sub.bags = Number(btn.dataset.subBags);
      document.querySelectorAll('[data-sub-bags]').forEach((b) => b.setAttribute('aria-pressed', String(b === btn)));
      updateSubUI();
    });
  });

  document.getElementById('add-subscription-btn').addEventListener('click', () => {
    const prof = SUB_PROFILES[state.sub.profile];
    const cadenceEl = document.getElementById('sub-cadence');
    const cadenceLabel = cadenceEl.options[cadenceEl.selectedIndex].text;
    const grind = document.getElementById('sub-grind').value;
    const discountedBag = +(prof.unit * 0.85).toFixed(2);

    addToCart({
      key: `sub-${state.sub.profile}|250g|${grind}|sub|${cadenceLabel}`,
      id: `sub-${state.sub.profile}`,
      title: prof.title,
      image: prof.img,
      size: '250g bag',
      grind,
      mode: 'sub',
      cadence: cadenceLabel,
      unitPrice: discountedBag,
      qty: state.sub.bags
    });
    openBagDrawer();
  });

  // Cafe Menu Tabs (Accessible Arrow-Key Tablist)
  const menuTabs = Array.from(document.querySelectorAll('.menu-tab-btn'));
  function activateMenuTab(tab) {
    menuTabs.forEach((btn) => {
      const active = btn === tab;
      btn.setAttribute('aria-selected', String(active));
      btn.tabIndex = active ? 0 : -1;
      const panel = document.getElementById(btn.getAttribute('aria-controls'));
      if (panel) panel.hidden = !active;
    });
  }
  menuTabs.forEach((tab, index) => {
    tab.addEventListener('click', () => activateMenuTab(tab));
    tab.addEventListener('keydown', (e) => {
      if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') {
        e.preventDefault();
        const next = e.key === 'ArrowRight' ? (index + 1) % menuTabs.length : (index - 1 + menuTabs.length) % menuTabs.length;
        menuTabs[next].focus();
        activateMenuTab(menuTabs[next]);
      }
    });
  });

  // Wholesale & Newsletter Form Validation
  document.getElementById('wholesale-form').addEventListener('submit', (e) => {
    e.preventDefault();
    const biz = document.getElementById('wf-business').value.trim();
    const email = document.getElementById('wf-email').value.trim();
    const feedback = document.getElementById('wholesale-feedback');
    if (!biz || !email.includes('@')) {
      feedback.style.color = '#A63A2B';
      feedback.textContent = 'Please enter a business name and valid work email.';
      return;
    }
    feedback.style.color = 'var(--success)';
    feedback.textContent = `Demo sample request prepared for ${biz}. Our head roaster will follow up in production.`;
    e.target.reset();
  });

  document.getElementById('newsletter-form').addEventListener('submit', (e) => {
    e.preventDefault();
    const email = document.getElementById('news-email').value.trim();
    const status = document.getElementById('newsletter-status');
    if (!email.includes('@')) {
      status.textContent = 'Enter a valid email address.';
      return;
    }
    status.textContent = 'Newsletter preview only. No subscription created.';
    e.target.reset();
  });

  // Initialize
  loadCart();
  renderProducts();
  updateBrewCalculator();
  updateSubUI();
  renderBag();
})();
