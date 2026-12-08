# UnitKit (`UnitKit.site`)

> Local browser-first developer toolbox. Tools for files, images, documents, data, and code — nothing leaves your device.

**Production Domain:** [https://unitkit.site](https://unitkit.site)

## Highlights
- **Zero-Upload Local Execution:** All active JSON, YAML, XML, and schema/transform tools execute 100% client-side using TypeScript modules, Web Workers (`src/workers/`), and IndexedDB (`everything-local`) with zero analytics beacons or external server uploads.
- **Offline-Capable PWA:** Installable via `/manifest.webmanifest` (`/manifest.json`) with crisp SVG/PNG/ICO brand icons and `/sw.js` precache + runtime offline fallback.
- **Modular Registry Architecture:** `134` developer tools mapped cleanly across shared UI workspace archetypes under `src/components/tool/` and pure helpers under `src/lib/tools/`.

## Development & Verification
```bash
npm run dev        # Local Next.js Turbopack dev server
npm run typecheck  # Strict TypeScript check
npm run lint       # ESLint + local-only privacy rules
npm run test       # Vitest unit & component tests
npm run build      # Static Next.js production export to out/
npm run test:e2e   # Playwright end-to-end tests across desktop/tablet/mobile
```

© 2026 UnitKit · `UnitKit.site`
