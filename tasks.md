# Implementation Plan, Tasks & Progress (`tasks.md`)

**Production Brand & Target:** `https://unitkit.site/developer/` (`134` Developer Tools + App Shell)  
**Cross-References:** [prd.md](./prd.md) · [architecture.md](./architecture.md) · [rules.md](./rules.md) · [design.md](./design.md) · [memory.md](./memory.md)

---

## Execution Status Legend

- `[ ]` **Pending** — Not started
- `[/]` **In Progress** — Actively being implemented in current session
- `[x]` **Completed & Verified** — Implementation finished AND all Verification Criteria executed and passing

---

## Phase 0: Project Scaffolding, Tooling & Verification Harness

### Milestone 0.1 — Next.js App Router + Strict TypeScript + Tailwind v4 Bootstrap
- [x] Initialize Next.js (`output: "export"`, `trailingSlash: true`), React 19, TypeScript 5, and Tailwind CSS v4 in project root (`package.json`, `next.config.ts`, `postcss.config.mjs`)
- [x] Configure `tsconfig.json` with `"strict": true`, `"noUncheckedIndexedAccess": true`, `"noImplicitOverride": true`, `"isolatedModules": true`, and `@/*` path alias (`rules.md` Section 1.1)
- [x] Install core client-side packages: `lucide-react`, `sql-formatter`, `js-yaml`, `@types/js-yaml`, `diff`, `@types/diff`, `qrcode`, `@types/qrcode`, `jszip`, `dompurify` (`architecture.md` Section 1)
- [x] Create static public assets (`public/icon.svg`, `public/manifest.webmanifest`, `public/robots.txt`, `public/og.png`) matching audited schemas

**Verification Criteria:** `npx tsc --noEmit` exits cleanly (`0` errors) and `npm run build` outputs a clean static `out/` bundle with `/manifest.webmanifest` and `/robots.txt`.

### Milestone 0.2 — Linting, Privacy Guardrails, Test Runners & CI Scripts
- [x] Configure ESLint flat config forbidding `any`, `@ts-ignore`, and restricting `fetch`/`XMLHttpRequest`/`WebSocket`/`navigator.sendBeacon` inside `src/lib/tools/**` and `src/components/engines/**` (explicit opt-out override solely on `src/lib/tools/http-client.ts`)
- [x] Configure Vitest (`vitest.config.ts`) + `@testing-library/react` + `fake-indexeddb` for fast unit testing of all pure `/lib/tools/*.ts` modules and IDB stores
- [x] Configure Playwright (`playwright.config.ts`) across Desktop (`1440×900`), Tablet (`768×1024`), and Mobile (`390×844`) projects with local static server target (`out/`)
- [x] Add `package.json` scripts: `dev`, `build`, `typecheck`, `lint`, `test`, `test:e2e`, and `verify` (chaining `typecheck && lint && test && build`)

**Verification Criteria:** Running `npm run verify` completes end-to-end with zero errors on a minimal smoke page and dummy pure unit test.

---

## Phase 1: Design System Tokens, UI Primitives & App Shell

### Milestone 1.1 — CSS Custom Properties & Visual Texture System (`design.md`)
- [x] Author `src/app/globals.css` with exact `:root` light palette (`--paper: #f7f5f0`, `--paper-2: #f2efe8`, `--surface: #fdfcf9`, `--surface-2: #efebe3`, `--field: #ffffff`, `--ink: #2a2723`, semantic colors, `--syn-*` syntax colors) and `html[data-theme="dark"]` obsidian palette
- [x] Add all 12 `[data-cat="..."]` scopes (`--lavender` for `developer`, derived `--cat-soft` / `--cat-tint`), geometric classes (`.card`, `.card-flat`, `.press`, `.tactile`, `.tactile-primary`, `.field`, `.chip`, `.dropzone`, `.local-note`), visual textures (`.stripes`, `.grid-paper`, `.checker`), focus outlines, reduced-motion overrides, and scrollbar polish
- [x] Add synchronous inline theme bootstrap script in `src/app/layout.tsx` reading `localStorage["everything-theme"]` and setting `data-theme` + `<meta name="theme-color">` before first paint (zero FOUC)

**Verification Criteria:** Storybook/harness smoke check or Playwright computed style assertion verifies `rgb(247, 245, 240)` `--paper` in light mode, `rgb(22, 21, 19)` in dark mode, and `rgb(210, 201, 240)` `--cat` under `[data-cat="developer"]`.

### Milestone 1.2 — Reusable UI Primitives (`src/components/ui/`)
- [x] Implement `BrandMark.tsx` (`24×24` / `28×28` geometric UnitKit `U` + keystone badge) and `Wordmark` (`UNITKIT`)
- [x] Implement `Button.tsx` (`Button`, `IconButton` supporting `.tactile`, `.tactile-primary`, secondary, ghost, sizes `sm`/`md`/`lg`) and `CopyButton.tsx` (1200ms `Check` state + clipboard `execCommand` fallback + toast)
- [x] Implement `Input.tsx` (`Input`, `Textarea`, `Select`, `NumberInput`, `ColorInput`, `Field` wrapper with label/hint/error binding) and `Toggle.tsx` (`Switch`, `Checkbox`, `SegmentedControl`, `Slider`, `Chip`)
- [x] Implement `Popover.tsx` (`Popover`, portal `Tooltip`, native `<dialog>` `Dialog` & `ConfirmDialog`, swipe-friendly mobile `BottomSheet`)
- [x] Implement `StatusPill.tsx` (`o Local` pill + `"Processing locally"` popover), `Kbd.tsx` (macOS `⌘`/`⌥`/`⇧` vs. `Ctrl`/`Alt`/`Shift`), `Toaster.tsx` (max 3 stack, `2200ms` duration), `ErrorNotice.tsx`, `Dropzone.tsx`, `ToolIcon.tsx` (`sm`/`md`/`lg`), and `ToolCard.tsx` (`feature` with SVG art previews, `compact`, `standard`)

**Verification Criteria:** Vitest + React Testing Library specs verify accessible roles (`aria-pressed`, `aria-checked`, `aria-invalid`, `role="alert"`), `CopyButton` fallback, and keyboard dismissal of `Dialog` / `BottomSheet`.

### Milestone 1.3 — Global Responsive Shell & Modals (`src/components/shell/`)
- [x] Implement `Sidebar.tsx` (`248px` expanded / `64px` collapsed icon rail persisted to IDB `preferences.sidebarCollapsed`; `BrandMark`; `"Search everything"` trigger with `<Kbd combo="mod+k" />`; `Home`/`Recent`/`Favorites` nav with live count badge & inline starred shortcuts; `12` expandable category items + `Career 1` after `Design`; pinned yellow `"Buy me a coffee"`, `Contact`, `Privacy`, `Settings` footer)
- [x] Implement `MobileTopBar.tsx` (`56px`, Wordmark, `StatusPill`, `LanguagePicker` with 24 locales in `locales.ts`, Coffee, Contact), `MobileCategoryStrip.tsx`, and `MobileBottomNav.tsx` (`Home`, `Browse` opening 2-col category `BottomSheet`, yellow `Search` square, `Recent`, `Settings`)
- [x] Implement `CommandPalette.tsx` (`Cmd+K` / `Ctrl+K` native `<dialog>`, empty-state sections `Favorites`, `Recent`, `Recent files`, `Categories`, `Tools`, `Navigation`; live query scored via `searchTools()`; `ArrowUp`/`ArrowDown`/`Home`/`End`/`Enter`/`Esc` keyboard listbox with `--yellow` active highlight)
- [x] Implement `ShortcutsModal.tsx` (`Shift+?` shortcut directory), `SupportPopup.tsx` (timed non-blocking dialog respecting `sessionStorage` + `navigator.webdriver` suppression), and `AppShell.tsx` coordinating shell visibility (`md:hidden` mobile chrome hidden inside `/tools/*`) and registering `/sw.js`

**Verification Criteria:** Playwright verifies `248px` Sidebar collapse-to-`64px` toggle persists across reload at `1440×900`, `MobileBottomNav` / `Browse` BottomSheet renders cleanly at `390×844` without horizontal overflow, and `Cmd+K` / `Shift+?` open/close cleanly via keyboard.

---

## Phase 2: Persistence, Registry, Hub Page & Global Utility Routes

### Milestone 2.1 — IndexedDB Persistence, File Classifier & Service Worker
- [x] Implement `src/lib/storage/idb.ts` (`everything-local` IndexedDB v3 with stores `kv`, `favorites`, `recents`, `projects`, `files`, `pdfSessions`, `pdfBlobs`) + transparent `MemoryStore` fallback (`rules.md` Section 2.3)
- [x] Implement `preferences.ts`, `favorites.ts`, `recents.ts` (cap `12` tools, `24` files, `25 MB` max blob when `keepFileCopies: true`), `theme.ts` (`everything-theme` sync), and `handoff.ts` (`setHandoff` / `peekHandoff` / `clearHandoff`)
- [x] Implement `src/lib/file/detect.ts` (first-512-byte binary magic-byte signatures + UTF-8 `classifyText()` heuristics across `json`/`svg`/`csv`/`markdown`/`sql`/`yaml`/`xml`/`html`/`text`) and `src/lib/file/clipboard.ts`
- [x] Implement `public/sw.js` precaching core routes (`/`, `/developer/`, `/settings/`, `/favorites/`, `/recent/`, `/manifest.webmanifest`, `/icon.svg`) + runtime cache-first for `/_next/static/*` (excluding external requests from `http-client`)

**Verification Criteria:** Vitest tests using `fake-indexeddb` verify `favorites`, `recents` 12-item LRU eviction, `files` 24-item & `25 MB` guard, `MemoryStore` fallback when IDB throws, and `detectFiles` classification accuracy on PNG/PDF/ZIP/JSON/SQL/YAML/HTML buffers.

### Milestone 2.2 — Declarative Registry (`134` Tools) & Search/Graph Engine
- [x] Define `CATEGORIES` (`12` exact categories), `POPULAR` slugs, `ToolMetadata`, `CategoryMetadata`, and `IMPL_LOADERS` (`51` lazy loaders) under `src/lib/registry/`
- [x] Populate `tools.developer.ts` (`91` primary developer tools) and `tools.crosslisted.ts` (`43` cross-listed tools with `alsoIn: ["developer"]`) matching exact live `id`, `name`, `description`, `accepts`, `action`, `preset`, `keywords`, `featured`, and `related` fields from [prd.md](./prd.md)
- [x] Implement `toolsInCategory()`, `featuredInCategory()`, `popularTools()`, `relatedTools()` (explicit `related` -> shared `impl` -> scored accept overlap), `toolsForKind()`, and exact `searchTools()` scoring (`100`/`80`/`65`/`50`/`45`/`38`/`28`/`22`/`20`/`15`/`10*subseq + priority/1000`)

**Verification Criteria:** Vitest unit test asserts `toolsInCategory("developer").length === 134`, `featuredInCategory("developer")` equals `["regex-tester", "diff-checker", "jwt-decoder"]`, `popularTools("developer")` filters/caps cleanly at `8`, and `searchTools()` matches all edge queries (`"base64"`, `"yaml json"`, `"jwt"`).

### Milestone 2.3 — Developer Hub (`/developer/`) & Global Utility Pages
- [x] Implement `CategoryView.tsx` & `src/app/developer/page.tsx`: Desktop breadcrumb (`Home | 04 / 12 · Developer` + `StatusPill`), soft-lavender Hero banner (`Developer tools`, `134 tools`, `.local-note`, `{}` background icon), `Featured` 3-col preview grid (`1.3fr 1fr 1fr`), `Popular` 8-card compact grid, `#cat-search` filter input (with `/` global hotkey focus & `X` clear), Sort chips (`Recommended`, `Popular`, `Recently used`, `A–Z`), dynamic top-6 `Works with` filter chips (`Text 33`, `JSON 17`, `HTML 5`, `Image 5`, `SQL 3`, `CSV 2`), `1/2/3/4`-col `All Developer tools` grid, zero-match empty state, `Other categories` footer, and JSON-LD structured data
- [x] Implement `/` (`Home` dropzone + smart detected tool recommendations + `toolsForKind` handoff + 12 category cards), `/favorites/`, `/recent/`, `/settings/` (`LIGHT`/`DARK`/`SYSTEM` theme cards + privacy preferences + selective/full clear dialogs), `/privacy/`, `/contact/`, `/sitemap.ts`, and `/tools/[id]/page.tsx` (`generateStaticParams` + SEO metadata)

**Verification Criteria:** Playwright verifies `/developer/` renders `134` tool cards, typing `"jwt"` hides Featured/Popular and filters results immediately, `Works with JSON` shows `17` cards and toggles back to `134` on re-click, theme switching on `/settings/` persists across reloads, and dropping a `.json` file on `/` navigates seamlessly with handoff into `/tools/json-studio/`.

---

## Phase 3: Workspace Archetypes & All `134` Developer Tools (`51` Engines)

### Milestone 3.1 — Workspace Archetypes & Web Worker RPC Foundation
- [x] Build `ToolShell.tsx` (header breadcrumb, favorite star, `Related` popover, `ToolActions` portal, optional `hint` banner, `StatusPill`, desktop status footer) and `ToolHost.tsx` (`ErrorBoundary`, `<Suspense>` loading pill, IDB `recordToolUse`, handoff consumption)
- [x] Build layout templates (`architecture.md` Section 5): `ToolLayout.tsx` (+ `RailButton`, `BottomSheet` mobile options drawer), `ToolPage.tsx`, `CalcLayout.tsx` (`NumField`, `ResultCard`), `DualPaneLayout.tsx` (split-pane converter with standardized editor header, Sample/Clear/Open/Copy/Download buttons, byte/line counter delta), `WorkbenchStudioLayout.tsx` (multi-pane IDE & playground), `InspectorValidatorLayout.tsx`, `GeneratorBuilderLayout.tsx`, and `ReferenceDirectoryLayout.tsx`
- [ ] Implement `src/workers/createWorkerClient.ts` (lazy worker creation, progress callbacks, `AbortSignal`, `hardCancel` terminate, `timeoutMs`, crash reset) and typed worker scripts (`regex.worker.ts`, `diff.worker.ts`, `json.worker.ts`, `hash.worker.ts`, `sql.worker.ts`)

**Verification Criteria:** Vitest verifies `createWorkerClient` handles `AbortSignal` cancellation, `hardCancel` termination, timeout recovery, and crash recovery (pending Worker RPC step); Vitest (`tests/unit/ui/workspace-archetypes.test.tsx`) + `npm run verify` + `npm run test:e2e` verify `ToolShell`, `ToolHost`, `DualPaneLayout`, `ToolLayout`, `CalcLayout`, `WorkbenchStudioLayout`, `InspectorValidatorLayout`, `GeneratorBuilderLayout`, and `ReferenceDirectoryLayout` accessible landmarks, controls, error states, and live status updates.

---

### Milestone 3.2 — Batch 3.1: JSON, YAML & XML Data Tools (`17` Tools · `4` Engines)
Implement pure modules (`src/lib/tools/json/*`, `yaml-formatter.ts`, `xml-formatter.ts`), worker bindings, interactive UIs, and comprehensive Vitest unit tests covering syntax error offsets, JSONPath filters, TypeScript codegen, Draft 2020-12 Schema inference, YAML round-trips, and malformed XML `<parsererror>` diagnostics:
- [x] `#098` **JSON Studio** (`/tools/json-studio/` · `json-studio` · `Raw` / `Tree` / `Table` / `Schema` / `YAML` / `CSV` + JSON Lines)
- [x] `#099` **JSON Formatter** (`/tools/json-formatter/` · `json-studio` · `{ view: "raw" }`)
- [x] `#100` **JSON Validator** (`/tools/json-validator/` · `json-studio` · `{ view: "raw" }`)
- [x] `#101` **JSON Viewer** (`/tools/json-viewer/` · `json-studio` · `{ view: "tree" }`)
- [x] `#102` **JSON Schema Generator** (`/tools/json-schema/` · `json-studio` · `{ view: "schema" }`)
- [x] `#038` **JSON Minifier** (`/tools/json-minifier/` · `json-transform` · `{ op: "minify" }`)
- [x] `#039` **JSON Sort Keys** (`/tools/json-sort-keys/` · `json-transform` · `{ op: "sort" }`)
- [x] `#040` **JSON Flatten** (`/tools/json-flatten/` · `json-transform` · `{ op: "flatten" }`)
- [x] `#041` **JSON Unflatten** (`/tools/json-unflatten/` · `json-transform` · `{ op: "unflatten" }`)
- [x] `#042` **JSON Escape** (`/tools/json-escape/` · `json-transform` · `{ op: "escape" }`)
- [x] `#043` **JSON Unescape** (`/tools/json-unescape/` · `json-transform` · `{ op: "unescape" }`)
- [x] `#044` **JSONPath Tester** (`/tools/json-path/` · `json-transform` · `{ op: "path" }`)
- [x] `#045` **JSON to TypeScript** (`/tools/json-to-typescript/` · `json-transform` · `{ op: "typescript" }`)
- [x] `#017` **YAML Formatter** (`/tools/yaml-formatter/` · `yaml-formatter`)
- [x] `#018` **YAML ⇄ JSON** (`/tools/yaml-json/` · `yaml-formatter` · `{ mode: "to-json" }`)
- [x] `#019` **XML Formatter** (`/tools/xml-formatter/` · `xml-formatter`)
- [x] `#020` **XML Validator** (`/tools/xml-validator/` · `xml-formatter` · `{ mode: "validate" }`)

**Verification Criteria:** All 17 routes mount cleanly, `npm run verify` passes with pure-logic tests covering valid/malformed JSON, `__proto__` safety in unflatten, JSONPath predicates, TypeScript nested interface inference, YAML ⇄ JSON round-trips, and XML CDATA/error checks.

---

### Milestone 3.3 — Batch 3.2: SQL & Mock Test Data Tools (`9` Tools · `3` Engines)
Implement pure modules (`sql-formatter.ts`, `sql-tools.ts`, `mock-data.ts`), engines, and tests covering all 13 `sql-formatter` dialects, SQL literal/identifier escaping across 4 DDL dialects, RFC 4180 CSV quoting, and all 32 mock-data column generators:
- [ ] `#015` **SQL Formatter** (`/tools/sql-formatter/` · `sql-formatter`)
- [ ] `#016` **SQL Minifier** (`/tools/sql-minifier/` · `sql-formatter` · `{ mode: "minify" }`)
- [ ] `#067` **CSV to SQL INSERT** (`/tools/csv-to-sql/` · `sql-tools` · `{ mode: "insert", from: "csv" }`)
- [ ] `#068` **JSON to SQL INSERT** (`/tools/json-to-sql/` · `sql-tools` · `{ mode: "insert", from: "json" }`)
- [ ] `#069` **SQL INSERT Generator** (`/tools/sql-insert-generator/` · `sql-tools` · `{ mode: "insert" }`)
- [ ] `#070` **SQL IN Clause Generator** (`/tools/sql-in-clause/` · `sql-tools` · `{ mode: "in" }`)
- [ ] `#071` **Mock Data Generator** (`/tools/mock-data-generator/` · `mock-data`)
- [ ] `#072` **Mock JSON Generator** (`/tools/mock-json/` · `mock-data` · `{ format: "json" }`)
- [ ] `#073` **Mock CSV Generator** (`/tools/mock-csv/` · `mock-data` · `{ format: "csv" }`)

**Verification Criteria:** `npm run verify` passes; Playwright checks verify 13 SQL dialects format/minify cleanly, CSV/JSON inputs generate multi-row SQL INSERTs & `CREATE TABLE`, `IN (...)` deduplication & quoting work properly, and Mock Data exports valid JSON/CSV/SQL/TS.

---

### Milestone 3.4 — Batch 3.3: Regex, Diff, Code Formatters & Playgrounds (`16` Tools · `7` Engines)
Implement pure logic (`regex.ts`, `diff-checker.ts`, `code-format.ts`, `slug-generator.ts`, `whitespace-visualizer.ts`), `regex.worker.ts`/`diff.worker.ts`, sandboxed `<iframe sandbox="allow-scripts">` playground preview + `postMessage` console hook (`rules.md` Section 2.2), and full unit tests:
- [ ] `#001` **Regex Tester** (`/tools/regex-tester/` · `regex-tester`)
- [ ] `#002` **Regex Patterns** (`/tools/regex-library/` · `regex-tester` · `{ library: true }`)
- [ ] `#081` **Regex Escape** (`/tools/regex-escape/` · `regex-tools` · `{ mode: "escape" }`)
- [ ] `#082` **Regex Splitter** (`/tools/regex-splitter/` · `regex-tools` · `{ mode: "split" }`)
- [ ] `#083` **Regex Match Extractor** (`/tools/regex-match-extractor/` · `regex-tools` · `{ mode: "extract" }`)
- [ ] `#003` **Diff Checker** (`/tools/diff-checker/` · `diff-checker`)
- [ ] `#103` **JSON Diff** (`/tools/json-diff/` · `diff-checker` · `{ mode: "json" }`)
- [ ] `#074` **HTML Formatter** (`/tools/html-formatter/` · `code-format` · `{ lang: "html", op: "format" }`)
- [ ] `#075` **HTML Minifier** (`/tools/html-minifier/` · `code-format` · `{ lang: "html", op: "minify" }`)
- [ ] `#076` **CSS Formatter** (`/tools/css-formatter/` · `code-format` · `{ lang: "css", op: "format" }`)
- [ ] `#077` **CSS Minifier** (`/tools/css-minifier/` · `code-format` · `{ lang: "css", op: "minify" }`)
- [ ] `#078` **HTML / CSS / JS Playground** (`/tools/html-playground/` · `code-playground` · `{ focus: "html" }`)
- [ ] `#079` **CSS Playground** (`/tools/css-playground/` · `code-playground` · `{ focus: "css" }`)
- [ ] `#080` **JavaScript Playground** (`/tools/javascript-playground/` · `code-playground` · `{ focus: "js" }`)
- [ ] `#110` **Whitespace Visualizer** (`/tools/whitespace-visualizer/` · `whitespace-visualizer`)
- [ ] `#109` **Slug Generator** (`/tools/slug-generator/` · `slug-generator`)

**Verification Criteria:** `npm run verify` passes; tests verify zero-length regex loops terminate safely, ReDoS timeout triggers `worker.terminate()`, JSON semantic diff ignores key ordering, HTML `<pre>`/`<script>` whitespace stays intact, invisible zero-width chars are flagged cleanly, and Playground iframe rejects `window.parent` / `top.localStorage` access (`SecurityError`).

---

### Milestone 3.5 — Batch 3.4: Encoders, Decoders & Byte Codecs (`18` Tools · `4` Engines)
Implement pure modules (`base64.ts`, `url-encoder.ts`, `html-entities.ts`, `encoding-converter.ts`), engines, and tests with full UTF-8 multi-byte/emoji support, RFC 4648 Base32/Base64URL handling, inert HTML entity decoding (zero XSS), and magic-byte binary download detection:
- [ ] `#005` **Base64 Encoder** (`/tools/base64/` · `base64` · `{ dir: "encode" }`)
- [ ] `#006` **Base64 Decoder** (`/tools/base64-decode/` · `base64` · `{ dir: "decode" }`)
- [ ] `#096` **Image to Base64** (`/tools/image-to-base64/` · `base64` · `{ tab: "file" }`)
- [ ] `#007` **URL Encoder** (`/tools/url-encoder/` · `url-encoder` · `{ dir: "encode" }`)
- [ ] `#008` **URL Decoder** (`/tools/url-decoder/` · `url-encoder` · `{ dir: "decode" }`)
- [ ] `#009` **HTML Encoder** (`/tools/html-entities/` · `html-entities` · `{ dir: "encode" }`)
- [ ] `#010` **HTML Decoder** (`/tools/html-decode/` · `html-entities` · `{ dir: "decode" }`)
- [ ] `#027` **Hex Encoder** (`/tools/hex-encoder/` · `encoding-converter` · `{ codec: "hex", dir: "encode" }`)
- [ ] `#028` **Hex Decoder** (`/tools/hex-decoder/` · `encoding-converter` · `{ codec: "hex", dir: "decode" }`)
- [ ] `#029` **Text ⇄ Binary** (`/tools/binary-converter/` · `encoding-converter` · `{ codec: "binary", dir: "encode" }`)
- [ ] `#030` **Text ⇄ ASCII Codes** (`/tools/ascii-converter/` · `encoding-converter` · `{ codec: "decimal", dir: "encode" }`)
- [ ] `#031` **Text ⇄ Octal** (`/tools/octal-converter/` · `encoding-converter` · `{ codec: "octal", dir: "encode" }`)
- [ ] `#032` **Unicode Escape Converter** (`/tools/unicode-converter/` · `encoding-converter` · `{ codec: "unicode-escape", dir: "encode" }`)
- [ ] `#033` **Text ⇄ Unicode Code Points** (`/tools/code-point-converter/` · `encoding-converter` · `{ codec: "codepoints", dir: "encode" }`)
- [ ] `#034` **Base32 Encode / Decode** (`/tools/base32-encoder/` · `encoding-converter` · `{ codec: "base32", dir: "encode" }`)
- [ ] `#035` **ROT13** (`/tools/rot13/` · `encoding-converter` · `{ codec: "rot13", dir: "encode" }`)
- [ ] `#036` **Morse Code Translator** (`/tools/morse-code/` · `encoding-converter` · `{ codec: "morse", dir: "encode" }`)
- [ ] `#037` **Unicode Character Inspector** (`/tools/unicode-inspector/` · `encoding-converter` · `{ mode: "inspect" }`)

**Verification Criteria:** `npm run verify` passes; unit tests confirm round-trip accuracy across ASCII, RTL Arabic, accents, and 4-byte emoji surrogate pairs (`🚀`) for every codec, plus invalid escape / malformed padding error states.

---

### Milestone 3.6 — Batch 3.5: Case Transformation Tools (`11` Tools · `1` Engine)
Implement `case-converter.ts` (acronyms, camel boundaries, punctuation, minor English title-case articles, multi-line batch support) and `CaseConverterEngine.tsx` displaying all `14` outputs cleanly:
- [ ] `#105` **camelCase** (`/tools/camel-case/` · `case-converter` · `{ case: "camel" }`)
- [ ] `#106` **PascalCase** (`/tools/pascal-case/` · `case-converter` · `{ case: "pascal" }`)
- [ ] `#107` **snake_case** (`/tools/snake-case/` · `case-converter` · `{ case: "snake" }`)
- [ ] `#108` **kebab-case** (`/tools/kebab-case/` · `case-converter` · `{ case: "kebab" }`)
- [ ] `#111` **CONSTANT_CASE** (`/tools/constant-case/` · `case-converter` · `{ case: "screamingSnake" }`)
- [ ] `#112` **dot.case** (`/tools/dot-case/` · `case-converter` · `{ case: "dot" }`)
- [ ] `#113` **path/case** (`/tools/path-case/` · `case-converter` · `{ case: "path" }`)
- [ ] `#114` **lowercase** (`/tools/lowercase/` · `case-converter` · `{ case: "lower" }`)
- [ ] `#115` **UPPERCASE** (`/tools/uppercase/` · `case-converter` · `{ case: "upper" }`)
- [ ] `#116` **Title Case** (`/tools/title-case/` · `case-converter` · `{ case: "title" }`)
- [ ] `#117` **Sentence case** (`/tools/sentence-case/` · `case-converter` · `{ case: "sentence" }`)

**Verification Criteria:** `npm run verify` passes; Vitest tests assert accurate handling of `"parseHTMLString"`, `"api_v2_endpoint"`, `"foo-bar/baz.qux"`, empty input, and multi-line batch conversion across all 14 outputs.

---

### Milestone 3.7 — Batch 3.6: Cryptography, Auth, Tokens, Keys & Identifiers (`12` Tools · `7` Engines)
Implement pure modules (`jwt.ts`, `hash-generator.ts`, `uuid-generator.ts`, `password-generator.ts`, `totp-generator.ts`, `key-generator.ts`), Web Crypto integrations (`HMAC`, `RSASSA`, `RSA-PSS`, `ECDSA`, `Ed25519`, SPKI/PKCS#8 PEM, OpenSSH wire format, JWK, SHA-1/256/384/512), QR SVG setup output, and unbiased `crypto.getRandomValues` sampling:
- [ ] `#004` **JWT Decoder** (`/tools/jwt-decoder/` · `jwt-decoder`)
- [ ] `#084` **JWT Generator / Signer** (`/tools/jwt-generator/` · `jwt-generator`)
- [ ] `#011` **Hash Generator** (`/tools/hash-generator/` · `hash-generator`)
- [ ] `#129` **File Hash / Checksum** (`/tools/file-hash/` · `hash-generator` · `{ tab: "file" }`)
- [ ] `#012` **UUID Generator** (`/tools/uuid-generator/` · `uuid-generator`)
- [ ] `#013` **Nano ID Generator** (`/tools/nanoid-generator/` · `uuid-generator` · `{ kind: "nanoid" }`)
- [ ] `#127` **Random String Generator** (`/tools/random-string/` · `password-generator` · `{ mode: "random" }`)
- [ ] `#128` **Secret Key Generator** (`/tools/secret-generator/` · `password-generator` · `{ mode: "secret" }`)
- [ ] `#130` **2FA Code Generator (TOTP)** (`/tools/totp-generator/` · `totp-generator`)
- [ ] `#131` **Key Pair Generator** (`/tools/key-pair-generator/` · `key-generator`)
- [ ] `#132` **SSH Key Generator** (`/tools/ssh-key-generator/` · `key-generator` · `{ alg: "ed25519", view: "ssh" }`)
- [ ] `#133` **RSA Key Generator** (`/tools/rsa-key-generator/` · `key-generator` · `{ alg: "rsa-3072", view: "pem" }`)

**Verification Criteria:** `npm run verify` passes; tests verify RFC 6238 TOTP known test vector (seed `"12345678901234567890"`), UUID v4/v7 format & monotonic timestamp bit packing, JWT HS256 sign → verify round-trip, HMAC SHA-256 test vectors, and PEM/JWK key generation.

---

### Milestone 3.8 — Batch 3.7: HTTP, APIs, URLs & Git Workflows (`18` Tools · `3` Engines)
Implement pure modules (`http-client.ts` cURL parser + 8-language codegen, `url-tools.ts`, `git-tools.ts`), IDB draft persistence, and full tests:
- [ ] `#052` **HTTP Client** (`/tools/http-client/` · `http-client`)
- [ ] `#053` **cURL Converter** (`/tools/curl-converter/` · `http-client` · `{ tab: "code", mode: "import" }`)
- [ ] `#054` **cURL Generator** (`/tools/curl-generator/` · `http-client` · `{ tab: "code", target: "curl" }`)
- [ ] `#055` **fetch() Code Generator** (`/tools/fetch-generator/` · `http-client` · `{ tab: "code", target: "fetch" }`)
- [ ] `#056` **Axios Code Generator** (`/tools/axios-generator/` · `http-client` · `{ tab: "code", target: "axios" }`)
- [ ] `#057` **HTTPie Command Generator** (`/tools/httpie-generator/` · `http-client` · `{ tab: "code", target: "httpie" }`)
- [ ] `#046` **URL Parser** (`/tools/url-parser/` · `url-tools` · `{ mode: "parse" }`)
- [ ] `#047` **URL Cleaner** (`/tools/url-cleaner/` · `url-tools` · `{ mode: "clean" }`)
- [ ] `#048` **UTM Cleaner** (`/tools/utm-cleaner/` · `url-tools` · `{ mode: "clean" }`)
- [ ] `#049` **Query String Builder** (`/tools/query-string-builder/` · `url-tools` · `{ mode: "query" }`)
- [ ] `#050` **Query String Parser** (`/tools/query-string-parser/` · `url-tools` · `{ mode: "parse" }`)
- [ ] `#051` **UTM Link Builder** (`/tools/utm-builder/` · `url-tools` · `{ mode: "utm" }`)
- [ ] `#061` **Gitignore Generator** (`/tools/gitignore-generator/` · `git-tools` · `{ mode: "gitignore" }`)
- [ ] `#062` **Conventional Commit Builder** (`/tools/conventional-commit/` · `git-tools` · `{ mode: "commit" }`)
- [ ] `#063` **Git Branch Name Generator** (`/tools/git-branch-name/` · `git-tools` · `{ mode: "branch" }`)
- [ ] `#064` **SemVer Calculator** (`/tools/semver-calculator/` · `git-tools` · `{ mode: "semver" }`)
- [ ] `#065` **SemVer Parser** (`/tools/semver-parser/` · `git-tools` · `{ mode: "semver" }`)
- [ ] `#066` **GitHub URL Parser** (`/tools/github-url-parser/` · `git-tools` · `{ mode: "github" }`)

**Verification Criteria:** `npm run verify` passes; unit tests cover quoted/multiline `curl` parsing into all 8 targets (`cURL`, `fetch`, `Axios`, `HTTPie`, `Python`, `Node.js`, `Go`, `PHP`), tracking param stripping preserving functional query keys, SemVer prerelease precedence & caret/tilde ranges, and Git branch ref sanitization.

---

### Milestone 3.9 — Batch 3.8: Networking, Time, Numbers & System Utilities (`10` Tools · `5` Engines)
Implement pure logic (`network-tools.ts`, `chmod-calculator.ts`, `timestamp-converter.ts`, `cron-helper.ts`, `number-tools.ts`), `CalcLayout` / generator views, and tests:
- [ ] `#085` **Subnet / CIDR Calculator** (`/tools/subnet-calculator/` · `network-tools` · `{ mode: "subnet" }`)
- [ ] `#086` **Subnet Splitter** (`/tools/cidr-splitter/` · `network-tools` · `{ mode: "split" }`)
- [ ] `#087` **IP Range to CIDR** (`/tools/ip-range-to-cidr/` · `network-tools` · `{ mode: "range" }`)
- [ ] `#088` **IPv6 Calculator** (`/tools/ipv6-calculator/` · `network-tools` · `{ mode: "ipv6" }`)
- [ ] `#089` **IP Address Converter** (`/tools/ip-converter/` · `network-tools` · `{ mode: "convert" }`)
- [ ] `#090` **chmod Calculator** (`/tools/chmod-calculator/` · `chmod-calculator`)
- [ ] `#014` **Timestamp Converter** (`/tools/timestamp-converter/` · `timestamp-converter`)
- [ ] `#104` **Unix Timestamp** (`/tools/unix-timestamp/` · `timestamp-converter` · `{ now: true }`)
- [ ] `#021` **Cron Expression Helper** (`/tools/cron-helper/` · `cron-helper`)
- [ ] `#126` **Number Base Converter** (`/tools/number-base-converter/` · `number-tools` · `{ mode: "base" }`)

**Verification Criteria:** `npm run verify` passes; unit tests assert RFC 3021 `/31` & `/32` subnet edge cases, IP range minimal CIDR aggregation, 128-bit IPv6 RFC 5952 compression & `ip6.arpa`, chmod two-way octal/symbolic/setuid/sticky sync, Auto `s/ms/µs/ns` epoch classification, cron POSIX day logic & Feb 31 infinite-loop guard, and `BigInt` arbitrary-size base `2–36` conversion.

---

### Milestone 3.10 — Batch 3.9: Frontend CSS, Colors, Icons & Visual Assets (`14` Tools · `10` Engines)
Implement color-space/WCAG math (`color-tools.ts`, `contrast-checker.ts`), responsive calculators (`clamp-generator.ts`, `formula-calculator.ts`), Canvas 2D / ICO / ZIP renderers (`code-to-image`, `favicon-generator`, `sprite-sheet`, `placeholder-image`, `social-image`), sanitized print preview (`text-to-pdf`), and unit tests:
- [ ] `#118` **Color Picker** (`/tools/color-tools/` · `color-tools`)
- [ ] `#119` **Contrast Checker** (`/tools/contrast-checker/` · `contrast-checker`)
- [ ] `#120` **CSS clamp() Generator** (`/tools/clamp-generator/` · `clamp-generator`)
- [ ] `#122` **px ⇄ rem / em Converter** (`/tools/px-to-rem/` · `formula-calculator` · `{ formula: "px-rem" }`)
- [ ] `#123` **Viewport Unit Calculator** (`/tools/viewport-calculator/` · `formula-calculator` · `{ formula: "viewport" }`)
- [ ] `#124` **8px Grid Calculator** (`/tools/grid-calculator/` · `formula-calculator` · `{ formula: "grid-8" }`)
- [ ] `#125` **Golden Ratio Calculator** (`/tools/golden-ratio/` · `formula-calculator` · `{ formula: "golden-ratio" }`)
- [ ] `#091` **Code to Image** (`/tools/code-to-image/` · `code-to-image`)
- [ ] `#092` **Favicon Generator** (`/tools/favicon-generator/` · `favicon-generator`)
- [ ] `#093` **App Icon Generator** (`/tools/app-icon-generator/` · `favicon-generator` · `{ mode: "app" }`)
- [ ] `#094` **Sprite Sheet Generator** (`/tools/sprite-sheet-generator/` · `sprite-sheet`)
- [ ] `#095` **Placeholder Image Generator** (`/tools/placeholder-image/` · `placeholder-image`)
- [ ] `#134` **Open Graph Image (1200×630)** (`/tools/og-image-maker/` · `social-image` · `{ size: "og-image" }`)
- [ ] `#097` **HTML to PDF** (`/tools/html-to-pdf/` · `text-to-pdf` · `{ source: "html" }`)

**Verification Criteria:** `npm run verify` passes; tests verify sRGB ↔ OKLCH round-trip tolerances, WCAG `4.5:1` / `7.0:1` luminance thresholds, `clamp()` slope/intercept math, golden ratio splits, PNG-in-ICO header binary validity, packed sprite atlas non-overlapping bounding boxes, and `DOMPurify` script/event stripping inside `html-to-pdf`.

---

### Milestone 3.11 — Batch 3.10: Diagnostics & Developer References (`9` Tools · `7` Engines)
Implement pure modules (`hex-viewer.ts`, `user-agent.ts`, `http-status.ts`, `mime-lookup.ts`, `reference-data.ts`), browser/keyboard inspector hooks, and tests:
- [ ] `#121` **Hex Viewer** (`/tools/hex-viewer/` · `hex-viewer`)
- [ ] `#024` **User-Agent Inspector** (`/tools/user-agent/` · `user-agent`)
- [ ] `#025` **Browser Info** (`/tools/browser-info/` · `browser-info`)
- [ ] `#026` **Keyboard Inspector** (`/tools/keyboard-tester/` · `keyboard-tester`)
- [ ] `#022` **HTTP Status Codes** (`/tools/http-status/` · `http-status`)
- [ ] `#023` **MIME Type Lookup** (`/tools/mime-lookup/` · `mime-lookup`)
- [ ] `#058` **HTTP Headers Reference** (`/tools/http-headers-reference/` · `reference` · `{ set: "http-headers" }`)
- [ ] `#059` **Git Command Reference** (`/tools/git-commands/` · `reference` · `{ set: "git" }`)
- [ ] `#060` **ASCII Table** (`/tools/ascii-table/` · `reference` · `{ set: "ascii" }`)

**Verification Criteria:** `npm run verify` passes; unit tests confirm virtualized hex offset decoding (`uint16/32 LE/BE`), UA family/engine/OS parsing across desktop/mobile/bot strings, complete `128`-entry ASCII table indexing (`0..127`), bidirectional MIME lookup, and HTTP Status / Header filtering.

---

## Phase 4: Visual, Functional & Zero-Upload Parity QA

### Milestone 4.1 — Full 134-Route Crawl, Console & Crash Audit
- [ ] Run Playwright E2E suite visiting `/`, `/developer/`, `/settings/`, `/favorites/`, `/recent/`, `/privacy/`, `/contact/`, AND every single one of all `134` `/tools/<id>/` routes against static production build (`npx serve out` or Next start)
- [ ] Assert every route returns HTTP `200`, renders non-empty `<h1>` matching registry title, displays `[data-cat]` tint matching primary category, triggers `0` console errors, `0` uncaught page errors, and `0` React `ErrorBoundary` fallbacks

**Verification Criteria:** Automated Playwright report logs `134 / 134` developer tool routes passing with `0` console/runtime errors.

### Milestone 4.2 — Responsive Layout, Dark Mode & Pixel Parity Verification
- [ ] Capture Desktop (`1440×900` Light & Dark), Tablet (`768×1024`), and Mobile (`390×844`) screenshots of `/developer/` and representative tools from each of the 6 workspace archetypes
- [ ] Inspect screenshots side-by-side against live captured screenshots in `scratch/audit_out/screenshots/` (`<= 0` horizontal overflow on mobile/tablet, matching typography scale, hairline borders, offset shadows, Featured `1.3fr 1fr 1fr`, Popular 8-card strip, 4-col standard grid)

**Verification Criteria:** Zero horizontal scrollbar overflow across `390px`/`768px`/`1440px`, light/dark theme tokens verified across both themes, and visual parity approved via image inspection.

### Milestone 4.3 — Zero-Upload Network, Accessibility & Offline PWA Audit
- [ ] Run Playwright network listener asserting zero outbound third-party network requests (`0` `POST`/`PUT`/`analytics`/`CDN` calls) while executing inputs/file drops across representative tools (`regex-tester`, `diff-checker`, `jwt-decoder`, `json-studio`, `base64`, `hash-generator`, `hex-viewer`, `http-client` before clicking Send)
- [ ] Verify offline Service Worker (`/sw.js`): load `/developer/` & sample `/tools/*`, toggle browser context offline, reload and confirm full UI rendering & tool computation
- [ ] Audit keyboard navigation (`Cmd/Ctrl+K`, `Shift+?`, `/`, `Tab` focus rings, `Esc` modal close) and Lighthouse Best Practices / Performance / Accessibility checks (`>= 95`)

**Verification Criteria:** Full `npm run verify` + full `npm run test:e2e` pass cleanly with zero skipped tests or relaxed assertions.

#### Phase 4 Baseline Parity QA Report (`2026-12-09` — Blocked on Unbuilt Tool Engines)
- **Requirement 1 (`prd.md` 100% Parity & Zero Placeholders) — FAILED / BLOCKED:**
  - All `134 / 134` Developer Hub tools (`91` primary + `43` cross-listed) exist in `src/lib/registry/` and statically export under `out/tools/<id>/`.
  - **Only `17 / 134`** developer tools (`4 / 51` `IMPL_LOADERS`: `json-studio`, `json-transform`, `yaml-formatter`, `xml-formatter`) render live client-side engines; **`117 / 134`** tools (`47 / 51` `IMPL_LOADERS`) still mount `ComingSoonEngine` (`Milestones 3.3–3.11` remain `[ ]`).
  - All **`414`** Phase 6 non-developer tools (`#135`–`#548`), **`11`** sibling category hubs, and `/career/` remain `[ ]` unbuilt.
- **Requirement 2 (1440px / 768px / 390px Layout & Light/Dark Inspection vs. Live Site) — PASSED FOR IMPLEMENTED UI:**
  - Inspected reference developer hub layout side-by-side (`1440×900`, `768×1024`, `390×844`) and fixed tablet (`768px`) hero `"Developer"` clipping (`CategoryView.tsx` `md:text-[64px] lg:text-[80px]`), tablet `Featured` card word clipping & header/footer alignment (`ToolCard.tsx`), and active category sidebar auto-expansion (`Sidebar.tsx`).
  - Verified `0px` horizontal overflow (`scrollWidth <= innerWidth`) across all 3 viewports in Light & Dark modes across `/developer/`, `/settings/`, and live Batch 3.1 tool archetypes.
- **Requirement 3 (Zero-Upload Network, Offline `/sw.js`, Keyboard & A11y) — PASSED FOR IMPLEMENTED TOOLS:**
  - Verified `0` external domain requests and `0` `POST`/`PUT`/`PATCH`/`DELETE` requests during `.json` dropzone handoff, multi-view `json-studio` transforms, `>= 100 KB` `json.worker.ts` execution, `yaml-formatter`, and `xml-validator`.
  - Verified `/sw.js` registers, controls `/developer/` & `/tools/json-studio/`, and renders/executes tools offline; fixed hidden `<input type="file">` duplicate Tab stop (`tabIndex={-1}` in `ToolControls.tsx`); audited `/`, `Ctrl+K`, `Tab`, `Shift+?`, and `Esc` navigation. *(Note: `http-client`, `regex-tester`, `diff-checker`, `jwt-decoder`, `hash-generator`, `hex-viewer`, and Lighthouse CLI `>= 95` remain deferred until Milestones 3.3–3.11 are built.)*
- **Requirement 4 (`npm run verify` & `npm run test:e2e`) — PASSED CLEANLY AFTER FINAL EDIT:**
  - `npm run verify`: `tsc --noEmit` (`0` errors), `eslint .` (`0` errors/warnings), `vitest run` (`8 / 8` files, `35 / 35` tests passed in `38.10s` after capping `maxWorkers: 2` & `testTimeout: 15000` in `vitest.config.ts`), `next build` (`145` static pages).
  - `npm run test:e2e`: `28` passed, `17` viewport-specific skips (`0` failed, `0` console/page errors), including full `7` core + `134` tool route crawl (`HTTP 200`, matching `<h1>`, primary `[data-cat]`, `0` ErrorBoundary fallbacks).

---

## Phase 5: UnitKit Rebrand & Post-Clone Improvisation

- [x] **P5.1 Custom Rebranding (`UnitKit` / `UnitKit.site`):** Updated `BrandMark`, `Wordmark`, `siteConfig.ts` (`UnitKit`, `https://unitkit.site`), `design.md`, `prd.md`, `architecture.md`, `rules.md`, `README.md`, `public/logo.svg`, `favicon.svg`, `icon.svg`, `favicon.ico`, `apple-touch-icon.png`, `icon-192.png`, `icon-512.png`, `manifest.webmanifest`, `manifest.json`, `robots.txt`, `sw.js`, `public/og.png` (`1200×630`), OpenGraph/Twitter Card/canonical/JSON-LD metadata, and sidebar/drawer/privacy/contact footer notices
- [ ] **P5.2 Multi-Tool Pipeline Builder:** Build linear client-side chaining UI composing `/lib/tools/*.ts` stages & `setHandoff` transitions
- [ ] **P5.3 Optional Editor Enhancement:** Integrate optional CodeMirror 6 highlighting inside `DualPaneLayout`, `json-studio`, and `code-playground`
- [ ] **P5.4 Multi-Category Expansion & Localization:** Activate sibling category hubs (`/images/`, `/pdf/`, `/data/`, `/text/`, `/design/`, `/files/`, `/utilities/`, `/business/`, `/social/`, `/security/`, `/media/`) and lazy locale dictionaries for the 24 modeled languages

**Verification Criteria:** Case-insensitive repository search confirms zero old brand/domain leftovers; `npm run verify` + browser desktop/mobile/OG verification pass cleanly (`2026-12-09`).

---

## Phase 6: Site-Wide Category Expansion — All Remaining `414` Platform Tools (`#135`–`#548` Completing `548 / 548` Tools)

### Milestone 6.1 — Images Tools (`/images/` · `81` Unique Non-Developer Tools)
- [ ] Implement `/app/images/page.tsx` hub view matching live `99 tools` badge, Featured (`photo-editor`, `screenshot-studio`, `image-compress`), Popular strip, and `Works with` filters
- [ ] `#135` **Photo Editor** (`/tools/photo-editor/` · `photo-editor`)
- [ ] `#136` **Screenshot Studio** (`/tools/screenshot-studio/` · `screenshot-studio`)
- [ ] `#137` **Image Compressor** (`/tools/image-compress/` · `image-compress`)
- [ ] `#138` **Image Converter** (`/tools/image-convert/` · `image-convert`)
- [ ] `#139` **Image Resizer** (`/tools/image-resize/` · `image-resize`)
- [ ] `#140` **Image Cropper** (`/tools/image-crop/` · `photo-editor` · `{"mode": "crop"}`)
- [ ] `#141` **Image Rotator** (`/tools/image-rotate/` · `photo-editor` · `{"mode": "crop"}`)
- [ ] `#142` **Image Metadata** (`/tools/image-metadata/` · `image-metadata`)
- [ ] `#143` **Remove Metadata** (`/tools/remove-metadata/` · `image-metadata` · `{"strip": true}`)
- [ ] `#144` **Image Optimizer** (`/tools/image-optimizer/` · `image-compress` · `{"format": "image/webp", "quality": 80, "maxSide": 2560}`)
- [ ] `#145` **Batch Resize** (`/tools/batch-resize/` · `batch-images` · `{"op": "resize"}`)
- [ ] `#146` **Batch Converter** (`/tools/batch-convert/` · `batch-images` · `{"op": "convert"}`)
- [ ] `#147` **Batch Compressor** (`/tools/batch-compress/` · `batch-images` · `{"op": "compress"}`)
- [ ] `#148` **Blur & Redact** (`/tools/image-redact/` · `image-redact`)
- [ ] `#149` **Pixelate** (`/tools/image-pixelate/` · `image-redact` · `{"tool": "pixelate"}`)
- [ ] `#150` **Image Splitter** (`/tools/image-split/` · `image-split`)
- [ ] `#151` **Image Combiner** (`/tools/image-combine/` · `image-combine`)
- [ ] `#152` **Contact Sheet** (`/tools/contact-sheet/` · `contact-sheet`)
- [ ] `#153` **Color Extractor** (`/tools/color-extractor/` · `color-extractor`)
- [ ] `#154` **Palette from Image** (`/tools/image-palette/` · `color-extractor` · `{"count": 6}`)
- [ ] `#155` **Image Dimensions** (`/tools/image-dimensions/` · `image-metadata` · `{"focus": "dimensions"}`)
- [ ] `#156` **Image Compare** (`/tools/image-compare/` · `image-compare`)
- [ ] `#157` **Image Watermark** (`/tools/image-watermark/` · `image-watermark`)
- [ ] `#158` **Image Filters** (`/tools/image-filters/` · `photo-editor` · `{"mode": "filters"}`)
- [ ] `#159` **Image Effects** (`/tools/image-effects/` · `image-effects`)
- [ ] `#160` **Grayscale Image** (`/tools/grayscale-image/` · `image-effects` · `{"effect": "grayscale"}`)
- [ ] `#161` **Sepia Filter** (`/tools/sepia-filter/` · `image-effects` · `{"effect": "sepia"}`)
- [ ] `#162` **Invert Colors** (`/tools/invert-image/` · `image-effects` · `{"effect": "invert"}`)
- [ ] `#163` **Duotone Effect** (`/tools/duotone-generator/` · `image-effects` · `{"effect": "duotone"}`)
- [ ] `#164` **Posterize Image** (`/tools/posterize-image/` · `image-effects` · `{"effect": "posterize"}`)
- [ ] `#165` **Black & White Threshold** (`/tools/threshold-image/` · `image-effects` · `{"effect": "threshold"}`)
- [ ] `#166` **Emboss Effect** (`/tools/emboss-image/` · `image-effects` · `{"effect": "emboss"}`)
- [ ] `#167` **Edge Detection** (`/tools/edge-detection/` · `image-effects` · `{"effect": "edges"}`)
- [ ] `#168` **Photo to Pencil Sketch** (`/tools/photo-to-sketch/` · `image-effects` · `{"effect": "sketch"}`)
- [ ] `#169` **Halftone Generator** (`/tools/halftone-generator/` · `image-effects` · `{"effect": "halftone"}`)
- [ ] `#170` **Pixelate Image** (`/tools/pixel-art-maker/` · `image-effects` · `{"effect": "pixelate"}`)
- [ ] `#171` **Colorize Image** (`/tools/colorize-image/` · `image-effects` · `{"effect": "colorize"}`)
- [ ] `#172` **Vignette** (`/tools/vignette-effect/` · `image-effects` · `{"effect": "vignette"}`)
- [ ] `#173` **Film Grain** (`/tools/film-grain/` · `image-effects` · `{"effect": "grain"}`)
- [ ] `#174` **Blur Image** (`/tools/blur-image/` · `image-effects` · `{"effect": "blur"}`)
- [ ] `#175` **Sharpen Image** (`/tools/sharpen-image/` · `image-effects` · `{"effect": "sharpen"}`)
- [ ] `#176` **Gamma Correction** (`/tools/gamma-correction/` · `image-effects` · `{"effect": "gamma"}`)
- [ ] `#177` **Hue Shift** (`/tools/hue-shift/` · `image-effects` · `{"effect": "hue-saturation"}`)
- [ ] `#178` **Solarize** (`/tools/solarize-image/` · `image-effects` · `{"effect": "solarize"}`)
- [ ] `#179` **Color Blindness Check (Image)** (`/tools/image-color-blindness/` · `color-blindness-simulator`)
- [ ] `#180` **Image Viewer** (`/tools/image-viewer/` · `image-viewer`)
- [ ] `#181` **Rotate, Flip & Crop (Batch)** (`/tools/image-transform/` · `image-transform` · `{"focus": "rotate"}`)
- [ ] `#182` **Image Flipper** (`/tools/image-flip/` · `image-transform` · `{"focus": "rotate", "flip": "h"}`)
- [ ] `#183` **Batch Rotate** (`/tools/batch-rotate/` · `image-transform` · `{"focus": "rotate"}`)
- [ ] `#184` **Batch Crop to Ratio** (`/tools/batch-crop/` · `image-transform` · `{"focus": "crop"}`)
- [ ] `#185` **Add Border & Frame** (`/tools/image-border/` · `image-transform` · `{"focus": "frame"}`)
- [ ] `#186` **Rounded Corners** (`/tools/rounded-corners/` · `image-transform` · `{"focus": "round"}`)
- [ ] `#187` **Circle Crop** (`/tools/circle-crop/` · `image-transform` · `{"focus": "crop", "shape": "circle"}`)
- [ ] `#188` **Stitch Screenshots (Vertical)** (`/tools/screenshot-stitch-vertical/` · `image-combine` · `{"direction": "vertical"}`)
- [ ] `#189` **Stitch Images (Side by Side)** (`/tools/screenshot-stitch-horizontal/` · `image-combine` · `{"direction": "horizontal"}`)
- [ ] `#190` **Browser Mockup** (`/tools/browser-mockup/` · `screenshot-studio` · `{"frame": "browser"}`)
- [ ] `#191` **macOS Window Frame** (`/tools/macos-window-frame/` · `screenshot-studio` · `{"frame": "macos"}`)
- [ ] `#192` **Windows Window Frame** (`/tools/windows-window-frame/` · `screenshot-studio` · `{"frame": "windows"}`)
- [ ] `#193` **Phone Mockup** (`/tools/phone-mockup/` · `screenshot-studio` · `{"frame": "phone"}`)
- [ ] `#194` **Laptop Mockup** (`/tools/laptop-mockup/` · `screenshot-studio` · `{"frame": "laptop"}`)
- [ ] `#195` **JPG to PNG** (`/tools/jpg-to-png/` · `image-convert` · `{"format": "image/png"}`)
- [ ] `#196` **PNG to JPG** (`/tools/png-to-jpg/` · `image-convert` · `{"format": "image/jpeg"}`)
- [ ] `#197` **JPG to WebP** (`/tools/jpg-to-webp/` · `image-convert` · `{"format": "image/webp"}`)
- [ ] `#198` **PNG to WebP** (`/tools/png-to-webp/` · `image-convert` · `{"format": "image/webp"}`)
- [ ] `#199` **WebP to JPG** (`/tools/webp-to-jpg/` · `image-convert` · `{"format": "image/jpeg"}`)
- [ ] `#200` **WebP to PNG** (`/tools/webp-to-png/` · `image-convert` · `{"format": "image/png"}`)
- [ ] `#201` **AVIF to JPG** (`/tools/avif-to-jpg/` · `image-convert` · `{"format": "image/jpeg"}`)
- [ ] `#202` **AVIF to PNG** (`/tools/avif-to-png/` · `image-convert` · `{"format": "image/png"}`)
- [ ] `#203` **BMP to PNG** (`/tools/bmp-to-png/` · `image-convert` · `{"format": "image/png"}`)
- [ ] `#204` **GIF to PNG** (`/tools/gif-to-png/` · `image-convert` · `{"format": "image/png"}`)
- [ ] `#205` **GIF Maker** (`/tools/gif-maker/` · `gif-maker`)
- [ ] `#206` **Letter / Emoji Favicon** (`/tools/text-favicon/` · `favicon-generator` · `{"source": "text"}`)
- [ ] `#207` **Image to ICO** (`/tools/image-to-ico/` · `favicon-generator` · `{"mode": "ico"}`)
- [ ] `#208` **Remove Solid Background** (`/tools/remove-background/` · `background-remover` · `{"mode": "flood"}`)
- [ ] `#209` **Remove White Background** (`/tools/remove-white-background/` · `background-remover` · `{"mode": "global", "color": "#ffffff"}`)
- [ ] `#210` **Signature Extractor** (`/tools/signature-extractor/` · `background-remover` · `{"mode": "global"}`)
- [ ] `#211` **Green Screen Remover** (`/tools/green-screen-remover/` · `background-remover` · `{"mode": "chroma"}`)
- [ ] `#212` **Meme Generator** (`/tools/meme-generator/` · `image-caption` · `{"mode": "meme"}`)
- [ ] `#213` **Add Caption to Image** (`/tools/add-caption/` · `image-caption` · `{"mode": "caption"}`)
- [ ] `#214` **Add Text to Image** (`/tools/add-text-to-image/` · `image-caption` · `{"mode": "text"}`)
- [ ] `#215` **Image to ASCII Art** (`/tools/image-to-ascii/` · `image-ascii`)

**Verification Criteria:** All `81` unique `/images/` routes render cleanly, pass pure-logic/media Vitest suites, emit zero console errors, and upload zero user data (`npm run verify` + Playwright hub smoke check).

### Milestone 6.2 — PDF Tools (`/pdf/` · `60` Unique Non-Developer Tools)
- [ ] Implement `/app/pdf/page.tsx` hub view matching live `62 tools` badge, Featured (`pdf-editor`, `pdf-studio`, `pdf-compress`), Popular strip, and `Works with` filters
- [ ] `#216` **Images to PDF** (`/tools/images-to-pdf/` · `images-to-pdf`)
- [ ] `#217` **PDF Editor** (`/tools/pdf-editor/` · `pdf-editor`)
- [ ] `#218` **PDF Studio** (`/tools/pdf-studio/` · `pdf-studio`)
- [ ] `#219` **PDF Viewer** (`/tools/pdf-viewer/` · `pdf-viewer`)
- [ ] `#220` **Compress PDF** (`/tools/pdf-compress/` · `pdf-compress`)
- [ ] `#221` **Merge PDF** (`/tools/pdf-merge/` · `pdf-merge`)
- [ ] `#222` **Split PDF** (`/tools/pdf-split/` · `pdf-split`)
- [ ] `#223` **Extract Pages** (`/tools/pdf-extract/` · `pdf-split` · `{"mode": "extract"}`)
- [ ] `#224` **Delete Pages** (`/tools/pdf-delete-pages/` · `pdf-studio` · `{"focus": "delete"}`)
- [ ] `#225` **Reorder Pages** (`/tools/pdf-reorder/` · `pdf-studio` · `{"focus": "reorder"}`)
- [ ] `#226` **Rotate Pages** (`/tools/pdf-rotate/` · `pdf-studio` · `{"focus": "rotate"}`)
- [ ] `#227` **Duplicate Pages** (`/tools/pdf-duplicate/` · `pdf-studio` · `{"focus": "duplicate"}`)
- [ ] `#228` **Reverse Pages** (`/tools/pdf-reverse/` · `pdf-studio` · `{"focus": "reverse"}`)
- [ ] `#229` **Page Organizer** (`/tools/pdf-organizer/` · `pdf-studio` · `{"focus": "organize"}`)
- [ ] `#230` **PDF Annotator** (`/tools/pdf-annotate/` · `pdf-studio` · `{"focus": "annotate"}`)
- [ ] `#231` **Sign PDF** (`/tools/pdf-sign/` · `pdf-studio` · `{"focus": "sign"}`)
- [ ] `#232` **PDF to Images** (`/tools/pdf-to-images/` · `pdf-to-images`)
- [ ] `#233` **PDF to Text** (`/tools/pdf-to-text/` · `pdf-to-text`)
- [ ] `#234` **PDF Metadata** (`/tools/pdf-inspector/` · `pdf-inspector`)
- [ ] `#235` **Remove PDF Metadata** (`/tools/pdf-remove-metadata/` · `pdf-inspector` · `{"view": "strip"}`)
- [ ] `#236` **PDF Size Analyzer** (`/tools/pdf-size-analyzer/` · `pdf-inspector` · `{"view": "size"}`)
- [ ] `#237` **Add Watermark** (`/tools/pdf-watermark/` · `pdf-watermark`)
- [ ] `#238` **Add Page Numbers** (`/tools/pdf-page-numbers/` · `pdf-page-numbers`)
- [ ] `#239` **Extract PDF Images** (`/tools/pdf-images/` · `pdf-images`)
- [ ] `#240` **PDF Screenshot** (`/tools/pdf-screenshot/` · `pdf-viewer` · `{"capture": true}`)
- [ ] `#241` **Remove Pages by Range** (`/tools/pdf-delete-blank/` · `pdf-split` · `{"mode": "remove"}`)
- [ ] `#242` **Compare PDFs** (`/tools/pdf-compare/` · `pdf-compare`)
- [ ] `#243` **Redact PDF (secure)** (`/tools/pdf-redact/` · `pdf-redact`)
- [ ] `#244` **PDF Header & Footer** (`/tools/pdf-header-footer/` · `pdf-stamp` · `{"mode": "header-footer"}`)
- [ ] `#245` **Add Date to PDF** (`/tools/pdf-add-date/` · `pdf-stamp` · `{"mode": "date"}`)
- [ ] `#246` **Bates Numbering** (`/tools/pdf-bates/` · `pdf-stamp` · `{"mode": "bates"}`)
- [ ] `#247` **Flatten PDF Form** (`/tools/pdf-flatten/` · `pdf-flatten`)
- [ ] `#248` **PDF Structure Inspector** (`/tools/pdf-structure/` · `pdf-structure`)
- [ ] `#249` **PDF Page Counter** (`/tools/pdf-page-counter/` · `pdf-structure` · `{"tab": "overview"}`)
- [ ] `#250` **PDF Page Size & Orientation** (`/tools/pdf-page-dimensions/` · `pdf-structure` · `{"tab": "pages"}`)
- [ ] `#251` **PDF Version Checker** (`/tools/pdf-version/` · `pdf-structure` · `{"tab": "overview"}`)
- [ ] `#252` **PDF Font Inspector** (`/tools/pdf-fonts/` · `pdf-structure` · `{"tab": "fonts"}`)
- [ ] `#253` **PDF Attachment Extractor** (`/tools/pdf-attachments/` · `pdf-structure` · `{"tab": "attachments"}`)
- [ ] `#254` **PDF Color Space Inspector** (`/tools/pdf-color-space/` · `pdf-structure` · `{"tab": "images"}`)
- [ ] `#255` **Text to PDF** (`/tools/text-to-pdf/` · `text-to-pdf` · `{"source": "text"}`)
- [ ] `#256` **Markdown to PDF** (`/tools/markdown-to-pdf/` · `text-to-pdf` · `{"source": "markdown"}`)
- [ ] `#257` **Word to PDF** (`/tools/docx-to-pdf/` · `office-to-pdf` · `{"kind": "docx"}`)
- [ ] `#258` **PowerPoint to PDF** (`/tools/pptx-to-pdf/` · `office-to-pdf` · `{"kind": "pptx"}`)
- [ ] `#259` **PDF Word Counter** (`/tools/pdf-word-counter/` · `pdf-text-stats` · `{"mode": "stats"}`)
- [ ] `#260` **PDF to HTML** (`/tools/pdf-to-html/` · `pdf-text-stats` · `{"mode": "html"}`)
- [ ] `#261` **PDF Presentation Mode** (`/tools/pdf-presentation/` · `pdf-present`)
- [ ] `#262` **PDF to WebP** (`/tools/pdf-to-webp/` · `pdf-to-images` · `{"format": "image/webp"}`)
- [ ] `#263` **PDF to JPG** (`/tools/pdf-to-jpg/` · `pdf-to-images` · `{"format": "image/jpeg"}`)
- [ ] `#264` **PDF to PNG** (`/tools/pdf-to-png/` · `pdf-to-images` · `{"format": "image/png"}`)
- [ ] `#265` **Extract Odd or Even Pages** (`/tools/pdf-extract-odd-even/` · `pdf-split` · `{"mode": "extract"}`)
- [ ] `#266` **Unlock PDF** (`/tools/pdf-unlock/` · `pdf-password` · `{"mode": "unlock"}`)
- [ ] `#267` **Protect PDF** (`/tools/pdf-protect/` · `pdf-password` · `{"mode": "protect"}`)
- [ ] `#268` **Change PDF Password** (`/tools/pdf-change-password/` · `pdf-password` · `{"mode": "change"}`)
- [ ] `#269` **Restrict PDF Permissions** (`/tools/pdf-restrict/` · `pdf-password` · `{"mode": "restrict"}`)
- [ ] `#270` **N-up PDF (Pages per Sheet)** (`/tools/pdf-n-up/` · `pdf-layout` · `{"mode": "nup"}`)
- [ ] `#271` **PDF Booklet Maker** (`/tools/pdf-booklet/` · `pdf-layout` · `{"mode": "booklet"}`)
- [ ] `#272` **Crop PDF** (`/tools/pdf-crop/` · `pdf-layout` · `{"mode": "crop"}`)
- [ ] `#273` **Resize PDF Pages** (`/tools/pdf-resize/` · `pdf-layout` · `{"mode": "resize"}`)
- [ ] `#274` **Add Margins to PDF** (`/tools/pdf-margins/` · `pdf-layout` · `{"mode": "margins"}`)
- [ ] `#275` **Merge Front & Back Scans** (`/tools/pdf-interleave/` · `pdf-layout` · `{"mode": "alternate"}`)

**Verification Criteria:** All `60` unique `/pdf/` routes render cleanly, pass pure-logic/media Vitest suites, emit zero console errors, and upload zero user data (`npm run verify` + Playwright hub smoke check).

### Milestone 6.3 — Data Tools (`/data/` · `19` Unique Non-Developer Tools)
- [ ] Implement `/app/data/page.tsx` hub view matching live `38 tools` badge, Featured (`csv-studio`, `json-studio`), Popular strip, and `Works with` filters
- [ ] `#276` **CSV Studio** (`/tools/csv-studio/` · `csv-studio`)
- [ ] `#277` **CSV Analyzer** (`/tools/csv-analyzer/` · `csv-studio` · `{"tab": "columns"}`)
- [ ] `#278` **CSV Cleaner** (`/tools/csv-cleaner/` · `csv-studio` · `{"tab": "table", "focus": "clean"}`)
- [ ] `#279` **CSV Charts** (`/tools/csv-chart/` · `csv-studio` · `{"tab": "chart"}`)
- [ ] `#280` **Duplicate Row Finder** (`/tools/csv-duplicates/` · `csv-studio` · `{"tab": "table", "focus": "clean"}`)
- [ ] `#281` **Missing Value Analyzer** (`/tools/csv-missing/` · `csv-studio` · `{"tab": "columns"}`)
- [ ] `#282` **Column Splitter** (`/tools/csv-split-column/` · `csv-studio` · `{"tab": "table", "focus": "clean"}`)
- [ ] `#283` **Column Merger** (`/tools/csv-merge-columns/` · `csv-studio` · `{"tab": "table", "focus": "clean"}`)
- [ ] `#284` **Sort & Filter Data** (`/tools/csv-sort-filter/` · `csv-studio` · `{"tab": "table"}`)
- [ ] `#285` **CSV to JSON** (`/tools/csv-to-json/` · `json-csv` · `{"direction": "csv-to-json"}`)
- [ ] `#286` **JSON to CSV** (`/tools/json-to-csv/` · `json-csv` · `{"direction": "json-to-csv"}`)
- [ ] `#287` **TSV to CSV** (`/tools/tsv-to-csv/` · `csv-convert` · `{"mode": "convert", "from": "tsv", "to": "csv"}`)
- [ ] `#288` **CSV to TSV** (`/tools/csv-to-tsv/` · `csv-convert` · `{"mode": "convert", "to": "tsv"}`)
- [ ] `#289` **CSV Delimiter Converter** (`/tools/csv-delimiter-converter/` · `csv-convert` · `{"mode": "convert"}`)
- [ ] `#290` **CSV Validator** (`/tools/csv-validator/` · `csv-convert` · `{"mode": "validate"}`)
- [ ] `#291` **CSV Formatter** (`/tools/csv-formatter/` · `csv-convert` · `{"mode": "convert"}`)
- [ ] `#292` **Statistics Calculator** (`/tools/statistics-calculator/` · `statistics-calculator`)
- [ ] `#293` **Standard Deviation Calculator** (`/tools/standard-deviation/` · `statistics-calculator`)
- [ ] `#294` **Percentile Calculator** (`/tools/percentile-calculator/` · `statistics-calculator`)

**Verification Criteria:** All `19` unique `/data/` routes render cleanly, pass pure-logic/media Vitest suites, emit zero console errors, and upload zero user data (`npm run verify` + Playwright hub smoke check).

### Milestone 6.4 — Text Tools (`/text/` · `48` Unique Non-Developer Tools)
- [ ] Implement `/app/text/page.tsx` hub view matching live `69 tools` badge, Featured (`markdown-editor`, `latex-editor`, `text-cleaner`), Popular strip, and `Works with` filters
- [ ] `#295` **Markdown Editor** (`/tools/markdown-editor/` · `markdown-editor`)
- [ ] `#296` **Markdown Preview** (`/tools/markdown-preview/` · `markdown-editor` · `{"layout": "preview"}`)
- [ ] `#297` **LaTeX Editor** (`/tools/latex-editor/` · `latex-editor`)
- [ ] `#298` **Text Cleaner** (`/tools/text-cleaner/` · `text-cleaner`)
- [ ] `#299` **Text Analyzer** (`/tools/text-analyzer/` · `text-analyzer`)
- [ ] `#300` **Word Counter** (`/tools/word-counter/` · `text-analyzer` · `{"focus": "words"}`)
- [ ] `#301` **Character Counter** (`/tools/character-counter/` · `text-analyzer` · `{"focus": "characters"}`)
- [ ] `#302` **Reading Time** (`/tools/reading-time/` · `text-analyzer` · `{"focus": "time"}`)
- [ ] `#303` **Remove Duplicate Lines** (`/tools/remove-duplicate-lines/` · `text-cleaner` · `{"ops": "dedupeLines"}`)
- [ ] `#304` **Sort Lines** (`/tools/sort-lines/` · `text-cleaner` · `{"ops": "sortNatural"}`)
- [ ] `#305` **Reverse Lines** (`/tools/reverse-lines/` · `text-cleaner` · `{"ops": "reverseLines"}`)
- [ ] `#306` **Remove Empty Lines** (`/tools/remove-empty-lines/` · `text-cleaner` · `{"ops": "removeEmptyLines"}`)
- [ ] `#307` **Extract URLs** (`/tools/extract-urls/` · `text-cleaner` · `{"mode": "extract", "kind": "urls"}`)
- [ ] `#308` **Extract Emails** (`/tools/extract-emails/` · `text-cleaner` · `{"mode": "extract", "kind": "emails"}`)
- [ ] `#309` **Extract Hashtags** (`/tools/extract-hashtags/` · `text-cleaner` · `{"mode": "extract", "kind": "hashtags"}`)
- [ ] `#310` **Extract Mentions** (`/tools/extract-mentions/` · `text-cleaner` · `{"mode": "extract", "kind": "mentions"}`)
- [ ] `#311` **Case Converter** (`/tools/case-converter/` · `case-converter`)
- [ ] `#312` **Lorem Ipsum** (`/tools/lorem-ipsum/` · `lorem-ipsum`)
- [ ] `#313` **Text Diff** (`/tools/text-diff/` · `diff-checker` · `{"mode": "text"}`)
- [ ] `#314` **Find & Replace** (`/tools/find-replace/` · `find-replace`)
- [ ] `#315` **Line Numbers** (`/tools/line-numbers/` · `line-numbers`)
- [ ] `#316` **Markdown to HTML** (`/tools/markdown-to-html/` · `markdown-tools` · `{"mode": "to-html"}`)
- [ ] `#317` **HTML to Markdown** (`/tools/html-to-markdown/` · `markdown-tools` · `{"mode": "from-html"}`)
- [ ] `#318` **Markdown TOC Generator** (`/tools/markdown-toc/` · `markdown-tools` · `{"mode": "toc"}`)
- [ ] `#319` **Markdown Link Extractor** (`/tools/markdown-link-extractor/` · `markdown-tools` · `{"mode": "links"}`)
- [ ] `#320` **Markdown Formatter** (`/tools/markdown-formatter/` · `markdown-tools` · `{"mode": "format"}`)
- [ ] `#321` **Duplicate Word Finder** (`/tools/duplicate-word-finder/` · `text-repeats` · `{"mode": "words"}`)
- [ ] `#322` **Repeated Phrase Finder** (`/tools/repeated-phrase-finder/` · `text-repeats` · `{"mode": "phrases"}`)
- [ ] `#323` **Shuffle Lines** (`/tools/shuffle-lines/` · `text-cleaner` · `{"ops": "shuffleLines"}`)
- [ ] `#324` **Trim Whitespace** (`/tools/trim-whitespace/` · `text-cleaner` · `{"ops": "trimLines"}`)
- [ ] `#325` **Remove Extra Spaces** (`/tools/remove-extra-spaces/` · `text-cleaner` · `{"ops": "collapseSpaces"}`)
- [ ] `#326` **Strip HTML Tags** (`/tools/strip-html-tags/` · `text-cleaner` · `{"ops": "stripHtml"}`)
- [ ] `#327` **Smart Quotes to Straight** (`/tools/smart-quotes/` · `text-cleaner` · `{"ops": "smartQuotesToStraight"}`)
- [ ] `#328` **Extract Numbers** (`/tools/extract-numbers/` · `text-cleaner` · `{"mode": "extract", "kind": "numbers"}`)
- [ ] `#329` **Extract Phone Numbers** (`/tools/extract-phone-numbers/` · `text-cleaner` · `{"mode": "extract", "kind": "phones"}`)
- [ ] `#330` **Sentence Counter** (`/tools/sentence-counter/` · `text-analyzer`)
- [ ] `#331` **Paragraph Counter** (`/tools/paragraph-counter/` · `text-analyzer`)
- [ ] `#332` **Line Counter** (`/tools/line-counter/` · `text-analyzer`)
- [ ] `#333` **Markdown Diff** (`/tools/markdown-diff/` · `diff-checker`)
- [ ] `#334` **Fancy Text Generator** (`/tools/fancy-text-generator/` · `fancy-text`)
- [ ] `#335` **Bold Text Generator** (`/tools/bold-text-generator/` · `fancy-text` · `{"style": "bold"}`)
- [ ] `#336` **Italic Text Generator** (`/tools/italic-text-generator/` · `fancy-text` · `{"style": "italic"}`)
- [ ] `#337` **Cursive Text Generator** (`/tools/cursive-text-generator/` · `fancy-text` · `{"style": "script"}`)
- [ ] `#338` **Strikethrough Text** (`/tools/strikethrough-text/` · `fancy-text` · `{"style": "strikethrough"}`)
- [ ] `#339` **Upside Down Text** (`/tools/upside-down-text/` · `fancy-text` · `{"style": "upside-down"}`)
- [ ] `#340` **Small Caps Text** (`/tools/small-caps-text/` · `fancy-text` · `{"style": "small-caps"}`)
- [ ] `#341` **Bubble Text** (`/tools/bubble-text/` · `fancy-text` · `{"style": "circled"}`)
- [ ] `#342` **Fancy Text to Plain Text** (`/tools/fancy-to-plain-text/` · `fancy-text` · `{"dir": "plain"}`)

**Verification Criteria:** All `48` unique `/text/` routes render cleanly, pass pure-logic/media Vitest suites, emit zero console errors, and upload zero user data (`npm run verify` + Playwright hub smoke check).

### Milestone 6.5 — Design Tools (`/design/` · `26` Unique Non-Developer Tools)
- [ ] Implement `/app/design/page.tsx` hub view matching live `45 tools` badge, Featured (`color-tools`, `gradient-generator`, `svg-tools`), Popular strip, and `Works with` filters
- [ ] `#343` **Palette Generator** (`/tools/palette-generator/` · `color-tools` · `{"tab": "harmony"}`)
- [ ] `#344` **Gradient Generator** (`/tools/gradient-generator/` · `gradient-generator`)
- [ ] `#345` **Shadow Generator** (`/tools/css-shadow/` · `css-shadow` · `{"tab": "shadow"}`)
- [ ] `#346` **Border Radius** (`/tools/border-radius/` · `css-shadow` · `{"tab": "radius"}`)
- [ ] `#347` **Type Scale** (`/tools/type-scale/` · `type-scale`)
- [ ] `#348` **Font Pairing** (`/tools/font-pairing/` · `font-pairing`)
- [ ] `#349` **Font Preview** (`/tools/font-inspector/` · `font-inspector`)
- [ ] `#350` **SVG Viewer** (`/tools/svg-tools/` · `svg-tools`)
- [ ] `#351` **SVG Optimizer** (`/tools/svg-optimizer/` · `svg-tools` · `{"view": "code"}`)
- [ ] `#352` **SVG to PNG** (`/tools/svg-to-png/` · `svg-tools` · `{"focus": "export"}`)
- [ ] `#353` **SVG Inspector** (`/tools/svg-inspector/` · `svg-tools` · `{"focus": "inspect"}`)
- [ ] `#354` **Spacing Calculator** (`/tools/spacing-calculator/` · `spacing-calculator`)
- [ ] `#355` **Text Shadow Generator** (`/tools/text-shadow-generator/` · `css-generator` · `{"generator": "text-shadow"}`)
- [ ] `#356` **Glassmorphism Generator** (`/tools/glassmorphism-generator/` · `css-generator` · `{"generator": "glassmorphism"}`)
- [ ] `#357` **Neumorphism Generator** (`/tools/neumorphism-generator/` · `css-generator` · `{"generator": "neumorphism"}`)
- [ ] `#358` **Neo-Brutalism Generator** (`/tools/neo-brutalism-generator/` · `css-generator` · `{"generator": "neo-brutalism"}`)
- [ ] `#359` **CSS Button Generator** (`/tools/css-button-generator/` · `css-generator` · `{"generator": "button"}`)
- [ ] `#360` **CSS Blob Generator** (`/tools/css-blob-generator/` · `css-generator` · `{"generator": "blob"}`)
- [ ] `#361` **CSS Noise Generator** (`/tools/css-noise-generator/` · `css-generator` · `{"generator": "noise"}`)
- [ ] `#362` **Responsive Font Calculator** (`/tools/responsive-font-calculator/` · `clamp-generator`)
- [ ] `#363` **Color Blindness Simulator** (`/tools/color-blindness-simulator/` · `color-blindness-simulator`)
- [ ] `#364` **Background Generator** (`/tools/background-generator/` · `pattern-generator` · `{"kind": "mesh"}`)
- [ ] `#365` **Mesh Gradient Generator** (`/tools/mesh-gradient-generator/` · `pattern-generator` · `{"kind": "mesh"}`)
- [ ] `#366` **Pattern Generator** (`/tools/pattern-generator/` · `pattern-generator` · `{"kind": "dots"}`)
- [ ] `#367` **Noise Texture Generator** (`/tools/noise-texture-generator/` · `pattern-generator` · `{"kind": "noise"}`)
- [ ] `#368` **CSS Pattern Generator** (`/tools/css-pattern-generator/` · `pattern-generator` · `{"kind": "stripes"}`)

**Verification Criteria:** All `26` unique `/design/` routes render cleanly, pass pure-logic/media Vitest suites, emit zero console errors, and upload zero user data (`npm run verify` + Playwright hub smoke check).

### Milestone 6.6 — Files Tools (`/files/` · `11` Unique Non-Developer Tools)
- [ ] Implement `/app/files/page.tsx` hub view matching live `17 tools` badge, Featured (`file-inspector`, `zip-tool`), Popular strip, and `Works with` filters
- [ ] `#369` **Batch Image Processor** (`/tools/batch-images/` · `batch-images`)
- [ ] `#370` **File Inspector** (`/tools/file-inspector/` · `file-inspector`)
- [ ] `#371` **ZIP Extractor** (`/tools/zip-tool/` · `zip-tool` · `{"tab": "extract"}`)
- [ ] `#372` **ZIP Creator** (`/tools/zip-create/` · `zip-tool` · `{"tab": "create"}`)
- [ ] `#373` **File Type Detector** (`/tools/file-type-detector/` · `file-inspector` · `{"focus": "type"}`)
- [ ] `#374` **File Size Analyzer** (`/tools/file-size-analyzer/` · `file-size-analyzer`)
- [ ] `#375` **Batch Rename** (`/tools/batch-rename/` · `batch-rename`)
- [ ] `#376` **Duplicate File Finder** (`/tools/duplicate-files/` · `duplicate-files`)
- [ ] `#377` **File Compare** (`/tools/file-compare/` · `file-compare`)
- [ ] `#378` **Folder Overview** (`/tools/folder-inspector/` · `file-size-analyzer` · `{"view": "types"}`)
- [ ] `#379` **Archive Browser** (`/tools/zip-browser/` · `zip-tool` · `{"tab": "extract"}`)

**Verification Criteria:** All `11` unique `/files/` routes render cleanly, pass pure-logic/media Vitest suites, emit zero console errors, and upload zero user data (`npm run verify` + Playwright hub smoke check).

### Milestone 6.7 — Utilities Tools (`/utilities/` · `77` Unique Non-Developer Tools)
- [ ] Implement `/app/utilities/page.tsx` hub view matching live `91 tools` badge, Featured (`scientific-calculator-pro`, `unit-converter`, `compound-interest`), Popular strip, and `Works with` filters
- [ ] `#380` **Aspect Ratio Calculator** (`/tools/aspect-ratio/` · `aspect-ratio`)
- [ ] `#381` **Scientific Calculator Pro** (`/tools/scientific-calculator-pro/` · `scientific-calculator-pro`)
- [ ] `#382` **Unit Converter** (`/tools/unit-converter/` · `unit-converter`)
- [ ] `#383` **Length Converter** (`/tools/length-converter/` · `unit-converter` · `{"category": "length"}`)
- [ ] `#384` **Weight Converter** (`/tools/weight-converter/` · `unit-converter` · `{"category": "mass"}`)
- [ ] `#385` **Temperature Converter** (`/tools/temperature-converter/` · `unit-converter` · `{"category": "temperature"}`)
- [ ] `#386` **Speed Converter** (`/tools/speed-converter/` · `unit-converter` · `{"category": "speed"}`)
- [ ] `#387` **Area Converter** (`/tools/area-converter/` · `unit-converter` · `{"category": "area"}`)
- [ ] `#388` **Volume Converter** (`/tools/volume-converter/` · `unit-converter` · `{"category": "volume"}`)
- [ ] `#389` **Bytes Converter** (`/tools/bytes-converter/` · `unit-converter` · `{"category": "data"}`)
- [ ] `#390` **Percentage Calculator** (`/tools/percentage-calculator/` · `percentage-calculator`)
- [ ] `#391` **Percentage Change** (`/tools/percentage-change/` · `percentage-calculator` · `{"focus": "change"}`)
- [ ] `#392` **Ratio Calculator** (`/tools/ratio-calculator/` · `ratio-calculator`)
- [ ] `#393` **Compound Interest** (`/tools/compound-interest/` · `compound-interest`)
- [ ] `#394` **CAGR Calculator** (`/tools/cagr-calculator/` · `cagr-calculator`)
- [ ] `#395` **Loan Calculator** (`/tools/loan-calculator/` · `loan-calculator`)
- [ ] `#396` **EMI Calculator** (`/tools/emi-calculator/` · `loan-calculator` · `{"label": "EMI"}`)
- [ ] `#397` **Discount Calculator** (`/tools/discount-calculator/` · `discount-calculator`)
- [ ] `#398` **Tip Calculator** (`/tools/tip-calculator/` · `tip-calculator`)
- [ ] `#399` **Time Calculator** (`/tools/time-calculator/` · `time-calculator`)
- [ ] `#400` **Date Difference** (`/tools/date-difference/` · `date-difference`)
- [ ] `#401` **Time Zone Converter** (`/tools/timezone-converter/` · `timezone-converter`)
- [ ] `#402` **DPI & Print Size** (`/tools/dpi-calculator/` · `dpi-calculator`)
- [ ] `#403` **Resolution Calculator** (`/tools/resolution-calculator/` · `dpi-calculator` · `{"mode": "resolution"}`)
- [ ] `#404` **Scientific Calculator** (`/tools/scientific-calculator/` · `scientific-calculator`)
- [ ] `#405` **Simple Interest** (`/tools/simple-interest/` · `formula-calculator` · `{"formula": "simple-interest"}`)
- [ ] `#406` **SIP Calculator** (`/tools/sip-calculator/` · `formula-calculator` · `{"formula": "sip"}`)
- [ ] `#407` **Inflation Calculator** (`/tools/inflation-calculator/` · `formula-calculator` · `{"formula": "inflation"}`)
- [ ] `#408` **Savings Goal Calculator** (`/tools/savings-goal/` · `formula-calculator` · `{"formula": "savings-goal"}`)
- [ ] `#409` **Rule of 72** (`/tools/rule-of-72/` · `formula-calculator` · `{"formula": "rule-of-72"}`)
- [ ] `#410` **Unit Price Comparison** (`/tools/unit-price/` · `formula-calculator` · `{"formula": "unit-price"}`)
- [ ] `#411` **VAT / GST / Sales Tax** (`/tools/vat-calculator/` · `formula-calculator` · `{"formula": "vat"}`)
- [ ] `#412` **Average Calculator** (`/tools/average-calculator/` · `formula-calculator` · `{"formula": "average"}`)
- [ ] `#413` **Weighted Average** (`/tools/weighted-average/` · `formula-calculator` · `{"formula": "weighted-average"}`)
- [ ] `#414` **Prime Number Checker** (`/tools/prime-checker/` · `formula-calculator` · `{"formula": "prime"}`)
- [ ] `#415` **GCD & LCM Calculator** (`/tools/gcd-lcm/` · `formula-calculator` · `{"formula": "gcd-lcm"}`)
- [ ] `#416` **Factorial Calculator** (`/tools/factorial-calculator/` · `formula-calculator` · `{"formula": "factorial"}`)
- [ ] `#417` **Exponent & Root Calculator** (`/tools/exponent-calculator/` · `formula-calculator` · `{"formula": "exponent"}`)
- [ ] `#418` **Logarithm Calculator** (`/tools/logarithm-calculator/` · `formula-calculator` · `{"formula": "logarithm"}`)
- [ ] `#419` **Modulo Calculator** (`/tools/modulo-calculator/` · `formula-calculator` · `{"formula": "modulo"}`)
- [ ] `#420` **Quadratic Equation Solver** (`/tools/quadratic-solver/` · `formula-calculator` · `{"formula": "quadratic"}`)
- [ ] `#421` **Fraction Calculator** (`/tools/fraction-calculator/` · `formula-calculator` · `{"formula": "fraction"}`)
- [ ] `#422` **Split Bill Calculator** (`/tools/split-bill/` · `tip-calculator`)
- [ ] `#423` **Proportion Calculator** (`/tools/proportion-calculator/` · `ratio-calculator`)
- [ ] `#424` **Mortgage Calculator** (`/tools/mortgage-calculator/` · `loan-calculator`)
- [ ] `#425` **World Clock** (`/tools/world-clock/` · `timezone-converter`)
- [ ] `#426` **QR Code Generator** (`/tools/qr-generator/` · `qr-generator`)
- [ ] `#427` **Wi-Fi QR Code** (`/tools/wifi-qr/` · `qr-generator` · `{"kind": "wifi"}`)
- [ ] `#428` **Contact QR Code (vCard)** (`/tools/vcard-qr/` · `qr-generator` · `{"kind": "vcard"}`)
- [ ] `#429` **QR Code Scanner** (`/tools/qr-scanner/` · `qr-scanner`)
- [ ] `#430` **Barcode Generator** (`/tools/barcode-generator/` · `barcode-generator`)
- [ ] `#431` **EAN-13 Barcode** (`/tools/ean-barcode/` · `barcode-generator` · `{"format": "ean13"}`)
- [ ] `#432` **UPC-A Barcode** (`/tools/upc-barcode/` · `barcode-generator` · `{"format": "upca"}`)
- [ ] `#433` **Week Number** (`/tools/week-number/` · `date-tools` · `{"mode": "week"}`)
- [ ] `#434` **ISO 8601 Formatter** (`/tools/iso-8601-formatter/` · `date-tools` · `{"mode": "iso"}`)
- [ ] `#435` **Relative Time** (`/tools/relative-time/` · `date-tools` · `{"mode": "relative"}`)
- [ ] `#436` **Countdown** (`/tools/countdown-timer/` · `date-tools` · `{"mode": "countdown"}`)
- [ ] `#437` **Duration Calculator** (`/tools/duration-calculator/` · `date-tools` · `{"mode": "duration"}`)
- [ ] `#438` **Working Days Calculator** (`/tools/working-days/` · `date-tools` · `{"mode": "workdays"}`)
- [ ] `#439` **Add / Subtract Days** (`/tools/add-days/` · `date-difference` · `{"mode": "add"}`)
- [ ] `#440` **Random Number Generator** (`/tools/random-number/` · `random-generator` · `{"mode": "number"}`)
- [ ] `#441` **Random Color Generator** (`/tools/random-color/` · `random-generator` · `{"mode": "color"}`)
- [ ] `#442` **Random Name Generator** (`/tools/random-name/` · `random-generator` · `{"mode": "name"}`)
- [ ] `#443` **Random Picker** (`/tools/random-picker/` · `random-generator` · `{"mode": "picker"}`)
- [ ] `#444` **Dice Roller & Coin Flip** (`/tools/dice-roller/` · `random-generator` · `{"mode": "dice"}`)
- [ ] `#445` **Roman Numeral Converter** (`/tools/roman-numerals/` · `number-tools` · `{"mode": "roman"}`)
- [ ] `#446` **Number to Words** (`/tools/number-to-words/` · `number-tools` · `{"mode": "words", "style": "standard"}`)
- [ ] `#447` **Amount in Words (Cheque Writer)** (`/tools/amount-in-words/` · `number-tools` · `{"mode": "words", "style": "cheque"}`)
- [ ] `#448` **Stopwatch** (`/tools/stopwatch/` · `timer` · `{"mode": "stopwatch"}`)
- [ ] `#449` **Countdown Timer** (`/tools/timer/` · `timer` · `{"mode": "timer"}`)
- [ ] `#450` **Pomodoro Timer** (`/tools/pomodoro-timer/` · `timer` · `{"mode": "pomodoro"}`)
- [ ] `#451` **BMI Calculator** (`/tools/bmi-calculator/` · `formula-calculator` · `{"formula": "bmi"}`)
- [ ] `#452` **Calorie Calculator (TDEE)** (`/tools/calorie-calculator/` · `formula-calculator` · `{"formula": "calories"}`)
- [ ] `#453` **Age Calculator** (`/tools/age-calculator/` · `formula-calculator` · `{"formula": "age"}`)
- [ ] `#454` **Fuel Cost Calculator** (`/tools/fuel-cost-calculator/` · `formula-calculator` · `{"formula": "fuel-cost"}`)
- [ ] `#455` **Electricity Cost Calculator** (`/tools/electricity-cost-calculator/` · `formula-calculator` · `{"formula": "electricity-cost"}`)
- [ ] `#456` **Running Pace Calculator** (`/tools/pace-calculator/` · `formula-calculator` · `{"formula": "running-pace"}`)

**Verification Criteria:** All `77` unique `/utilities/` routes render cleanly, pass pure-logic/media Vitest suites, emit zero console errors, and upload zero user data (`npm run verify` + Playwright hub smoke check).

### Milestone 6.8 — Business Tools (`/business/` · `23` Unique Non-Developer Tools)
- [ ] Implement `/app/business/page.tsx` hub view matching live `32 tools` badge, Featured (`invoice-generator`, `receipt-generator`, `quote-generator`), Popular strip, and `Works with` filters
- [ ] `#457` **Invoice Generator** (`/tools/invoice-generator/` · `document-generator` · `{"kind": "invoice"}`)
- [ ] `#458` **Receipt Generator** (`/tools/receipt-generator/` · `document-generator` · `{"kind": "receipt"}`)
- [ ] `#459` **Quote / Estimate Generator** (`/tools/quote-generator/` · `document-generator` · `{"kind": "quote"}`)
- [ ] `#460` **Simple Bill Generator** (`/tools/bill-generator/` · `document-generator` · `{"kind": "bill"}`)
- [ ] `#461` **Expense Report** (`/tools/expense-report/` · `document-generator` · `{"kind": "expense"}`)
- [ ] `#462` **Packing Slip** (`/tools/packing-slip/` · `document-generator` · `{"kind": "packing"}`)
- [ ] `#463` **Profit Margin Calculator** (`/tools/profit-margin/` · `formula-calculator` · `{"formula": "profit-margin"}`)
- [ ] `#464` **Markup Calculator** (`/tools/markup-calculator/` · `formula-calculator` · `{"formula": "markup"}`)
- [ ] `#465` **Break-even Calculator** (`/tools/break-even-calculator/` · `formula-calculator` · `{"formula": "break-even"}`)
- [ ] `#466` **Revenue Calculator** (`/tools/revenue-calculator/` · `formula-calculator` · `{"formula": "revenue"}`)
- [ ] `#467` **Commission Calculator** (`/tools/commission-calculator/` · `formula-calculator` · `{"formula": "commission"}`)
- [ ] `#468` **Hourly ↔ Annual Salary** (`/tools/salary-calculator/` · `formula-calculator` · `{"formula": "salary"}`)
- [ ] `#469` **ROI Calculator** (`/tools/roi-calculator/` · `formula-calculator` · `{"formula": "roi"}`)
- [ ] `#470` **ROAS Calculator** (`/tools/roas-calculator/` · `formula-calculator` · `{"formula": "roas"}`)
- [ ] `#471` **Conversion Rate Calculator** (`/tools/conversion-rate/` · `formula-calculator` · `{"formula": "conversion-rate"}`)
- [ ] `#472` **CTR Calculator** (`/tools/ctr-calculator/` · `formula-calculator` · `{"formula": "ctr"}`)
- [ ] `#473` **CPM Calculator** (`/tools/cpm-calculator/` · `formula-calculator` · `{"formula": "cpm"}`)
- [ ] `#474` **CPC Calculator** (`/tools/cpc-calculator/` · `formula-calculator` · `{"formula": "cpc"}`)
- [ ] `#475` **Timesheet to Invoice** (`/tools/invoice-hours/` · `document-generator` · `{"kind": "invoice", "hourly": true}`)
- [ ] `#476` **Purchase Order Generator** (`/tools/purchase-order/` · `document-generator` · `{"kind": "purchase"}`)
- [ ] `#477` **Proforma Invoice** (`/tools/proforma-invoice/` · `document-generator` · `{"kind": "proforma"}`)
- [ ] `#478` **Credit Note** (`/tools/credit-note/` · `document-generator` · `{"kind": "credit"}`)
- [ ] `#479` **Freelance Rate Calculator** (`/tools/freelance-rate-calculator/` · `formula-calculator` · `{"formula": "freelance-rate"}`)

**Verification Criteria:** All `23` unique `/business/` routes render cleanly, pass pure-logic/media Vitest suites, emit zero console errors, and upload zero user data (`npm run verify` + Playwright hub smoke check).

### Milestone 6.9 — Social Media Tools (`/social/` · `16` Unique Non-Developer Tools)
- [ ] Implement `/app/social/page.tsx` hub view matching live `33 tools` badge, Featured (`social-image-maker`, `social-character-counter`, `caption-formatter`), Popular strip, and `Works with` filters
- [ ] `#480` **Social Image Maker** (`/tools/social-image-maker/` · `social-image`)
- [ ] `#481` **Social Image Resizer** (`/tools/social-image-resizer/` · `social-image` · `{"size": "instagram-post", "resize": true}`)
- [ ] `#482` **Instagram Post (1080×1080)** (`/tools/instagram-post-image/` · `social-image` · `{"size": "instagram-post"}`)
- [ ] `#483` **Instagram Story (1080×1920)** (`/tools/instagram-story-image/` · `social-image` · `{"size": "instagram-story"}`)
- [ ] `#484` **X / Twitter Post Image (1600×900)** (`/tools/x-post-image/` · `social-image` · `{"size": "x-post"}`)
- [ ] `#485` **X / Twitter Header (1500×500)** (`/tools/x-header-image/` · `social-image` · `{"size": "x-header"}`)
- [ ] `#486` **LinkedIn Post (1200×627)** (`/tools/linkedin-post-image/` · `social-image` · `{"size": "linkedin-post"}`)
- [ ] `#487` **LinkedIn Banner (1584×396)** (`/tools/linkedin-banner-image/` · `social-image` · `{"size": "linkedin-banner"}`)
- [ ] `#488` **YouTube Thumbnail (1280×720)** (`/tools/youtube-thumbnail-image/` · `social-image` · `{"size": "youtube-thumbnail"}`)
- [ ] `#489` **YouTube Banner (2560×1440)** (`/tools/youtube-banner-image/` · `social-image` · `{"size": "youtube-banner"}`)
- [ ] `#490` **Profile Picture Maker** (`/tools/profile-picture-maker/` · `social-image` · `{"size": "profile"}`)
- [ ] `#491` **Social Character Counter** (`/tools/social-character-counter/` · `social-text` · `{"mode": "counter"}`)
- [ ] `#492` **Caption Formatter** (`/tools/caption-formatter/` · `social-text` · `{"mode": "caption"}`)
- [ ] `#493` **Line Break Formatter** (`/tools/line-break-formatter/` · `social-text` · `{"mode": "caption"}`)
- [ ] `#494` **Hashtag Formatter** (`/tools/hashtag-formatter/` · `social-text` · `{"mode": "hashtags"}`)
- [ ] `#495` **Thread Splitter** (`/tools/thread-splitter/` · `thread-splitter`)

**Verification Criteria:** All `16` unique `/social/` routes render cleanly, pass pure-logic/media Vitest suites, emit zero console errors, and upload zero user data (`npm run verify` + Playwright hub smoke check).

### Milestone 6.10 — Privacy & Security Tools (`/security/` · `13` Unique Non-Developer Tools)
- [ ] Implement `/app/security/page.tsx` hub view matching live `36 tools` badge, Featured (`password-generator`, `text-redactor`), Popular strip, and `Works with` filters
- [ ] `#496` **Password Generator** (`/tools/password-generator/` · `password-generator` · `{"mode": "password"}`)
- [ ] `#497` **Passphrase Generator** (`/tools/passphrase-generator/` · `password-generator` · `{"mode": "passphrase"}`)
- [ ] `#498` **EXIF Viewer** (`/tools/exif-viewer/` · `image-metadata`)
- [ ] `#499` **EXIF Remover** (`/tools/exif-remover/` · `image-metadata` · `{"strip": true}`)
- [ ] `#500` **Text Redactor** (`/tools/text-redactor/` · `text-redactor`)
- [ ] `#501` **Token Inspector** (`/tools/jwt-inspect/` · `jwt-decoder`)
- [ ] `#502` **Random Hex Generator** (`/tools/random-hex/` · `password-generator` · `{"mode": "random", "alphabet": "hex"}`)
- [ ] `#503` **Random Base64 / Key Generator** (`/tools/random-base64/` · `password-generator` · `{"mode": "secret"}`)
- [ ] `#504` **PIN Generator** (`/tools/pin-generator/` · `password-generator` · `{"mode": "random", "alphabet": "digits"}`)
- [ ] `#505` **Encrypt File** (`/tools/encrypt-file/` · `encryptor` · `{"tab": "file", "dir": "encrypt"}`)
- [ ] `#506` **Decrypt File** (`/tools/decrypt-file/` · `encryptor` · `{"tab": "file", "dir": "decrypt"}`)
- [ ] `#507` **Encrypt Text** (`/tools/encrypt-text/` · `encryptor` · `{"tab": "text", "dir": "encrypt"}`)
- [ ] `#508` **Decrypt Text** (`/tools/decrypt-text/` · `encryptor` · `{"tab": "text", "dir": "decrypt"}`)

**Verification Criteria:** All `13` unique `/security/` routes render cleanly, pass pure-logic/media Vitest suites, emit zero console errors, and upload zero user data (`npm run verify` + Playwright hub smoke check).

### Milestone 6.11 — Media Tools (`/media/` · `40` Unique Non-Developer Tools)
- [ ] Implement `/app/media/page.tsx` hub view matching live `41 tools` badge, Featured (`audio-inspector`, `audio-trimmer`, `video-frames`), Popular strip, and `Works with` filters
- [ ] `#509` **Audio Inspector** (`/tools/audio-inspector/` · `audio-inspector`)
- [ ] `#510` **Waveform Viewer** (`/tools/audio-waveform/` · `audio-inspector` · `{"focus": "waveform"}`)
- [ ] `#511` **Audio Trimmer** (`/tools/audio-trimmer/` · `audio-trimmer`)
- [ ] `#512` **Video Metadata** (`/tools/video-inspector/` · `video-frames` · `{"focus": "info"}`)
- [ ] `#513` **Video Frame Extractor** (`/tools/video-frames/` · `video-frames`)
- [ ] `#514` **Video Thumbnails** (`/tools/video-thumbnails/` · `video-frames` · `{"focus": "sheet"}`)
- [ ] `#515` **Video to GIF** (`/tools/video-to-gif/` · `video-to-gif`)
- [ ] `#516` **GIF Frame Extractor** (`/tools/gif-frames/` · `gif-frames`)
- [ ] `#517` **Audio Spectrogram** (`/tools/audio-spectrogram/` · `audio-spectrogram`)
- [ ] `#518` **Extract Audio from Video** (`/tools/extract-audio/` · `audio-trimmer` · `{"source": "video"}`)
- [ ] `#519` **Change Audio Volume** (`/tools/audio-volume/` · `audio-trimmer`)
- [ ] `#520` **Audio Fade In / Out** (`/tools/audio-fade/` · `audio-trimmer`)
- [ ] `#521` **Trim Video** (`/tools/video-trim/` · `video-editor` · `{"focus": "trim"}`)
- [ ] `#522` **Crop Video** (`/tools/video-crop/` · `video-editor` · `{"focus": "crop"}`)
- [ ] `#523` **Compress Video** (`/tools/video-compress/` · `video-editor` · `{"focus": "compress"}`)
- [ ] `#524` **Resize Video** (`/tools/video-resize/` · `video-editor` · `{"focus": "compress"}`)
- [ ] `#525` **Remove Audio from Video** (`/tools/mute-video/` · `video-editor` · `{"focus": "trim"}`)
- [ ] `#526` **Images to GIF** (`/tools/gif-maker-media/` · `gif-maker`)
- [ ] `#527` **Screen Recorder** (`/tools/screen-recorder/` · `recorder` · `{"mode": "screen"}`)
- [ ] `#528` **Webcam Recorder** (`/tools/webcam-recorder/` · `recorder` · `{"mode": "webcam"}`)
- [ ] `#529` **Voice Recorder** (`/tools/voice-recorder/` · `recorder` · `{"mode": "voice"}`)
- [ ] `#530` **Webcam Photo** (`/tools/webcam-photo/` · `recorder` · `{"mode": "photo"}`)
- [ ] `#531` **Change Audio Speed** (`/tools/audio-speed/` · `audio-tools` · `{"op": "speed"}`)
- [ ] `#532` **Change Tempo (Keep Pitch)** (`/tools/audio-tempo/` · `audio-tools` · `{"op": "tempo"}`)
- [ ] `#533` **Pitch Shifter** (`/tools/audio-pitch/` · `audio-tools` · `{"op": "pitch"}`)
- [ ] `#534` **Reverse Audio** (`/tools/reverse-audio/` · `audio-tools` · `{"op": "reverse"}`)
- [ ] `#535` **Normalize Audio** (`/tools/normalize-audio/` · `audio-tools` · `{"op": "normalize"}`)
- [ ] `#536` **Remove Silence** (`/tools/remove-silence/` · `audio-tools` · `{"op": "silence"}`)
- [ ] `#537` **Stereo ↔ Mono** (`/tools/stereo-to-mono/` · `audio-tools` · `{"op": "channels"}`)
- [ ] `#538` **Audio to WAV Converter** (`/tools/audio-converter/` · `audio-tools` · `{"op": "convert"}`)
- [ ] `#539` **Audio Joiner** (`/tools/audio-joiner/` · `audio-joiner`)
- [ ] `#540` **Tone Generator** (`/tools/tone-generator/` · `tone-generator` · `{"mode": "tone"}`)
- [ ] `#541` **White / Pink / Brown Noise** (`/tools/noise-generator/` · `tone-generator` · `{"mode": "noise"}`)
- [ ] `#542` **Frequency Sweep** (`/tools/frequency-sweep/` · `tone-generator` · `{"mode": "sweep"}`)
- [ ] `#543` **Binaural Beats** (`/tools/binaural-beats/` · `tone-generator` · `{"mode": "binaural"}`)
- [ ] `#544` **DTMF Tone Generator** (`/tools/dtmf-generator/` · `tone-generator` · `{"mode": "dtmf"}`)
- [ ] `#545` **Metronome** (`/tools/metronome/` · `tone-generator` · `{"mode": "metronome"}`)
- [ ] `#546` **Rotate / Flip Video** (`/tools/video-rotate/` · `video-editor` · `{"focus": "rotate"}`)
- [ ] `#547` **Change Video Speed** (`/tools/video-speed/` · `video-editor` · `{"focus": "speed"}`)
- [ ] `#548` **Video Converter (WebM / MP4)** (`/tools/video-converter/` · `video-editor` · `{"focus": "convert"}`)

**Verification Criteria:** All `40` unique `/media/` routes render cleanly, pass pure-logic/media Vitest suites, emit zero console errors, and upload zero user data (`npm run verify` + Playwright hub smoke check).

### Milestone 6.12 — Hub Shell Routes & `/career/` Link Completeness
- [ ] Add optional `/career/` informational/sponsored route parity (or toggleable removal slot for rebranding) plus sitemap completeness for all `548 / 548` tool routes across all 12 categories

**Verification Criteria:** Automated crawl verifies all `12` category hubs (`/images/`, `/pdf/`, `/data/`, `/developer/`, `/text/`, `/design/`, `/files/`, `/utilities/`, `/business/`, `/social/`, `/security/`, `/media/`) plus all `548 / 548` `/tools/<id>/` routes load without runtime errors or dead sidebar links.
