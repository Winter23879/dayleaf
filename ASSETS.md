# DayLeaf private build: asset notes

The landscape drawings in `src/landscape.svg`, `src/retreat.jsx` and the flower graphics in `src/dashboard.jsx` are project-authored SVGs. The new mixer in `src/retreat.jsx` generates noise and original synthesized keyboard audio locally. It uses no external recordings. Garden emoji are rendered by the operating system.

`build.cjs` copies license notices for React, React DOM, scheduler, Lucide, date-fns, qrcode, dijkstrajs and the five Fontsource typefaces. The Windows package includes Node and the WebView2 SDK notices. The installer uses Inno Setup. Keep the notices with the corresponding binaries.

## Website files in this repository

- `index.html`, `site.css`, `site.js` — hand-written public page. No third-party JavaScript, no remote requests, no analytics.
- `today.webp`, `cozy.webp`, `dark.webp`, `board.webp`, `access.webp` — 1920×1200 (Access: 1600×1000) WebP screenshots of the DayLeaf 1.2.1 app, captured at 2× from the sample/preview profile and resized for the web. The team screenshots show sample session data only.
- `icon-192.png` — original DayLeaf artwork (favicon).
- `dm-sans-latin-wght-normal.woff2` (+ `dm-sans-license.txt`) — DM Sans, SIL Open Font License 1.1.
- `source-serif-4-latin-wght-normal.woff2`, `source-serif-4-latin-wght-italic.woff2` (+ `source-serif-4-license.txt`) — Source Serif 4, SIL Open Font License 1.1.

The theme preview on the page uses the same palette hex values as the app's 25 built-in themes. The live-session illustration is a scripted demo of the real update/notification wording, not a network connection.

Before distribution, verify the provenance of the app icon and any future assets, review applicable distribution terms and product presentation, and check trademark availability in intended markets. This inventory does not establish legal clearance.
