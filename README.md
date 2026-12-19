# GetThisShitDone (`getthisshitdone.com`)

> Local browser-first toolbox. Tools for files, images, documents, data, and code — nothing leaves your device.

**Production Domain:** [https://www.getthisshitdone.com/](https://www.getthisshitdone.com/)

## Highlights
- **Zero-Upload Local Execution:** All tools run directly in the user's browser using pure TypeScript processors, Web Workers, Canvas 2D, Web Audio, PDF engines, and IndexedDB — with zero analytics beacons or external server uploads. (The HTTP Client tool sends direct requests from your browser only when you click Send.)
- **Offline-Capable PWA:** Installable via `/manifest.webmanifest` with vector SVG, PNG, and ICO brand icons plus `/sw.js` offline caching and fallback (`/offline/`).
- **Clean Frontend & Backend Structure:** `548` tools across 12 categories plus `/career/`, cleanly organized into plain-English layers.

## Project Structure
```text
src/
├── app/                   # Next.js page routes, fonts, global styles, sitemap, llms.txt
├── frontend/              # Everything visual in the browser
│   ├── components/        # Reusable UI buttons, inputs, cards, icons, brand logo
│   ├── hooks/             # React UI and browser hooks
│   ├── i18n/              # Multi-language translations
│   ├── layout/            # Top navigation bar, drawer, footer, command search, category view
│   ├── pages/             # Main pages (Home dropzone, Career, Contact, Privacy, Settings, Recent, Favorites)
│   ├── tools/             # Interactive UI screens for all 162 tool engines
│   └── workspace/         # Shared split-pane, calculator, and inspector layouts
└── backend/               # Everything behind the scenes (data, processing, storage, config)
    ├── catalog/           # Registry of all 548 tools, 12 categories, search, and lazy loaders
    ├── config/            # Site name, domain, contact email, and theme settings (site.ts)
    ├── files/             # File type detection, byte formatting, clipboard, and download helpers
    ├── processors/        # Pure TypeScript algorithms (PDF, images, JSON, crypto, SQL, regex, etc.)
    ├── seo/               # Metadata, JSON-LD schema, and llms.txt builders
    ├── storage/           # Browser-local persistence (IndexedDB, favorites, recents, preferences, theme)
    └── workers/           # Web Workers for heavy background processing
```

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
GetThisShitDone exports statically to `./out` and deploys to Cloudflare Workers Static Assets via `wrangler.jsonc`:
1. Authenticate once with `npx wrangler login` (or configure `CLOUDFLARE_API_TOKEN` in your shell).
2. Run `npm run deploy` to build `./out` and deploy via local `wrangler`.

© 2026 GetThisShitDone · All Rights Reserved
