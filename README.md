# UniKit (`UniKit.site`)

> Local browser-first toolbox. Tools for files, images, documents, data, and code — nothing leaves your device.

**Production Domain:** [https://unikit.site](https://unikit.site/)

## Highlights
- **Zero-Upload Local Execution:** All tools execute client-side using TypeScript modules, Web Workers (`src/workers/`), Canvas 2D, Web Audio, PDF engines, and IndexedDB with zero analytics beacons or external server uploads. (The HTTP Client tool issues requests directly from your browser only when you click Send.)
- **Offline-Capable PWA:** Installable via `/manifest.webmanifest` (`/manifest.json`) with SVG/PNG/ICO brand icons and `/sw.js` precache + offline fallback (`/offline/`).
- **Modular Architecture:** `548` tools across 12 categories plus `/career/`, mapped across shared workspace layouts under `src/components/tool/` and pure domain utilities under `src/lib/tools/`.

## Development & Verification
```bash
npm run dev            # Local Next.js Turbopack dev server
npm run typecheck      # Strict TypeScript check
npm run lint           # ESLint + local-only privacy rules
npm run test           # Vitest unit & component tests
npm run build          # Static Next.js production export to out/
npm run verify         # Full typecheck + lint + test + build gate
npm run test:e2e       # Playwright end-to-end tests across desktop/tablet/mobile
npm run deploy:dry-run # Validate Cloudflare Workers static bundle (wrangler.jsonc)
npm run deploy         # Build static export to out/ and deploy via Wrangler
```

## Cloudflare Workers Deployment
UniKit exports statically to `./out` and deploys manually to Cloudflare Workers Static Assets via `wrangler.jsonc`:
1. Authenticate once with `npx wrangler login` (or configure `CLOUDFLARE_API_TOKEN` in your shell).
2. Run `npm run deploy` to build `./out` and deploy via local `wrangler`.

© 2026 UniKit · All Rights Reserved
