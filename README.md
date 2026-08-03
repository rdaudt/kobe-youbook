# YouBook — YouTube Audiobook Tracker

A minimal, installable web app (iPhone home-screen PWA) that acts as a
bookmark-and-resume layer on top of YouTube for audiobooks. Paste a link
(with or without a timestamp), it's saved to a local library, and tapping an
entry hands playback off to the YouTube app/site at the saved position.

Single-user, on-device only — no backend, no accounts, no sync. See the PRD
for full product context.

## Stack

- React + TypeScript + Vite
- Dexie.js (IndexedDB) for local storage
- Tailwind CSS
- `vite-plugin-pwa` for the installable app shell
- Vitest for unit tests

## Local development

```bash
npm install
npm run dev
```

## Testing & build

```bash
npm run test    # Vitest — URL parsing unit tests
npm run build   # type-check + production build to dist/
```

## Deploying to Vercel

This repo is set up as a static Vite build with `vercel.json` (SPA rewrite +
`dist` output). To deploy:

1. Push this repo to GitHub (already done if you're reading this from the repo).
2. In the Vercel dashboard, **Add New Project** → import this GitHub repo.
3. Vercel auto-detects the Vite framework preset; defaults (`npm run build`,
   output `dist`) match `vercel.json`, no changes needed.
4. Deploy. Every push to the connected branch redeploys automatically.

## Installing on iPhone

Open the deployed URL in Safari or Chrome on iOS, then **Share → Add to
Home Screen**. This is required (not optional) — it enables standalone
display mode and exempts the app from Safari's 7-day inactive-origin storage
eviction policy.

## Regenerating placeholder icons

The PWA icons in `public/icons/` were generated from `scripts/gen-icons.mjs`
(a simple headphones-over-book glyph). To tweak or regenerate:

```bash
npm install -D sharp
node scripts/gen-icons.mjs
npm uninstall sharp
```
