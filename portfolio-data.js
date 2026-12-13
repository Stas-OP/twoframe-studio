/**
 * Twoframe Studio — Portfolio Registry
 *
 * How to add or publish a demo website:
 * 1. Put your finished site files inside a subfolder under /demos/ (e.g. demos/coffee-brand/index.html).
 * 2. Change `status` from 'staging' to 'live'.
 * 3. Optional: add a 16:10 screenshot as `previewImage: 'demos/coffee-brand/preview.jpg'`.
 *
 * Both index.html and portfolio.html read directly from this array.
 */
window.TWOFRAME_PORTFOLIO = [
  {
    id: 'coffee-brand',
    index: '01',
    title: 'Sunroom Coffee Co.',
    category: 'brands',
    categoryLabel: 'Brands & Agencies',
    typeLabel: 'Baseline Concept · AI Visuals',
    status: 'live',
    path: 'demos/coffee-brand/',
    previewImage: 'demos/coffee-brand/preview.jpg?v=4',
    summary: 'Editorial D2C coffee roastery and neighbourhood espresso storefront featuring a full-bleed morning hero, product detail modal with roast/flavor meters and subscription cadence, interactive brew ratio calculator, wholesale inquiry form, and slide-over bag with MORNING10 promo support.',
    task: 'Built to demonstrate full commercial storefront craft, interactive e-commerce UX, and fast mobile performance for independent food, retail, and hospitality brands.',
    deliverables: ['Full storefront & PDP modal', 'Live brew ratio calculator', 'Subscriptions & promo bag'],
    typicalPrice: '$200–350',
    clientType: 'Brand or independent business'
  },
  {
    id: 'product-promo',
    index: '02',
    title: 'MONO-02 Desktop Synth',
    category: 'brands',
    categoryLabel: 'Brands & Agencies',
    typeLabel: 'Baseline Concept · AI Visuals',
    status: 'live',
    path: 'demos/product-promo/',
    previewImage: 'demos/product-promo/preview.jpg?v=4',
    summary: 'Industrial aluminum hardware monograph and live Web Audio desktop synthesizer featuring interactive CAD hotspot callouts, real-time AnalyserNode oscilloscope, 4 factory presets, 8-step sequencer, 1-octave keyboard, and a custom unit finish & add-on configurator.',
    task: 'Built to demonstrate bespoke interactive hardware product launches and engineering storytelling for consumer tech and design studios.',
    deliverables: ['Live Web Audio synth & scope', 'CAD hotspots & spec sheet', 'Interactive unit configurator'],
    typicalPrice: '$300–550',
    clientType: 'Creative agency'
  },
  {
    id: 'festival-catalog',
    index: '03',
    title: "Northprint '27 Exhibitor Guide",
    category: 'events',
    categoryLabel: 'Events & Festivals',
    typeLabel: 'Baseline Concept · AI Visuals',
    status: 'live',
    path: 'demos/festival-catalog/',
    previewImage: 'demos/festival-catalog/preview.jpg?v=4',
    summary: 'Swiss editorial art-book and risograph fair directory featuring a persistent left-rail filter workspace, procedural 2-ink risograph card artwork, exhibitor dossiers, sortable catalog index, interactive architectural floorplan, live demos schedule, and hall-by-hall walking route planner.',
    task: 'Built for independent festivals, markets, and conventions to replace static PDF lists with a fast phone-ready guide attendees use on the floor.',
    deliverables: ['Left-rail JSON catalog (24 makers)', 'Floorplan locator & Index', 'Hall-sequenced walking route'],
    typicalPrice: '$100–250',
    clientType: 'Festival or event'
  },
  {
    id: 'festival-programme',
    index: '04',
    title: "Tideline '27 Festival Programme",
    category: 'events',
    categoryLabel: 'Events & Festivals',
    typeLabel: 'Baseline Concept · AI Visuals',
    status: 'live',
    path: 'demos/festival-programme/',
    previewImage: 'demos/festival-programme/preview.jpg?v=4',
    summary: 'Five-view coastal festival web app with animated canvas poster overview and clickable lineup bill, filterable artist discovery, 3-day Clashfinder timetable, responsive desktop SVG and mobile stage map with walk-time inspector, sponsor tiers, clash resolver, shareable plan links, and .ics calendar export.',
    task: 'Built for multi-day festivals so attendees can plan their weekend on a phone without accounts or app-store downloads.',
    deliverables: ['5-view app & mobile tab bar', 'Clashfinder & 1-click resolver', 'Interactive map & .ics export'],
    typicalPrice: '$449–849',
    clientType: 'Festival or event'
  },
  {
    id: 'foldlight',
    index: '05',
    title: 'Foldlight Desk Lamp',
    category: 'brands',
    categoryLabel: 'Brands & Agencies',
    typeLabel: 'Concept Project',
    status: 'live',
    path: 'https://foldlight-studio-demo.flutedlens64.chatgpt.site/',
    openDirectly: true,
    previewImage: 'demos/foldlight/preview.webp',
    previewAlt: 'Foldlight desk lamp casting a warm glow onto a walnut side table at dusk',
    summary: 'A single-product storefront for a folding desk lamp. Visitors can compare three finishes and lighting modes, watch the lamp fold, and preview checkout.',
    task: 'Designed to help shoppers see how the lamp looks, works, and fits on a small desk before adding it to their bag.',
    deliverables: ['Finish selector', 'Lighting and folding demos', 'Responsive product page and demo checkout']
  }
];
