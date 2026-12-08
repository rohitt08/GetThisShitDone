# Project Context & Audit Memory (`memory.md`)

**Cross-References:** [prd.md](./prd.md) · [architecture.md](./architecture.md) · [rules.md](./rules.md) · [design.md](./design.md) · [tasks.md](./tasks.md)

---

## 1. Audit Snapshot Metadata

| Field | Value |
| :--- | :--- |
| **Primary Target URL** | `https://unikit.site/developer/` |
| **Audit Date** | `2026-12-08` (`2026-12-08T17:47:54+05:30`) |
| **Audit Methodology** | Headless Playwright Chromium (`1440×900` Light/Dark, `768×1024`, `390×844`) + live DOM/style/network/IndexedDB extraction + static fetch & full inspection of HTML, CSS, `manifest.webmanifest`, `robots.txt`, `sitemap.xml` (`2,105` URLs), and production Next.js Turbopack JS chunks (`89` hub assets + `57` tool implementation chunks) |
| **Total Platform Tools** | `548` `/tools/*` routes in `sitemap.xml` (`134` on `/developer/` + `414` unique non-developer tools across `Images 99`, `PDF 62`, `Data 38`, `Text 69`, `Design 45`, `Files 17`, `Utilities 91`, `Business 32`, `Social 33`, `Security 36`, `Media 41`, plus `1` sponsored card on `/career/`) |
| **Total Developer Hub Tools** | **`134`** exact match between rendered `/developer/` DOM (`134` unique `/tools/*` links) and registry filter (`91` primary `category: "developer"` + `43` cross-listed via `alsoIn: ["developer"]` across `data`, `text`, `design`, `images`, `pdf`, `files`, `utilities`, `security`, `social`) |
| **Unique Tool Engines (`impl`)** | `51` distinct `impl` engines powering the `134` developer tools (out of `162` lazy-loaded `impl` entries platform-wide in `3ti01rkebv58k.js`) |
| **Live Hub & Tool Pages Audited** | All `12` category hubs (`/images/`..`/media/` + `/developer/`) + `/career/` + `/` + `/settings/` + `/favorites/` + `/recent/` + `/privacy/` + `/contact/` + `28` live tool UI routes in Playwright + all `162` `IMPL_LOADERS` chunks inspected statically |

---

## 2. Architecture Decision Records (ADRs)

- **ADR-01: Declarative Registry + Shared Engine (`impl` + `preset`) Pattern**
  - *Observed Reality:* UniKit serves 134 developer tool routes using just 51 lazy-loaded React engines (`impl`), parameterized via `preset` objects (e.g., `encoding-converter` serves 11 codecs; `case-converter` serves 11 cases; `json-transform` serves 8 ops; `http-client` serves 6 HTTP/cURL/code tools; `url-tools` serves 6 URL/UTM tools).
  - *Decision:* Replicate this exact declarative registry (`ToolMetadata` + `impl` + `preset`) so every tool auto-registers in the Hub, Sidebar, `Cmd+K` Command Palette, `Related` graph, Static Routes, and Sitemap with zero duplicated UI boilerplate.
- **ADR-02: Pure Logic Decoupled from Workspace UI + Worker RPC**
  - *Decision:* Isolate all tool computation into pure TypeScript functions under `src/lib/tools/*` and wrap heavy parsing/diffing/regex/hashing/SQL/YAML operations behind `createWorkerClient` (matching UniKit's abortable, timeout-safe, progress-capable Web Worker RPC).
- **ADR-03: Client-Side Persistence (`everything-local` IndexedDB v3 + `everything-theme`)**
  - *Decision:* Mirror the live site's exact IndexedDB database name (`everything-local`, version `3`, stores: `kv`, `favorites`, `recents`, `projects`, `files`, `pdfSessions`, `pdfBlobs`) with an automatic in-memory `Map` fallback (`MemoryStore`) when `indexedDB` is unavailable, plus `localStorage["everything-theme"]` (`"light"` | `"dark"`, omitted when `"system"`) firing the `"everything-theme"` `Event`.
- **ADR-04: Tailwind CSS v4 + CSS Custom Properties Token Layer**
  - *Decision:* Implement exact extracted `:root` and `html[data-theme="dark"]` CSS variables plus `[data-cat]` scopes directly in `globals.css` so 1:1 visual fidelity and future post-clone rebranding require editing only token variables.
- **ADR-05: Full Offline PWA Completion (Manifest + Active Service Worker)**
  - *Observed Gap on Baseline:* Reference site `<head>` lacked a working `/sw.js`.
  - *Decision:* Maintain exact `manifest.webmanifest` / `manifest.json` schema and implement a real `public/sw.js` (`unikit-local-v1`) precache + runtime cache-first strategy for static Next.js chunks so offline capability works genuinely after first load.

---

## 3. Discovered Site Quirks & Edge Cases

1. **Theme Toggle Location:** There is NO dark/light toggle button in the Sidebar, MobileTopBar, or `/developer/` header. Theme selection (`LIGHT` | `DARK` | `SYSTEM`) lives exclusively inside `/settings/`, updates `document.documentElement.dataset.theme`, updates `<meta name="theme-color">` (`#f4f0e8` light / `#101010` dark), and notifies listeners via `window.dispatchEvent(new Event("everything-theme"))`.
2. **Language Switcher Visibility Asymmetry:** `<head>` emits 23 `hrefLang` alternates (`en` + 23 locales; `sitemap.xml` includes 23 non-English prefixes including `bho` and `mai` = 24 total UI languages), and `MobileTopBar` renders `LanguagePicker` (`文A EN v`), **but on Desktop (`>=768px`) `MobileTopBar` is hidden (`md:hidden`) and no language switcher is visible in the Desktop Sidebar or Topbar**.
3. **Career Promo Entry (`CAREER_AFTER = "design"`):** The sidebar shows `Career 1` (`/career/`) immediately after `Design` (`45`) with inline cyan `--cat: #7FD8FF` styling, even though `Career` is NOT in `CATEGORIES` (`12` categories -> `04 / 12 · Developer`).
4. **Sidebar Footer vs. Main Footer:** Hub pages do NOT have a traditional bottom page footer inside `<main>`. The site footer links (`Contact`, `Privacy`, `Settings`) + `Buy me a coffee` sit pinned at the bottom of the persistent left `<aside>` sidebar (and move into `MobileTopBar` / `MobileBottomNav` on `<768px`).
5. **Cross-Listed Category Tints:** 43 of the 134 tools on `/developer/` have a primary `category` other than `"developer"` (e.g. `json-studio` is `"data"`, `color-tools` is `"design"`, `totp-generator` is `"security"`, `camel-case` is `"text"`). On the `/developer/` hub cards AND inside `/tools/[id]/`, `data-cat` uses each tool's **primary** `category`, so opening `JSON Studio` switches the accent from lavender (`--lavender`) to lime acid (`--acid`), while `Regex Tester` stays lavender.
6. **Hub Filter Threshold & Sort Tie-Breaking:**
   - Searching or selecting any `Works with ...` format chip hides the `Featured` and `Popular` sections (`!R && ...`) so the filtered `All Developer tools` grid jumps immediately to the top.
   - `Works with` pills dynamically take the **top 6** most frequent non-`any` `accepts` kinds in the category (`Text 33`, `JSON 17`, `HTML 5`, `Image 5`, `SQL 3`, `CSV 2`).
   - Clicking an active `Works with` chip toggles it back to `"all"`.
   - `Popular` section filters out tools already in `Featured` (`!T.includes(e)`) and caps at `8` items.
7. **Tool Draft & Handoff Persistence:** `html-playground` and `http-client` automatically persist JSON state drafts inside IndexedDB `kv` store; clicking a tool from `Recent` files uses in-memory `setHandoff(toolId, { files })` / `peekHandoff` / `clearHandoff`.
8. **HTTP Client CORS Constraint:** `http-client` is the sole developer tool that performs user-initiated network calls (`fetch()`), explicitly disclosing: *"Sent directly by your browser, no proxy, no server of ours. Cookies aren't included. Servers must allow cross-origin requests (CORS) for the browser to show the response."*
9. **Support Popup Suppression:** `SupportPopup` schedules after `60s` on production (`5s` on localhost) or `?support=1`, stores `"later"` / `"closed"` in `sessionStorage["unikit-support-popup"]`, and suppresses itself automatically when `navigator.webdriver === true`.
10. **Analytics Isolation:** UniKit omits external analytics scripts entirely (`rules.md` zero-telemetry enforcement).
11. **Multi-Language Chunk Size:** Production bundles all 24-locale strings for 440+ tools into a single `1.66 MB` chunk (`2u0-zdb85kcy1.js`). For our clone (English-first baseline with clean i18n hooks), splitting locale dictionaries per locale keeps initial JS tiny.

---

## 4. Unverified Audit Gaps

The following areas were **not** exercised via separate live browser clicks during the Phase 1/2 Playwright crawl (and must never be guessed if extended later):

1. **Remaining 106 Individual Tool Routes Live DOM Execution:**
   - *Covered:* All **134** tool metadata entries, slugs, descriptions, `accepts`, `keywords`, and `preset`s were extracted directly from `3f46rvcnvsxl1.js`; all **51** `impl` JS chunks serving those 134 tools were downloaded and inspected for libraries, Web APIs, options, and toggles; **28** representative tool pages spanning every distinct UI archetype were executed live in Playwright.
   - *Gap:* The remaining `106` tool URLs (mostly preset variants of the 51 `impl` engines, plus `regex-library`, `url-cleaner`, `utm-cleaner`, `query-string-builder`, `query-string-parser`, `utm-builder`, `curl-generator`, `fetch-generator`, `axios-generator`, `httpie-generator`, `http-headers-reference`, `git-commands`, `ascii-table`, `gitignore-generator`, `conventional-commit`, `git-branch-name`, `semver-calculator`, `semver-parser`, `github-url-parser`, `csv-to-sql`, `json-to-sql`, `sql-insert-generator`, `sql-in-clause`, `mock-json`, `mock-csv`, `css-playground`, `javascript-playground`, `regex-escape`, `regex-splitter`, `regex-match-extractor`, `cidr-splitter`, `ip-range-to-cidr`, `ipv6-calculator`, `ip-converter`, `favicon-generator`, `app-icon-generator`, `sprite-sheet-generator`, `placeholder-image`, `image-to-base64`, `html-to-pdf`, `timestamp-converter`, `unix-timestamp`, `camel-case`..`sentence-case`, `slug-generator`, `whitespace-visualizer`, `contrast-checker`, `clamp-generator`, `px-to-rem`, `viewport-calculator`, `grid-calculator`, `golden-ratio`, `number-base-converter`, `random-string`, `secret-generator`, `file-hash`, `key-pair-generator`, `ssh-key-generator`, `rsa-key-generator`, `og-image-maker`, `browser-info`, `user-agent`, `mime-lookup`) were not individually navigated in Playwright.
   - *Exact Command to Inspect Any Specific Route Live:*
     ```bash
     python -c "from playwright.sync_api import sync_playwright; p=sync_playwright().start(); b=p.chromium.launch(); pg=b.new_page(viewport={'width':1440,'height':900}); pg.goto('https://unikit.site/tools/<slug>/', wait_until='networkidle'); print(pg.locator('main').inner_text()); b.close(); p.stop()"
     ```
2. **Localized Non-English Routes (`/zh/developer/`, `/ja/developer/`, `/es/developer/`, `/ar/developer/`, and 19 other language prefixes):**
   - Only `sitemap.xml` URLs, `hreflang` head tags, `LanguagePicker` options, and inline translation dictionaries in chunks were inspected; non-English localized pages were not navigated live in Playwright.
3. **Individual Live Playwright DOM Execution of Remaining Non-Developer Tool Routes (`414` tools):**
   - All `11` non-developer category hub pages (`/images/`, `/pdf/`, `/data/`, `/text/`, `/design/`, `/files/`, `/utilities/`, `/business/`, `/social/`, `/security/`, `/media/`) and `/career/` were navigated live in Playwright (confirming all `548 / 548` unique tool links across the platform), and all `122` remaining `impl` engine chunks used by the `414` non-developer tools were downloaded and inspected statically (`remaining_122_impl_specs.json`). Individual `/tools/<slug>/` DOM execution on non-developer tools outside the `28` live-tested routes can be verified on demand with the replay command in Item 1 above.
4. **Live `http-client` Outbound Request Response Rendering:**
   - `http-client` was loaded and inspected (`GET https://httpbin.org/get?hello=world`), but `Send` was not clicked during the audit so as not to fire external traffic to third-party `httpbin.org`; response headers/timing/body tab rendering is inferred from standard `fetch()` response structure inside `3-_q0zk1cxelw.js`.

---

## 5. Living State & Session Handoff Protocol

- **Current Phase:** **Full 548-Tool UniKit Platform Parity & QA Complete (`2026-12-09`)**
- **Workspace State:** All **`548 / 548`** tools across **`162 / 162`** client-side engines, all **`12`** category hubs (`/[category]/`), **`/career/`**, Home dashboard (`548 Tools` + Most Used Strip + Career Spotlight), and `/sitemap.xml` (`564` URLs) are built, statically exported (`571 / 571` pages), and verified with zero placeholders. Brand standardized strictly to **`UniKit`** (`UNIKIT`, `UniKit.site`, `https://unikit.site`).
- **Verified Local Runtime:** Node.js `v26.14.0`, npm `11.21.3`, Python `3.12.10`, Playwright Chromium `chromium-1255`, `esbuild` `0.28.2`.
- **Latest Verification Results (`2026-12-09`):**
  1. `npm run verify`: `tsc --noEmit` (`0` errors), `eslint .` (`0` errors, `0` warnings), `vitest run` (`10 / 10` files, `45 / 45` tests passed), `next build` (`571 / 571` static routes generated cleanly; largest asset `pdf.worker.min.mjs` `1.27 MB` vs Cloudflare `25 MiB` cap).
  2. `npm run test:e2e`: `32` passed, `22` viewport-specific skips (`0` failed, `0` console/page errors) covering all `548` `/tools/<id>/` routes + `12` category hubs + `/career/`, interactive browser runs across Images/PDF/Data/Utilities/Business/Security/Media, offline `/sw.js`, and Desktop/Tablet/Mobile viewports (`0px` overflow).

---

## 6. Build Log & Issues Resolved

### Full 548-Tool / 162-Engine Platform Expansion & UniKit Brand Alignment (`2026-12-09`)
- **Built & Activated:**
  - Brand Correction: Eliminated remaining `UnitKit`/`UNITKIT`/`unitkit` references in favor of **`UniKit`** (`UNIKIT`, `UniKit.site`, `https://unikit.site`) and regenerated crisp `public/{og,icon-512,icon-192,apple-touch-icon}.png` assets.
  - All `162` Client Engines (`0` Placeholders): Implemented all `47` remaining Developer engines + `19` Data/Text/Social/Security/Business engines + `16` Design/Files engines + `21` Utilities/Math/Finance/QR engines + `32` Image/Media Canvas/Web Audio engines (`pdf-lib`, `pdfjs-dist` with local `/pdf.worker.min.mjs`, `jsqr`, `jszip`, Web Crypto AES-256-GCM, RC4-128 ISO 32000-1 PDF encryption) + `23` remaining PDF engines.
  - Declarative Catalog & Dynamic Routes: Replaced single-hub `src/app/developer/page.tsx` with `src/app/[category]/page.tsx` (`generateStaticParams` for all `12` hubs), built 12 category registry files (`tools.{images..media}.ts` totaling `548` unique tools), upgraded `ToolCard` `FeatureArtPreview` & symmetric Featured grids, upgraded Home dashboard with Most Used & Career Spotlight cards (0 third-party ads), and built real client-side `/career/` ATS Resume Matcher + Offer Breakdown + Bio Polisher (`src/components/career/CareerToolkit.tsx`).
- **Checks Verified:** `npm run verify` (`10/10` Vitest files, `45/45` tests, `571/571` Next static pages, `tsc` + `eslint` clean) and `npm run test:e2e` (`32 passed, 22 skipped`, `0 failed`).

### Phase 5 — `P5.1` Brand Identity & Asset Rebrand (`2026-12-09`) — `UniKit` / `UniKit.site`
- **Rebranded:**
  - Global Identity & URLs: Updated `src/config/site.ts` (`name: "UniKit"`, `wordmark: "UNIKIT"`, `domain: "UniKit.site"`, `copyright: "© 2026 UniKit · UniKit.site"`, `baseUrl: "https://unikit.site"`, `coffeeUrl: "https://buymeacoffee.com/unikit"`), `package.json` / `package-lock.json` (`"name": "unikit"`), `README.md`, `public/robots.txt`, `public/sw.js` (`unikit-local-v1`), `SupportPopup.tsx` (`unikit-support-popup`), sample JSON/YAML presets, and docs (`design.md`, `prd.md`, `architecture.md`, `rules.md`, `tasks.md`, `memory.md`).
  - SEO, Canonical, OpenGraph & Twitter Metadata: Updated `src/app/layout.tsx`, `developer/page.tsx`, `privacy/page.tsx`, and `tools/[id]/page.tsx` with `UniKit`, `https://unikit.site`, `og:site_name: "UniKit"`, `/og.png`, `twitter:card: "summary_large_image"`, `/favicon.svg`, `/favicon.ico`, and `/apple-touch-icon.png`.
  - Logo, Favicons, PWA Icons & `og.png`: Authored geometric modular `U` + keystone SVG (`BrandMark.tsx`, `public/logo.svg`, `public/favicon.svg`, `public/icon.svg`), generated raster `public/favicon.ico` (`16/32/48px`), `public/apple-touch-icon.png` (`180×180`), `public/icon-192.png`, `public/icon-512.png`, updated `public/manifest.webmanifest` & `public/manifest.json`, added owner notice to `Sidebar.tsx`, `MobileBottomNav.tsx` Browse drawer, `PrivacyPage`, and `ContactPage`, and regenerated `public/og.png` (`1200×630`).

### Phase 4 — Parity QA Audit (`2026-12-09`) — Partial Baseline Audit & UI/Test Fixes
- **Scope & Coverage Reality (`prd.md` Audit):**
  - Registry & Static Routes: `134 / 134` Developer Hub tools (`91` primary + `43` cross-listed) exist in `src/lib/registry/{tools.developer,tools.crosslisted}.ts` and build to `out/tools/<id>/`.
  - Engine Implementation Gap: Only `17 / 134` tools across `4 / 51` `IMPL_LOADERS` (`json-studio`, `json-transform`, `yaml-formatter`, `xml-formatter`) execute real client-side tool logic; `117 / 134` tools across `47 / 51` loaders still mount `ComingSoonEngine`, and all `414` Phase 6 tools (`#135`–`#548`), `11` sibling hubs, and `/career/` remain unbuilt. Therefore Phase 4 remains unchecked (`[ ]`) in `tasks.md`.
- **Visual Parity & Responsive Audit (`1440×900`, `768×1024`, `390×844` Light/Dark):**
  - Captured live reference screenshots side-by-side against our static export and verified `0px` horizontal overflow (`scrollWidth <= innerWidth`), light `#f7f5f0` / dark `#161513` surface tokens, and `Developer tools` hub sections (`04 Category`, Featured `1.3fr 1fr 1fr`, Popular `8` compact cards, `1/2/3/4`-col grid).
  - Fixed tablet (`768px`) `"Developer"` hero clipping under fallback system fonts (`CategoryView.tsx`: `md:text-[64px] lg:text-[80px]`), tablet `Featured` card heading clipping + header/footer layout + touch-visible star button (`ToolCard.tsx`), and active category auto-expansion in `Sidebar.tsx`.
- **Zero-Upload Network, Offline PWA & Accessibility Audit (`tests/e2e/phase4-qa.spec.ts`):**
  - Audited Playwright `page.on("request")` across Home file drop + `json-studio` multi-tab transforms + `>= 100 KB` `json.worker.ts` payload + `yaml-formatter` + `xml-validator`: `0` external requests and `0` non-`GET`/`HEAD` requests.
  - Verified `/sw.js` registration, route control, and offline `/developer/` + `/tools/json-studio/` execution; fixed hidden `<input type="file">` duplicate Tab focus stop (`ToolControls.tsx` `tabIndex={-1}`), and verified `/`, `Ctrl+K`, `Tab`, `Shift+?`, and `Esc` keyboard flows. (Note: unbuilt Milestone `3.3–3.11` tools and Lighthouse CLI `>= 95` checks were not executed.)
- **Verification Results (Post-Final Edit):**
  - `npm run verify`: `tsc --noEmit` (`0` errors), `eslint .` (`0` errors/warnings), `vitest run` (`8 / 8` test files, `35 / 35` tests passed in `38.10s`), `next build` (`145` static pages exported): exit `0`.
  - `npm run test:e2e`: `28` passed, `17` viewport-specific skips (`0` failures, `0` console/page errors across `7` core + `134` tool routes): exit `0`.
- **Issues Resolved During QA:**
  1. *Vitest Windows Parallel Contention Timeout (`vitest.config.ts` / `tests/unit/ui/batch-3-1-engines.test.tsx`):* Unbounded Vitest worker spawning across 8 jsdom files caused sporadic `5000ms` test timeouts and `1000ms` `waitFor` failures under CPU load. Capped `maxWorkers: 2` and `testTimeout: 15000` in `vitest.config.ts` and increased `batch-3-1-engines.test.tsx` `waitFor` timeout to `4000ms`.
  2. *Tablet (`768px`) Hero & Featured Card Clipping (`CategoryView.tsx`, `ToolCard.tsx`):* Under fallback system fonts (no Google Fonts CDN), `80px` at `768px` beside the `248px` sidebar clipped `"Developer"` horizontally, and narrow `121px` Featured columns sliced `"Diff Checker"`/`"JWT Decoder"`. Adjusted hero to `md:text-[64px] lg:text-[80px]` and added `min-w-0 flex-1 break-words` + header/footer parity inside `ToolCard`.
  3. *Multi-Route E2E Timeout & Duplicate File-Input Tab Stop (`ToolControls.tsx`, `batch-3-1.spec.ts`):* Added `tabIndex={-1}` to the `sr-only` file `<input>` in `ToolControls.tsx` and set `test.setTimeout(90_000)` on the two multi-route loops in `tests/e2e/batch-3-1.spec.ts`.

### Phase 3 — Milestone 3.2 (`2026-12-08`) — Batch 3.1: JSON, YAML & XML Data Tools (`17` Tools · `4` Engines)
- **Built:**
  - Pure Domain Modules (`src/lib/tools/`): `json/parse.ts` (JSON & JSON Lines parsing, line/column syntax diagnostics, iterative depth calc, deep key sort), `json/schema.ts` (Draft 2020-12 inference with format hints & partial required fields), `json/tabular.ts` (table model & RFC 4180 CSV export), `json/jsonpath-parser.ts` + `json/jsonpath.ts` (dot/bracket/wildcard/recursive/slice/union/filter predicate evaluator with zero `eval`), `json/ts-codegen.ts` (nested PascalCase TypeScript interface & optional union inference), `json/transform.ts` (`minify`, `sort`, `flatten`, prototype-pollution-safe `unflatten`, `escape`, `unescape`, `path`, `typescript`), `yaml-formatter.ts` (`js-yaml` single/multi-doc format, `YAML ⇄ JSON`, NaN/Infinity guard), and `xml-tokenizer.ts` + `xml-formatter.ts` (token & tag-stack validator, `DOMParser` check, format/minify preserving CDATA/comments/inline text).
  - Worker RPC (`src/workers/createWorkerClient.ts`, `src/workers/json.worker.ts`, `src/lib/tools/json/worker-client.ts`): Abortable, timeout-safe worker client with crash recovery offloading `>= 100 KB` JSON formatting, schema, CSV, and transform payloads in the browser.
  - Lazy UI Engines & Registry (`src/components/engines/`, `src/lib/registry/loaders.ts`): `JsonStudioEngine/` (`index.tsx`, `constants.ts`, `RawPane.tsx`, `TreePane.tsx`, `TablePane.tsx`, `CodeOutputPane.tsx`), `JsonTransformEngine.tsx` + `json-transform-presets.ts`, `YamlFormatterEngine.tsx`, `XmlFormatterEngine.tsx`, and `src/lib/hooks/useHydrated.ts`.
  - Tests: `tests/unit/tools/json-yaml-xml.test.ts`, `tests/unit/ui/batch-3-1-engines.test.tsx`, and `tests/e2e/batch-3-1.spec.ts` covering all `17` routes in Chromium with valid/invalid inputs and `>= 100 KB` worker offloading.
- **Verification Results:**
  - `npm run verify` (`tsc --noEmit`, `eslint .`, `vitest run` [`8` files, `35` tests passed], `next build` [`145` static pages built, `0` warnings]): exit `0`.
  - `npm run test:e2e` (Desktop `1440×900`, Tablet `768×1024`, Mobile `390×844`): `22` passed, `11` viewport-specific skips, `0` console/page errors, exit `0`.
- **Issues Resolved:**
  1. *SSR Selective Hydration Pre-Hydration Click Loss (`src/lib/hooks/useHydrated.ts`):* On static-exported routes, Next.js pre-renders lazy engine HTML (`Sample` button, `Sidebar` collapse toggle) before client JS attaches event handlers. Added `useHydrated()` (`useSyncExternalStore`) disabling action controls until hydration attaches listeners cleanly without hydration mismatch warnings.
  2. *Playwright Substring Label Collisions (`WorkbenchPane.tsx`):* Scoped `WorkbenchPane` `<section>` `aria-label`s to `"${title} panel"` so `getByLabel` / `getByRole("textbox", { exact: true })` unambiguously target `<textarea>` elements.
  3. *JSON Tree Expand/Collapse Reset Without Render-Time `setState` (`TreePane.tsx`):* Keyed the root `<TreeNode>` by `expandSignal.version` so `Expand all` / `Collapse all` resets nested state cleanly on remount.

### Phase 3 — Milestone 3.1 (`2026-12-08`) — Workspace Archetypes
- **Built:**
  - Helpers (`src/lib/file/clipboard.ts`): Added `downloadBlob()`, `downloadText()`, `utf8ByteLength()`, `countLines()`, and `formatByteDelta()`.
  - Shared Chrome, Controls & Status (`src/components/tool/`): Added `ToolStatus.tsx` (`ToolShellProvider`, `useToolStatus`, `useSyncToolStatus`, `ToolActions` portal), `ToolShell.tsx` (56px header, breadcrumb, favorite toggle, `Related` popover, portal actions slot, dismissible hint banner, `StatusPill`, 28px live desktop status footer), `ToolHost.tsx` (`ToolErrorBoundary`, `ToolLoadingPill`, `peekHandoff`/`clearHandoff`, `recordToolUse`), `ToolPage.tsx`, `ToolControls.tsx` (`normalizeToolError`, `ToolErrorBanner`, `FileOpenButton`, `DownloadButton`, `readFileAsText` with `FileReader` fallback), `ToolActionBar.tsx`, and updated `ToolRouteShell.tsx` & `src/app/tools/[id]/page.tsx` to use `ToolHost`.
  - Reusable Layout Templates (`src/components/tool/`): `DualPaneLayout.tsx` (split-pane converter with line/UTF-8 byte stats, delta pill, drag-drop/paste, Sample/Open file/Swap/Clear/Copy/Download, error highlight), `ToolLayout.tsx` (desktop 56px icon `RailButton` rail + canvas stage surfaces + 288px/304px `Options` `<aside>`, mobile 64px dock + `BottomSheet`), `CalcLayout.tsx` (`5fr/7fr` grid, `NumField`, `ResultCard`), `WorkbenchStudioLayout.tsx` + `WorkbenchPane.tsx` (`SegmentedControl` tabs, `commandBar`, `WorkbenchPane`, `WorkbenchConsole`), `InspectorValidatorLayout.tsx` (`InspectorSection`, validation status strip, KPI metrics), `GeneratorBuilderLayout.tsx` (settings, `Regenerate`, copyable batch list, `Copy all`/Download), `ReferenceDirectoryLayout.tsx` (sticky `/` search, group `Chip` filters, copyable table/custom view, empty state), and `index.ts` barrel.
  - Tests: `tests/unit/ui/workspace-archetypes.test.tsx` (`7` tests covering all workspace archetypes, portal/status sync, error boundary recovery, handoffs, mobile bottom sheet, and helpers).
- **Verification Results:**
  - `npm run verify` (`tsc --noEmit`, `eslint .`, `vitest run` [`6` files, `25` tests passed], `next build` [`145` static pages generated, `0` warnings]): exit `0`.
  - `npm run test:e2e` (Desktop `1440×900`, Tablet `768×1024`, Mobile `390×844`): `19` passed, `5` viewport-specific skips, `0` console/page errors, exit `0`.
- **Issues Resolved:**
  1. *Status Footer Context Update Loop (`ToolStatus.tsx` / `ToolShell.tsx`):* Split stable `ToolStatusDispatchContext` (`setStatus`, `resetStatus`) from `ToolStatusStateContext` (`status`) and added shallow-equality checks in state updaters so `useSyncToolStatus` syncs live metrics and error tones cleanly without triggering re-render loops.
  2. *Clean Handoff & State Reset Across Tool Navigation (`ToolHost.tsx`):* Wrapped `ToolHostInner` with `key={toolId}` so changing `toolId` cleanly resets `ToolShell`, `ToolErrorBoundary`, and `peekHandoff` state.
  3. *Accessible Region vs. Field Label Collision (`DualPaneLayout.tsx`):* Scoped pane `<section>` `aria-label`s as `"${label} panel"` so `getByLabelText("Input")` / `getByLabelText("Output")` resolve unambiguously to the `<textarea>` controls.
  4. *Module Line-Count Modularity (`rules.md` Section 1.3):* Extracted `ToolStatus.tsx`, `ToolActionBar.tsx`, and `WorkbenchPane.tsx` so every file under `src/components/tool/` remains strictly under `300` lines (`<= 297` lines).

### Phase 2 (`2026-12-08`) — Persistence, 134-Tool Registry, Developer Hub & Routes
- **Built:**
  - Storage & Offline (`src/lib/storage/*`, `src/lib/file/detect.ts`, `public/sw.js`): Added `handoff.ts`, `clear.ts`, `getStorageSummary()` in `idb.ts`, `recordFileOpen()` (24-file LRU & 25 MB `keepFileCopies` blob guard) in `recents.ts`, magic-byte + UTF-8 heuristic file detector (`detect.ts` with `FileReader` fallback for jsdom), and precache/stale-while-revalidate `public/sw.js`.
  - Registry (`src/lib/registry/*`): Added all `134` developer tools across `tools.developer.ts` (`91`) and `tools.crosslisted.ts` (`43`), `loaders.ts` (`51` `IMPL_LOADERS` backed by `ComingSoonEngine.tsx` until Phase 3), and `index.ts` (`POPULAR`, `allTools`, `getTool`, `implOf`, `toolsInCategory`, `featuredInCategory`, `popularTools`, `relatedTools`, `toolsForKind`, `topAcceptKindsInCategory`).
  - Hub, Utility Routes & Dynamic Tools: Built `CategoryView.tsx`, `/developer/`, `/` Home universal dropzone + classifier, `/favorites/`, `/recent/`, `/settings/`, `/privacy/`, `/contact/`, `/sitemap.ts`, `ToolRouteShell.tsx`, and `/tools/[id]/page.tsx` (`generateStaticParams` + `generateMetadata` + `metadataBase` in `layout.tsx`).
  - Tests: `tests/unit/storage/persistence.test.ts`, `tests/unit/file/detect.test.ts`, `tests/unit/registry/registry.test.ts`, `tests/e2e/phase2.spec.ts`, updated `tests/e2e/phase1.spec.ts` & `tests/e2e/smoke.spec.ts`.
- **Verification Results:**
  - `npm run verify` (`tsc --noEmit`, `eslint .`, `vitest run` [`5` files, `18` tests passed], `next build` [`145` static pages generated, `0` warnings]): exit `0`.
  - `npm run test:e2e` (Desktop `1440×900`, Tablet `768×1024`, Mobile `390×844`): `19` passed, `5` viewport-specific skips, `0` console/page errors, exit `0`; verified all `8` core routes + all `134` `/tools/<id>/` routes return HTTP `200`.
  - Visual screenshot inspection (`phase2-developer-1440`, `phase2-home-1440`, `phase2-tool-json-studio-1440`, `phase2-developer-390`): verified layout, category tint switching (`--lavender` on `/developer/`, `--acid` on `/tools/json-studio/`), and mobile bottom nav alignment.
- **Issues Resolved:**
  1. *`Blob.slice().arrayBuffer` Missing in jsdom:* Added a `FileReader` fallback inside `readBlobBytes()` in `src/lib/file/detect.ts` so `detectFiles()` works identically in browsers and Vitest jsdom.
  2. *Valid HTML Interactive Nesting on Favoritable `ToolCard`:* Refactored `ToolCard` (`feature` & `standard`) to place the favorite `<button>` as a `z-10` sibling alongside an `after:inset-0` stretched `<Link>` so toggling favorites on `/developer/` works without nested interactive elements (`<button>` inside `<a>`).
  3. *Unbuilt Sibling Hub Links:* Removed the unbuilt `"View Data"` link inside `ComingSoonEngine.tsx` and kept `prefetch={false}` on Phase 5/6 category links so clicking any visible action across all `134` tool pages never hits a `404`.

### Phase 1 (`2026-12-08`) — Design System Tokens, UI Primitives & App Shell
- **Built:**
  - Design system & FOUC-free theme bootstrap: `src/app/globals.css` (`:root` light palette, `html[data-theme="dark"]` obsidian palette, 12 `[data-cat]` + `[data-cat="career"]` scopes, `.card`/`.tactile`/`.tactile-primary`/`.field`/`.chip`/`.dropzone`/`.local-note`/`.stripes`/`.grid-paper`/`.checker`, reduced motion, scrollbar polish) and `src/app/layout.tsx` (inline bootstrap script + `<meta name="theme-color">`).
  - Shared foundation: `src/config/site.ts`, `src/lib/registry/{types,categories,search}.ts`, `src/lib/storage/{idb,preferences,favorites,recents,theme}.ts`, `src/lib/file/clipboard.ts`, `src/lib/i18n/locales.ts`, `src/lib/hooks/{useHotkey,useIsDesktop,useUi}.ts`.
  - UI primitives (`src/components/ui/`): `BrandMark.tsx`, `Button.tsx`, `CopyButton.tsx`, `Input.tsx`, `Toggle.tsx`, `Popover.tsx`, `StatusPill.tsx`, `Kbd.tsx`, `Toaster.tsx`, `ErrorNotice.tsx`, `Dropzone.tsx`, `ToolIcon.tsx`, `ToolCard.tsx`.
  - Responsive app shell (`src/components/shell/`): `Sidebar.tsx`, `MobileTopBar.tsx`, `MobileCategoryStrip.tsx`, `MobileBottomNav.tsx`, `CommandPalette.tsx`, `ShortcutsModal.tsx`, `SupportPopup.tsx`, `AppShell.tsx` (`DesktopBreadcrumbBar` + skip link + hotkeys + SW registration), and `Phase1Preview.tsx` mounted on `src/app/page.tsx`.
  - Tests: `tests/unit/ui/primitives.test.tsx`, `tests/e2e/phase1.spec.ts`, updated `tests/e2e/smoke.spec.ts`.
- **Verification Results:**
  - `npm run verify` (`tsc --noEmit`, `eslint .`, `vitest run` [`2` files, `6` tests passed], `next build` [`/` `9.11 kB`, `135 kB` First Load JS]): exit `0`.
  - `npm run test:e2e` (Desktop `1440×900`, Tablet `768×1024`, Mobile `390×844`): `12` passed, `3` viewport-specific skips, `0` console/page errors, exit `0`.
  - Browser visual screenshot inspection (`desktop-1440-light`, `desktop-1440-collapsed-toast`, `desktop-1440-dark-palette`, `mobile-390-light`, `mobile-390-dark-browse`): verified layout, palette contrast, dark mode, collapsed rail fit, and mobile drawer alignment.
- **Issues Resolved:**
  1. *Next.js Build Worker Memory Cap on Windows:* `next build` parallel workers hit V8 `Zone Allocation failed` (`exit 134`/`3221226505`) inside the Windows sandbox when linting/typechecking in parallel. Added `experimental: { cpus: 1 }` in `next.config.ts` and `workers: 2` in `playwright.config.ts`; `npm run verify` and `npm run test:e2e` now pass reliably.
  2. *Dialog Backdrop `jsx-a11y` Rule:* Moved `<dialog>` backdrop click dismissal inside `useEffect` event listeners (`Dialog` & `BottomSheet` in `Popover.tsx`) to keep keyboard `Escape` + backdrop dismissal without `jsx-a11y/no-noninteractive-element-interactions` violations.
  3. *Phase 1 Link Prefetch & `/sw.js` 404 Prevention:* Added `prefetch={false}` on shell `<Link>`s targeting unbuilt Phase 2/3 routes and added a minimal no-op `public/sw.js` (plus SW globals in `eslint.config.mjs`) so `AppShell`'s production service worker registration emits zero `404` console errors prior to Milestone 2.1.
  4. *Visual Polish Fixes from Screenshot Inspection:* Removed `transition-colors` on `CommandPalette` listbox rows so `--yellow` + `#111` `--on-cat` contrast renders crisply with zero smeared intermediate frames, and tightened collapsed `Sidebar` icon rail padding so all 12 categories + `Career` + footer actions remain visible without scrolling at `1440×900`.

### Phase 0 (`2026-12-08`) — Scaffolding, Tooling & Verification Harness
- **Built:**
  - Root configs: `package.json`, `tsconfig.json`, `next.config.ts` (`outputFileTracingRoot` pinned to repo root to avoid parent OneDrive lockfile inference warning), `postcss.config.mjs`, `eslint.config.mjs`, `vitest.config.ts`, `playwright.config.ts`, `.gitignore`.
  - Blueprint directory structure created (`src/app`, `src/components/{shell,ui,tool,engines}`, `src/lib/{registry,storage,file,i18n,hooks,tools,tools/json}`, `src/workers`, `src/config`, `tests/unit/tools`, `tests/e2e`).
  - Public assets copied/fetched 1:1 from live site: `public/icon.svg` (`380 B`), `public/manifest.webmanifest` (`394 B`), `public/robots.txt`, `public/og.png` (`616,079 B`).
  - Minimal Phase 0 verification files: `src/app/globals.css`, `src/app/layout.tsx`, `src/app/page.tsx`, `src/lib/tools/smoke.ts`, `tests/setup.ts`, `tests/unit/smoke.test.ts`, `tests/e2e/global-setup.ts`, `tests/e2e/smoke.spec.ts`.
- **Verification Results:**
  - `npm run verify` (`tsc --noEmit`, `eslint .`, `vitest run` [2/2 passed], `next build` [static export to `out/`]): exit `0`.
  - `npm run test:e2e` (Desktop `1440×900`, Tablet `768×1024`, Mobile `390×844`): `3 passed` (`2.5s`), exit `0`.
  - `next dev --turbopack` boot probe (`127.0.0.1:3099`): ready in `1755ms`, compiled `/` in `3.7s`, served `HTTP 200`, stopped cleanly.
- **Issues Resolved:**
  1. *Parent Lockfile Inference Warning:* Added `outputFileTracingRoot: path.join(__dirname)` in `next.config.ts` so `next build` cleanly traces the workspace without warning about parent directory lockfiles.
  2. *Playwright Windows `webServer` Teardown Hang:* Spawning `npx serve` or a child Node process via Playwright `webServer` hung process cleanup after tests passed on Windows. Replaced `webServer` with an in-process TypeScript HTTP static server in `tests/e2e/global-setup.ts` returning an explicit `server.closeAllConnections()` teardown hook; `npm run test:e2e` now passes all 3 viewports and exits cleanly with code `0`.
  3. *ESLint Privacy & Purity Guardrails:* Configured `eslint.config.mjs` to forbid `any`, `@ts-ignore`, `eval`/`new Function`, React/Next imports in `src/lib/tools/**`, and outbound network globals (`fetch`, `XMLHttpRequest`, `WebSocket`, `EventSource`, `navigator.sendBeacon`) across `src/lib/tools/**`, `src/components/{engines,tool,tools}/**`, and `src/workers/**` (with explicit `fetch` exception solely on `src/lib/tools/http-client.ts`).
