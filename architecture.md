# System Architecture & Technical Blueprint (`architecture.md`)

**Brand & Production Target:** `https://unitkit.site/developer/` (UnitKit Local Toolbox)  
**Cross-References:** [prd.md](./prd.md) · [rules.md](./rules.md) · [design.md](./design.md) · [tasks.md](./tasks.md) · [memory.md](./memory.md)

---

## 1. Tech Stack & Client-Side Dependencies

To power UnitKit’s zero-backend, instant-loading, offline-capable browser architecture cleanly while preserving strict modularity across 134 developer tools (powered by 51 engine modules):

| Layer | Technology / Package | Exact Version Target | Responsibility & Parity Rationale |
| :--- | :--- | :--- | :--- |
| **Framework** | Next.js (App Router, `output: "export"`) | `15.x` / `16.x` | Static HTML export (`trailingSlash: true`) matching `/developer/`, `/tools/<id>/`, `/settings/`, `/favorites/`, `/recent/`, `/privacy/`, `/contact/` |
| **UI Runtime** | React + React DOM | `19.x` | Client-side interactive workspaces, `React.lazy` engine code-splitting, `Suspense`, `useSyncExternalStore` for IndexedDB/theme |
| **Language** | TypeScript (`strict: true`) | `5.x` | Narrow union types (`ToolId`, `CategoryId`, `FileKind`, `ToolImplId`), discriminated result types, zero `any` |
| **Styling Engine** | Tailwind CSS v4 + CSS Variables | `4.x` | Matches production CSS layers, `[data-cat]` dynamic color scopes, `:root` / `html[data-theme="dark"]` tokens (`design.md`) |
| **Icons** | `lucide-react` | Latest stable | Exclusive icon library matching production SVG path nodes and stroke weights (`2.25` / `2.5` / `2.75`) |
| **SQL Formatting** | `sql-formatter` | `15.x` | Exact 13-dialect SQL formatting parity (`sql`, `postgresql`, `mysql`, `mariadb`, `sqlite`, `transactsql`, `plsql`, `bigquery`, `snowflake`, `redshift`, `spark`, `duckdb`, `trino`) |
| **YAML Parsing** | `js-yaml` (`@types/js-yaml`) | `4.x` | Safe YAML 1.2 parsing/dumping, indentation options (`2` / `4`), key sorting, bidirectional `YAML ⇄ JSON` |
| **Diff Engine** | `diff` (`@types/diff`) | `7.x` | Line/word/character diff hunks + canonical JSON key-sorted structural comparison |
| **QR Rendering** | `qrcode` (`@types/qrcode`) | `1.5.x` | Browser SVG/Canvas QR matrix generation for `totp-generator` (`otpauth://totp/...` setup QR codes) |
| **ZIP Archival** | `jszip` (or lightweight `fflate`) | `3.x` / `0.8.x` | Bundled download archives (`favicon-generator`, `app-icon-generator`, `sprite-sheet-generator` multi-asset ZIPs) |
| **Sanitization** | `dompurify` | `3.x` | Safe HTML sanitization inside `html-to-pdf` before browser print rendering |
| **Native Web APIs** | Zero-dep browser primitives | Built-in | `Web Crypto` (`crypto.subtle`, `randomUUID`, `getRandomValues`), `Canvas 2D` / `OffscreenCanvas`, `Intl` (`DateTimeFormat`, `supportedValuesOf`), `DOMParser` / `XMLSerializer`, `EyeDropper`, `Clipboard`, `File` / `Blob` / `URL`, `IndexedDB`, `KeyboardEvent`, sandboxed `<iframe sandbox="allow-scripts">` |
| **Testing & QA** | Vitest + Testing Library + Playwright | `3.x` / `1.x` | Unit tests for all pure `/lib/tools/*.ts` engines; Playwright visual, responsive, offline SW, and zero-upload network assertions |

> **Intentional Non-Use of Heavy Editor Dependencies:** Live site bundles keep tool chunks lightweight (`8 KB–74 KB`) using styled `<textarea>` editors, synchronized line-number/backdrop `<pre>` syntax overlays, and lightweight Canvas/DOM rendering rather than shipping `3+ MB` Monaco/CodeMirror bundles. Our clone preserves this budget while keeping editor abstractions (`CodeEditor`, `DualPaneLayout`) cleanly swappable if CodeMirror is added during Phase 5 improvisation.

---

## 2. Directory & File Tree

Designed so adding a tool takes one pure module (or preset entry), one UI binding (if new `impl`), and one declarative `ToolMetadata` entry:

```text
unitkit/
├── public/
│   ├── favicon.svg                      # Crisp UnitKit modular U + keystone emblem SVG
│   ├── favicon.ico                      # Multi-resolution 16/32/48px favicon
│   ├── apple-touch-icon.png             # 180x180 iOS touch icon
│   ├── icon-192.png                     # 192x192 PWA manifest icon
│   ├── icon-512.png                     # 512x512 PWA manifest icon
│   ├── icon.svg                         # Vector icon alias
│   ├── logo.svg                         # UnitKit emblem SVG
│   ├── og.png                           # 1200x630 OpenGraph preview card (`UnitKit.site`)
│   ├── robots.txt                       # Disallows /settings/, /favorites/, /recent/; points to https://unitkit.site/sitemap.xml
│   ├── manifest.webmanifest             # PWA web app manifest
│   ├── manifest.json                    # PWA manifest alias
│   └── sw.js                            # Offline precache + runtime cache-first Service Worker
├── src/
│   ├── app/
│   │   ├── globals.css                  # Tailwind v4 layers, :root & dark tokens, [data-cat], .card/.tactile/.stripes
│   │   ├── layout.tsx                   # Root HTML shell, theme bootstrap script, AppShell wrapper
│   │   ├── page.tsx                     # Home (/) drop-zone & universal file classifier dashboard
│   │   ├── sitemap.ts                   # Generates sitemap.xml entries cleanly from registry
│   │   ├── developer/
│   │   │   └── page.tsx                 # Developer Hub (/developer/) rendering <CategoryView category="developer" />
│   │   ├── tools/
│   │   │   └── [id]/
│   │   │       └── page.tsx             # Dynamic route with generateStaticParams() over all registry tools -> <ToolHost />
│   │   ├── favorites/page.tsx           # Starred tools page (/favorites/)
│   │   ├── recent/page.tsx              # Recent tools & recent files page (/recent/)
│   │   ├── settings/page.tsx            # Theme (LIGHT/DARK/SYSTEM), rememberFiles, keepFileCopies, clear data (/settings/)
│   │   ├── privacy/page.tsx             # Local-only architecture & audit disclosure (/privacy/)
│   │   └── contact/page.tsx             # Contact & bug report info (/contact/)
│   ├── components/
│   │   ├── shell/
│   │   │   ├── AppShell.tsx             # Coordinates Sidebar, MobileBars, Modals, SupportPopup, Toaster, SW registration
│   │   │   ├── Sidebar.tsx              # 248px / 64px collapsible rail, BrandMark, Home/Recent/Favorites, 12 categories + Career promo
│   │   │   ├── MobileTopBar.tsx         # <768px header bar with Wordmark, StatusPill, LanguagePicker, Coffee, Contact
│   │   │   ├── MobileBottomNav.tsx      # <768px 5-slot dock (Home, Browse sheet, Search, Recent, Settings)
│   │   │   ├── MobileCategoryStrip.tsx  # Horizontal scrollable category chip row on mobile hub
│   │   │   ├── CategoryView.tsx         # Reusable hub view (Breadcrumb header, Hero, Featured 3, Popular 8, Search/Sort/Accepts Grid, Empty state, Other categories)
│   │   │   ├── CommandPalette.tsx       # Native <dialog> Cmd/Ctrl+K modal with keyboard listbox navigation
│   │   │   ├── ShortcutsModal.tsx       # Shift+? global keyboard shortcut sheet
│   │   │   └── SupportPopup.tsx         # Timed non-blocking support dialog (sessionStorage suppressed)
│   │   ├── ui/
│   │   │   ├── BrandMark.tsx            # BrandMark SVG & Wordmark
│   │   │   ├── Button.tsx               # Button, IconButton (.tactile, .tactile-primary, ghost, secondary)
│   │   │   ├── Input.tsx                # Input, Textarea, Select, NumberInput, ColorInput, Field wrapper
│   │   │   ├── Toggle.tsx               # Switch, Checkbox, SegmentedControl, Slider, Chip
│   │   │   ├── Popover.tsx              # Popover, Tooltip portal, Dialog, ConfirmDialog, BottomSheet
│   │   │   ├── StatusPill.tsx           # "o Local" badge + explanatory popover
│   │   │   ├── ToolIcon.tsx             # Size-variant (sm/md/lg) category-tinted rounded icon tile
│   │   │   ├── ToolCard.tsx             # Variants: "feature" (art preview), "compact" (Popular), "standard" (Grid)
│   │   │   ├── Kbd.tsx                  # Platform-aware macOS/Win/Linux keycap badges
│   │   │   ├── Dropzone.tsx             # Drag/drop + click + Cmd/Ctrl+O + paste file zone
│   │   │   ├── ErrorNotice.tsx          # Role=alert error card with corrective action
│   │   │   └── Toaster.tsx              # Toast bus (queue max 3, 2200ms auto-dismiss)
│   │   ├── tool/
│   │   │   ├── ToolShell.tsx            # Workspace header, Favorite toggle, Related popover, ToolActions portal, hint strip, status footer
│   │   │   ├── ToolHost.tsx             # Reads tool registry, tracks recents, mounts Suspense + ToolErrorBoundary + lazy impl
│   │   │   ├── ToolLayout.tsx           # Desktop 56px rail + fluid workspace + 288px inspector; <768px bottom dock + BottomSheet
│   │   │   ├── ToolPage.tsx             # Centered readable scroll canvas (max-w-4xl / max-w-6xl wide)
│   │   │   ├── CalcLayout.tsx           # 5fr Inputs / 7fr Results grid + NumField + ResultCard
│   │   │   ├── DualPaneLayout.tsx       # Shared side-by-side / stacked input-output editor shell with stats & Copy/Download
│   │   │   └── CopyButton.tsx           # Stateful Copy button with 1200ms Check feedback & clipboard fallback
│   │   └── engines/                     # 51 lazy-loaded React engine components matching IMPL_LOADERS
│   │       ├── Base64Engine.tsx
│   │       ├── BrowserInfoEngine.tsx
│   │       ├── CaseConverterEngine.tsx
│   │       ├── ChmodCalculatorEngine.tsx
│   │       ├── ClampGeneratorEngine.tsx
│   │       ├── CodeFormatEngine.tsx
│   │       ├── CodePlaygroundEngine.tsx
│   │       ├── CodeToImageEngine.tsx
│   │       ├── ColorToolsEngine.tsx
│   │       ├── ContrastCheckerEngine.tsx
│   │       ├── CronHelperEngine.tsx
│   │       ├── DiffCheckerEngine.tsx
│   │       ├── EncodingConverterEngine.tsx
│   │       ├── FaviconGeneratorEngine.tsx
│   │       ├── FormulaCalculatorEngine.tsx
│   │       ├── GitToolsEngine.tsx
│   │       ├── HashGeneratorEngine.tsx
│   │       ├── HexViewerEngine.tsx
│   │       ├── HtmlEntitiesEngine.tsx
│   │       ├── HttpClientEngine.tsx
│   │       ├── HttpStatusEngine.tsx
│   │       ├── JsonStudioEngine/        # Split: index.tsx, RawPane.tsx, TreePane.tsx, TablePane.tsx, SchemaPane.tsx
│   │       ├── JsonTransformEngine.tsx
│   │       ├── JwtDecoderEngine.tsx
│   │       ├── JwtGeneratorEngine.tsx
│   │       ├── KeyGeneratorEngine.tsx
│   │       ├── KeyboardTesterEngine.tsx
│   │       ├── MimeLookupEngine.tsx
│   │       ├── MockDataEngine.tsx
│   │       ├── NetworkToolsEngine.tsx
│   │       ├── NumberToolsEngine.tsx
│   │       ├── PasswordGeneratorEngine.tsx
│   │       ├── PlaceholderImageEngine.tsx
│   │       ├── ReferenceEngine.tsx
│   │       ├── RegexTesterEngine.tsx
│   │       ├── RegexToolsEngine.tsx
│   │       ├── SlugGeneratorEngine.tsx
│   │       ├── SocialImageEngine.tsx
│   │       ├── SpriteSheetEngine.tsx
│   │       ├── SqlFormatterEngine.tsx
│   │       ├── SqlToolsEngine.tsx
│   │       ├── TextToPdfEngine.tsx
│   │       ├── TimestampConverterEngine.tsx
│   │       ├── TotpGeneratorEngine.tsx
│   │       ├── UrlEncoderEngine.tsx
│   │       ├── UrlToolsEngine.tsx
│   │       ├── UserAgentEngine.tsx
│   │       ├── UuidGeneratorEngine.tsx
│   │       ├── WhitespaceVisualizerEngine.tsx
│   │       ├── XmlFormatterEngine.tsx
│   │       └── YamlFormatterEngine.tsx
│   ├── lib/
│   │   ├── registry/
│   │   │   ├── types.ts                 # CategoryId, FileKind, ToolImplId, ToolMetadata, ToolPreset, Result<T>
│   │   │   ├── categories.ts            # Exact 12 CATEGORIES + CAREER_AFTER + getCategory + categoryHref
│   │   │   ├── tools.developer.ts       # 91 primary developer tools + POP_LIST + helpers
│   │   │   ├── tools.crosslisted.ts     # 43 cross-listed developer tools (images/pdf/data/text/design/files/utilities/security/social)
│   │   │   ├── index.ts                 # allTools(), getTool(), toolsInCategory(), popularTools(), featuredInCategory(), relatedTools(), toolsForKind()
│   │   │   ├── search.ts                # Exact searchTools() weighted scorer + ASCII/diacritic normalizer
│   │   │   └── loaders.ts               # Exact IMPL_LOADERS React.lazy map (51 developer engines)
│   │   ├── storage/
│   │   │   ├── idb.ts                   # everything-local IndexedDB v3 wrapper + MemoryStore fallback
│   │   │   ├── preferences.ts           # sidebarCollapsed, rememberFiles, keepFileCopies, exportFormats
│   │   │   ├── favorites.ts             # useFavorites(), toggleFavorite(), isFavorite()
│   │   │   ├── recents.ts               # useRecentTools() (max 12), useRecentFiles() (max 24, 25 MB cap), recordToolUse()
│   │   │   ├── theme.ts                 # useThemeChoice(), everything-theme storage & meta theme-color sync
│   │   │   └── handoff.ts               # In-memory Map setHandoff/peekHandoff/clearHandoff for file handoffs
│   │   ├── file/
│   │   │   ├── detect.ts                # Magic-byte sniffSignature() + classifyText() + detectFiles() + FILE_KIND_LABEL
│   │   │   └── clipboard.ts             # copyText(), downloadBlob(), downloadText(), formatBytes(), relativeTime()
│   │   ├── i18n/
│   │   │   └── locales.ts               # 24 supported LOCALES (LTR + RTL 'ur'/'ar'), stripLocale(), useT()
│   │   ├── hooks/
│   │   │   ├── useHotkey.ts             # Global keyboard listener with allowInInputs + mod platform detection
│   │   │   ├── useIsDesktop.ts          # matchMedia("(min-width: 768px)")
│   │   │   └── useUi.ts                 # Lightweight external store for paletteOpen / shortcutsOpen
│   │   └── tools/                       # Pure, DOM-free domain logic modules (1:1 testable in Vitest)
│   │       ├── base64.ts
│   │       ├── case-converter.ts
│   │       ├── chmod-calculator.ts
│   │       ├── clamp-generator.ts
│   │       ├── code-format.ts
│   │       ├── color-tools.ts
│   │       ├── contrast-checker.ts
│   │       ├── cron-helper.ts
│   │       ├── diff-checker.ts
│   │       ├── encoding-converter.ts
│   │       ├── formula-calculator.ts
│   │       ├── git-tools.ts
│   │       ├── hash-generator.ts
│   │       ├── hex-viewer.ts
│   │       ├── html-entities.ts
│   │       ├── http-client.ts
│   │       ├── http-status.ts
│   │       ├── json/                    # studio.ts, transform.ts, jsonpath.ts, schema.ts, ts-codegen.ts
│   │       ├── jwt.ts
│   │       ├── key-generator.ts
│   │       ├── mime-lookup.ts
│   │       ├── mock-data.ts
│   │       ├── network-tools.ts
│   │       ├── number-tools.ts
│   │       ├── password-generator.ts
│   │       ├── reference-data.ts
│   │       ├── regex.ts
│   │       ├── slug-generator.ts
│   │       ├── sql-formatter.ts
│   │       ├── sql-tools.ts
│   │       ├── timestamp-converter.ts
│   │       ├── totp-generator.ts
│   │       ├── url-encoder.ts
│   │       ├── url-tools.ts
│   │       ├── user-agent.ts
│   │       ├── uuid-generator.ts
│   │       ├── whitespace-visualizer.ts
│   │       ├── xml-formatter.ts
│   │       └── yaml-formatter.ts
│   ├── workers/
│   │   ├── createWorkerClient.ts        # Exact RPC worker client (abort, hardCancel, timeoutMs, onProgress, crash recovery)
│   │   ├── regex.worker.ts
│   │   ├── diff.worker.ts
│   │   ├── json.worker.ts
│   │   ├── hash.worker.ts
│   │   └── sql.worker.ts
│   └── config/
│       └── site.ts                      # Site branding, author, coffee URL, rebranding metadata
└── tests/
    ├── unit/tools/                      # Pure-logic unit tests per tool module (100% logic coverage)
    └── e2e/                             # Playwright parity, responsive, offline SW, and zero-upload tests
```

---

## 3. Declarative Tool Registry Pattern

### 3.1 Core TypeScript Schema (`src/lib/registry/types.ts`)

Every developer tool route, card, search item, related recommendation, and static page is derived automatically from one central registry array:

```ts
import type { LucideIcon } from "lucide-react";
import type { ComponentType } from "react";

export type CategoryId =
  | "images"
  | "pdf"
  | "data"
  | "developer"
  | "text"
  | "design"
  | "files"
  | "utilities"
  | "business"
  | "social"
  | "security"
  | "media";

export type FileKind =
  | "image"
  | "svg"
  | "pdf"
  | "csv"
  | "json"
  | "zip"
  | "markdown"
  | "text"
  | "sql"
  | "yaml"
  | "xml"
  | "html"
  | "font"
  | "audio"
  | "video"
  | "any"
  | "unknown";

export type ToolImplId =
  | "base64"
  | "browser-info"
  | "case-converter"
  | "chmod-calculator"
  | "clamp-generator"
  | "code-format"
  | "code-playground"
  | "code-to-image"
  | "color-tools"
  | "contrast-checker"
  | "cron-helper"
  | "diff-checker"
  | "encoding-converter"
  | "favicon-generator"
  | "formula-calculator"
  | "git-tools"
  | "hash-generator"
  | "hex-viewer"
  | "html-entities"
  | "http-client"
  | "http-status"
  | "json-studio"
  | "json-transform"
  | "jwt-decoder"
  | "jwt-generator"
  | "key-generator"
  | "keyboard-tester"
  | "mime-lookup"
  | "mock-data"
  | "network-tools"
  | "number-tools"
  | "password-generator"
  | "placeholder-image"
  | "reference"
  | "regex-tester"
  | "regex-tools"
  | "slug-generator"
  | "social-image"
  | "sprite-sheet"
  | "sql-formatter"
  | "sql-tools"
  | "text-to-pdf"
  | "timestamp-converter"
  | "totp-generator"
  | "url-encoder"
  | "url-tools"
  | "user-agent"
  | "uuid-generator"
  | "whitespace-visualizer"
  | "xml-formatter"
  | "yaml-formatter";

export type ToolPreset = Record<string, string | number | boolean>;

export interface ToolMetadata<P extends ToolPreset = ToolPreset> {
  readonly id: string;
  readonly name: string;
  readonly description: string;
  readonly category: CategoryId;
  readonly alsoIn?: readonly CategoryId[];
  readonly icon: LucideIcon;
  readonly impl?: ToolImplId;
  readonly preset?: P;
  readonly accepts?: readonly Exclude<FileKind, "unknown">[];
  readonly action?: string;
  readonly hint?: string;
  readonly priority?: number;
  readonly multiPriority?: number;
  readonly featured?: boolean;
  readonly quick?: boolean;
  readonly multiple?: boolean;
  readonly visual?: string;
  readonly keywords: readonly string[];
  readonly related?: readonly string[];
}

export interface ToolEngineProps<P extends ToolPreset = ToolPreset> {
  tool: ToolMetadata<P>;
  preset?: P;
  initialFiles?: File[];
  initialText?: string;
}

export interface CategoryMetadata {
  readonly id: CategoryId;
  readonly name: string;
  readonly title: string;
  readonly description: string;
  readonly icon: LucideIcon;
  readonly color: string;
}

export interface ToolErrorDetail {
  title: string;
  reason: string;
  action: string;
  line?: number;
  column?: number;
}

export type ToolResult<T, M = Record<string, unknown>> =
  | { ok: true; data: T; meta?: M }
  | { ok: false; error: ToolErrorDetail };
```

### 3.2 Exact Category Definitions & Sidebar Insertion (`categories.ts`)

Exact 12 categories in `CATEGORIES` order (determining `01 / 12` .. `12 / 12` index display, so Developer renders `04 / 12 · Developer`):

1. `images`: `Images` / `"Image tools"` (`#4D6FFF`, `Image`)
2. `pdf`: `PDF` / `"PDF tools"` (`#FF6B5E`, `FileText`)
3. `data`: `Data` / `"Data tools"` (`#B8F34A`, `Database`)
4. `developer`: `Developer` / `"Developer tools"` (`#B8A7FF`, `Braces`) — `"Formatters, encoders, decoders, generators and references."`
5. `text`: `Text` / `"Text tools"` (`#FFD84D`, `Type`)
6. `design`: `Design` / `"Design tools"` (`#FF8FC7`, `Palette`)
   - *Sidebar / Strip Promo Item:* `CAREER_AFTER = "design"` inserts `Career` (`href="/career/"`, count `"1"`, inline `#7FD8FF`) immediately after `design` in UI navigation without altering `CATEGORIES.length === 12`.
7. `files`: `Files` / `"File tools"` (`#5CE1A3`, `FolderOpen`)
8. `utilities`: `Utilities` / `"Utilities"` (`#FF9F43`, `Calculator`)
9. `business`: `Business` / `"Business tools"` (`#D4A373`, `Briefcase`)
10. `social`: `Social` / `"Social media tools"` (`#FF5CA8`, `Megaphone`)
11. `security`: `Security` / `"Privacy & security"` (`#46D4E6`, `ShieldCheck`)
12. `media`: `Media` / `"Media tools"` (`#E35BFF`, `Film`)

### 3.3 Registry Graph, Sorting, and Search Algorithms

1. **`implOf(tool)`:** Returns `tool.impl ?? tool.id`. Used by `ToolHost` to look up the lazy loader in `IMPL_LOADERS` (`src/lib/registry/loaders.ts`) and pass `tool.preset` to the engine.
2. **`toolsInCategory(categoryId)`:** Returns `[...tools.filter(t => t.category === categoryId), ...tools.filter(t => t.category !== categoryId && t.alsoIn?.includes(categoryId))]`.
   - For `"developer"`: yields `91` primary tools first, followed by `43` cross-listed tools = **`134` tools**.
3. **`featuredInCategory(categoryId)`:** Returns `tools.filter(t => t.category === categoryId && t.featured)`.
   - For `"developer"`: `regex-tester`, `diff-checker`, `jwt-decoder` (`3` cards).
4. **`popularTools(categoryId)`:** Maps the curated `POPULAR` slug list and keeps those belonging to `categoryId` (`category === id || alsoIn?.includes(id)`), capped at `8` on the Category Hub after excluding Featured cards (`!featuredTools.includes(t)`).
   - For `"developer"` Hub Popular (`8`): `color-tools`, `json-formatter`, `uuid-generator`, `mock-data-generator`, `url-cleaner`, `timestamp-converter`, `base64`, `contrast-checker`.
5. **`relatedTools(tool, limit = 6)`:** Exact live ranking:
   1. Explicit `tool.related` slugs (valid, excluding self), in declared order.
   2. Sibling tools sharing the same `implOf(tool)`.
   3. Same-category tools scored by `2 * sharedNonAnyAccepts + Number(Boolean(t.featured)) + Number(POPULAR.includes(t.id))` descending.
   4. Sliced to `limit` (`6`).
6. **`toolsForKind(kind, { multiple })`:** Returns tools defining `action` whose `accepts` contains `kind` or `"any"`, optionally filtered to `multiple: true`, sorted by exact-kind match first (`accepts.includes(kind)`) and then `multiPriority ?? priority ?? 0` descending.
7. **`searchTools(query, tools)` (`src/lib/registry/search.ts`):** Exact production scoring formula:
   - Normalizes strings with `.toLowerCase().normalize("NFKD").replace(/[\u0300-\u036f]/g, "")`.
   - Splits `query` on whitespace; every token must match (`score > 0`) for the tool to qualify.
   - Per-token score precedence (first matching tier wins):
     - Exact `name === token`: `100`
     - Prefix `name.startsWith(token)`: `80`
     - Word-boundary `name.split(/[\s\-⇄/]+/).some(w => w.startsWith(token))`: `65`
     - Substring `name.includes(token)`: `50`
     - Exact keyword `k === token`: `45`
     - Prefix keyword `k.startsWith(token)`: `38`
     - Substring keyword `k.includes(token)`: `28`
     - Primary category name prefix `categoryName.startsWith(token)`: `22`
     - Accepted file label prefix `FILE_KIND_LABEL[kind].startsWith(token)`: `20`
     - Description substring `description.includes(token)`: `15`
     - Ordered subsequence match on `name` (when `token.length >= 2` and `contiguityRatio = token.length / (lastIdx - firstIdx + 1) > 0.5`): `10 * contiguityRatio`
   - Total score = `sum(tokenScores) + (tool.priority ?? 0) / 1000`, sorted descending.

---

## 4. Execution, Worker RPC, Storage & Offline Performance Layer

### 4.1 Code-Splitting & Bundle Budgets

- **Lazy Engine Map:** `IMPL_LOADERS: Record<ToolImplId, () => Promise<{ default: ComponentType<ToolEngineProps> }>>` loads each engine strictly on demand inside `<Suspense fallback={<ToolLoadingSpinner />} />` wrapped by `<ToolErrorBoundary />`.
- **Target Bundle Budgets:**
  - App shell + layout initial JS (`/` or `/developer/`): `<= 220 KB` gzipped (NOTE: production shipped `1.66 MB` from bundling all 24 locale dictionaries eagerly into one chunk; our clone loads English inline and lazy-loads non-English locale dictionaries only when active, cutting hub JS dramatically).
  - Individual lazy `impl` chunk median target: `<= 25 KB` raw (`<= 10 KB` gzipped); heavy workbench chunks (`json-studio`, `sql-formatter`, `yaml-formatter`) `<= 75 KB` raw.

### 4.2 Web Worker Offloading (`src/workers/createWorkerClient.ts`)

Matches UnitKit’s abortable RPC wrapper so pathological regexes, multi-megabyte JSON formatting/schema inference, large line diffs, SQL formatting, and SHA file hashing never freeze the main UI thread:

- **Worker Message Contract:**
  - Main → Worker: `{ type: "call", id: number, method: string, payload: unknown }` and `{ type: "cancel", id: number }`.
  - Worker → Main: `{ type: "progress", id: number, progress: number }` | `{ type: "result", id: number, value: unknown }` | `{ type: "error", id: number, error: { message: string; code: string; name: string } }`.
- **Resilience Guarantees:**
  - Lazy worker spawn on first `.call()`.
  - `AbortSignal` support (`signal.aborted` rejects `AbortError` immediately; `hardCancel: true` calls `worker.terminate()` immediately for synchronous CPU loops such as catastrophic regex backtracking!).
  - Configurable `timeoutMs` terminates worker and rejects `"The operation took too long and was stopped."` (`code: "timeout"`).
  - Automatic `error` / `messageerror` crash recovery clears pending promises and resets the singleton worker reference for the next call.
- **Offloaded Operations:** `regex-tester` (`regex.worker.ts`), `regex-tools` (`regex.worker.ts`), `diff-checker` (`diff.worker.ts`), `json-studio` / large `json-transform` payloads (`>= 100 KB` in `json.worker.ts`), `hash-generator` / `file-hash` streaming `File` slices (`hash.worker.ts`), `sql-formatter` (`sql.worker.ts`).

### 4.3 Client-Side State & Persistence (`IndexedDB` + `localStorage`)

1. **`IndexedDB` Database: `"everything-local"`, Version `3`**
   - Object stores:
     - `kv` (key-value store): stores `"preferences"` and tool drafts (`"html-playground-state"` and `"http-client-state"`)
     - `favorites`: `{ toolId: string; addedAt: number }` (`keyPath: "toolId"`)
     - `recents`: `{ toolId: string; usedAt: number; count: number }` (`keyPath: "toolId"`, sorted by `usedAt` desc, pruned to **max `12`** items)
     - `projects`: `{ id: string; toolId: string; updatedAt: number; data: unknown }` (reserved studio projects store)
     - `files`: `{ id: string; name: string; size: number; type: string; kind: FileKind; format: string; toolId: string; openedAt: number; thumb?: string; blob?: Blob }` (pruned to **max `24`** items; `blob` saved only if `preferences.keepFileCopies === true` and `file.size <= 25 * 1024 * 1024`)
     - `pdfSessions`, `pdfBlobs`: preserved object stores for future multi-category parity without schema version bumps.
   - **Preferences Shape (`kv["preferences"]`):**
     ```ts
     export interface UserPreferences {
       sidebarCollapsed: boolean; // default false
       rememberFiles: boolean;    // default true
       keepFileCopies: boolean;   // default false
       exportFormats: Record<string, string>; // default {}
     }
     ```
   - **Automatic Fallback:** If `indexedDB` is unavailable or blocked (strict private browsing), transparently falls back to an in-memory `Map` (`MemoryStore`) and fires optional storage-unavailable notice without crashing tools.
2. **`localStorage` Key: `"everything-theme"`**
   - Stores `"light"` or `"dark"`; **key is deleted** when set to `"system"`.
   - Applying theme sets `document.documentElement.dataset.theme`, `<meta name="theme-color">` (`"#f4f0e8"` light / `"#101010"` dark), and dispatches `window.dispatchEvent(new Event("everything-theme"))`.
   - Synchronous inline `<head>` bootstrap script prevents flash of unstyled theme (FOUC) on page load.
3. **In-Memory File Handoff (`src/lib/storage/handoff.ts`)**
   - `setHandoff(toolId, payload)` / `peekHandoff(toolId)` / `clearHandoff(toolId)` transfers dropped/recent files cleanly across client-side router transitions (`/` dropzone or `/recent/` → `/tools/[id]/`).
4. **File Magic-Byte Detection (`src/lib/file/detect.ts`)**
   - Reads the first `512` bytes of any `File` via `file.slice(0, 512).arrayBuffer()`:
     - Identifies binary magic signatures (`PNG`, `JPEG`, `GIF87a/89a`, `RIFF/WEBP`, `ftyp/avif|heic`, `BMP`, `TIFF LE/BE`, `ICO`, `%PDF-`, `TTF/OTF/WOFF/WOFF2`, `ZIP`, `ID3/MP3`, `RIFF/WAVE`, `fLaC`, `OggS`, `M4A/M4B`, `MP4/MOV`, `WebM`, `AVI`).
     - If binary control bytes ratio `< 2%` and zero `0x00` bytes, decodes UTF-8 and runs `classifyText(text, ext)` to detect `svg`, `json` (`json/geojson/jsonl` or `{`/`[` start), `csv`/`tsv` (delimiter consistency across first 6 lines for `,`, `\t`, `;`, `|`), `markdown`, `sql` (starts with `SELECT/INSERT/UPDATE/DELETE/CREATE/ALTER/WITH/DROP`), `yaml`, `html` (`<!doctype html`/`<html`), `xml`, or fallback `text`.

### 4.4 Offline PWA & Service Worker (`public/manifest.webmanifest` + `public/sw.js`)

- **`public/manifest.webmanifest`** (and **`public/manifest.json`**):
  ```json
  {
    "name": "UnitKit — the local toolbox",
    "short_name": "UnitKit",
    "description": "Tools for files, images, documents, data and code. Nothing leaves your device.",
    "start_url": "/",
    "scope": "/",
    "display": "standalone",
    "background_color": "#f4f0e8",
    "theme_color": "#f4f0e8",
    "icons": [
      { "src": "/favicon.svg", "sizes": "any", "type": "image/svg+xml", "purpose": "any" },
      { "src": "/icon-192.png", "sizes": "192x192", "type": "image/png", "purpose": "any" },
      { "src": "/icon-512.png", "sizes": "512x512", "type": "image/png", "purpose": "any" }
    ]
  }
  ```
- **`public/sw.js`:** Registered automatically by `AppShell` when `navigator.serviceWorker` exists (completing the live site’s registered-but-404 `/sw.js` gap):
  - `install`: Precaches `/`, `/developer/`, `/settings/`, `/favorites/`, `/recent/`, `/manifest.webmanifest`, `/icon.svg`, and triggers `skipWaiting()`.
  - `fetch`: Cache-first for immutable `/_next/static/*` bundles and icons; stale-while-revalidate for same-origin HTML routes so `/developer/` and previously loaded `/tools/<id>/` routes open reliably offline (`<http-client>` outbound requests are strictly excluded and pass straight through).

---

## 5. Workspace Archetypes (7 Reusable Templates Serving All 134 Tools)

Every one of the `51` tool engines composes `ToolShell` plus one of **6 layout templates** (giving **7 structural components** total with `ToolShell` itself) so no tool reimplements header chrome, mobile drawers, drop targets, status bars, or copy toolbars:

| Archetype Component | Structural Layout | Shared Toolbar / Controls | Mapped `impl` Engines (`51` Total) |
| :--- | :--- | :--- | :--- |
| **1. `ToolShell` (Universal Chrome)** | `flex h-dvh flex-col`: `56px` Header (`← Category`, Icon, `<h1>`, Favorite star, `Related` popover, Portal actions, `o Local` pill) + optional `hint` strip + fluid workspace + `28px` Status Footer (`Ready` / count / ms · `Runs in this browser · nothing uploaded`) | `ToolActions` React Portal, `useToolStatus`, `ToolErrorBoundary`, `Related` popover (`<= 6` tools) | All `51` engines (`134` tools) |
| **2. `DualPaneLayout` (Input ⇄ Output)** | Inside `ToolPage` (`wide`): Top control bar (mode/codec tabs, indent/delimiter/flag toggles, `Sample`, `Clear`, `Open file`) + `md:grid-cols-2 gap-4` paired monospace panes (line count, byte delta badge, inline `CopyButton`, `Download`) + optional swap direction (`⇄`) | Direction toggle, Sample preset loader, Dropzone overlay, UTF-8 byte & savings delta (`"385 → 308 bytes (−20%)"`), live reactive transform | `base64`, `url-encoder`, `html-entities`, `encoding-converter`, `json-transform`, `sql-formatter`, `yaml-formatter`, `xml-formatter`, `code-format`, `case-converter`, `slug-generator`, `regex-tools`, `diff-checker`, `sql-tools`, `whitespace-visualizer` (`15` engines / `58` tools) |
| **3. `ToolLayout` + `Rail` Canvas/Studio** | Desktop (`>=768px`): Optional `56px` left icon `Rail` (`RailButton`) + centered/scrollable canvas or preview stage + `288px` right `Options` inspector (`aside`). Mobile (`<768px`): `64px` bottom dock + `BottomSheet` drawer | Canvas/SVG live preview, zoom/theme/padding controls, PNG/JPG/WebP/SVG/ICO/ZIP exporters, `TotpQr` / `EyeDropper` | `code-to-image`, `color-tools`, `favicon-generator`, `sprite-sheet`, `placeholder-image`, `social-image`, `totp-generator`, `text-to-pdf` (`8` engines / `10` tools) |
| **4. `WorkbenchStudioLayout` (Multi-Pane Dev IDE)** | Split/tabbed full-height studio inside `ToolShell` with view switcher (`Raw`, `Tree`, `Table`, `Schema`, `YAML`, `CSV` or `Headers & body` / `Code`), persisted `kv` drafts, request/query bar, and scrollable response/tree inspector | Method/URL/Header table rows, cURL importer & 8-target code exporter, JSON collapsible virtualized tree & path breadcrumb, draft auto-save | `json-studio`, `http-client`, `url-tools`, `git-tools`, `mock-data`, `code-playground` (`6` engines / `27` tools) |
| **5. `InspectorValidatorLayout` (Diagnostics & Live Highlighter)** | Single-page structured workspace (`ToolPage`): Top input box/flag bar or file dropzone + color-coded inline highlight overlay / structured summary cards / hex byte-grid (`8`/`16`/`32` cols + offset search) | Capture group chips, HMAC/PEM signature verify badge (`HS256`/`RS256`/`ES256`/`EdDSA`), Web Crypto streaming hash matrix + verification compare, live keyboard `Key`/`Code` event log | `regex-tester`, `jwt-decoder`, `jwt-generator`, `hash-generator`, `hex-viewer`, `user-agent`, `browser-info`, `keyboard-tester` (`8` engines / `10` tools) |
| **6. `CalcLayout` (Inputs + Live Result Cards)** | Inside `ToolPage` (`wide`): `lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)]` — left `.card` parameter inputs (`NumField`, selects, sliders) + right `aria-live="polite"` stacked `ResultCard` tiles + optional below-fold preview/matrix (`clamp()` live sample, Unix live tick clock, chmod octal/symbolic/umask grid) | `NumField` (numeric validation `aria-invalid`, prefix/suffix), `ResultCard` (primary large tabular result + individual `CopyButton`), live explainer footer | `formula-calculator`, `clamp-generator`, `contrast-checker`, `timestamp-converter`, `network-tools`, `chmod-calculator`, `number-tools` (`7` engines / `15` tools) |
| **7. `GeneratorBuilderLayout` & `ReferenceDirectoryLayout`** | (a) Generator (`GeneratorBuilderLayout`): Batch count / strength / algorithm segmented controls + instant crypto-generated copyable batch list / dual PEM+OpenSSH+JWK key cards / cron human translation + next-N run schedule. (b) Reference (`ReferenceDirectoryLayout`): Sticky search filter + category filter chips + high-density filterable reference table/cards (`HTTP Status`, `HTTP Headers`, `Git Commands`, `ASCII Table`, `MIME Types`) | `Regenerate` button, bulk `Copy all` / `.txt` download, instant client-side filter & click-to-copy row values | `uuid-generator`, `password-generator`, `key-generator`, `cron-helper`, `http-status`, `mime-lookup`, `reference` (`7` engines / `14` tools) |

---

## 6. Routing, Static Generation, SEO & I18n Architecture

- **Static Route Generation:**
  - `src/app/developer/page.tsx`: Static hub rendering `<CategoryView categoryId="developer" />`.
  - `src/app/tools/[id]/page.tsx`: Exports `generateStaticParams()` mapping every `tool.id` in `allTools()`, plus per-tool `generateMetadata()` producing canonical URLs, `<title>`, `<meta name="description">`, and OpenGraph tags (`og:image: "/og.png"`).
- **SEO & Structured Data on `/developer/`:**
  - Canonical: `https://unitkit.site/developer/` (configurable via `siteConfig.baseUrl`)
  - `<link rel="icon" href="/favicon.svg" />`, `/favicon.ico`, `/apple-touch-icon.png`
  - JSON-LD `CollectionPage` + `BreadcrumbList` (`Home` → `Developer`)
- **I18n & RTL Extension Hook (`src/lib/i18n/locales.ts`):**
  - Registry models the exact `24` live locales (`en`, `zh`, `ja`, `es`, `fr`, `de`, `hi`, `pt`, `ru`, `te`, `ta`, `pl`, `nl`, `kn`, `vi`, `id`, `ur` [RTL], `bho`, `mai`, `ko`, `bn`, `tr`, `el`, `ar` [RTL]) plus `stripLocale(pathname)` so localized routing and lazy JSON locale packs can be enabled incrementally without bloating the initial English bundle.
