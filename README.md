# Twoframe Studio

[Public website](https://twoframe-studio.fragrantcomet10.chatgpt.site/) · [Portfolio](https://twoframe-studio.fragrantcomet10.chatgpt.site/portfolio)

Static HTML, CSS and JavaScript. Serve the repository over HTTP so that both event guides can load their local JSON datasets. No production dependencies or build step.

- Sunroom Coffee includes a recipe calculator, brew timer and simulated shopping bag.
- MONO-02 uses Web Audio and browser-local patch memory.
- Northprint renders an exhibitor directory, floor plan and downloadable route.
- Tideline exports a calendar in UTC for the June 2027 Brighton programme.

All four are independent concepts. The brief builder only prepares a local text draft. It does not deliver messages or store visitor details. Orders and reservations are simulated.

## Checks

Use Node 22 or later. Run npm install and npm test. The tests exercise DOM behaviour using jsdom and mock browser-only facilities such as canvas, dialogs and file downloads. Check layout, real playback, keyboard interaction and responsive views in a browser before release.

## Deployment

The Sites publication is a separate snapshot. Publishing a GitHub commit does not update Sites automatically. Include the root HTML, CSS, JS and favicon along with assets, agencies, events and demos. Preserve all relative paths.
