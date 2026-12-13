(() => {
  'use strict';

  const announcer = document.getElementById('live-announcer');
  function announce(message) {
    if (!announcer) return;
    announcer.textContent = '';
    requestAnimationFrame(() => {
      announcer.textContent = message;
    });
  }

  /* -------------------------------------------------------------------------
   * Signature Twoframe Studio Deck (Theme Specimens + View Transitions Wipe + Language)
   * ----------------------------------------------------------------------- */
  const THEME_KEY = 'twoframe_theme';
  const THEMES = ['paper', 'graphite', 'cobalt', 'forest'];
  const THEME_META = {
    paper: { name: 'Chalk', a: '#0C0C0E', b: '#E8BC48' },
    graphite: { name: 'Obsidian', a: '#F5F5F2', b: '#F2C230' },
    cobalt: { name: 'Swiss', a: '#0E1117', b: '#C8321E' },
    forest: { name: 'Forest', a: '#0F1A14', b: '#1B5E3F' }
  };

  const deckRoot = document.querySelector('[data-studio-deck]');
  const deckTrigger = document.getElementById('studio-deck-trigger');
  const deckPanel = document.getElementById('studio-deck-panel');
  const deckThemeName = document.getElementById('deck-theme-name');
  const deckLangSlot = document.getElementById('deck-lang-slot');
  const deckShutterA = document.getElementById('deck-shutter-a');
  const deckShutterB = document.getElementById('deck-shutter-b');
  const themeBtns = Array.from(document.querySelectorAll('[data-theme-choice]'));
  const langTiles = Array.from(document.querySelectorAll('[data-lang-choice]'));

  let deckScrim = null;
  if (deckRoot && deckPanel) {
    deckScrim = document.createElement('div');
    deckScrim.className = 'studio-deck-scrim';
    deckScrim.hidden = true;
    deckScrim.addEventListener('click', () => setDeckOpen(false));
    document.body.appendChild(deckScrim);
  }

  function setDeckOpen(open) {
    if (!deckTrigger || !deckPanel) return;
    deckTrigger.setAttribute('aria-expanded', String(open));
    deckPanel.hidden = !open;
    if (deckScrim) deckScrim.hidden = !open;
  }

  if (deckTrigger && deckPanel) {
    deckTrigger.addEventListener('click', (e) => {
      e.stopPropagation();
      const isOpen = deckTrigger.getAttribute('aria-expanded') === 'true';
      setDeckOpen(!isOpen);
    });

    document.addEventListener('click', (e) => {
      if (deckPanel.hidden) return;
      if (deckRoot && !deckRoot.contains(e.target)) {
        setDeckOpen(false);
      }
    });

    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && !deckPanel.hidden) {
        setDeckOpen(false);
        deckTrigger.focus();
      }
    });
  }

  function applyTheme(themeName, shouldSave = true) {
    const clean = THEMES.includes(themeName) ? themeName : 'paper';
    if (clean === 'paper') {
      delete document.documentElement.dataset.theme;
    } else {
      document.documentElement.dataset.theme = clean;
    }

    themeBtns.forEach((btn) => {
      btn.setAttribute('aria-pressed', String(btn.dataset.themeChoice === clean));
    });

    const meta = THEME_META[clean] || THEME_META.paper;
    if (deckThemeName) deckThemeName.textContent = meta.name;
    if (deckShutterA) deckShutterA.setAttribute('fill', meta.a);
    if (deckShutterB) deckShutterB.setAttribute('fill', meta.b);

    if (shouldSave) {
      try {
        localStorage.setItem(THEME_KEY, clean);
      } catch {
        // Ignore storage errors
      }
    }
  }

  function switchThemeWithTransition(themeName, event) {
    const prefersReduced = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    const current = document.documentElement.dataset.theme || 'paper';
    if (themeName === current || prefersReduced || typeof document.startViewTransition !== 'function') {
      applyTheme(themeName, true);
      return;
    }

    const rect = event?.currentTarget?.getBoundingClientRect();
    const x = event?.clientX || (rect ? rect.left + rect.width / 2 : window.innerWidth * 0.85);
    const y = event?.clientY || (rect ? rect.top + rect.height / 2 : 36);
    const maxR = Math.hypot(
      Math.max(x, window.innerWidth - x),
      Math.max(y, window.innerHeight - y)
    );

    document.documentElement.style.setProperty('--vt-x', `${Math.round(x)}px`);
    document.documentElement.style.setProperty('--vt-y', `${Math.round(y)}px`);
    document.documentElement.style.setProperty('--vt-r', `${Math.ceil(maxR)}px`);

    document.startViewTransition(() => {
      applyTheme(themeName, true);
    });
  }

  try {
    const initialTheme = localStorage.getItem(THEME_KEY) || 'paper';
    applyTheme(initialTheme, false);
  } catch {
    applyTheme('paper', false);
  }

  themeBtns.forEach((btn) => {
    btn.addEventListener('click', (e) => {
      const choice = btn.dataset.themeChoice;
      switchThemeWithTransition(choice, e);
      announce(`Theme switched to ${THEME_META[choice]?.name || choice}`);
    });
  });

  /* -------------------------------------------------------------------------
   * Language Switcher & i18n (EN, DE, FR, ES, IT)
   * ----------------------------------------------------------------------- */
  const LANG_KEY = 'twoframe_lang';
  const SUPPORTED_LANGS = ['en', 'de', 'fr', 'es', 'it'];
  const dictRoot = window.TWOFRAME_I18N || {};
  const langSelect = document.getElementById('lang-select');
  let currentLang = 'en';
  let currentPortfolioFilter = 'all';

  try {
    const storedLang = localStorage.getItem(LANG_KEY);
    if (storedLang && SUPPORTED_LANGS.includes(storedLang)) {
      currentLang = storedLang;
    }
  } catch {
    currentLang = 'en';
  }

  function t(key) {
    return dictRoot[currentLang]?.[key] ?? dictRoot.en?.[key] ?? key;
  }

  function localizedProject(item) {
    const loc = dictRoot[currentLang]?.projects?.[item.id];
    if (!loc) return item;
    return {
      ...item,
      categoryLabel: loc.categoryLabel || item.categoryLabel,
      typeLabel: loc.typeLabel || item.typeLabel,
      previewAlt: loc.previewAlt || item.previewAlt,
      summary: loc.summary || item.summary,
      task: loc.task || item.task,
      deliverables: loc.deliverables || item.deliverables
    };
  }

  function syncLangUI(animateSlot = false) {
    if (langSelect && langSelect.value !== currentLang) {
      langSelect.value = currentLang;
    }
    langTiles.forEach((tile) => {
      tile.setAttribute('aria-pressed', String(tile.dataset.langChoice === currentLang));
    });
    if (deckLangSlot) {
      const code = currentLang.toUpperCase();
      if (animateSlot && deckLangSlot.textContent !== code) {
        deckLangSlot.classList.add('is-ticking');
        setTimeout(() => {
          deckLangSlot.textContent = code;
          deckLangSlot.classList.remove('is-ticking');
        }, 120);
      } else {
        deckLangSlot.textContent = code;
      }
    }
  }

  function applyStaticTranslations() {
    if (langSelect || langTiles.length > 0) {
      document.documentElement.lang = currentLang;
    }
    syncLangUI(false);

    document.querySelectorAll('[data-i18n]').forEach((el) => {
      const val = t(el.dataset.i18n);
      if (val) el.textContent = val;
    });

    document.querySelectorAll('[data-i18n-placeholder]').forEach((el) => {
      const val = t(el.dataset.i18nPlaceholder);
      if (val) el.placeholder = val;
    });
  }

  /* -------------------------------------------------------------------------
   * Mobile Navigation Toggle
   * ----------------------------------------------------------------------- */
  const navToggle = document.querySelector('.nav-toggle');
  const primaryNav = document.getElementById('primary-nav');

  if (navToggle && primaryNav) {
    navToggle.addEventListener('click', () => {
      const expanded = navToggle.getAttribute('aria-expanded') === 'true';
      navToggle.setAttribute('aria-expanded', String(!expanded));
      primaryNav.classList.toggle('is-open', !expanded);
    });

    primaryNav.querySelectorAll('a').forEach((link) => {
      link.addEventListener('click', () => {
        navToggle.setAttribute('aria-expanded', 'false');
        primaryNav.classList.remove('is-open');
      });
    });
  }

  /* -------------------------------------------------------------------------
   * Home Page: Featured Live Work Cards (populated from portfolio-data.js)
   * ----------------------------------------------------------------------- */
  const featuredWorkGrid = document.getElementById('featured-work-grid');
  const portfolioData = Array.isArray(window.TWOFRAME_PORTFOLIO) ? window.TWOFRAME_PORTFOLIO : [];

  function renderFeaturedWork() {
    if (!featuredWorkGrid || portfolioData.length === 0) return;
    const liveProjects = portfolioData.filter((item) => item.status === 'live');
    const itemsToShow = (liveProjects.length > 0 ? liveProjects : portfolioData).map(localizedProject);

    featuredWorkGrid.innerHTML = itemsToShow.map((item) => `
      <article class="featured-work-card${item.openDirectly ? ' direct-open-card' : ''}">
        ${item.previewImage ? `
          <figure class="featured-work-media"><a href="${item.path}" aria-label="Open ${item.title}" target="_blank" rel="noopener">
            <img src="${item.previewImage}" alt="${item.previewAlt || item.title + ' preview'}" width="1280" height="800" loading="lazy">
          </a></figure>
        ` : ''}
        <div class="featured-work-body">
          <div class="featured-work-meta"><span class="case-index">${item.index} / 04</span>
            <span class="work-badge">${item.categoryLabel}</span>
          </div>
          <h3 class="featured-work-title">${item.title}</h3>
          <p class="featured-work-summary">${item.summary}</p>
          <div class="featured-work-actions">
            <a href="${item.path}" class="work-index-link${item.openDirectly ? ' direct-open-link' : ''}" target="_blank" rel="noopener noreferrer">${t('work.openSite')}</a>
            <a href="portfolio.html#${item.id}" class="work-index-link${item.openDirectly ? ' case-details-link' : ''}">${t('work.inspectPortfolio')}</a>
          </div>
        </div>
      </article>
    `).join('');
  }

  /* -------------------------------------------------------------------------
   * Portfolio Page: Showcase List + Filters + Responsive Iframe Preview Modal
   * ----------------------------------------------------------------------- */
  const portfolioListEl = document.getElementById('portfolio-list');
  const portfolioCountEl = document.getElementById('portfolio-count');
  const portfolioFilterBtns = Array.from(document.querySelectorAll('[data-portfolio-filter]'));

  const previewDialog = document.getElementById('preview-dialog');
  const previewIndexEl = document.getElementById('preview-dialog-index');
  const previewTitleEl = document.getElementById('preview-dialog-title');
  const previewOpenTabLink = document.getElementById('preview-open-tab');
  const previewStage = document.getElementById('preview-stage');
  const previewIframe = document.getElementById('preview-iframe');
  const previewPriceEl = document.getElementById('preview-dialog-price');
  const previewInquireLink = document.getElementById('preview-inquire-link');
  const viewportBtns = Array.from(document.querySelectorAll('[data-viewport]'));

  if (previewDialog && !('closedBy' in HTMLDialogElement.prototype)) {
    const isOutside = (e, dialog) => {
      const r = dialog.getBoundingClientRect();
      return e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom;
    };
    let pressedOutside = false;
    previewDialog.addEventListener('pointerdown', (e) => {
      pressedOutside = isOutside(e, previewDialog);
    });
    previewDialog.addEventListener('pointerup', (e) => {
      if (pressedOutside && isOutside(e, previewDialog)) {
        previewDialog.close();
      }
    });
  }

  if (previewDialog) {
    previewDialog.addEventListener('close', () => {
      previewDialog.returnValue = '';
      if (previewIframe) previewIframe.src = 'about:blank';
    });
  }

  viewportBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      const mode = btn.dataset.viewport;
      viewportBtns.forEach((b) => b.setAttribute('aria-pressed', String(b === btn)));
      if (previewStage) previewStage.dataset.viewport = mode;
      announce(`Preview switched to ${mode === 'mobile' ? '390px mobile' : 'desktop'} width`);
    });
  });

  function openPreviewModal(rawItem) {
    if (!previewDialog || !rawItem) return;
    const item = localizedProject(rawItem);

    if (previewIndexEl) previewIndexEl.textContent = '';
    if (previewTitleEl) previewTitleEl.textContent = item.title;
    if (previewOpenTabLink) previewOpenTabLink.href = item.path;
    if (previewPriceEl) previewPriceEl.textContent = `${t('modal.rangePrefix')} ${item.typicalPrice}`;
    if (previewInquireLink) {
      const scopeParam = encodeURIComponent(`${item.title} (${item.typicalPrice})`);
      const typeParam = encodeURIComponent(item.clientType || 'Creative agency');
      previewInquireLink.href = `index.html?scope=${scopeParam}&type=${typeParam}#contact`;
    }

    if (previewStage) previewStage.dataset.viewport = 'desktop';
    viewportBtns.forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.viewport === 'desktop')));

    if (previewIframe) previewIframe.src = item.path;
    previewDialog.showModal();
  }

  function renderPortfolioList(filter = currentPortfolioFilter) {
    if (!portfolioListEl) return;
    currentPortfolioFilter = filter;

    const filtered = portfolioData
      .filter((item) => filter === 'all' || item.category === filter)
      .map(localizedProject);

    if (portfolioCountEl) {
      const noun = filtered.length === 1 ? t('portfolio.buildSingular') : t('portfolio.buildPlural');
      portfolioCountEl.textContent = `${t('portfolio.showingPrefix')} ${filtered.length} ${noun}`;
    }

    if (filtered.length === 0) {
      portfolioListEl.innerHTML = `<p style="padding-block:2rem;">No builds match this category yet.</p>`;
      return;
    }

    portfolioListEl.innerHTML = filtered.map((item) => {
      const isLive = item.status === 'live';
      const statusText = isLive ? t('portfolio.statusLive') : t('portfolio.statusStaging');
      const statusClass = isLive ? 'status-tag status-tag-live' : 'status-tag';

      const mediaMarkup = item.previewImage
        ? `<img src="${item.previewImage}" alt="${item.previewAlt || item.title + ' preview screenshot'}" loading="lazy">`
        : `
          <div class="specimen-frame">
            <div class="specimen-top">
              <span class="specimen-route">${item.path}</span>
              <span class="${statusClass}">${statusText}</span>
            </div>
            <div class="specimen-center" aria-hidden="true">
              <svg width="52" height="42" viewBox="0 0 100 80" fill="none">
                <path d="M4 28 L27 24 L27 63 L75 55 L75 74 L4 74 Z" stroke="currentColor" stroke-width="2.2"/>
                <path d="M27 6 L96 6 L96 51 L75 55 L75 16 L27 24 Z" stroke="currentColor" stroke-width="2.2"/>
              </svg>
            </div>
            <div class="specimen-foot">
              <span>${item.categoryLabel}</span>
              <span>${item.typicalPrice}</span>
            </div>
          </div>
        `;

      return `
        <article class="portfolio-showcase-item${item.openDirectly ? ' direct-open-card' : ''}" id="${item.id}">
          <div class="showcase-media">
            ${mediaMarkup}
          </div>

          <div class="showcase-body">
            <div class="showcase-meta-row">
              <span class="work-badge">${item.typeLabel} / ${item.categoryLabel}</span>
              <span class="${statusClass}">${statusText}</span>
            </div>

            <h2 class="showcase-title" id="case-title-${item.id}">${item.title}</h2>
            <p class="showcase-summary">${item.summary}</p>
            <p class="showcase-task">${item.task}</p>

            <dl class="showcase-specs">
              <div>
                <dt>${t('portfolio.deliverables')}</dt>
                <dd>${item.deliverables.join(' · ')}</dd>
              </div>
              ${item.typicalPrice ? `<div>
                <dt>${t('portfolio.typicalRange')}</dt>
                <dd>${item.typicalPrice}</dd>
              </div>` : ''}
            </dl>

            <div class="showcase-actions">
              ${item.openDirectly ? '' : `<button type="button" class="preview-open-btn" data-preview-id="${item.id}">
                ${t('portfolio.previewBtn')}
              </button>`}
              <a href="${item.path}" class="showcase-direct-link${item.openDirectly ? ' direct-open-link' : ''}" target="_blank" rel="noopener noreferrer"${item.openDirectly ? ` id="case-link-${item.id}" aria-labelledby="case-link-${item.id} case-title-${item.id}"` : ''}>
                ${t('work.openSite')}
              </a>
            </div>
          </div>
        </article>
      `;
    }).join('');

    portfolioListEl.querySelectorAll('[data-preview-id]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const target = portfolioData.find((p) => p.id === btn.dataset.previewId);
        openPreviewModal(target);
      });
    });
  }

  if (portfolioListEl) {
    renderPortfolioList('all');

    portfolioFilterBtns.forEach((btn) => {
      btn.addEventListener('click', () => {
        const filter = btn.dataset.portfolioFilter;
        portfolioFilterBtns.forEach((b) => b.setAttribute('aria-pressed', String(b === btn)));
        renderPortfolioList(filter);
        announce(portfolioCountEl?.textContent || 'Portfolio updated');
      });
    });
  }

  /* -------------------------------------------------------------------------
   * Pricing Tabs (ARIA Tablist with Arrow / Home / End keyboard navigation)
   * ----------------------------------------------------------------------- */
  const tabs = Array.from(document.querySelectorAll('[role="tab"]'));
  const panels = Array.from(document.querySelectorAll('[role="tabpanel"]'));

  function activateTab(targetTab) {
    tabs.forEach((tab) => {
      const selected = tab === targetTab;
      tab.setAttribute('aria-selected', String(selected));
      tab.tabIndex = selected ? 0 : -1;
    });
    panels.forEach((panel) => {
      panel.hidden = panel.id !== targetTab.getAttribute('aria-controls');
    });
  }

  tabs.forEach((tab, index) => {
    tab.addEventListener('click', () => activateTab(tab));
    tab.addEventListener('keydown', (e) => {
      let nextIndex = null;
      if (e.key === 'ArrowRight') nextIndex = (index + 1) % tabs.length;
      if (e.key === 'ArrowLeft') nextIndex = (index - 1 + tabs.length) % tabs.length;
      if (e.key === 'Home') nextIndex = 0;
      if (e.key === 'End') nextIndex = tabs.length - 1;
      if (nextIndex !== null) {
        e.preventDefault();
        tabs[nextIndex].focus();
        activateTab(tabs[nextIndex]);
      }
    });
  });

  /* -------------------------------------------------------------------------
   * Interactive Scope & Estimate Builder
   * ----------------------------------------------------------------------- */
  const selectedItems = new Map();
  const estimateButtons = Array.from(document.querySelectorAll('.estimate-toggle-btn[data-item-id], .row-add-btn[data-item-id]'));
  const serviceSelectButtons = Array.from(document.querySelectorAll('.service-rate-select-btn'));
  const estimateBar = document.getElementById('estimate-bar');
  const estimateItemsText = document.getElementById('estimate-items-text');
  const estimateTotalText = document.getElementById('estimate-total-text');
  const estimateClearBtn = document.getElementById('estimate-clear-btn');
  const estimateSendBtn = document.getElementById('estimate-send-btn');
  const clientScopeInput = document.getElementById('client-scope');
  const clientTypeSelect = document.getElementById('client-type');
  const clientTypeRadios = Array.from(document.querySelectorAll('#brief-form input[type="radio"][name="type"]'));

  function selectInquiryType(value) {
    if (!value) return;
    if (clientTypeSelect) {
      const matchingOption = Array.from(clientTypeSelect.options).find((opt) => opt.value === value);
      if (matchingOption) clientTypeSelect.value = value;
    }
    if (clientTypeRadios.length > 0) {
      const matchingRadio = clientTypeRadios.find((radio) => radio.value === value);
      if (matchingRadio) matchingRadio.checked = true;
    }
  }

  if (clientScopeInput || clientTypeSelect || clientTypeRadios.length > 0) {
    const params = new URLSearchParams(window.location.search);
    const scopeParam = params.get('scope');
    const typeParam = params.get('type');
    if (scopeParam && clientScopeInput) clientScopeInput.value = scopeParam;
    if (typeParam) selectInquiryType(typeParam);
  }

  serviceSelectButtons.forEach((btn) => {
    btn.addEventListener('click', () => {
      const scope = btn.dataset.selectScope || '';
      const type = btn.dataset.selectType || '';
      if (clientScopeInput && scope) {
        clientScopeInput.value = scope;
      }
      if (type) {
        selectInquiryType(type);
      }
      announce(scope ? `Selected ${scope}` : 'Package selected');
      document.getElementById('contact')?.scrollIntoView({ behavior: 'smooth' });
      clientScopeInput?.dispatchEvent(new Event('input',{bubbles:true}));
      clientScopeInput?.focus({preventScroll:true});
    });
  });

  function formatUsdRange(min, max) {
    const fmt = (n) => `$${n.toLocaleString('en-US')}`;
    return min === max ? fmt(min) : `${fmt(min)}–${fmt(max)}`;
  }

  function syncEstimateButtonUI() {
    estimateButtons.forEach((btn) => {
      const active = selectedItems.has(btn.dataset.itemId);
      btn.setAttribute('aria-pressed', String(active));
      if (btn.classList.contains('estimate-toggle-btn')) {
        btn.textContent = active ? t('pricing.selected') : t('pricing.addEstimate');
      } else {
        btn.textContent = active ? t('pricing.btnAdded') : t('pricing.btnAdd');
      }
    });
  }

  function renderEstimateBar() {
    syncEstimateButtonUI();
    if (!estimateBar || !estimateItemsText || !estimateTotalText) return;

    if (selectedItems.size === 0) {
      estimateBar.hidden = true;
      return;
    }

    let minTotal = 0;
    let maxTotal = 0;
    const labels = [];

    selectedItems.forEach((item) => {
      minTotal += item.min;
      maxTotal += item.max;
      labels.push(item.label);
    });

    estimateItemsText.textContent = labels.join(' + ');
    estimateTotalText.textContent = `Est. ${formatUsdRange(minTotal, maxTotal)}`;
    estimateBar.hidden = false;
  }

  estimateButtons.forEach((btn) => {
    btn.addEventListener('click', () => {
      const id = btn.dataset.itemId;
      if (selectedItems.has(id)) {
        selectedItems.delete(id);
        announce(`Removed ${btn.dataset.itemLabel} from estimate`);
      } else {
        selectedItems.set(id, {
          id,
          label: btn.dataset.itemLabel,
          min: Number(btn.dataset.min),
          max: Number(btn.dataset.max),
          clientType: btn.dataset.clientType
        });
        announce(`Added ${btn.dataset.itemLabel} to estimate`);
      }
      renderEstimateBar();
    });
  });

  if (estimateClearBtn) {
    estimateClearBtn.addEventListener('click', () => {
      selectedItems.clear();
      renderEstimateBar();
      announce('Estimate cleared');
    });
  }

  if (estimateSendBtn) {
    estimateSendBtn.addEventListener('click', () => {
      let minTotal = 0;
      let maxTotal = 0;
      const labels = [];
      let lastClientType = '';

      selectedItems.forEach((item) => {
        minTotal += item.min;
        maxTotal += item.max;
        labels.push(item.label);
        if (item.clientType) lastClientType = item.clientType;
      });

      if (clientScopeInput) {
        clientScopeInput.value = `${labels.join(' + ')} (Est. ${formatUsdRange(minTotal, maxTotal)})`;
      }
      if (clientTypeSelect && lastClientType) {
        clientTypeSelect.value = lastClientType;
      }

      document.getElementById('contact')?.scrollIntoView({ behavior: 'smooth' });
      clientScopeInput?.dispatchEvent(new Event('input',{bubbles:true}));
      clientScopeInput?.focus();
    });
  }

  /* -------------------------------------------------------------------------
   * Language Switch Wiring
   * ----------------------------------------------------------------------- */
  function setLanguage(langCode, shouldSave = true) {
    currentLang = SUPPORTED_LANGS.includes(langCode) ? langCode : 'en';
    if (shouldSave) {
      try {
        localStorage.setItem(LANG_KEY, currentLang);
      } catch {
        // Ignore storage errors
      }
    }
    applyStaticTranslations();
    renderFeaturedWork();
    if (portfolioListEl) renderPortfolioList(currentPortfolioFilter);
    renderEstimateBar();
  }

  if (langSelect) {
    langSelect.addEventListener('change', (e) => {
      setLanguage(e.target.value, true);
      announce(`Language changed to ${e.target.value.toUpperCase()}`);
    });
  }

  langTiles.forEach((tile) => {
    tile.addEventListener('click', () => {
      const code = tile.dataset.langChoice;
      if (!code) return;
      setLanguage(code, true);
      syncLangUI(true);
      announce(`Language changed to ${code.toUpperCase()}`);
    });
  });

  // Client-side brief builder. No submission endpoint or persistent storage.
  const brief = document.getElementById('brief-form');
  if (brief) {
    const draft = document.getElementById('draft');
    const output = document.getElementById('brief-output');
    const status = document.getElementById('draft-state');
    const notes = document.getElementById('client-notes');
    const invalidate = () => { output.hidden = true; status.textContent = ''; };
    brief.addEventListener('input', invalidate);
    brief.addEventListener('submit', event => event.preventDefault());
    document.getElementById('brief-submit-btn').addEventListener('click', () => {
      notes.setCustomValidity(notes.value.trim().length < 10 ? t('contact.errNotes') : '');
      if (!brief.reportValidity()) return;
      const fields = new FormData(brief);
      draft.value = ['Twoframe Studio / ' + fields.get('type'), fields.get('scope').trim(), notes.value.trim()]
        .filter(Boolean).join('\n\n');
      output.hidden = false;
      status.textContent = t('draft.notice');
      draft.focus();
    });
    notes.addEventListener('input', () => notes.setCustomValidity(''));
    document.getElementById('copy-draft').addEventListener('click', async () => {
      try {
        await navigator.clipboard.writeText(draft.value);
        status.textContent = 'Copied. Paste into your email or chat.';
      } catch {
        draft.focus();
        draft.select();
        status.textContent = 'Text selected. Use your device’s Copy command.';
      }
    });
    document.getElementById('download-draft').addEventListener('click', () => {
      const link = document.createElement('a');
      link.href = URL.createObjectURL(new Blob([draft.value], {type:'text/plain;charset=utf-8'}));
      link.download = 'twoframe-brief.txt';
      link.click();
      setTimeout(() => URL.revokeObjectURL(link.href), 5000);
    });
  }

  // The film is opt-in. The gallery remains a direct link without JavaScript.
  const film = document.getElementById('studio-trailer');
  if (film) {
    const slides = [
      ['product-promo','MONO-02','assets/mono-hero.jpg'],
      ['coffee-brand','Sunroom','assets/sunroom-hero.jpg'],
      ['festival-catalog','Northprint','assets/expo-hall.jpg'],
      ['festival-programme','Tideline','poster.svg']
    ];
    const link = document.getElementById('feature-link');
    const photo = document.getElementById('feature-photo');
    const toggleFilm = document.getElementById('reel-mode');
    let active = 0;
    function setFilmMode(show) {
      film.hidden = !show;
      link.hidden = show;
      toggleFilm.textContent = show ? '← Projects' : '▶ Studio film';
      if (show) film.play().catch(() => {});
      else film.pause();
    }
    toggleFilm.onclick = () => setFilmMode(film.hidden);
    film.onended = () => setFilmMode(false);
    document.querySelectorAll('[data-shift]').forEach(button => {
      button.onclick = () => {
        if (!film.hidden) setFilmMode(false);
        active = (active + Number(button.dataset.shift) + slides.length) % slides.length;
        const [slug, title, src] = slides[active];
        link.href = 'demos/' + slug + '/';
        photo.src = link.href + src;
        photo.alt = title + ' concept';
        document.getElementById('feature-brand').textContent = title;
        document.getElementById('feature-index').textContent = '0' + (active + 1) + ' / 04';
      };
    });
  }

  // Smooth scroll-to-top for #top links (sticky header traps native #top anchors!) and active dock tabs
  const reducedMotion = () => window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: reducedMotion() ? 'auto' : 'smooth' });
  };

  document.querySelectorAll('a[href="#top"]').forEach((link) => {
    link.addEventListener('click', (e) => {
      e.preventDefault();
      scrollToTop();
      if (window.location.hash) {
        history.replaceState(null, '', window.location.pathname + window.location.search);
      }
    });
  });

  // Mobile Bottom Dock: highlight Contact tab when #contact section is in view or tapped
  const dockContact = document.querySelector('[data-dock-contact]');
  const dockPrimary = document.querySelector('[data-dock-primary]');
  const contactSection = document.getElementById('contact');

  if (dockPrimary && dockPrimary.getAttribute('href') !== '#top') {
    dockPrimary.addEventListener('click', (e) => {
      e.preventDefault();
      scrollToTop();
      if (dockContact) dockContact.classList.remove('is-active');
      dockPrimary.setAttribute('aria-current', 'page');
    });
  }

  if (dockContact && dockPrimary && contactSection) {
    const setContactActive = (active) => {
      dockContact.classList.toggle('is-active', active);
      if (active) {
        dockPrimary.removeAttribute('aria-current');
      } else {
        dockPrimary.setAttribute('aria-current', 'page');
      }
    };

    dockContact.addEventListener('click', (e) => {
      e.preventDefault();
      setContactActive(true);
      contactSection.scrollIntoView({ behavior: reducedMotion() ? 'auto' : 'smooth', block: 'start' });
    });

    dockPrimary.addEventListener('click', () => setContactActive(false));

    if ('IntersectionObserver' in window) {
      const dockObserver = new IntersectionObserver(
        (entries) => {
          const inContact = entries.some((entry) => entry.isIntersecting);
          setContactActive(inContact);
        },
        { threshold: 0.08, rootMargin: '0px 0px -15% 0px' }
      );
      dockObserver.observe(contactSection);
    }
  }

  // Initial localized render
  setLanguage(currentLang, false);
})();
