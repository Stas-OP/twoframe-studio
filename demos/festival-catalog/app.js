(() => {
  'use strict';
  function saveText(name, text) {
    const link = document.createElement('a');
    link.href = URL.createObjectURL(new Blob([text],{type:'text/plain;charset=utf-8'}));
    link.download = name;
    link.click();
    setTimeout(() => URL.revokeObjectURL(link.href), 5000);
  }

  const demoPill = document.getElementById('tf-demo-pill');
  if (demoPill && window.self !== window.top) {
    demoPill.hidden = true;
  }

  const ROUTE_KEY = 'northprint_route_v2';

  const RISO_PALETTES = {
    'Risograph & Zines': ['#FF5E2B', '#1C3FAA'],
    'Art Books & Presses': ['#1E1E1E', '#E3F542'],
    'Ceramics & Objects': ['#235347', '#E6A15C'],
    'Type & Paper Goods': ['#D93829', '#0E7C7B'],
    'Food & Coffee Bar': ['#3E2723', '#F4C95D']
  };

  const state = {
    exhibitors: [],
    view: 'grid',
    search: '',
    hall: 'all',
    category: 'all',
    day: 'all',
    liveOnly: false,
    sort: 'booth',
    selectedBoothId: null,
    activeDossierId: null,
    routeIds: []
  };

  function loadRoute() {
    try {
      const saved = JSON.parse(localStorage.getItem(ROUTE_KEY));
      if (Array.isArray(saved)) state.routeIds = saved;
    } catch {
      state.routeIds = [];
    }
  }

  function saveRoute() {
    try {
      localStorage.setItem(ROUTE_KEY, JSON.stringify(state.routeIds));
    } catch {
      // Ignore storage errors
    }
  }

  // Generate unique geometric Risograph Specimen SVG per exhibitor
  function createRisoSpecimenSVG(item) {
    const [inkA, inkB] = RISO_PALETTES[item.category] || ['#111111', '#E3F542'];
    const num = item.booth.split('').reduce((acc, ch) => acc + ch.charCodeAt(0), 0);
    const variant = num % 4;
    let artwork = '';

    if (variant === 0) {
      artwork = `
        <rect width="320" height="180" fill="#FAF8F3"/>
        <circle cx="96" cy="92" r="56" fill="${inkA}" opacity="0.88"/>
        <circle cx="168" cy="92" r="56" fill="${inkB}" style="mix-blend-mode:multiply" opacity="0.85"/>
        <rect x="236" y="34" width="52" height="112" stroke="${inkA}" stroke-width="3" fill="none"/>
      `;
    } else if (variant === 1) {
      artwork = `
        <rect width="320" height="180" fill="${inkB}"/>
        <path d="M0 140 L120 30 L210 140 Z" fill="${inkA}"/>
        <circle cx="235" cy="70" r="38" fill="#FAF8F3"/>
        <line x1="24" y1="36" x2="140" y2="36" stroke="#FAF8F3" stroke-width="4"/>
      `;
    } else if (variant === 2) {
      artwork = `
        <rect width="320" height="180" fill="#F4EFE6"/>
        <rect x="30" y="28" width="90" height="124" fill="${inkA}"/>
        <rect x="92" y="48" width="110" height="90" fill="${inkB}" opacity="0.9"/>
        <circle cx="248" cy="92" r="32" stroke="${inkA}" stroke-width="6" fill="none"/>
      `;
    } else {
      artwork = `
        <rect width="320" height="180" fill="${inkA}"/>
        <rect x="44" y="28" width="232" height="124" fill="#FAF8F3"/>
        <circle cx="160" cy="90" r="42" fill="${inkB}"/>
        <line x1="44" y1="90" x2="276" y2="90" stroke="${inkA}" stroke-width="3"/>
      `;
    }

    return `<svg viewBox="0 0 320 180" class="specimen-cover-svg" aria-hidden="true">${artwork}</svg>`;
  }

  function wireDialogDismiss(dialogEl) {
    if (!dialogEl) return;
    let downOnBackdrop = false;
    dialogEl.addEventListener('pointerdown', (e) => {
      downOnBackdrop = e.target === dialogEl;
    });
    dialogEl.addEventListener('pointerup', (e) => {
      if (downOnBackdrop && e.target === dialogEl) dialogEl.close('backdrop');
      downOnBackdrop = false;
    });
    dialogEl.addEventListener('close', () => {
      dialogEl.returnValue = '';
    });
  }

  function getFilteredExhibitors() {
    const q = state.search.trim().toLowerCase();
    const list = state.exhibitors.filter((item) => {
      if (state.hall !== 'all' && item.hallId !== state.hall) return false;
      if (state.category !== 'all' && item.category !== state.category) return false;
      if (state.day !== 'all' && !item.days.includes(state.day)) return false;
      if (state.liveOnly && !item.liveEvent) return false;
      if (q) {
        const hay = `${item.booth} ${item.name} ${item.city} ${item.category} ${item.tagline} ${item.fairSpecial}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });

    if (state.sort === 'name') {
      list.sort((a, b) => a.name.localeCompare(b.name));
    } else if (state.sort === 'city') {
      list.sort((a, b) => a.city.localeCompare(b.city) || a.booth.localeCompare(b.booth));
    } else {
      list.sort((a, b) => a.booth.localeCompare(b.booth));
    }
    return list;
  }

  function buildDisciplineFilters() {
    const counts = {};
    state.exhibitors.forEach((x) => {
      counts[x.category] = (counts[x.category] || 0) + 1;
    });
    const categories = Object.keys(counts).sort();
    const targets = [
      document.getElementById('desktop-discipline-list'),
      document.getElementById('mob-discipline-list')
    ];

    targets.forEach((container) => {
      if (!container) return;
      container.innerHTML = '';

      const allBtn = document.createElement('button');
      allBtn.type = 'button';
      allBtn.className = 'disc-btn';
      allBtn.dataset.cat = 'all';
      allBtn.setAttribute('aria-pressed', String(state.category === 'all'));
      allBtn.innerHTML = `<span>All Disciplines</span><span class="disc-count">${state.exhibitors.length}</span>`;
      container.appendChild(allBtn);

      categories.forEach((cat) => {
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'disc-btn';
        btn.dataset.cat = cat;
        btn.setAttribute('aria-pressed', String(state.category === cat));
        btn.innerHTML = `<span>${cat}</span><span class="disc-count">${counts[cat]}</span>`;
        container.appendChild(btn);
      });
    });
  }

  function syncFilterUI() {
    const searchEl = document.getElementById('search-input');
    const mobSearchEl = document.getElementById('mob-search-input');
    if (searchEl && searchEl.value !== state.search) searchEl.value = state.search;
    if (mobSearchEl && mobSearchEl.value !== state.search) mobSearchEl.value = state.search;

    document.querySelectorAll('[data-hall]').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.hall === state.hall)));
    document.querySelectorAll('[data-mob-hall]').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.mobHall === state.hall)));
    document.querySelectorAll('[data-cat]').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.cat === state.category)));
    document.querySelectorAll('[data-day]').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.day === state.day)));
    document.querySelectorAll('[data-mob-day]').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.mobDay === state.day)));

    const deskLive = document.getElementById('live-only-checkbox');
    const mobLive = document.getElementById('mob-live-only');
    if (deskLive) deskLive.checked = state.liveOnly;
    if (mobLive) mobLive.checked = state.liveOnly;

    const hasActive = state.hall !== 'all' || state.category !== 'all' || state.day !== 'all' || state.liveOnly || state.search.trim() !== '';
    const dot = document.getElementById('mobile-filter-dot');
    if (dot) dot.hidden = !hasActive;
  }

  function setView(viewName) {
    state.view = viewName;
    document.querySelectorAll('[data-view-target]').forEach((btn) => {
      btn.setAttribute('aria-pressed', String(btn.dataset.viewTarget === viewName));
    });
    ['grid', 'index', 'floorplan', 'programme'].forEach((v) => {
      const panel = document.getElementById(`view-${v}`);
      if (panel) panel.hidden = v !== viewName;
    });
  }

  function toggleRoute(exhibitorId) {
    const idx = state.routeIds.indexOf(exhibitorId);
    if (idx === -1) state.routeIds.push(exhibitorId);
    else state.routeIds.splice(idx, 1);
    saveRoute();
    renderAll();
  }

  function renderGrid(filtered) {
    const grid = document.getElementById('specimen-grid');
    const empty = document.getElementById('empty-state');
    if (!grid || !empty) return;

    grid.innerHTML = '';
    empty.hidden = filtered.length > 0;

    filtered.forEach((item) => {
      const inRoute = state.routeIds.includes(item.id);
      const card = document.createElement('article');
      card.className = 'specimen-card';
      card.innerHTML = `
        <button type="button" class="specimen-cover-btn" data-open-dossier="${item.id}" aria-label="Open dossier for ${item.name}">
          ${createRisoSpecimenSVG(item)}
          <span class="specimen-booth-tag">${item.booth}</span>
          ${item.liveEvent ? '<span class="specimen-live-badge">LIVE DEMO</span>' : ''}
        </button>
        <div class="specimen-body">
          <div class="specimen-meta-line">
            <span>${item.category}</span>
            <span>${item.city}</span>
          </div>
          <button type="button" class="specimen-title-btn" data-open-dossier="${item.id}">${item.name}</button>
          <p class="specimen-tagline">${item.tagline}</p>
          <div class="specimen-foot">
            <button type="button" class="btn-spec-dossier" data-open-dossier="${item.id}">Dossier</button>
            <button type="button" class="btn-spec-route" data-toggle-route="${item.id}" aria-pressed="${inRoute}">
              ${inRoute ? 'In Route' : '+ Route'}
            </button>
          </div>
        </div>
      `;
      grid.appendChild(card);
    });
  }

  function renderIndex(filtered) {
    const tbody = document.getElementById('index-tbody');
    if (!tbody) return;
    tbody.innerHTML = '';
    filtered.forEach((item) => {
      const inRoute = state.routeIds.includes(item.id);
      const tr = document.createElement('tr');
      tr.innerHTML = `
        <td><span class="table-booth-pill">${item.booth}</span></td>
        <td><strong>${item.name}</strong></td>
        <td>${item.category}</td>
        <td>${item.city}</td>
        <td>${item.fairSpecial}</td>
        <td>
          <div class="table-action-group">
            <button type="button" class="btn-spec-dossier" data-open-dossier="${item.id}">Dossier</button>
            <button type="button" class="btn-spec-route" data-toggle-route="${item.id}" aria-pressed="${inRoute}">
              ${inRoute ? 'Saved' : '+ Route'}
            </button>
          </div>
        </td>
      `;
      tbody.appendChild(tr);
    });
  }

  function updateBoothInspector(item) {
    const nameEl = document.getElementById('insp-name');
    const metaEl = document.getElementById('insp-meta');
    const copyEl = document.getElementById('insp-copy');
    const actionsEl = document.getElementById('insp-actions');
    const dossierBtn = document.getElementById('insp-dossier-btn');
    const routeBtn = document.getElementById('insp-route-btn');

    if (!item) {
      nameEl.textContent = 'Select a booth on the map';
      metaEl.textContent = 'Click A01–B06 or C01–D06 to inspect table details.';
      copyEl.textContent = '';
      actionsEl.hidden = true;
      return;
    }

    const inRoute = state.routeIds.includes(item.id);
    nameEl.textContent = `${item.booth} · ${item.name}`;
    metaEl.textContent = `${item.hall} · ${item.category} · ${item.city}`;
    copyEl.textContent = item.tagline;
    actionsEl.hidden = false;
    dossierBtn.dataset.openDossier = item.id;
    routeBtn.dataset.toggleRoute = item.id;
    routeBtn.textContent = inRoute ? 'Remove from Route' : '+ Add to Walking Route';
  }

  function renderFloorplan(filtered) {
    const filteredIds = new Set(filtered.map((x) => x.id));
    ['hall-1', 'hall-2'].forEach((hallId) => {
      const container = document.getElementById(`floorplan-${hallId}`);
      if (!container) return;
      container.innerHTML = '';

      const booths = state.exhibitors
        .filter((x) => x.hallId === hallId)
        .sort((a, b) => a.booth.localeCompare(b.booth));

      booths.forEach((item) => {
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'map-booth-btn';
        if (!filteredIds.has(item.id)) btn.classList.add('is-dimmed');
        if (state.routeIds.includes(item.id)) btn.classList.add('is-saved');
        if (state.selectedBoothId === item.id) btn.classList.add('is-selected');
        btn.dataset.selectBooth = item.id;
        btn.innerHTML = `
          <span class="map-booth-code">${item.booth}</span>
          <span class="map-booth-name">${item.name}</span>
        `;
        container.appendChild(btn);
      });
    });

    const selectedItem = state.exhibitors.find((x) => x.id === state.selectedBoothId) || state.exhibitors[0];
    if (selectedItem) {
      state.selectedBoothId = selectedItem.id;
      updateBoothInspector(selectedItem);
    }
  }

  function renderProgramme() {
    const listEl = document.getElementById('live-programme-list');
    if (!listEl) return;
    const liveItems = state.exhibitors.filter((x) => x.liveEvent);
    listEl.innerHTML = liveItems.map((item) => `
      <article class="live-event-row">
        <div>
          <span class="live-event-meta">${item.booth} · ${item.hall}</span>
          <strong>${item.name} — ${item.category}</strong>
          <p>${item.liveEvent}</p>
        </div>
        <button type="button" class="btn-spec-dossier" data-locate-booth="${item.id}">Locate on Floorplan</button>
      </article>
    `).join('');
  }

  function renderRouteDrawer() {
    const count = state.routeIds.length;
    document.getElementById('route-count').textContent = String(count);
    document.getElementById('mobile-route-count').textContent = String(count);

    const container = document.getElementById('route-list-container');
    const estimateEl = document.getElementById('route-estimate');
    if (!container) return;

    if (count === 0) {
      estimateEl.textContent = 'Save tables across Hall 1 & Hall 2 to sequence your walking route.';
      container.innerHTML = '<p style="color:var(--muted);font-size:0.9rem;">No booths saved yet. Click "+ Route" on any exhibitor card or floorplan block.</p>';
      return;
    }

    const estMin = count * 8;
    estimateEl.textContent = `${count} booths selected · Estimated visit ~${estMin} minutes across Halls 1 & 2`;

    const saved = state.routeIds
      .map((id) => state.exhibitors.find((x) => x.id === id))
      .filter(Boolean)
      .sort((a, b) => a.booth.localeCompare(b.booth));

    const hall1 = saved.filter((x) => x.hallId === 'hall-1');
    const hall2 = saved.filter((x) => x.hallId === 'hall-2');

    let html = '';
    if (hall1.length) {
      html += `<div><h3 class="route-group-title">Stop 1 · Hall 1 Print Shed (${hall1.length})</h3>`;
      html += hall1.map((item) => `
        <div class="route-stop-card">
          <div>
            <strong>${item.booth} · ${item.name}</strong>
            <span>${item.category} · ${item.city}</span>
          </div>
          <div style="display:flex;gap:0.35rem;">
            <button type="button" class="btn-spec-dossier" data-locate-booth="${item.id}">Map</button>
            <button type="button" class="btn-spec-dossier" data-toggle-route="${item.id}">Remove</button>
          </div>
        </div>
      `).join('');
      html += '</div>';
    }
    if (hall2.length) {
      html += `<div><h3 class="route-group-title">Stop ${hall1.length ? 2 : 1} · Hall 2 Foundry (${hall2.length})</h3>`;
      html += hall2.map((item) => `
        <div class="route-stop-card">
          <div>
            <strong>${item.booth} · ${item.name}</strong>
            <span>${item.category} · ${item.city}</span>
          </div>
          <div style="display:flex;gap:0.35rem;">
            <button type="button" class="btn-spec-dossier" data-locate-booth="${item.id}">Map</button>
            <button type="button" class="btn-spec-dossier" data-toggle-route="${item.id}">Remove</button>
          </div>
        </div>
      `).join('');
      html += '</div>';
    }

    container.innerHTML = html;
  }

  function renderAll() {
    const filtered = getFilteredExhibitors();
    document.getElementById('results-summary').textContent = `Showing ${filtered.length} of ${state.exhibitors.length} exhibitors`;
    document.getElementById('nav-count-exhibitors').textContent = String(filtered.length);
    syncFilterUI();
    renderGrid(filtered);
    renderIndex(filtered);
    renderFloorplan(filtered);
    renderRouteDrawer();

    if (state.activeDossierId) {
      const btn = document.getElementById('dossier-route-btn');
      if (btn) {
        btn.textContent = state.routeIds.includes(state.activeDossierId) ? 'Saved in Walking Route' : 'Add to Walking Route';
      }
    }
  }

  // Dialogs
  const dossierDialog = document.getElementById('exhibitor-dialog');
  const routeDialog = document.getElementById('route-dialog');
  const mobFiltersDialog = document.getElementById('mobile-filters-dialog');
  wireDialogDismiss(dossierDialog);
  wireDialogDismiss(routeDialog);
  wireDialogDismiss(mobFiltersDialog);

  document.getElementById('close-dossier-btn').addEventListener('click', () => dossierDialog.close());
  document.getElementById('close-route-btn').addEventListener('click', () => routeDialog.close());
  document.getElementById('close-mobile-filters-btn').addEventListener('click', () => mobFiltersDialog.close());

  function openDossier(exhibitorId) {
    const item = state.exhibitors.find((x) => x.id === exhibitorId);
    if (!item) return;
    state.activeDossierId = item.id;

    document.getElementById('dossier-art').innerHTML = createRisoSpecimenSVG(item);
    document.getElementById('dossier-booth').textContent = item.booth;
    document.getElementById('dossier-hall').textContent = item.hall;
    document.getElementById('dossier-name').textContent = item.name;
    document.getElementById('dossier-sub').textContent = `${item.category} · ${item.city}`;
    document.getElementById('dossier-bio').textContent = item.bio;
    document.getElementById('dossier-special').textContent = item.fairSpecial;
    document.getElementById('dossier-days').textContent = `Attending: ${item.days.join(', ')}`;
    document.getElementById('dossier-handle').textContent = item.handle;

    const liveBox = document.getElementById('dossier-live-box');
    const liveTxt = document.getElementById('dossier-live-text');
    if (item.liveEvent) {
      liveBox.hidden = false;
      liveTxt.textContent = item.liveEvent;
    } else {
      liveBox.hidden = true;
    }

    const rBtn = document.getElementById('dossier-route-btn');
    rBtn.dataset.toggleRoute = item.id;
    rBtn.textContent = state.routeIds.includes(item.id) ? 'Saved in Walking Route' : 'Add to Walking Route';

    document.getElementById('dossier-locate-btn').dataset.locateBooth = item.id;
    dossierDialog.showModal();
  }

  function locateOnFloorplan(exhibitorId) {
    state.selectedBoothId = exhibitorId;
    if (dossierDialog.open) dossierDialog.close();
    if (routeDialog.open) routeDialog.close();
    setView('floorplan');
    renderAll();
    document.getElementById('view-floorplan').scrollIntoView({ behavior: 'smooth', block: 'start' });
  }

  // Event Wiring
  document.addEventListener('click', (e) => {
    const viewBtn = e.target.closest('[data-view-target]');
    if (viewBtn) {
      setView(viewBtn.dataset.viewTarget);
      return;
    }

    const dossierTrigger = e.target.closest('[data-open-dossier]');
    if (dossierTrigger) {
      openDossier(dossierTrigger.dataset.openDossier);
      return;
    }

    const routeToggle = e.target.closest('[data-toggle-route]');
    if (routeToggle) {
      toggleRoute(routeToggle.dataset.toggleRoute);
      return;
    }

    const locateBtn = e.target.closest('[data-locate-booth]');
    if (locateBtn) {
      locateOnFloorplan(locateBtn.dataset.locateBooth);
      return;
    }

    const selectBooth = e.target.closest('[data-select-booth]');
    if (selectBooth) {
      state.selectedBoothId = selectBooth.dataset.selectBooth;
      renderFloorplan(getFilteredExhibitors());
      return;
    }

    const hallBtn = e.target.closest('[data-hall], [data-mob-hall]');
    if (hallBtn) {
      state.hall = hallBtn.dataset.hall || hallBtn.dataset.mobHall;
      renderAll();
      return;
    }

    const catBtn = e.target.closest('[data-cat]');
    if (catBtn) {
      state.category = catBtn.dataset.cat;
      renderAll();
      return;
    }

    const dayBtn = e.target.closest('[data-day], [data-mob-day]');
    if (dayBtn) {
      state.day = dayBtn.dataset.day || dayBtn.dataset.mobDay;
      renderAll();
    }
  });

  document.getElementById('search-input').addEventListener('input', (e) => {
    state.search = e.target.value;
    renderAll();
  });
  document.getElementById('mob-search-input').addEventListener('input', (e) => {
    state.search = e.target.value;
    renderAll();
  });

  document.getElementById('live-only-checkbox').addEventListener('change', (e) => {
    state.liveOnly = e.target.checked;
    renderAll();
  });
  document.getElementById('mob-live-only').addEventListener('change', (e) => {
    state.liveOnly = e.target.checked;
    renderAll();
  });

  document.getElementById('sort-select').addEventListener('change', (e) => {
    state.sort = e.target.value;
    renderAll();
  });

  function resetAllFilters() {
    state.search = '';
    state.hall = 'all';
    state.category = 'all';
    state.day = 'all';
    state.liveOnly = false;
    renderAll();
  }

  document.getElementById('reset-filters-btn').addEventListener('click', resetAllFilters);
  document.getElementById('empty-reset-btn').addEventListener('click', resetAllFilters);
  document.getElementById('mob-reset-btn').addEventListener('click', resetAllFilters);
  document.getElementById('mob-apply-btn').addEventListener('click', () => mobFiltersDialog.close());

  document.getElementById('open-mobile-filters-btn').addEventListener('click', () => mobFiltersDialog.showModal());
  document.getElementById('open-route-btn').addEventListener('click', () => routeDialog.showModal());
  document.getElementById('mobile-route-btn').addEventListener('click', () => routeDialog.showModal());

  document.getElementById('clear-route-btn').addEventListener('click', () => {
    state.routeIds = [];
    saveRoute();
    renderAll();
  });

  for (const id of ['copy-route-btn','download-route']) document.getElementById(id).addEventListener('click', async () => {
    const status = document.getElementById('route-copy-status');
    const items = state.routeIds
      .map((id) => state.exhibitors.find((x) => x.id === id))
      .filter(Boolean)
      .sort((a, b) => a.booth.localeCompare(b.booth));
    if (!items.length) {
      status.textContent = 'Save at least one booth before copying.';
      return;
    }
    const text = "NORTHPRINT '27 WALKING ROUTE\n" + items.map((x) => `${x.booth} (${x.hall}) — ${x.name}`).join('\n');
    try {
      if (id === 'download-route') {
        saveText('northprint-route.txt', text);
        status.textContent = 'Route prepared for offline use.';
        return;
      }
      await navigator.clipboard.writeText(text);
      status.textContent = 'Copied walking route to clipboard.';
    } catch {
      status.textContent = `Copy unavailable. Use Download .txt instead.`;
    }
  });

  // `/` search keyboard shortcut
  document.addEventListener('keydown', (e) => {
    if (e.key === '/' && !['INPUT', 'TEXTAREA', 'SELECT'].includes(document.activeElement?.tagName)) {
      e.preventDefault();
      document.getElementById('search-input')?.focus();
    }
  });

  // Load Exhibitors JSON
  async function init() {
    loadRoute();
    try {
      const res = await fetch('exhibitors.json');
      state.exhibitors = await res.json();
      state.routeIds = [...new Set(state.routeIds)].filter(id => state.exhibitors.some(x => x.id === id));
    } catch {
      state.exhibitors = [];
    }
    buildDisciplineFilters();
    renderProgramme();
    renderAll();
  }

  init();
})();
