(() => {
  'use strict';

  const demoPill = document.getElementById('tf-demo-pill');
  if (demoPill && window.self !== window.top) {
    demoPill.hidden = true;
  }

  const PLAN_KEY = 'tideline_plan_v2';
  const VIEWS = ['home', 'lineup', 'timetable', 'map', 'info'];

  const STAGES = {
    main: {
      code: 'STAGE 01',
      name: 'Main Pavilion',
      desc: 'Covered oceanfront timber arena hosting full live bands and headline evening performances (1,800 capacity).',
      walk: ['4 min to Harbour Tent', '6 min to Cinema Pier', '3 min to Talks & Food Lawn']
    },
    harbour: {
      code: 'STAGE 02',
      name: 'Harbour Tent',
      desc: 'Tented four-point sound-system tent tuned for electronic live sets and late-night coastal DJ sessions.',
      walk: ['4 min to Main Pavilion', '5 min to Cinema Pier', '4 min to Talks & Food Lawn']
    },
    cinema: {
      code: 'PIER DECK 03',
      name: 'Cinema Pier',
      desc: 'Open-air seated boardwalk screen over the tide with wireless high-fidelity headphones and captioned shorts.',
      walk: ['6 min to Main Pavilion', '5 min to Harbour Tent', '4 min to Talks & Food Lawn']
    },
    lawn: {
      code: 'ZONE 04',
      name: 'Talks & Food Lawn',
      desc: 'Open-fire coastal tasting kitchen, chef conversations, and shaded long tables beside the promenade.',
      walk: ['3 min to Main Pavilion', '4 min to Harbour Tent', '4 min to Cinema Pier']
    }
  };

  const state = {
    sessions: [],
    view: 'home',
    planIds: [],
    lineup: { day: 'all', stage: 'all', genre: 'all', search: '' },
    tt: { day: 'Fri', mode: 'grid', timeWindow: 'all', stage: 'all', search: '' },
    mapStage: 'main',
    mapDay: 'Fri',
    activeSessionId: null
  };

  // Native Dialog Dismiss Helper (Modern Web Guidance)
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

  // Persistence + URL ?plan= hydration
  function loadPlan() {
    try {
      const params = new URLSearchParams(window.location.search);
      const urlPlan = params.get('plan');
      const valid = ids => [...new Set(ids)].filter(id => state.sessions.some(s => s.id === id));
      if (urlPlan) {
        state.planIds = valid(urlPlan.split(','));
        return;
      }
      const saved = JSON.parse(localStorage.getItem(PLAN_KEY));
      if (Array.isArray(saved)) state.planIds = valid(saved);
    } catch {
      state.planIds = [];
    }
  }

  function savePlan() {
    try {
      const url = new URL(location.href);
      url.searchParams.delete('plan');
      history.replaceState(null, '', url);
      localStorage.setItem(PLAN_KEY, JSON.stringify(state.planIds));
    } catch {
      // Ignore storage errors
    }
  }

  // Clash Detection Helpers
  function findConflicts(list) {
    const pairs = [];
    const conflictingIds = new Set();
    for (let i = 0; i < list.length; i += 1) {
      for (let j = i + 1; j < list.length; j += 1) {
        const a = list[i];
        const b = list[j];
        if (a.day === b.day && a.startMin < b.endMin && b.startMin < a.endMin) {
          pairs.push([a, b]);
          conflictingIds.add(a.id);
          conflictingIds.add(b.id);
        }
      }
    }
    return { pairs, conflictingIds };
  }

  function getSavedSessions() {
    return state.planIds
      .map((id) => state.sessions.find((s) => s.id === id))
      .filter(Boolean);
  }

  function getSessionConflicts(sessionObj) {
    return getSavedSessions().filter(
      (s) => s.id !== sessionObj.id && s.day === sessionObj.day && s.startMin < sessionObj.endMin && sessionObj.startMin < s.endMin
    );
  }

  function togglePlan(sessionId) {
    const idx = state.planIds.indexOf(sessionId);
    if (idx === -1) state.planIds.push(sessionId);
    else state.planIds.splice(idx, 1);
    savePlan();
    renderAll();
  }

  // Canvas Ambient Tidal Wave Animation on Overview Hero
  let waveRaf = null;
  let wavePhase = 0;
  const tideCanvas = document.getElementById('tide-canvas');

  function drawTideFrame(animate) {
    if (!tideCanvas) return;
    const ctx = tideCanvas.getContext('2d');
    if (!ctx) return;
    const w = tideCanvas.width;
    const h = tideCanvas.height;
    if (!w || !h) return;

    ctx.clearRect(0, 0, w, h);

    const curves = [
      { yBase: h * 0.62, amp: 18, freq: 0.008, color: 'rgba(32, 201, 151, 0.35)', offset: 0 },
      { yBase: h * 0.70, amp: 22, freq: 0.006, color: 'rgba(255, 77, 46, 0.42)', offset: 1.6 },
      { yBase: h * 0.78, amp: 14, freq: 0.010, color: 'rgba(229, 159, 28, 0.30)', offset: 3.1 }
    ];

    curves.forEach((c) => {
      ctx.beginPath();
      for (let x = 0; x <= w; x += 12) {
        const y = c.yBase + Math.sin(x * c.freq + wavePhase + c.offset) * c.amp;
        if (x === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.strokeStyle = c.color;
      ctx.lineWidth = 2;
      ctx.stroke();
    });

    if (animate && state.view === 'home') {
      wavePhase += 0.014;
      waveRaf = requestAnimationFrame(() => drawTideFrame(true));
    }
  }

  function syncCanvasSize() {
    if (!tideCanvas || !tideCanvas.parentElement) return;
    const rect = tideCanvas.parentElement.getBoundingClientRect();
    tideCanvas.width = Math.max(300, Math.floor(rect.width));
    tideCanvas.height = Math.max(240, Math.floor(rect.height));
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (waveRaf) cancelAnimationFrame(waveRaf);
    drawTideFrame(!reduced && state.view === 'home');
  }

  if (tideCanvas && 'ResizeObserver' in window) {
    new ResizeObserver(syncCanvasSize).observe(tideCanvas.parentElement);
  }

  // Multi-View Hash Navigation
  function switchView(viewName, updateHash = true) {
    const clean = VIEWS.includes(viewName) ? viewName : 'home';
    state.view = clean;

    VIEWS.forEach((v) => {
      const section = document.getElementById(`view-${v}`);
      if (section) section.hidden = v !== clean;
    });

    document.querySelectorAll('[data-nav-view]').forEach((el) => {
      if (el.tagName === 'BUTTON') {
        el.setAttribute('aria-pressed', String(el.dataset.navView === clean));
      }
    });

    if (updateHash && window.location.hash !== `#${clean}`) {
      history.replaceState(null, '', `#${clean}`);
    }

    if (clean === 'home') {
      syncCanvasSize();
    } else if (waveRaf) {
      cancelAnimationFrame(waveRaf);
      waveRaf = null;
    }

    window.scrollTo({ top: 0, behavior: 'auto' });
  }

  // Render View 1: Overview Poster Bill & Weekend Glance
  function renderOverview() {
    const billEl = document.getElementById('poster-bill-canvas');
    const glanceEl = document.getElementById('day-glance-grid');
    if (!billEl || !glanceEl || !state.sessions.length) return;

    const headliners = state.sessions.filter((s) => s.isHeadliner);
    const featuredMusic = state.sessions.filter((s) => !s.isHeadliner && ['Live Band', 'Electronic', 'Jazz & Soul'].includes(s.genre));
    const cinemaTalks = state.sessions.filter((s) => ['Cinema', 'Talks & Food'].includes(s.genre));

    billEl.innerHTML = `
      <div>
        <p class="bill-tier-label">HEADLINE SETS</p>
        <div class="bill-headliners">
          ${headliners.map((s) => `<button type="button" class="bill-act-lg" data-open-session="${s.id}">${s.artist.toUpperCase()}</button>`).join('')}
        </div>
      </div>
      <div>
        <p class="bill-tier-label">LIVE BANDS, ELECTRONIC &amp; COASTAL JAZZ</p>
        <div class="bill-mid-acts">
          ${featuredMusic.map((s) => `<button type="button" class="bill-act-md" data-open-session="${s.id}">${s.artist}</button>`).join('')}
        </div>
      </div>
      <div>
        <p class="bill-tier-label">CINEMA PIER SCREENINGS &amp; TALKS LAWN</p>
        <div class="bill-small-acts">
          ${cinemaTalks.map((s) => `<button type="button" class="bill-act-sm" data-open-session="${s.id}">${s.artist} · ${s.day}</button>`).join('')}
        </div>
      </div>
    `;

    const daysMeta = [
      { key: 'Fri', title: 'Friday 18 Jun', desc: 'Opening twilight harbour sets & coastal film shorts' },
      { key: 'Sat', title: 'Saturday 19 Jun', desc: 'Full four-stage programme until midnight' },
      { key: 'Sun', title: 'Sunday 20 Jun', desc: 'Long-table brunch sessions & closing sunset pavilion' }
    ];

    glanceEl.innerHTML = daysMeta.map((d) => {
      const sets = state.sessions.filter((s) => s.day === d.key);
      const top = sets.filter((s) => s.isHeadliner).concat(sets).slice(0, 3);
      return `
        <article class="day-glance-card">
          <div>
            <span class="glance-meta">${sets.length} SESSIONS &middot; 4 STAGES</span>
            <h3>${d.title}</h3>
            <p style="margin:0.25rem 0 0.65rem;font-size:0.86rem;color:var(--muted);">${d.desc}</p>
            <ul class="glance-highlights">
              ${top.map((t) => `<li><strong>${t.artist}</strong> (${t.start} &middot; ${t.stageName})</li>`).join('')}
            </ul>
          </div>
          <button type="button" class="btn-outline-dark" data-jump-tt-day="${d.key}">View ${d.key} Timetable &rarr;</button>
        </article>
      `;
    }).join('');
  }

  // Render View 2: Lineup Cards
  function renderLineup() {
    const grid = document.getElementById('lineup-cards-grid');
    const readout = document.getElementById('lineup-count-readout');
    if (!grid || !readout) return;

    const q = state.lineup.search.trim().toLowerCase();
    const list = state.sessions.filter((s) => {
      if (state.lineup.day !== 'all' && s.day !== state.lineup.day) return false;
      if (state.lineup.stage !== 'all' && s.stageId !== state.lineup.stage) return false;
      if (state.lineup.genre !== 'all' && s.genre !== state.lineup.genre) return false;
      if (q && !`${s.artist} ${s.origin} ${s.genre} ${s.stageName} ${s.blurb}`.toLowerCase().includes(q)) return false;
      return true;
    });

    readout.textContent = `Showing ${list.length} of ${state.sessions.length} sessions`;
    grid.innerHTML = list.map((s) => {
      const saved = state.planIds.includes(s.id);
      return `
        <article class="lineup-card">
          <div class="lineup-poster-top" data-stage="${s.stageId}">
            <span class="lineup-time-stamp">${s.dateLabel} &middot; ${s.start}–${s.end}</span>
            ${s.isHeadliner ? '<span class="headliner-pill">HEADLINER</span>' : ''}
          </div>
          <div class="lineup-card-body">
            <span class="lineup-stage-meta">${s.stageName} &middot; ${s.genre}</span>
            <button type="button" class="lineup-title-btn" data-open-session="${s.id}">${s.artist}</button>
            <p class="lineup-blurb">${s.blurb}</p>
            <div class="lineup-card-foot">
              <span class="lineup-stage-meta">${s.origin}</span>
              <button type="button" class="btn-save-set" data-toggle-plan="${s.id}" aria-pressed="${saved}">
                ${saved ? 'In My Plan' : '+ Save'}
              </button>
            </div>
          </div>
        </article>
      `;
    }).join('');
  }

  // Render View 3: Clashfinder Timetable + Mobile Compact List
  function renderTimetable() {
    const cfWrap = document.getElementById('clashfinder-container');
    const listWrap = document.getElementById('timetable-list-container');
    const summaryEl = document.getElementById('tt-summary-label');
    const alertEl = document.getElementById('tt-clash-alert');
    if (!cfWrap || !listWrap) return;

    const q = state.tt.search.trim().toLowerCase();
    const daySets = state.sessions.filter((s) => {
      if (s.day !== state.tt.day) return false;
      if (state.tt.stage !== 'all' && s.stageId !== state.tt.stage) return false;
      if (state.tt.timeWindow === 'afternoon' && s.startMin >= 17 * 60) return false;
      if (state.tt.timeWindow === 'evening' && (s.startMin < 17 * 60 || s.startMin >= 21 * 60)) return false;
      if (state.tt.timeWindow === 'late' && s.startMin < 21 * 60) return false;
      if (q && !`${s.artist} ${s.genre} ${s.stageName}`.toLowerCase().includes(q)) return false;
      return true;
    }).sort((a, b) => a.startMin - b.startMin);

    const { conflictingIds } = findConflicts(getSavedSessions());
    summaryEl.textContent = `${daySets.length} sessions on ${state.tt.day} (${state.tt.mode === 'grid' ? 'Clashfinder Grid' : 'Compact List'})`;
    if (alertEl) alertEl.hidden = conflictingIds.size === 0;

    // Mobile default or user explicitly picked List mode
    const useList = state.tt.mode === 'list' || window.innerWidth <= 860;
    cfWrap.hidden = useList;
    listWrap.hidden = !useList;

    // 1. Desktop Clashfinder Grid (13:00 to 24:00 = 780..1440 min, 11 hour columns)
    const START_MIN = 13 * 60;
    const SPAN_MIN = 11 * 60;
    const hours = ['13:00', '14:00', '15:00', '16:00', '17:00', '18:00', '19:00', '20:00', '21:00', '22:00', '23:00'];
    const stageKeys = state.tt.stage === 'all' ? ['main', 'harbour', 'cinema', 'lawn'] : [state.tt.stage];

    cfWrap.innerHTML = `
      <div class="cf-grid-table">
        <div class="cf-hours-row">
          <div class="cf-corner">${state.tt.day} Stages</div>
          ${hours.map((h) => `<div class="cf-hour-cell">${h}</div>`).join('')}
        </div>
        ${stageKeys.map((stId) => {
          const laneSets = daySets.filter((s) => s.stageId === stId);
          return `
            <div class="cf-stage-row">
              <div class="cf-stage-label">
                <strong>${STAGES[stId].name}</strong>
                <span>${STAGES[stId].code}</span>
              </div>
              <div class="cf-lane">
                ${laneSets.map((s) => {
                  const leftPct = Math.max(0, ((s.startMin - START_MIN) / SPAN_MIN) * 100);
                  const widthPct = Math.min(100 - leftPct, Math.max(6, ((s.endMin - s.startMin) / SPAN_MIN) * 100));
                  const isSaved = state.planIds.includes(s.id);
                  const isClash = conflictingIds.has(s.id);
                  return `
                    <button
                      type="button"
                      class="cf-block${isSaved ? ' is-saved' : ''}${isClash ? ' is-clashing' : ''}"
                      data-stage="${s.stageId}"
                      data-open-session="${s.id}"
                      style="left:${leftPct.toFixed(2)}%;width:${widthPct.toFixed(2)}%;">
                      <span class="cf-block-time">${s.start}–${s.end}</span>
                      <span class="cf-block-title">${s.artist}</span>
                      <span class="cf-block-status">${isClash ? 'CLASH' : (isSaved ? 'In Plan' : s.genre)}</span>
                    </button>
                  `;
                }).join('')}
              </div>
            </div>
          `;
        }).join('')}
      </div>
    `;

    // 2. Compact List / Mobile Stream grouped by Afternoon / Evening / Late
    const periods = [
      { label: 'Afternoon · 13:00–16:59', sets: daySets.filter((s) => s.startMin < 17 * 60) },
      { label: 'Sunset & Evening · 17:00–20:59', sets: daySets.filter((s) => s.startMin >= 17 * 60 && s.startMin < 21 * 60) },
      { label: 'Late Night · 21:00+', sets: daySets.filter((s) => s.startMin >= 21 * 60) }
    ].filter((p) => p.sets.length > 0);

    listWrap.innerHTML = periods.length
      ? periods.map((p) => `
          <div>
            <h2 class="tt-period-heading">${p.label}</h2>
            ${p.sets.map((s) => {
              const saved = state.planIds.includes(s.id);
              const clash = conflictingIds.has(s.id);
              return `
                <article class="tt-list-card${clash ? ' is-clashing' : ''}" data-stage="${s.stageId}">
                  <div>
                    <div class="tt-list-time">${s.start}–${s.end} &middot; ${s.stageName} ${clash ? '· TIME CLASH' : ''}</div>
                    <button type="button" class="lineup-title-btn" data-open-session="${s.id}">${s.artist}</button>
                    <p style="margin:0.15rem 0 0;font-size:0.82rem;color:var(--muted);">${s.genre} &middot; ${s.origin}</p>
                  </div>
                  <button type="button" class="btn-save-set" data-toggle-plan="${s.id}" aria-pressed="${saved}">
                    ${saved ? 'In Plan' : '+ Save'}
                  </button>
                </article>
              `;
            }).join('')}
          </div>
        `).join('')
      : '<p style="color:var(--muted);">No sessions match the selected filters for this day.</p>';
  }

  // Render View 4: Seafront Map & Stage Inspector
  function renderMapInspector() {
    const stageInfo = STAGES[state.mapStage] || STAGES.main;
    document.getElementById('map-insp-pill').textContent = stageInfo.code;
    document.getElementById('map-insp-title').textContent = stageInfo.name;
    document.getElementById('map-insp-desc').textContent = stageInfo.desc;

    document.getElementById('map-walk-list').innerHTML = stageInfo.walk.map((w) => `<li>${w}</li>`).join('');

    document.querySelectorAll('[data-map-stage]').forEach((el) => {
      if (el.tagName === 'BUTTON') {
        el.setAttribute('aria-pressed', String(el.dataset.mapStage === state.mapStage));
      } else {
        el.style.opacity = el.dataset.mapStage === state.mapStage ? '1' : '0.78';
      }
    });

    document.querySelectorAll('[data-map-day]').forEach((btn) => {
      btn.setAttribute('aria-pressed', String(btn.dataset.mapDay === state.mapDay));
    });

    const runs = state.sessions
      .filter((s) => s.stageId === state.mapStage && s.day === state.mapDay)
      .sort((a, b) => a.startMin - b.startMin);

    document.getElementById('map-stage-runs').innerHTML = runs.map((s) => {
      const saved = state.planIds.includes(s.id);
      return `
        <div class="stage-run-row">
          <div>
            <span>${s.start}–${s.end} &middot; ${s.genre}</span>
            <strong>${s.artist}</strong>
          </div>
          <button type="button" class="btn-save-set" data-toggle-plan="${s.id}" aria-pressed="${saved}">
            ${saved ? 'Saved' : '+ Save'}
          </button>
        </div>
      `;
    }).join('');
  }

  // Render My Plan Drawer + Smart Clash Resolver
  function renderPlanDrawer() {
    const saved = getSavedSessions().sort((a, b) => a.startMin - b.startMin);
    const { pairs } = findConflicts(saved);

    document.getElementById('topbar-plan-count').textContent = String(saved.length);
    document.getElementById('bot-plan-count').textContent = String(saved.length);
    document.getElementById('topbar-clash-dot').hidden = pairs.length === 0;

    const body = document.getElementById('plan-scroll-body');
    const sub = document.getElementById('plan-sub-copy');
    if (!body || !sub) return;

    sub.textContent = saved.length
      ? `${saved.length} saved sets · ${pairs.length ? `${pairs.length} time clash to resolve` : 'Zero time clashes'}`
      : 'Save sets from the poster, lineup, or Clashfinder timetable.';

    if (!saved.length) {
      body.innerHTML = '<p style="color:var(--muted);font-size:0.9rem;">Your weekend plan is empty. Add sets across Friday, Saturday, and Sunday to check time overlaps and export an .ics calendar file.</p>';
      return;
    }

    let html = '';

    if (pairs.length > 0) {
      html += pairs.map(([a, b]) => `
        <div class="clash-resolver-box">
          <strong>Time Overlap on ${a.day} (${a.start}–${a.end} vs ${b.start}–${b.end})</strong>
          <div class="clash-resolver-btns">
            <button type="button" class="btn-resolve-keep" data-keep-id="${a.id}" data-drop-id="${b.id}">Keep ${a.artist}</button>
            <button type="button" class="btn-resolve-keep" data-keep-id="${b.id}" data-drop-id="${a.id}">Keep ${b.artist}</button>
          </div>
        </div>
      `).join('');
    }

    ['Fri', 'Sat', 'Sun'].forEach((dayKey) => {
      const dayItems = saved.filter((s) => s.day === dayKey);
      if (!dayItems.length) return;
      html += `<div><h3 class="plan-day-title">${dayItems[0].dateLabel} (${dayItems.length})</h3>`;
      html += dayItems.map((s) => `
        <div class="plan-item-card" data-stage="${s.stageId}">
          <div>
            <span>${s.start}–${s.end} &middot; ${s.stageName}</span>
            <strong>${s.artist}</strong>
          </div>
          <button type="button" class="btn-save-set" data-toggle-plan="${s.id}" aria-pressed="true">Remove</button>
        </div>
      `).join('');
      html += '</div>';
    });

    body.innerHTML = html;
  }

  // Session Dossier Dialog
  const sessionDialog = document.getElementById('session-dialog');
  const planDialog = document.getElementById('plan-dialog');
  wireDialogDismiss(sessionDialog);
  wireDialogDismiss(planDialog);
  document.getElementById('close-sess-btn').addEventListener('click', () => sessionDialog.close());
  document.getElementById('close-plan-btn').addEventListener('click', () => planDialog.close());

  function openSessionDossier(id) {
    const s = state.sessions.find((x) => x.id === id);
    if (!s) return;
    state.activeSessionId = id;

    document.getElementById('sess-stage-band').dataset.stage = s.stageId;
    document.getElementById('sess-stage-name').textContent = s.stageName;
    document.getElementById('sess-time-badge').textContent = `${s.dateLabel} · ${s.start}–${s.end}`;
    document.getElementById('sess-origin').textContent = `${s.genre} · ${s.origin}`;
    document.getElementById('sess-artist').textContent = s.artist;
    document.getElementById('sess-blurb').textContent = s.blurb;
    document.getElementById('sess-access').textContent = s.access;
    document.getElementById('sess-walk').textContent = (STAGES[s.stageId]?.walk[0]) || '3 min seafront walk';

    const conflicts = getSessionConflicts(s);
    const clashBox = document.getElementById('sess-clash-alert');
    const clashTxt = document.getElementById('sess-clash-text');
    if (conflicts.length) {
      clashBox.hidden = false;
      clashTxt.textContent = `Overlaps with your saved set: ${conflicts.map((c) => `${c.artist} (${c.start}–${c.end})`).join(', ')}.`;
    } else {
      clashBox.hidden = true;
    }

    const planBtn = document.getElementById('sess-toggle-plan-btn');
    const inPlan = state.planIds.includes(s.id);
    planBtn.textContent = inPlan ? 'Remove from My Plan' : 'Add to My Plan';
    planBtn.dataset.togglePlan = s.id;

    document.getElementById('sess-show-map-btn').dataset.jumpStageMap = s.stageId;
    sessionDialog.showModal();
  }

  function renderAll() {
    renderOverview();
    renderLineup();
    renderTimetable();
    renderMapInspector();
    renderPlanDrawer();

    if (state.activeSessionId) {
      const btn = document.getElementById('sess-toggle-plan-btn');
      if (btn) {
        btn.textContent = state.planIds.includes(state.activeSessionId) ? 'Remove from My Plan' : 'Add to My Plan';
      }
    }
  }

  // Event Delegation
  document.addEventListener('click', (e) => {
    const navTrigger = e.target.closest('[data-nav-view]');
    if (navTrigger) {
      e.preventDefault();
      switchView(navTrigger.dataset.navView);
      return;
    }

    const jumpDay = e.target.closest('[data-jump-tt-day]');
    if (jumpDay) {
      state.tt.day = jumpDay.dataset.jumpTtDay;
      syncDayPills();
      renderTimetable();
      switchView('timetable');
      return;
    }

    const openSess = e.target.closest('[data-open-session]');
    if (openSess) {
      openSessionDossier(openSess.dataset.openSession);
      return;
    }

    const toggleBtn = e.target.closest('[data-toggle-plan]');
    if (toggleBtn) {
      togglePlan(toggleBtn.dataset.togglePlan);
      return;
    }

    const resolveBtn = e.target.closest('[data-drop-id]');
    if (resolveBtn) {
      const dropId = resolveBtn.dataset.dropId;
      state.planIds = state.planIds.filter((id) => id !== dropId);
      savePlan();
      renderAll();
      return;
    }

    const mapJump = e.target.closest('[data-jump-stage-map]');
    if (mapJump) {
      state.mapStage = mapJump.dataset.jumpStageMap;
      if (sessionDialog.open) sessionDialog.close();
      renderMapInspector();
      switchView('map');
      return;
    }

    const mapStageNode = e.target.closest('[data-map-stage]');
    if (mapStageNode) {
      state.mapStage = mapStageNode.dataset.mapStage;
      renderMapInspector();
      return;
    }

    const mapDayBtn = e.target.closest('[data-map-day]');
    if (mapDayBtn) {
      state.mapDay = mapDayBtn.dataset.mapDay;
      renderMapInspector();
      return;
    }

    const lineupDay = e.target.closest('[data-lineup-day]');
    if (lineupDay) {
      state.lineup.day = lineupDay.dataset.lineupDay;
      document.querySelectorAll('[data-lineup-day]').forEach((b) => b.setAttribute('aria-pressed', String(b === lineupDay)));
      renderLineup();
      return;
    }

    const lineupStage = e.target.closest('[data-lineup-stage]');
    if (lineupStage) {
      state.lineup.stage = lineupStage.dataset.lineupStage;
      document.querySelectorAll('[data-lineup-stage]').forEach((b) => b.setAttribute('aria-pressed', String(b === lineupStage)));
      renderLineup();
      return;
    }

    const ttDay = e.target.closest('[data-tt-day]');
    if (ttDay) {
      state.tt.day = ttDay.dataset.ttDay;
      syncDayPills();
      renderTimetable();
      return;
    }

    const ttMode = e.target.closest('[data-tt-mode]');
    if (ttMode) {
      state.tt.mode = ttMode.dataset.ttMode;
      document.querySelectorAll('[data-tt-mode]').forEach((b) => b.setAttribute('aria-pressed', String(b === ttMode)));
      renderTimetable();
      return;
    }

    const timeJump = e.target.closest('[data-time-window]');
    if (timeJump) {
      state.tt.timeWindow = timeJump.dataset.timeWindow;
      document.querySelectorAll('[data-time-window]').forEach((b) => b.setAttribute('aria-pressed', String(b === timeJump)));
      renderTimetable();
      return;
    }

    const ttStage = e.target.closest('[data-tt-stage]');
    if (ttStage) {
      state.tt.stage = ttStage.dataset.ttStage;
      document.querySelectorAll('[data-tt-stage]').forEach((b) => b.setAttribute('aria-pressed', String(b === ttStage)));
      renderTimetable();
    }
  });

  function syncDayPills() {
    document.querySelectorAll('[data-tt-day]').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.ttDay === state.tt.day)));
  }

  // SVG Map Keyboard Support
  document.querySelectorAll('.map-stage-node').forEach((g) => {
    g.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        state.mapStage = g.dataset.mapStage;
        renderMapInspector();
      }
    });
  });

  document.getElementById('lineup-genre').addEventListener('change', (e) => {
    state.lineup.genre = e.target.value;
    renderLineup();
  });
  document.getElementById('lineup-search').addEventListener('input', (e) => {
    state.lineup.search = e.target.value;
    renderLineup();
  });
  document.getElementById('tt-search').addEventListener('input', (e) => {
    state.tt.search = e.target.value;
    renderTimetable();
  });

  document.getElementById('open-plan-btn').addEventListener('click', () => planDialog.showModal());
  document.getElementById('mobile-plan-btn').addEventListener('click', () => planDialog.showModal());
  document.getElementById('clear-plan-btn').addEventListener('click', () => {
    state.planIds = [];
    savePlan();
    renderAll();
  });

  document.getElementById('copy-plan-link-btn').addEventListener('click', async () => {
    const fb = document.getElementById('plan-feedback');
    if (!state.planIds.length) {
      fb.textContent = 'Save at least one set before creating a share link.';
      return;
    }
    const url = new URL(window.location.href);
    url.searchParams.set('plan', state.planIds.join(','));
    url.hash = '#timetable';
    try {
      await navigator.clipboard.writeText(url.toString());
      fb.textContent = 'Copied shareable timetable link with your saved sets.';
    } catch {
      fb.textContent = `Copy this link: ${url.toString()}`;
    }
  });

  // Real RFC-5545 .ics Calendar Export
  document.getElementById('export-ics-btn').addEventListener('click', () => {
    const saved = getSavedSessions();
    const fb = document.getElementById('plan-feedback');
    if (!saved.length) {
      fb.textContent = 'Add sets to your plan before exporting an .ics calendar file.';
      return;
    }
    // Brighton is on British Summer Time throughout this festival.
    const stamp = date => date.toISOString().replace(/[-:]/g, '').slice(0,15) + 'Z';
    const toICS = (day,min) => stamp(new Date(Date.UTC(2027,5,{Fri:18,Sat:19,Sun:20}[day],0,min-60)));
    const now = stamp(new Date());
    const escapeText = text => text.replace(/[\\,;]/g, c => '\\' + c).replace(/\r?\n/g,'\\n');
    function fold(line) {
      let result = '', bytes = 0;
      const encoder = new TextEncoder();
      for (const char of line) {
        const size = encoder.encode(char).length;
        if (bytes + size > 75) { result += '\r\n '; bytes = 1; }
        result += char;
        bytes += size;
      }
      return result;
    }

    const lines = [
      'BEGIN:VCALENDAR',
      'VERSION:2.0',
      'PRODID:-//Tideline 27//Brighton Seafront Festival//EN',
      'CALSCALE:GREGORIAN'
    ];
    saved.forEach((s) => {
      lines.push(
        'BEGIN:VEVENT',
        `DTSTAMP:${now}`,
        `UID:${s.id}@tideline27.uk`,
        `DTSTART:${toICS(s.day, s.startMin)}`,
        `DTEND:${toICS(s.day, s.endMin)}`,
        `SUMMARY:${escapeText(s.artist + " (" + s.stageName + ")")}`,
        `LOCATION:${escapeText(s.stageName + ", Brighton Seafront")}`,
        `DESCRIPTION:${escapeText(s.genre + " - " + s.blurb)}`,
        'END:VEVENT'
      );
    });
    lines.push('END:VCALENDAR');

    const blob = new Blob([lines.map(fold).join('\r\n') + '\r\n'], { type: 'text/calendar;charset=utf-8' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = 'tideline-27-schedule.ics';
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(a.href);
    fb.textContent = `Downloaded tideline-27-schedule.ics (${saved.length} events).`;
  });

  window.addEventListener('hashchange', () => {
    const hashView = window.location.hash.replace('#', '');
    if (VIEWS.includes(hashView)) switchView(hashView, false);
  });

  window.addEventListener('resize', () => {
    if (state.view === 'timetable') renderTimetable();
  });

  async function init() {

    try {
      const res = await fetch('schedule.json');
      state.sessions = await res.json();
      loadPlan();
    } catch {
      state.sessions = [];
    }
    const initialView = window.location.hash.replace('#', '');
    switchView(VIEWS.includes(initialView) ? initialView : 'home', false);
    renderAll();
  }

  init();
})();
