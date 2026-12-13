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
    typeLabel: 'Independent concept · AI Visuals',
    status: 'live',
    path: 'demos/coffee-brand/',
    previewImage: 'demos/coffee-brand/assets/sunroom-hero.jpg',
    summary: "Choose a coffee, adjust the brew ratio and save the recipe. Try MORNING10 in the demo basket.",
    task: "Show how a roaster can connect product discovery with a useful brewing tool. Checkout is simulated.",
    deliverables: ['Full storefront & PDP modal', 'Live brew ratio calculator', 'Subscriptions & promo bag'],
    typicalPrice: "$499–849",
    clientType: 'Brand or independent business'
  },
  {
    id: 'product-promo',
    index: '02',
    title: 'MONO-02 Desktop Synth',
    category: 'brands',
    categoryLabel: 'Brands & Agencies',
    typeLabel: 'Independent concept · AI Visuals',
    status: 'live',
    path: 'demos/product-promo/',
    previewImage: 'demos/product-promo/assets/mono-hero.jpg',
    summary: "Play an eight-step sequence, change the waveform and save a patch in your browser. Headphones optional.",
    task: "Let visitors hear the product before choosing a finish. Audio runs in the browser and reservations are simulated.",
    deliverables: ['Live Web Audio synth & scope', 'CAD hotspots & spec sheet', 'Interactive unit configurator'],
    typicalPrice: "$599–849",
    clientType: 'Creative agency'
  },
  {
    id: 'festival-catalog',
    index: '03',
    title: "Northprint '27 Exhibitor Guide",
    category: 'events',
    categoryLabel: 'Events & Festivals',
    typeLabel: 'Independent concept · AI Visuals',
    status: 'live',
    path: 'demos/festival-catalog/',
    previewImage: 'demos/festival-catalog/preview.jpg?v=4',
    summary: "Filter 24 exhibitors, locate their tables on the floor plan and download a walking route for offline use.",
    task: "Help visitors find makers across two halls without scrolling through a PDF.",
    deliverables: ['Left-rail JSON catalog (24 makers)', 'Floorplan locator & Index', 'Hall-sequenced walking route'],
    typicalPrice: "$299–599",
    clientType: 'Festival or event'
  },
  {
    id: 'festival-programme',
    index: '04',
    title: "Tideline '27 Festival Programme",
    category: 'events',
    categoryLabel: 'Events & Festivals',
    typeLabel: 'Independent concept · AI Visuals',
    status: 'live',
    path: 'demos/festival-programme/',
    previewImage: 'demos/festival-programme/poster.svg',
    summary: "Build a three-day festival plan, spot overlapping sets and export your picks to a calendar.",
    task: "Help visitors coordinate a weekend across stages without installing an app.",
    deliverables: ['5-view app & mobile tab bar', 'Clashfinder & 1-click resolver', 'Interactive map & .ics export'],
    typicalPrice: "$449–849",
    clientType: 'Festival or event'
  }
];
