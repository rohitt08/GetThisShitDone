# Engineering & Coding Rules (`rules.md`)

**Cross-References:** [prd.md](./prd.md) · [architecture.md](./architecture.md) · [design.md](./design.md) · [tasks.md](./tasks.md) · [memory.md](./memory.md)

---

## 1. Strict Engineering & TypeScript Standards

1. **TypeScript Strictness:**
   - `"strict": true`, `"noUncheckedIndexedAccess": true`, `"noImplicitOverride": true`, `"exactOptionalPropertyTypes": false`, and `"isolatedModules": true` must be enabled in `tsconfig.json`.
   - Zero `any`, zero `@ts-ignore`, and zero `@ts-expect-error` without an inline justification referencing an upstream type defect.
   - All tool IDs, category IDs, `accepts` file kinds, and `impl` engine keys must be typed as narrow string unions (`ToolId`, `CategoryId`, `FileKind`, `ToolImplId`) rather than raw `string`.

2. **Pure Domain Logic Isolation (Mandatory Separation of Concerns):**
   - **Rule:** Every tool's parsing, formatting, validation, cryptographic, mathematical, conversion, and generator algorithm MUST live in pure, framework-agnostic TypeScript modules under `src/lib/tools/**` (or `src/workers/**` for background jobs).
   - Files under `src/lib/tools/**` MUST NOT import `react`, `react-dom`, `next/*`, or read `document`/`window` globals unless the tool is inherently a browser hardware/DOM inspector (`browser-info`, `keyboard-tester`) or Web API wrapper (`crypto.subtle`, `OffscreenCanvas`, `DOMParser` passed/injected cleanly).
   - Pure logic functions must return discriminated result objects (`{ ok: true; data: T; meta?: ... } | { ok: false; error: { title: string; reason: string; action: string; line?: number; column?: number } }`) so both React workspaces and Vitest unit tests consume identical contracts.

3. **File & Component Modularity Limits:**
   - Keep UI components single-purpose with shallow nesting and early returns.
   - Never duplicate tool shell chrome, copy/download/file-open logic, or layout grids across tool implementations: always compose from `ToolShell`, `ToolActions`, `useToolStatus`, `CopyButton`, `ToolLayout`, `ToolPage`, `CalcLayout`, and `DualPaneLayout`.
   - Never build 134 separate copy-pasted React pages when tools share an `impl` engine + `preset` config (e.g., all 11 `encoding-converter` tools share one engine; all 11 `case-converter` tools share one engine; all 8 `json-transform` tools share one engine; all 6 `http-client` tools share one engine).
   - Keep files concise (target `<= 300` lines per file; split large multi-mode engines such as `json-studio` into focused sub-panels like `JsonRawPane.tsx`, `JsonTreePane.tsx`, `JsonTablePane.tsx`, `JsonSchemaPane.tsx` and pure helpers in `src/lib/tools/json/`).

4. **Naming Conventions:**
   - Components & Types: `PascalCase` (`ToolCard.tsx`, `DualPaneLayout.tsx`, `ToolMetadata`).
   - Hooks: `useCamelCase` (`useThemeChoice.ts`, `useToolStatus.ts`, `useHotkey.ts`).
   - Pure tool logic modules & utilities: `kebab-case.ts` matching `impl` IDs (`src/lib/tools/regex-tester.ts`, `src/lib/tools/network-tools.ts`).
   - Tool route slugs: strictly lowercase `kebab-case` matching UniKit URLs (`/tools/<id>/`).

---

## 2. Zero-Upload Privacy Enforcement (Hard Security Rules)

1. **Zero Network Telemetry & Zero File Uploads:**
   - No backend API routes (`/api/*`), server actions, external analytics beacons, or remote CDN script/font fetches may receive user input, pasted payloads, files, tokens, or keys.
   - **Forbidden APIs inside `src/lib/tools/**` and `src/components/tools/**`:** `XMLHttpRequest`, `navigator.sendBeacon`, `WebSocket`, and unapproved `fetch()`.
   - **Documented Exceptions:**
     1. `http-client` (`src/lib/tools/http-client.ts`): Executes direct browser `fetch()` ONLY when explicitly triggered by the user clicking `Send`, with explicit inline disclosure that cookies are omitted and requests go directly from browser to target origin (subject to CORS).
     2. Static chunk loading (`_next/static/*`) and optional local Service Worker (`/sw.js`) asset caching.
   - ESLint rules (`no-restricted-globals` / `no-restricted-syntax`) and automated Playwright network assertions during Phase 4 QA must enforce zero outbound requests during tool execution for all offline/local tools.

2. **Untrusted Content & Sandbox Isolation:**
   - `html-playground`, `css-playground`, and `javascript-playground` (`code-playground`) MUST render user code inside `<iframe sandbox="allow-scripts">` (never `allow-same-origin`) with a strict CSP or network/storage lock notice, intercepting `console.*` via `postMessage` cleanly.
   - `html-to-pdf`, SVG previews, and any HTML/Markdown previews MUST sanitize untrusted markup (stripping `<script>`, `on*` event handlers, `javascript:` URLs, and blocking external asset requests by default).
   - Never use `eval()` or `new Function()` in the parent app origin for user code execution; only run user JS inside a locked-down sandboxed iframe or isolated worker where explicitly intended (`javascript-playground`).

3. **Local Persistence Boundaries:**
   - Persist local preferences, favorites, recent tool counts, and optional file metadata strictly in browser `IndexedDB` (`everything-local`, v3) and theme choice in `localStorage` (`everything-theme`).
   - Keep `keepFileCopies` **OFF by default** and cap any stored copy at `25 MB` (`26,214,400` bytes). Provide one-click clearing in `/settings/` and `/recent/`.

---

## 3. Design Token Enforcement

1. **60-30-10 Token Discipline & Zero Magic Elevation:**
   - Components MUST NEVER hardcode background, text, border, shadow, or accent hex values (for example `#F5F2EB`, `#EAE4D7`, `#EA580C`, `#1C1917`). Always use CSS custom properties (`var(--paper)`, `var(--surface)`, `var(--surface-2)`, `var(--field)`, `var(--ink)`, `var(--edge)`, `var(--accent)`, `var(--accent-ink)`) or utility classes defined in [design.md](./design.md).
   - Exception: `BrandMark` SVG (`#1C1917`, `#EAE4D7`, `#EA580C`, `#F5F2EB`), theme-card swatches in `/settings/` (`LIGHT`, `DARK`, `SYSTEM` thumbnails), and canvas export presets in `code-to-image` (`Ink`, `Paper`, `Midnight`, `Solar`) where explicit hex values are rendered into exported PNG images.
2. **Icon Consistency:**
   - Use `lucide-react` exclusively for all UI icons with uniform `1.75px` stroke weight (`strokeWidth={1.75}`).
3. **Typography & WCAG AA Contrast Parity:**
   - Headings use `Plus Jakarta Sans` (`--font-display`, weights `600`/`700`), body & controls use `Inter` (`--font-sans`, weights `400`/`500`), and technical outputs/counts use `JetBrains Mono` (`--font-mono`, weights `400`/`500`).
   - Primary solid `--accent` (`#EA580C`) controls use `--accent-fg` (`#171310`, `5.19:1` AA) for crisp button text contrast, and inline accent links use `--accent-ink` (`#9A3412` light / `#FB923C` dark, `>= 5.8:1` AA). All geometry stays flat matte with `6px` radii and `1px` structural borders.

---

## 4. Anti-Shortcut & Quality Rules

1. **Zero Mock / Placeholder Implementations:**
   - Every single one of the 134 tools in [prd.md](./prd.md) must perform real, deterministic computation on real inputs. Never return static mock strings, stub `"Coming soon"` alerts, or fake checksums.
2. **Mandatory Tool Completeness Checklist:**
   Every implemented tool engine must support:
   - **Empty state** with clear instructions / placeholder or sensible default input (matching live site parity).
   - **Sample data** (`Sample` / `Load sample` / preset examples where applicable) and **Clear** (`X`) action.
   - **Malformed / invalid input handling** showing exact contextual error feedback (`ErrorNotice` or status bar `{ tone: "error" }` with line/column when parsing JSON/YAML/XML/SQL/JWT/Regex/Cron/IP).
   - **Real edge cases:** empty strings, 0-byte files, multi-byte UTF-8 & emoji code points, large payloads (`>= 100 KB` offloaded to Web Workers where parsing/regex/diff/formatting could block the main thread), special regex characters, invalid Base64/Hex/URL percent sequences, invalid CIDR prefixes, expired/unsigned JWTs.
   - **One-click Copy** (`CopyButton` with `"Copied to clipboard"` toast + `execCommand` fallback) and **Download / Export** (`Blob` + `URL.createObjectURL`) where output is exportable.
   - **Live Status Bar integration** via `useToolStatus` (`Ready`, counts, byte savings, timings, or error tone).
3. **Accessibility & Keyboard Discipline:**
   - Every interactive element must be keyboard-reachable, use semantic `<button>`, `<a>`, `<label>`, `aria-label` (for icon-only controls), `aria-pressed` (for toggle chips), `aria-checked` (for radios/switches), and `aria-live="polite"` on status/result updates.
   - Global shortcuts (`Cmd/Ctrl+K`, `Shift+?`, `/` on category pages, `Esc`) must respect input focus rules (`allowInInputs` only on `mod+k`).

---

## 5. Agent Execution Discipline (Mandatory Session Loop)

For every coding session implementing phases of [tasks.md](./tasks.md):
1. **Orient First:** Read `memory.md` and `tasks.md` at the start of the turn before editing code.
2. **Single Verified Slice:** Pick one cohesive milestone or tool batch from `tasks.md`, mark it `[/]` In Progress, and implement it cleanly with corresponding pure-logic Vitest unit tests in `tests/unit/tools/`.
3. **Verify Before Advancing:** Run the full local verification gate after edits:
   - `npm run typecheck` (`tsc --noEmit`)
   - `npm run lint` (`eslint`)
   - `npm run test` (`vitest run`)
   - `npm run build` (`next build` static export / production bundle check when layout/routing/config changes)
4. **Record Truthfully:** Update `tasks.md` checkboxes to `[x]` ONLY after all checks for that slice pass without skipped or relaxed assertions. Append any newly discovered edge cases or ADRs to `memory.md` before ending the session.
