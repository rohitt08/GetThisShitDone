# Product Requirements Document (`prd.md`)

**Production Brand & Target:** `https://unitkit.site/developer/` (UnitKit Local Toolbox)  
**Cross-References:** [architecture.md](./architecture.md) · [rules.md](./rules.md) · [design.md](./design.md) · [tasks.md](./tasks.md) · [memory.md](./memory.md)

---

## 1. Product Vision & 1:1 Parity Baseline

### 1.1 Vision & Core Value Proposition
Build the **UnitKit** (`UnitKit.site`) web application (including its complete App Shell, global command palette, persistence, Home dropzone, Settings, Favorites, Recent, Privacy, and Contact routes, plus all **`134` linked developer tool routes** at `/tools/<id>/`):
- **Instant & Zero-Signup:** Every route renders immediately in the browser with zero onboarding walls, logins, cookies, or telemetry popups blocking work.
- **Privacy-First Zero-Upload Execution:** `133` of `134` tools execute 100% client-side via pure TypeScript algorithms, Web Workers, Web Crypto, Canvas 2D, and sandboxed iframes. The single intentionally networked tool (`http-client`) explicitly discloses that requests travel directly from the user’s browser via `fetch()` with no proxy or credentials attached.
- **Offline-Capable PWA:** Installable via `/manifest.webmanifest` (`/icon.svg`) and backed by a real `/sw.js` precache + runtime cache-first Service Worker so previously loaded tool routes keep working offline.
- **Rebrand-Ready Modular Foundation:** Structured behind a single declarative registry (`ToolMetadata` + `impl` + `preset`), tokenized CSS custom properties (`design.md`), and pure decoupled `/lib/tools/*` modules (`rules.md`) so customization, pipeline chaining, and rebranding happen cleanly after 1:1 parity QA passes.

### 1.2 Parity Scope (`134` Developer Hub Tools + `414` Remaining Platform Tools = `548` Total)
- **Developer Hub Total (`/developer/`):** `134` unique tools accessible directly on `https://unitkit.site/developer/` (`91` primary `category: "developer"` + `43` cross-listed via `alsoIn: ["developer"]` across `text` `13`, `design` `7`, `security` `7`, `data` `6`, `images` `5`, `utilities` `2`, `pdf` `1`, `files` `1`, and `social` `1`). Inside tool cards and active tool workspaces, each tool retains its primary `[data-cat]` tint token. See **Section 3 (`#001`–`#134`)**.
- **Developer Engine Architecture:** All `134` `/developer/` routes resolve to `/tools/<id>/` and mount one of **`51` specialized engine components (`impl`)** configured with optional `preset` objects.
- **Complete Site-Wide Parity Extension (Section 6):** Following user request to include 100% of remaining categories visible across the site navigation shell (`Images`, `PDF`, `Data`, `Text`, `Design`, `Career`, `Files`, `Utilities`, `Business`, `Social`, `Security`, `Media`), **Section 6 (`#135`–`#548`)** documents all remaining **`414` unique platform tools** plus `/career/`, powered across all `162` lazy-loaded engine entries in the platform registry (`548 / 548` total tools).

---

## 2. Complete Global Feature Matrix

| Feature Area | Exact Parity Requirements & Interactive Behavior |
| :--- | :--- |
| **Desktop & Tablet Sidebar (`>= 768px`)** | Persistent `248px` left rail (`--paper-2`), collapsible via icon toggle (`PanelLeftClose`/`PanelLeftOpen`) to `64px` icon rail (`kv["preferences"].sidebarCollapsed`). Houses `UNITKIT` `Wordmark`, `"Search everything"` button with `<Kbd combo="mod+k" />`, Primary Nav (`Home /`, `Recent /recent/`, `Favorites /favorites/` with count badge & up to `5` starred shortcuts), `Tools` list (`12` categories + `Career 1` injected after `Design 45`), expandable per-category featured quick-links + `"All {N} →"`, and pinned footer (`Buy me a coffee`, `Contact`, `Privacy`, `Settings`, `© 2026 UnitKit · UnitKit.site`). |
| **Mobile Shell (`< 768px`)** | `MobileTopBar` (`56px`, Wordmark, `o Local` StatusPill, `LanguagePicker`, Coffee button, Mail button) on non-tool pages; horizontally scrollable `MobileCategoryStrip` above hub hero; `MobileBottomNav` (`64px` + safe area) with 5 tabs (`Home`, `Browse` opening 2-col category `BottomSheet`, centered yellow `Search` square opening Command Palette, `Recent`, `Settings`). Tool routes hide `MobileTopBar`/`MobileBottomNav` and use `ToolShell` header back-arrow instead. |
| **Global Command Palette (`Cmd+K` / `Ctrl+K`)** | Native `<dialog>.showModal()` (`720px` max width). Opens anywhere (`allowInInputs: true`). Empty query shows grouped lists: `Favorites` (with Star header), `Recent` (up to 5), `Recent files` (up to 4), `Categories` (`12` items), all remaining `Tools`, and `Navigation` (`Home`, `Recent`, `Favorites`, `Settings`, `Privacy Center`, `Keyboard shortcuts`). Non-empty query filters using exact `searchTools()` token weights (`100` exact name → `10*subseq + priority/1000`). Supports `ArrowDown`/`ArrowUp`/`Enter`/`Ctrl+Home`/`Ctrl+End`/`Esc`. Active item highlights in `--yellow` (`#f6dc84`). |
| **Keyboard Shortcuts Modal (`Shift+?`)** | Opens `<dialog>` (`560px` max width) listing global shortcuts: `⌘K` / `Ctrl+K` (Command palette), `Shift+?` (Shortcuts help), `/` (Focus hub search), `⌘O` / `Ctrl+O` (Open file on Home/Dropzone), `Esc` (Close dialog/sheet), plus workspace hints. |
| **Developer Hub (`/developer/`)** | Desktop breadcrumb (`← Home \| 04 / 12 · Developer` + right `StatusPill`), soft-lavender Hero banner (`04 Category`, `80px` desktop / `48px` mobile H1 `"Developer tools"`, subtitle, dark pill `134 tools`, `.local-note` `"Everything runs locally"`, faded `{}` glyph), `Featured` 3-col (`1.3fr 1fr 1fr`) preview art cards (`regex-tester`, `diff-checker`, `jwt-decoder`), `Popular` 8-card compact grid (`color-tools`, `json-formatter`, `uuid-generator`, `mock-data-generator`, `url-cleaner`, `timestamp-converter`, `base64`, `contrast-checker`), `All Developer tools` filter bar (`#cat-search` focused by `/`, Sort chips: `Recommended` / `Popular` / `Recently used` / `A–Z`, top-6 `Works with` accept chips: `Text 33`, `JSON 17`, `HTML 5`, `Image 5`, `SQL 3`, `CSV 2`), responsive `1/2/3/4`-column grid of all `134` tools, empty-search state, and `Other categories` footer chip list. |
| **Tool Workspace Shell (`ToolShell`)** | Header (`56px`): Mobile category back link, `ToolIcon` (`40×40`), clickable category breadcrumb, active `<h1>`, `Favorite` star toggle (live synced to IndexedDB), `Related` popover (`<= 6` smart-ranked tools), `ToolActions` right-aligned action portal, and `StatusPill` (`o Local` -> `"Processing locally"` popover). Optional dismissible `hint` banner, React `ErrorBoundary`, `<Suspense>` loading fallback, and desktop `28px` status footer (`Ready` / dynamic metrics dot + `"Runs in this browser · nothing uploaded"`). |
| **Dropzone & Magic-Byte Auto-Detection** | Universal file drop, click picker, `Cmd/Ctrl+O`, and `Cmd/Ctrl+V` image/text paste on `/` and inside file-accepting tools (`base64`, `hash-generator`, `file-hash`, `hex-viewer`, `json-studio`, `sql-tools`, `favicon-generator`, `sprite-sheet`, `text-to-pdf`, `diff-checker`, `encoding-converter`). Reads first `512` bytes to sniff binary headers (`PNG`, `JPEG`, `GIF`, `WebP`, `AVIF`, `HEIC`, `BMP`, `TIFF`, `ICO`, `PDF`, `TTF/OTF/WOFF/WOFF2`, `ZIP`, `MP3/WAV/FLAC/Ogg/M4A`, `MP4/WebM/AVI`) or classify UTF-8 text (`svg`, `json`, `csv`, `markdown`, `sql`, `yaml`, `html`, `xml`, `text`), recommending matching tools immediately and handing files cleanly to `/tools/<id>/` via `setHandoff`. |
| **Local Persistence (`everything-local` IDB v3)** | Stores `favorites`, `recents` (tools sorted by `usedAt`, max `12`, tracks `count`), `files` (recent opened files max `24`; optional `blob` copy stored ONLY if `keepFileCopies: true` and size `<= 25 MB`), `kv["preferences"]` (`sidebarCollapsed`, `rememberFiles`, `keepFileCopies`, `exportFormats`), and tool draft keys (`html-playground`, `http-client`). Graceful `MemoryStore` fallback if IDB fails. |
| **Theme Switcher (`/settings/`)** | Selectable `LIGHT`, `DARK`, or `SYSTEM` cards persisted under `localStorage["everything-theme"]` (`"light"` / `"dark"`, removed on `"system"`), immediately toggling `document.documentElement.dataset.theme`, `<meta name="theme-color">`, and `"everything-theme"` event. Includes storage usage summary and one-click `Clear recent files`, `Clear recent tools`, `Clear favorites`, and `Clear all local data` with `ConfirmDialog`. |
| **Dedicated Utility Pages** | `/` (Home universal dropzone & category cards), `/favorites/` (starred grid + empty state), `/recent/` (Recent files + Recent tools + reopen handoff), `/settings/`, `/privacy/` (zero-upload technical verification + CSP/Worker/IDB explanation + HTTP Client exception note), `/contact/` (feedback/bug channels). |
| **Language Picker (`LanguagePicker`)** | Mobile header `文A EN v` menu supporting `24` locales (`en`, `zh`, `ja`, `es`, `fr`, `de`, `hi`, `pt`, `ru`, `te`, `ta`, `pl`, `nl`, `kn`, `vi`, `id`, `ur` RTL, `bho`, `mai`, `ko`, `bn`, `tr`, `el`, `ar` RTL) with clean prefix stripping (`stripLocale`) and lazy locale bundle extension hook. |

---

## 3. Exhaustive Developer Tool Catalog (All `134` Tools — Zero Omissions)

All `134` developer tools on `/developer/` are documented below across `10` functional sub-categories (`17 + 9 + 16 + 18 + 11 + 12 + 18 + 10 + 14 + 9 = 134`). Numbers `#001`–`#134` correspond verbatim to the audited registry order (`verified_134_tools_lines.txt`).

---

### Sub-Category 3.1: JSON, YAML, XML & Data Formatting (`17` tools)

1. **`#098` · JSON Studio** — `/tools/json-studio/` | Cat: `data` (`alsoIn: ["developer"]`) | `impl: "json-studio"` (`preset: null`) | Accepts: `["json"]` | Action: `"Open in JSON Studio"` | `featured: true` (Data)
   - **Inputs:** Pasted JSON text or dropped/opened `.json` / `.geojson` / `.jsonl` file (up to multi-MB in Worker).
   - **Processing:** Parses JSON with line/column syntax error pinpointing; switches cleanly across `Raw` (beautify/minify), `Tree` (collapsible recursive node explorer with path copy & value search), `Table` (tabular array-of-objects grid with CSV preview), `Schema` (JSON Schema Draft 2020-12 inference), `YAML`, and `CSV` views. Handles JSON Lines (`ndjson`/`jsonl`) when toggled.
   - **Options / Toggles:** View tabs (`Raw`, `Tree`, `Table`, `Schema`, `YAML`, `CSV`), Indent (`2 spaces`, `4 spaces`, `Tab`), `Sort keys alphabetically`, `JSON Lines (one value per line)`, `Open file`, `Sample`, `Clear`, `Copy`, `Download`.
   - **Outputs & Edge Cases:** Formatted/converted output or interactive tree/table; exact `ErrorNotice` / line-column highlight on invalid trailing commas, quotes, or truncated input; large payloads offloaded to `json.worker.ts`.

2. **`#099` · JSON Formatter** — `/tools/json-formatter/` | Cat: `data` (`alsoIn: ["developer"]`) | `impl: "json-studio"` (`preset: { view: "raw" }`) | Accepts: `["json"]` | Action: `"Format"` | Popular Hub card
   - **Inputs:** Raw JSON string or `.json` file.
   - **Processing & Edge Cases:** Defaults directly to `Raw` beautify mode inside `json-studio`; recalculates byte savings/delta and line count; preserves big numbers as displayed cleanly by `JSON.parse` / catches malformed tokens with exact character offsets.
   - **Options / Toggles:** Same studio toolbar preset to `Raw` (`2 spaces`, `4 spaces`, `Tab`, `Minify`, `Sort keys alphabetically`, `JSON Lines`).
   - **Outputs:** Indented or minified JSON with `Copy`, `Download .json`, and byte count status.

3. **`#100` · JSON Validator** — `/tools/json-validator/` | Cat: `data` (`alsoIn: ["developer"]`) | `impl: "json-studio"` (`preset: { view: "raw" }`) | Accepts: `["json"]` | Action: `"Validate"`
   - **Inputs:** JSON text or file.
   - **Processing & Edge Cases:** Strictly validates RFC 8259 JSON syntax (plus JSON Lines mode), surfacing exact line & column of syntax defects (unquoted keys, single quotes, trailing commas, unescaped control chars) and reporting top-level type & depth on valid input.
   - **Options / Toggles:** `JSON Lines` toggle, `Sort keys`, `Indent`, `Sample`, `Clear`.
   - **Outputs:** Green valid badge + structure metrics in `StatusFooter`, or error banner with line/column jump pointer.

4. **`#101` · JSON Viewer** — `/tools/json-viewer/` | Cat: `data` (`alsoIn: ["developer"]`) | `impl: "json-studio"` (`preset: { view: "tree" }`) | Accepts: `["json"]`
   - **Inputs:** Nested JSON object/array or `.json` file.
   - **Processing & Edge Cases:** Opens `json-studio` preset to interactive `Tree` view; expands/collapses branches, displays element counts on arrays/objects, color-codes types (`--syn-key`, `--syn-string`, `--syn-number`, `--syn-keyword`), and handles deep nesting cleanly.
   - **Options / Toggles:** `Expand all` / `Collapse all`, filter/search path, click-to-copy JSONPath or node value.
   - **Outputs:** Interactive collapsible DOM tree with copyable subtree JSON.

5. **`#102` · JSON Schema Generator** — `/tools/json-schema/` | Cat: `data` (`alsoIn: ["developer"]`) | `impl: "json-studio"` (`preset: { view: "schema" }`) | Accepts: `["json"]`
   - **Inputs:** Sample JSON object or array of heterogeneous objects.
   - **Processing & Edge Cases:** Infers `$schema` (Draft 2020-12), `type`, `properties`, `required`, nested `items`, nullable unions (`["string", "null"]`), and string formats (`date-time`, `email`, `uri`, `uuid`) from observed values; handles empty arrays safely.
   - **Options / Toggles:** View switcher (`Schema`, `Raw`, `Tree`, `Table`, `YAML`, `CSV`), indent spacing.
   - **Outputs:** Complete JSON Schema document with `Copy` and `Download schema.json`.

6. **`#038` · JSON Minifier** — `/tools/json-minifier/` | Cat: `developer` (`alsoIn: ["data"]`) | `impl: "json-transform"` (`preset: { op: "minify" }`) | Accepts: `["json"]` | Related: `json-formatter`, `json-validator`, `json-studio`
   - **Inputs:** Formatted JSON text or `.json` file.
   - **Processing & Edge Cases:** Strips all unnecessary whitespace and line breaks while preserving strings verbatim; computes exact UTF-8 byte reduction percentage in status bar (`before → after bytes (−X%)`). Errors cleanly on invalid JSON.
   - **Options / Toggles:** Operation selector preset to `Minify` (switchable across all 8 `json-transform` ops), `Open file`, `Clear`, `Copy`, `Download`.
   - **Outputs:** Single-line minified JSON string.

7. **`#039` · JSON Sort Keys** — `/tools/json-sort-keys/` | Cat: `developer` (`alsoIn: ["data"]`) | `impl: "json-transform"` (`preset: { op: "sort" }`) | Accepts: `["json"]` | Related: `json-formatter`, `json-validator`, `json-studio`
   - **Inputs:** JSON object or array containing nested objects.
   - **Processing & Edge Cases:** Recursively sorts object keys lexicographically at every nesting depth while preserving array element order and primitive types.
   - **Options / Toggles:** Operation `Sort keys`, Indent (`2` / `4`), `Open file`, `Clear`, `Copy`, `Download`.
   - **Outputs:** Canonically key-sorted formatted JSON for deterministic diffs and signatures.

8. **`#040` · JSON Flatten** — `/tools/json-flatten/` | Cat: `developer` (`alsoIn: ["data"]`) | `impl: "json-transform"` (`preset: { op: "flatten" }`) | Accepts: `["json"]` | Related: `json-formatter`, `json-validator`, `json-studio`
   - **Inputs:** Nested JSON object/array structure.
   - **Processing & Edge Cases:** Walks nested objects/arrays to produce a single-level key-value object using chosen delimiter (`.` / `_` / `/`), e.g. `user.address.city` or `items.0.id`; preserves empty `{}` / `[]` leaf nodes cleanly.
   - **Options / Toggles:** Operation `Flatten`, Separator (`a.b`, `a_b`, `a/b`), Indent (`2` / `4`), `Copy`, `Download`.
   - **Outputs:** Flattened 1-level JSON map.

9. **`#041` · JSON Unflatten** — `/tools/json-unflatten/` | Cat: `developer` (`alsoIn: ["data"]`) | `impl: "json-transform"` (`preset: { op: "unflatten" }`) | Accepts: `["json"]` | Related: `json-formatter`, `json-validator`, `json-studio`
   - **Inputs:** Flat JSON object with separated path keys (`"a.b.0": 1`).
   - **Processing & Edge Cases:** Reconstructs nested objects and numeric index arrays safely (preventing prototype-pollution keys `__proto__`, `constructor`, `prototype`).
   - **Options / Toggles:** Operation `Unflatten`, Separator (`a.b`, `a_b`, `a/b`), Indent (`2` / `4`).
   - **Outputs:** Rehydrated nested JSON structure.

10. **`#042` · JSON Escape** — `/tools/json-escape/` | Cat: `developer` (`alsoIn: ["data"]`) | `impl: "json-transform"` (`preset: { op: "escape" }`) | Accepts: `["json"]` | Related: `json-formatter`, `json-validator`, `json-studio`
    - **Inputs:** Plain text, HTML, SQL, or multiline snippet.
    - **Processing & Edge Cases:** Escapes backslashes, double quotes, tabs, newlines (`\n`), carriage returns (`\r`), and control characters via `JSON.stringify(input)` into a valid JSON string literal.
    - **Options / Toggles:** Operation `Escape as string`, `Open file`, `Clear`, `Copy`, `Download`.
    - **Outputs:** Escaped JSON string literal ready for embedding in payloads/configs.

11. **`#043` · JSON Unescape** — `/tools/json-unescape/` | Cat: `developer` (`alsoIn: ["data"]`) | `impl: "json-transform"` (`preset: { op: "unescape" }`) | Accepts: `["json"]` | Related: `json-formatter`, `json-validator`, `json-studio`
    - **Inputs:** Escaped JSON string literal (with or without outer quotes).
    - **Processing & Edge Cases:** Parses wrapped `"..."` strings via `JSON.parse` or automatically wraps bare escaped content cleanly (`\"`, `\\n`, `\u0041`) to decode back to readable multiline text.
    - **Options / Toggles:** Operation `Unescape string`, `Open file`, `Clear`, `Copy`, `Download`.
    - **Outputs:** Unescaped raw text string.

12. **`#044` · JSONPath Tester** — `/tools/json-path/` | Cat: `developer` (`alsoIn: ["data"]`) | `impl: "json-transform"` (`preset: { op: "path" }`) | Accepts: `["json"]` | Related: `json-formatter`, `json-validator`, `json-studio`
    - **Inputs:** JSON document + JSONPath expression (e.g., `$.store.book[*].title`, `$.items[?(@.price < 10)]`, `..author`, `[0,2]`, slices `[0:3]`).
    - **Processing & Edge Cases:** Evaluates dot notation, bracket notation, wildcards `*`, recursive descent `..`, array slices/unions, and predicate filter expressions (`==`, `!=`, `<`, `<=`, `>`, `>=`, regex/existence); reports invalid path syntax and zero-match empty arrays cleanly.
    - **Options / Toggles:** Operation `JSONPath query`, Path input field, Indent (`2` / `4`).
    - **Outputs:** Matching values formatted as JSON + match count in status footer.

13. **`#045` · JSON to TypeScript** — `/tools/json-to-typescript/` | Cat: `developer` (`alsoIn: ["data"]`) | `impl: "json-transform"` (`preset: { op: "typescript" }`) | Accepts: `["json"]` | Related: `json-formatter`, `json-validator`, `json-studio`
    - **Inputs:** Sample JSON object or array of objects.
    - **Processing & Edge Cases:** Traverses keys and values recursively to emit named PascalCase `export interface` declarations, array unions (`(string | number)[]`), optional properties (`?:`) when keys are absent across array elements, and quoted keys for non-identifier property names (`"first-name": string`).
    - **Options / Toggles:** Operation `To TypeScript`, Indent (`2` / `4`), `Copy`, `Download .ts`.
    - **Outputs:** Strict TypeScript interface definitions.

14. **`#017` · YAML Formatter** — `/tools/yaml-formatter/` | Cat: `developer` (`alsoIn: []`) | `impl: "yaml-formatter"` (`preset: null`) | Accepts: `["yaml"]` | Action: `"Format YAML"`
    - **Inputs:** YAML text or `.yaml` / `.yml` file (Docker Compose, GitHub Actions, Kubernetes manifests).
    - **Processing & Edge Cases:** Parses YAML via `js-yaml`, validates duplicate/syntax issues with line/mark context, normalizes indentation and optional key sorting, and re-emits canonical YAML. Preserves types cleanly.
    - **Options / Toggles:** Mode (`Format YAML`, `YAML → JSON`, `JSON → YAML`), Indent (`2`, `4`), `Sort keys` checkbox, `Open file`, `Clear`, `Copy`, `Download`.
    - **Outputs:** Validated, formatted YAML output.

15. **`#018` · YAML ⇄ JSON** — `/tools/yaml-json/` | Cat: `developer` (`alsoIn: ["data"]`) | `impl: "yaml-formatter"` (`preset: { mode: "to-json" }`) | Accepts: `["yaml", "json"]` | Action: `"Convert YAML ⇄ JSON"`
    - **Inputs:** YAML or JSON document / file.
    - **Processing & Edge Cases:** Converts bidirectional `YAML → JSON` (via `js-yaml.load` -> `JSON.stringify`) or `JSON → YAML` (via `JSON.parse` -> `js-yaml.dump`); warns gracefully if YAML contains JSON-incompatible features like custom tags or NaN/Infinity.
    - **Options / Toggles:** Mode (`YAML → JSON`, `JSON → YAML`, `Format YAML`), Indent (`2`, `4`), `Sort keys` toggle.
    - **Outputs:** Converted JSON or YAML with `Copy` and `.json`/`.yaml` `Download`.

16. **`#019` · XML Formatter** — `/tools/xml-formatter/` | Cat: `developer` (`alsoIn: []`) | `impl: "xml-formatter"` (`preset: null`) | Accepts: `["xml"]` | Action: `"Format XML"`
    - **Inputs:** XML markup or `.xml` / `.rss` / `.svg` / `.plist` file.
    - **Processing & Edge Cases:** Validates well-formedness via `DOMParser("application/xml")` (checking `<parsererror>`) and formats/minifies XML elements, attributes, declarations `<?xml ...?>`, CDATA sections, and comments with exact chosen indentation without corrupting text nodes.
    - **Options / Toggles:** Mode (`Format`, `Minify`, `Validate`), Indent (`2`, `4`, `Tab`), `Open file`, `Clear`, `Copy`, `Download .xml`.
    - **Outputs:** Pretty-printed or minified XML document + validation status.

17. **`#020` · XML Validator** — `/tools/xml-validator/` | Cat: `developer` (`alsoIn: []`) | `impl: "xml-formatter"` (`preset: { mode: "validate" }`) | Accepts: `["xml"]`
    - **Inputs:** XML string or `.xml` file.
    - **Processing & Edge Cases:** Opens `xml-formatter` preset to `Validate`; parses XML tree via `DOMParser`, detects unclosed tags, mismatched closing tags, duplicate attributes, or unescaped `&`, and reports exact `<parsererror>` diagnostics or `"Valid XML"` with node/element summary.
    - **Options / Toggles:** Mode selector (`Validate`, `Format`, `Minify`), `Open file`, `Clear`.
    - **Outputs:** Validation result card/status + element metrics.

---

### Sub-Category 3.2: SQL & Mock Test Data (`9` tools)

18. **`#015` · SQL Formatter** — `/tools/sql-formatter/` | Cat: `developer` (`alsoIn: []`) | `impl: "sql-formatter"` (`preset: null`) | Accepts: `["sql"]` | Action: `"Format SQL"`
    - **Inputs:** SQL query/DDL or `.sql` file.
    - **Processing & Edge Cases:** Formats SQL asynchronously via `sql-formatter` (offloaded to `sql.worker.ts`) across `13` exact dialects (`sql`, `postgresql`, `mysql`, `mariadb`, `sqlite`, `transactsql`, `plsql`, `bigquery`, `snowflake`, `redshift`, `spark`, `duckdb`, `trino`). Handles syntax errors cleanly without crashing.
    - **Options / Toggles:** Dialect select (13 options), Keyword case (`UPPER`, `lower`, `Preserve`), Indent width + `Indent with tabs` toggle, `Dense operators (a=b)` toggle, `Open file`, `Sample`, `Clear`, `Copy`, `Download .sql`.
    - **Outputs:** Formatted SQL in dual-pane layout with byte/line stats.

19. **`#016` · SQL Minifier** — `/tools/sql-minifier/` | Cat: `developer` (`alsoIn: []`) | `impl: "sql-formatter"` (`preset: { mode: "minify" }`) | Accepts: `["sql"]`
    - **Inputs:** Multiline/commented SQL query or `.sql` file.
    - **Processing & Edge Cases:** Preserves single/double-quoted string literals, backtick/bracketed identifiers, and `--` / `/* */` comment stripping safely while collapsing superfluous whitespace onto a single line.
    - **Options / Toggles:** Dialect selector, Beautify vs. Minify mode switcher, `Open file`, `Clear`, `Copy`, `Download .sql`.
    - **Outputs:** Single-line compact SQL string + byte reduction percentage.

20. **`#067` · CSV to SQL INSERT** — `/tools/csv-to-sql/` | Cat: `developer` (`alsoIn: ["data"]`) | `impl: "sql-tools"` (`preset: { mode: "insert", from: "csv" }`) | Accepts: `["csv"]` | Action: `"Make SQL INSERTs"`
    - **Inputs:** Headered CSV/TSV text or `.csv` file.
    - **Processing & Edge Cases:** Parses RFC 4180 quoted CSV fields, auto-detects column types (`INT`, `FLOAT`, `BOOLEAN`, `TEXT`) for optional `CREATE TABLE`, escapes single quotes (`''`), converts empty fields to `NULL` when toggled, and batches multi-row `INSERT INTO table (...) VALUES (...);` statements per `Rows per INSERT` setting.
    - **Options / Toggles:** Dialect (`PostgreSQL`, `MySQL / MariaDB`, `SQLite`, `SQL Server`), Input (`CSV`, `JSON`), `Table` name input, `Rows per INSERT`, `CREATE TABLE` toggle, `Empty → NULL` toggle.
    - **Outputs:** Valid SQL DDL/INSERT script with `Copy` and `Download .sql`.

21. **`#068` · JSON to SQL INSERT** — `/tools/json-to-sql/` | Cat: `developer` (`alsoIn: ["data"]`) | `impl: "sql-tools"` (`preset: { mode: "insert", from: "json" }`) | Accepts: `["json"]`
    - **Inputs:** JSON array of objects (or single object promoted to 1 row) / `.json` file.
    - **Processing & Edge Cases:** Collects union of keys across array items, stringifies nested objects/arrays cleanly if present, and emits batched `INSERT` (+ optional `CREATE TABLE`) statements for the chosen SQL dialect (`"` vs `` ` `` vs `[]` identifier quoting).
    - **Options / Toggles:** Dialect (`PostgreSQL`, `MySQL / MariaDB`, `SQLite`, `SQL Server`), `Table`, `Rows per INSERT`, `CREATE TABLE`, `Empty → NULL`.
    - **Outputs:** Dialect-quoted SQL INSERT statements.

22. **`#069` · SQL INSERT Generator** — `/tools/sql-insert-generator/` | Cat: `developer` (`alsoIn: []`) | `impl: "sql-tools"` (`preset: { mode: "insert" }`) | Accepts: `[]`
    - **Inputs:** CSV or JSON tabular data (`Input: CSV | JSON`).
    - **Processing & Edge Cases:** Identical batch SQL generator engine preset to `insert` mode; validates non-empty table name and valid JSON/CSV structure before emitting SQL.
    - **Options / Toggles:** Dialect (`PostgreSQL`, `MySQL / MariaDB`, `SQLite`, `SQL Server`), `Input` toggle (`CSV`, `JSON`), `Table`, `Rows per INSERT`, `CREATE TABLE`, `Empty → NULL`.
    - **Outputs:** Batch SQL script (`Copy` / `Download .sql`).

23. **`#070` · SQL IN Clause Generator** — `/tools/sql-in-clause/` | Cat: `developer` (`alsoIn: []`) | `impl: "sql-tools"` (`preset: { mode: "in" }`) | Accepts: `[]`
    - **Inputs:** Newline-, comma-, tab-, or semicolon-separated list of IDs or strings.
    - **Processing & Edge Cases:** Splits input values, trims whitespace, optionally deduplicates entries (`Remove duplicates`), detects numeric vs. string literals (`Quotes: Auto | 'Always' | Never`), escapes single quotes safely, and chunks huge lists cleanly into `column IN (...)` (plus multi-chunk `OR` awareness if needed).
    - **Options / Toggles:** `Column` name, `Quotes` (`Auto`, `'Always'`, `Never`), `Remove duplicates` toggle.
    - **Outputs:** Ready-to-paste `IN (...)` predicate clause + item count in status footer.

24. **`#071` · Mock Data Generator** — `/tools/mock-data-generator/` | Cat: `developer` (`alsoIn: ["data"]`) | `impl: "mock-data"` (`preset: null`) | Accepts: `[]` | Popular Hub card | Related: `json-to-typescript`, `csv-to-sql`, `uuid-generator`
    - **Inputs:** Interactive schema field builder (add/remove/reorder columns) + `Rows` count (e.g. `1`–`1000+`).
    - **Processing & Edge Cases:** Generates deterministic/crypto-seeded synthetic records locally across `32` exact field generators (`Sequential ID`, `UUID`, `First name`, `Last name`, `Full name`, `Email (example.com)`, `Username`, `Phone (555)`, `Company`, `Job title`, `Street address`, `City`, `Country`, `Postal code`, `Latitude`, `Longitude`, `Integer (range)`, `Decimal (range)`, `Price`, `Boolean`, `Date`, `ISO date-time`, `Unix timestamp`, `Word`, `Sentence`, `Paragraph`, `Hex color`, `URL (example.com)`, `IPv4 (documentation range)`, `Status`, `One of…`, `Constant`). Exports cleanly to CSV (RFC-quoted), JSON, SQL `INSERT`, or TypeScript array.
    - **Options / Toggles:** Schema field rows (field name + generator type + range/enum params), `Rows` count, `Export` format (`JSON`, `CSV`, `SQL`, `TS`), `Regenerate`, `Copy`, `Download`.
    - **Outputs:** Formatted mock dataset in selected export syntax.

25. **`#072` · Mock JSON Generator** — `/tools/mock-json/` | Cat: `developer` (`alsoIn: []`) | `impl: "mock-data"` (`preset: { format: "json" }`) | Accepts: `[]`
    - **Inputs:** Configurable column schema + row count (`mock-data` preset to `format: "json"`).
    - **Processing & Edge Cases:** Emits typed JSON array (integers/decimals/booleans unquoted, timestamps ISO 8601) preserving empty schema validation.
    - **Options / Toggles:** All 32 field generators, row count, format tabs (`JSON` active).
    - **Outputs:** Pretty-printed `.json` payload (`Copy` / `Download`).

26. **`#073` · Mock CSV Generator** — `/tools/mock-csv/` | Cat: `developer` (`alsoIn: ["data"]`) | `impl: "mock-data"` (`preset: { format: "csv" }`) | Accepts: `[]`
    - **Inputs:** Configurable column schema + row count (`mock-data` preset to `format: "csv"`).
    - **Processing & Edge Cases:** Generates header row + CSV rows with proper comma/quote escaping (`""`) whenever generated text (`Street address`, `Sentence`) contains delimiters.
    - **Options / Toggles:** Schema builder, row count, format tabs (`CSV` active).
    - **Outputs:** Downloadable `.csv` dataset.

---

### Sub-Category 3.3: Regex, Diff, Code Formatters & Live Playgrounds (`16` tools)

27. **`#001` · Regex Tester** — `/tools/regex-tester/` | Cat: `developer` (`alsoIn: []`) | `impl: "regex-tester"` (`preset: null`) | Accepts: `["text"]` | `featured: true`
    - **Inputs:** Pattern input (`/pattern/flags`), 6 clickable flag pills (`g`, `i`, `m`, `s`, `u`, `d`), multiline test string (`Sample` default preloaded: emails/dates/URL), optional Replacement template (`$1`, `$<name>`), or dropped `.txt` file.
    - **Processing & Edge Cases:** Runs JavaScript `RegExp` execution inside `regex.worker.ts` with zero-length match advance guards (preventing infinite loops on `^`/`\b`/`*`) AND `timeoutMs` + `hardCancel` worker termination protecting against ReDoS catastrophic backtracking! Colors alternating match spans and named/numbered capture groups inline.
    - **Options / Toggles:** Flags (`g`, `i`, `m`, `s`, `u`, `d`), `Replace` toggle, inline `Pattern library` chips, `Cheatsheet` drawer/accordion, `Open file`, `Sample`, `Clear`.
    - **Outputs:** Live highlighted match overlay + structured Match list with indices & capture groups + optional Replacement Result pane + match count & execution time in ms (`"2 matches · 2.7 ms"`).

28. **`#002` · Regex Patterns** — `/tools/regex-library/` | Cat: `developer` (`alsoIn: []`) | `impl: "regex-tester"` (`preset: { library: true }`) | Accepts: `[]`
    - **Inputs:** Search/selection across curated regex pattern catalog + customizable test string.
    - **Processing & Edge Cases:** Opens `regex-tester` with the `Pattern library` open (`Email address`, `URL`, `Phone (international)`, `ISO date (YYYY-MM-DD)`, `UUID`, `Hex color`, `IPv4`, `Slug`, `JWT`, `SemVer`, `HTML tag`); clicking any pattern loads its regex + matching sample test text immediately into the worker tester.
    - **Options / Toggles:** Pattern library browser/filter + full `regex-tester` flags & replace controls.
    - **Outputs:** Click-to-test & copyable regex pattern + live matches.

29. **`#081` · Regex Escape** — `/tools/regex-escape/` | Cat: `developer` (`alsoIn: []`) | `impl: "regex-tools"` (`preset: { mode: "escape" }`) | Accepts: `[]`
    - **Inputs:** Literal text containing metacharacters (`.*+?^${}()|[]/\`).
    - **Processing & Edge Cases:** Escapes regex metacharacters cleanly either for raw regex syntax (`Pattern`) or wrapped JS literal/constructor (`new RegExp("...")`) modes.
    - **Options / Toggles:** Output mode (`Pattern` | `new RegExp(…)`), `Open file`, `Clear`, `Copy`, `Download`.
    - **Outputs:** Escaped regex-safe string.

30. **`#082` · Regex Splitter** — `/tools/regex-splitter/` | Cat: `developer` (`alsoIn: []`) | `impl: "regex-tools"` (`preset: { mode: "split" }`) | Accepts: `[]`
    - **Inputs:** Source text + delimiter regex `Pattern` + `Flags`.
    - **Processing & Edge Cases:** Splits input via worker-protected `RegExp` (respecting capturing groups or omitting empty strings when `Drop empty parts` is active, deduplicating via `Unique only`).
    - **Options / Toggles:** Pattern input, Flags (`g`/`i`/`m`), `Unique only`, `Drop empty parts`, `Copy`, `Download`.
    - **Outputs:** Line-by-line or delimited list of split segments + segment count.

31. **`#083` · Regex Match Extractor** — `/tools/regex-match-extractor/` | Cat: `developer` (`alsoIn: []`) | `impl: "regex-tools"` (`preset: { mode: "extract" }`) | Accepts: `[]` | Related: `regex-tester`, `regex-library`, `regex-splitter`
    - **Inputs:** Log/text payload + `Pattern` + `Flags`.
    - **Processing & Edge Cases:** Runs global match extraction inside `regex.worker.ts`; extracts whole match (`Group 0`) or specific numbered/named capture group (`Group 1..5`), with optional deduplication (`Unique only`) and blank filtering (`Drop empty parts`).
    - **Options / Toggles:** `Pattern`, `Flags`, `Capture` group selector (`Whole match`, `Group 1`..`Group 5`), `Unique only`, `Drop empty parts`, `Open file`, `Clear`, `Copy`, `Download`.
    - **Outputs:** Extracted newline list of matches/captures + count.

32. **`#003` · Diff Checker** — `/tools/diff-checker/` | Cat: `developer` (`alsoIn: []`) | `impl: "diff-checker"` (`preset: null`) | Accepts: `["text", "json", "markdown", "sql", "csv"]` | Action: `"Compare"` | `featured: true`
    - **Inputs:** `Original` and `Modified` text editors (each accepting paste or dropped file) with preloaded diff sample.
    - **Processing & Edge Cases:** Computes diffs off-thread via `diff.worker.ts` using `diff` library; supports `Text / code` line/word diff and `JSON (semantic)` mode (normalizing key order before diffing); supports `Ignore whitespace` and `Ignore case` toggles.
    - **Options / Toggles:** Mode (`Text / code`, `JSON (semantic)`), Layout (`Side by side`, `Unified`), `Ignore whitespace`, `Ignore case`, `Swap panes`, `Sample`, `Clear`.
    - **Outputs:** Synchronized red (`−`) / green (`+`) added/removed line viewer + added/removed line counts in status bar + downloadable `.diff` patch.

33. **`#103` · JSON Diff** — `/tools/json-diff/` | Cat: `data` (`alsoIn: ["developer"]`) | `impl: "diff-checker"` (`preset: { mode: "json" }`) | Accepts: `["json"]`
    - **Inputs:** Two JSON payloads or dropped `.json` files.
    - **Processing & Edge Cases:** Opens `diff-checker` preset to `JSON (semantic)` mode; parses both documents, canonically sorts object keys at every depth while maintaining array order, and diffs formatted JSON so pure key-reordering produces `"No differences"`, whereas missing/changed types report accurate syntax errors on invalid JSON.
    - **Options / Toggles:** `Side by side` / `Unified`, `Ignore case`, `Swap panes`, `Copy patch`.
    - **Outputs:** Semantic JSON structural diff.

34. **`#074` · HTML Formatter** — `/tools/html-formatter/` | Cat: `developer` (`alsoIn: []`) | `impl: "code-format"` (`preset: { lang: "html", op: "format" }`) | Accepts: `["html"]` | Action: `"Format HTML"`
    - **Inputs:** Raw/minified HTML string or `.html` file.
    - **Processing & Edge Cases:** Tokenizes tags, comments, doctype, void tags (`<img>`, `<br>`, `<meta>`, `<link>`, `<input>`, `<hr>`), and preserves raw whitespace inside `<pre>`, `<code>`, `<script>`, and `<style>` blocks cleanly without adding spurious line breaks.
    - **Options / Toggles:** Language (`HTML` | `CSS`), Operation (`Beautify` | `Minify`), Indent (`2`, `4`, `Tab`), `Open file`, `Clear`, `Copy`, `Download .html`.
    - **Outputs:** Consistently indented HTML markup.

35. **`#075` · HTML Minifier** — `/tools/html-minifier/` | Cat: `developer` (`alsoIn: []`) | `impl: "code-format"` (`preset: { lang: "html", op: "minify" }`) | Accepts: `["html"]`
    - **Inputs:** Formatted/commented HTML or `.html` file.
    - **Processing & Edge Cases:** Strips HTML comments (`<!-- ... -->` except conditional/special comments if preserved) and collapses inter-tag & redundant whitespace while safely protecting `<pre>`, `<textarea>`, `<script>`, and `<style>` blocks.
    - **Options / Toggles:** `HTML`/`CSS`, `Beautify`/`Minify`, `Copy`, `Download`, byte reduction percentage.
    - **Outputs:** Compact HTML payload.

36. **`#076` · CSS Formatter** — `/tools/css-formatter/` | Cat: `developer` (`alsoIn: ["design"]`) | `impl: "code-format"` (`preset: { lang: "css", op: "format" }`) | Accepts: `[]`
    - **Inputs:** Minified or messy CSS stylesheet.
    - **Processing & Edge Cases:** Formats selectors, nested `@media` / `@supports` / `@layer` blocks, CSS variables, `data:` URLs, strings, and `/* comments */` cleanly without breaking colons inside strings/URLs.
    - **Options / Toggles:** Language (`CSS`), Operation (`Beautify` | `Minify`), Indent (`2`, `4`, `Tab`), `Copy`, `Download .css`.
    - **Outputs:** Indented, readable CSS stylesheet.

37. **`#077` · CSS Minifier** — `/tools/css-minifier/` | Cat: `developer` (`alsoIn: []`) | `impl: "code-format"` (`preset: { lang: "css", op: "minify" }`) | Accepts: `[]`
    - **Inputs:** CSS stylesheet.
    - **Processing & Edge Cases:** Strips `/* ... */` comments, collapses whitespace, removes trailing semicolons before `}`, while strictly preserving quoted strings, `calc(...)` spacing around `+` / `-`, and `url(...)` tokens.
    - **Options / Toggles:** Language (`CSS`), Operation (`Minify`), byte savings status metric.
    - **Outputs:** Minified CSS bundle.

38. **`#078` · HTML / CSS / JS Playground** — `/tools/html-playground/` | Cat: `developer` (`alsoIn: []`) | `impl: "code-playground"` (`preset: { focus: "html" }`) | Accepts: `[]`
    - **Inputs:** 3 code tabs (`HTML`, `CSS`, `JavaScript`), preloaded with an interactive starter snippet and auto-saved as JSON draft in IDB `kv`.
    - **Processing & Edge Cases:** Assembles HTML document + `<style>` + runtime `console` hook + `<script>` into a strictly isolated `<iframe sandbox="allow-scripts">` (NO `allow-same-origin`!) communicating `console.log`/`warn`/`error`/`uncaught` via `window.postMessage`. CSP blocks parent origin access cleanly.
    - **Options / Toggles:** Editor focus (`HTML`, `CSS`, `JavaScript`), `Auto-run` toggle + manual `Run` button, Console panel (`Clear console`), `Reset` draft, `Export HTML`.
    - **Outputs:** Live sandboxed browser render + color-coded console drawer.

39. **`#079` · CSS Playground** — `/tools/css-playground/` | Cat: `developer` (`alsoIn: ["design"]`) | `impl: "code-playground"` (`preset: { focus: "css" }`) | Accepts: `[]`
    - **Inputs:** Focused directly on the `CSS` editor tab with paired HTML markup + optional JS inside `code-playground`.
    - **Processing & Edge Cases:** Live-reloads CSS inside `<iframe sandbox="allow-scripts">` without losing HTML structure; reports invalid JS console errors safely if present.
    - **Options / Toggles:** `HTML`/`CSS`/`JavaScript` switcher, `Auto-run`, `Run`, `Reset`, `Download HTML`.
    - **Outputs:** Real-time rendered preview pane.

40. **`#080` · JavaScript Playground** — `/tools/javascript-playground/` | Cat: `developer` (`alsoIn: []`) | `impl: "code-playground"` (`preset: { focus: "js" }`) | Accepts: `[]`
    - **Inputs:** Focused directly on the `JavaScript` tab inside `code-playground`.
    - **Processing & Edge Cases:** Executes arbitrary JS inside `<iframe sandbox="allow-scripts">`, captures synchronous & async `console.log`, `warn`, `error`, `table`-like/serialized objects, return values, and runtime stack errors cleanly with zero access to host cookies/IndexedDB/localStorage.
    - **Options / Toggles:** `Auto-run`, `Run`, `Clear console`, `Reset`.
    - **Outputs:** Isolated console output trace + DOM preview.

41. **`#110` · Whitespace Visualizer** — `/tools/whitespace-visualizer/` | Cat: `text` (`alsoIn: ["developer"]`) | `impl: "whitespace-visualizer"` (`preset: null`) | Accepts: `["text"]`
    - **Inputs:** Any text or pasted code snippet (containing spaces, tabs, CRLF/LF, NBSP `\u00A0`, zero-width spaces `\u200B`/`\uFEFF`, smart spaces).
    - **Processing & Edge Cases:** Scans string per code point, counting normal spaces, `\t`, `\r\n` vs `\n`, non-breaking spaces, zero-width / bidi invisible chars; swaps glyphs (`·`, `→`, `↵`, `[NBSP]`, `[ZWSP]`) cleanly and provides one-click cleanup actions (normalize spaces / strip zero-width chars).
    - **Options / Toggles:** `Show spaces & tabs` toggle, `Open file`, `Clear`, `Copy`.
    - **Outputs:** Highlighted `Revealed` whitespace view + per-character invisibles summary badge list.

42. **`#109` · Slug Generator** — `/tools/slug-generator/` | Cat: `text` (`alsoIn: ["developer"]`) | `impl: "slug-generator"` (`preset: null`) | Accepts: `["text"]`
    - **Inputs:** Titles, headings, or multiline batch of titles + `.txt` file drop.
    - **Processing & Edge Cases:** Applies `NFKD` Unicode normalization + diacritic stripping (`é → e`), transliterates special punctuation/symbols, replaces separators cleanly (`-` / `_` / `.`), collapses repeated separators, trims edge separators, applies optional stop-word removal (`a, an, the, of, in, on, for, to, and, or, ...`), enforces optional `Max length` on word boundary where possible, and supports per-line batch slugifying.
    - **Options / Toggles:** `Separator` (`hyphen -`, `underscore _`, `dot .`), `Max length`, `Lowercase` toggle, `Drop stop words (a, the, of…)` toggle, `Open file`, `Clear`, `Copy`, `Download`.
    - **Outputs:** Clean URL-safe slug(s).

---

### Sub-Category 3.4: Encoders, Decoders & Byte Representations (`18` tools)

43. **`#005` · Base64 Encoder** — `/tools/base64/` | Cat: `developer` (`alsoIn: ["security"]`) | `impl: "base64"` (`preset: { dir: "encode" }`) | Accepts: `["any"]` | Action: `"Encode as Base64"` | Popular Hub card
    - **Inputs:** Text tab (UTF-8 string) OR File tab (any dropped/opened binary or text file).
    - **Processing & Edge Cases:** Encodes full UTF-8 bytes cleanly using `TextEncoder` (avoiding broken Latin-1 `btoa()` crashes on emojis/non-ASCII!), or `Uint8Array` chunk conversion for large files; formats either raw Base64, RFC 4648 URL-safe Base64 (`base64url` `-`/`_` without `=`), or full `data:<mime>;base64,...` Data URI.
    - **Options / Toggles:** Mode (`Encode` | `Decode`), Input tab (`Text` | `File`), Output format (`Base64` | `Data URL`), `URL-safe (base64url)` toggle, `Copy`, `Download`.
    - **Outputs:** Valid Base64 or Data URI payload + encoded byte length.

44. **`#006` · Base64 Decoder** — `/tools/base64-decode/` | Cat: `developer` (`alsoIn: []`) | `impl: "base64"` (`preset: { dir: "decode" }`) | Accepts: `["text"]`
    - **Inputs:** Raw Base64, `base64url` (with missing `=`), whitespace-wrapped MIME Base64, or `data:*;base64,...` Data URL.
    - **Processing & Edge Cases:** Strips whitespace/Data URI prefix, normalizes URL-safe `-`/`_` + `=` padding, validates Base64 alphabet safely, decodes binary `Uint8Array` — displays readable UTF-8 text when valid OR binary magic-byte download (`Download decoded file` with auto-guessed extension via `sniffSignature`, plus inline `<img>` preview if decoded bytes are PNG/JPEG/WebP/GIF/SVG!).
    - **Options / Toggles:** `Decode` mode, `Copy text`, `Download file`.
    - **Outputs:** Decoded UTF-8 text and/or binary image preview + downloadable Blob.

45. **`#096` · Image to Base64** — `/tools/image-to-base64/` | Cat: `images` (`alsoIn: ["developer"]`) | `impl: "base64"` (`preset: { tab: "file" }`) | Accepts: `["image"]`
    - **Inputs:** Dragged/dropped or opened image file (`PNG`, `JPG`, `WebP`, `SVG`, `GIF`, `ICO`, `AVIF`) inside `File` tab.
    - **Processing & Edge Cases:** Reads exact bytes of dropped image file, constructs `data:<mime>;base64,<payload>`, renders thumbnail preview + dimensions + exact HTML `<img>` and CSS `url(...)` snippets cleanly.
    - **Options / Toggles:** Format (`Data URL` | `Base64` | `Base64URL`), one-click copy (`Copy Data URL`, `Copy <img> tag`, `Copy CSS url()`).
    - **Outputs:** Data URI string, CSS/HTML snippet options, and inline image preview.

46. **`#007` · URL Encoder** — `/tools/url-encoder/` | Cat: `developer` (`alsoIn: []`) | `impl: "url-encoder"` (`preset: { dir: "encode" }`) | Accepts: `["text"]`
    - **Inputs:** Raw string, query value, or complete URL.
    - **Processing & Edge Cases:** Supports 3 exact encoding modes: `Component` (`encodeURIComponent` — encodes reserved URI delimiters for query/path segments + RFC 3986 `! ' ( ) *`), `Full URL` (`encodeURI` — keeps `:/?#&=` intact), and `Form (+)` (`application/x-www-form-urlencoded` mapping spaces to `+`). Handles multi-byte UTF-8 emojis safely.
    - **Options / Toggles:** Direction (`Encode` | `Decode`), Scope (`Component`, `Full URL`, `Form (+)`), `Open file`, `Clear`, `Copy`, `Download`.
    - **Outputs:** Percent-encoded output string.

47. **`#008` · URL Decoder** — `/tools/url-decoder/` | Cat: `developer` (`alsoIn: []`) | `impl: "url-encoder"` (`preset: { dir: "decode" }`) | Accepts: `["text"]`
    - **Inputs:** Percent-encoded URI/component or form-urlencoded string.
    - **Processing & Edge Cases:** Decodes safely via `decodeURIComponent` / `decodeURI` (plus optional `Treat + as space` toggle), catches malformed `%` escape sequences (`URIError`) with clean contextual `ErrorNotice` instead of crashing, and lists decoded query parameter pairs if `?a=1&b=2` detected.
    - **Options / Toggles:** Direction (`Decode` | `Encode`), Scope, `Treat + as space` toggle, `Copy`, `Download`.
    - **Outputs:** Decoded text + optional query parameter table.

48. **`#009` · HTML Encoder** — `/tools/html-entities/` | Cat: `developer` (`alsoIn: []`) | `impl: "html-entities"` (`preset: { dir: "encode" }`) | Accepts: `["text", "html"]`
    - **Inputs:** Text or HTML snippet containing `&`, `<`, `>`, `"`, `'`, or non-ASCII Unicode.
    - **Processing & Edge Cases:** Encodes `& → &amp;`, `< → &lt;`, `> → &gt;`, optionally escapes `" → &quot;` and `' → &#39;` / `&#x27;` (`Escape quotes`), and optionally converts non-ASCII code points `> 127` to hexadecimal numeric character references `&#x...;` (`Encode non-ASCII as &#x…;`). Handle astral surrogate pairs by full code point cleanly (`codePointAt`).
    - **Options / Toggles:** Mode (`Encode` | `Decode`), `Escape quotes` toggle, `Encode non-ASCII as &#x…;` toggle, `Copy`, `Download`.
    - **Outputs:** Entity-escaped text.

49. **`#010` · HTML Decoder** — `/tools/html-decode/` | Cat: `developer` (`alsoIn: []`) | `impl: "html-entities"` (`preset: { dir: "decode" }`) | Accepts: `["text", "html"]`
    - **Inputs:** Entity-encoded text (`&amp;`, `&lt;`, `&copy;`, `&#39;`, `&#x1F680;`).
    - **Processing & Edge Cases:** Decodes named HTML5 entities (`&nbsp;`, `&mdash;`, `&copy;`, `&amp;`, `&lt;`, `&gt;`), decimal (`&#39;`), and hexadecimal (`&#x27;`) entities safely via an inert `<textarea>` / entity lookup table without ever executing embedded `<script>` or inline HTML DOM elements!
    - **Options / Toggles:** Mode (`Decode` | `Encode`), `Copy`, `Download`.
    - **Outputs:** Unescaped plain Unicode text.

50. **`#027` · Hex Encoder** — `/tools/hex-encoder/` | Cat: `developer` (`alsoIn: []`) | `impl: "encoding-converter"` (`preset: { codec: "hex", dir: "encode" }`) | Accepts: `["text"]`
    - **Inputs:** Text input.
    - **Processing & Edge Cases:** Converts input via UTF-8 `TextEncoder` into `2`-char hexadecimal octets (`00`–`ff` / `00`–`FF` when `Uppercase` active), separated by chosen `Separator`.
    - **Options / Toggles:** Format (`Hex`), Direction (`Text → Hex` / `Hex → Text`), Separator (`Space`, `None`, `Comma`, `Line`), `Uppercase` toggle.
    - **Outputs:** Delimited hexadecimal byte sequence.

51. **`#028` · Hex Decoder** — `/tools/hex-decoder/` | Cat: `developer` (`alsoIn: []`) | `impl: "encoding-converter"` (`preset: { codec: "hex", dir: "decode" }`) | Accepts: `["text"]`
    - **Inputs:** Space-, comma-, newline-, `\x`-, or `0x`-prefixed hexadecimal bytes.
    - **Processing & Edge Cases:** Strips common prefixes (`0x`, `\x`) and delimiters cleanly, validates even nibble count & `[0-9a-fA-F]`, and decodes bytes via `TextDecoder("utf-8", { fatal: true })` (reporting malformed hex or invalid UTF-8 byte sequences safely).
    - **Options / Toggles:** Direction (`Hex → Text`), Separator, `Uppercase`.
    - **Outputs:** Decoded UTF-8 string.

52. **`#029` · Text ⇄ Binary** — `/tools/binary-converter/` | Cat: `developer` (`alsoIn: []`) | `impl: "encoding-converter"` (`preset: { codec: "binary", dir: "encode" }`) | Accepts: `["text"]`
    - **Inputs:** UTF-8 text or 8-bit binary strings (`01001000 01101001`).
    - **Processing & Edge Cases:** Bidirectional UTF-8 bytes ⇄ zero-padded 8-bit binary representation; rejects non-`[01]` bits or non-8-bit unaligned chunks gracefully on decode.
    - **Options / Toggles:** Direction (`Text → Binary` | `Binary → Text`), Separator (`Space`, `None`, `Comma`, `Line`).
    - **Outputs:** 8-bit binary or UTF-8 text.

53. **`#030` · Text ⇄ ASCII Codes** — `/tools/ascii-converter/` | Cat: `developer` (`alsoIn: []`) | `impl: "encoding-converter"` (`preset: { codec: "decimal", dir: "encode" }`) | Accepts: `["text"]`
    - **Inputs:** Characters or decimal byte array (`72 101 108 108 111`).
    - **Processing & Edge Cases:** Encodes characters/UTF-8 bytes into decimal `0`–`255` integers and decodes delimiter-separated decimals (`0`–`255` validated) back to UTF-8 text.
    - **Options / Toggles:** Direction (`Encode` | `Decode`), Separator (`Space`, `Comma`, `Line`).
    - **Outputs:** Decimal byte list or text.

54. **`#031` · Text ⇄ Octal** — `/tools/octal-converter/` | Cat: `developer` (`alsoIn: []`) | `impl: "encoding-converter"` (`preset: { codec: "octal", dir: "encode" }`) | Accepts: `["text"]`
    - **Inputs:** Characters or 3-digit base-8 octal bytes (`000`–`377`).
    - **Processing & Edge Cases:** Converts UTF-8 octets to 3-digit base-8 bytes and decodes validated `[0-7]` octal tokens `<= 377` back to UTF-8 text.
    - **Options / Toggles:** Direction, Separator (`Space`, `None`, `Comma`, `Line`).
    - **Outputs:** Octal values or decoded text.

55. **`#032` · Unicode Escape Converter** — `/tools/unicode-converter/` | Cat: `developer` (`alsoIn: []`) | `impl: "encoding-converter"` (`preset: { codec: "unicode-escape", dir: "encode" }`) | Accepts: `["text"]`
    - **Inputs:** Text (including ASCII, accented chars, CJK, and astral emojis 🚀) or JS/JSON `\uXXXX` / `\u{1F680}` escape strings.
    - **Processing & Edge Cases:** Escapes non-ASCII code units as UTF-16 `\uXXXX` (or ES6 `\u{...}`), and decodes both UTF-16 surrogate pairs and `\u{...}` sequences cleanly back to Unicode characters.
    - **Options / Toggles:** Direction (`Encode` | `Decode`), `Uppercase` hex toggle.
    - **Outputs:** Escaped literal string or decoded Unicode text.

56. **`#033` · Text ⇄ Unicode Code Points** — `/tools/code-point-converter/` | Cat: `developer` (`alsoIn: []`) | `impl: "encoding-converter"` (`preset: { codec: "codepoints", dir: "encode" }`) | Accepts: `["text"]`
    - **Inputs:** Text or `U+0041 U+1F680` list.
    - **Processing & Edge Cases:** Iterates Unicode scalar code points (`[...str]`, NOT UTF-16 `.length` splitting!) outputting `U+XXXX` (minimum 4 hex digits) and parses `U+...` / `0x...` hex code points back to Unicode characters (`<= 0x10FFFF` validated).
    - **Options / Toggles:** Direction (`Encode` | `Decode`), Separator (`Space`, `Comma`, `Line`), `Uppercase` toggle.
    - **Outputs:** `U+...` code-point list or text.

57. **`#034` · Base32 Encode / Decode** — `/tools/base32-encoder/` | Cat: `developer` (`alsoIn: []`) | `impl: "encoding-converter"` (`preset: { codec: "base32", dir: "encode" }`) | Accepts: `["text"]`
    - **Inputs:** UTF-8 text or RFC 4648 Base32 secret (`JBSWY3DPEHPK3PXP`).
    - **Processing & Edge Cases:** Implements exact RFC 4648 5-bit Base32 alphabet (`A–Z`, `2–7`, optional `=` padding) for encoding and case-insensitive padded/unpadded decoding (handling TOTP secrets smoothly).
    - **Options / Toggles:** Direction (`Encode` | `Decode`), `Uppercase` toggle.
    - **Outputs:** RFC 4648 Base32 or UTF-8 string.

58. **`#035` · ROT13** — `/tools/rot13/` | Cat: `developer` (`alsoIn: []`) | `impl: "encoding-converter"` (`preset: { codec: "rot13", dir: "encode" }`) | Accepts: `["text"]`
    - **Inputs:** Plain or ROT13-obfuscated ASCII text.
    - **Processing & Edge Cases:** Rotates `A–Z` and `a–z` by `13` positions (involution: applying twice restores exact original), preserving numbers, punctuation, whitespace, and non-Latin UTF-8 characters untouched.
    - **Options / Toggles:** Codec switcher, `Copy`, `Download`.
    - **Outputs:** ROT13-transformed text.

59. **`#036` · Morse Code Translator** — `/tools/morse-code/` | Cat: `developer` (`alsoIn: []`) | `impl: "encoding-converter"` (`preset: { codec: "morse", dir: "encode" }`) | Accepts: `["text"]`
    - **Inputs:** Text (`A–Z`, `0–9`, standard punctuation `. , ? ! - / @ ( )`) OR dot/dash Morse (`.... . .-.. .-.. --- / .-- --- .-. .-.. -..`).
    - **Processing & Edge Cases:** Encodes characters to `.` and `-` separated by spaces and `/` for word breaks; decodes Morse tokens gracefully (highlighting unrecognized code tokens without throwing).
    - **Options / Toggles:** Direction (`Text → Morse` | `Morse → Text`).
    - **Outputs:** Morse code sequence or translated text.

60. **`#037` · Unicode Character Inspector** — `/tools/unicode-inspector/` | Cat: `developer` (`alsoIn: ["text"]`) | `impl: "encoding-converter"` (`preset: { mode: "inspect" }`) | Accepts: `["text"]`
    - **Inputs:** Any string (including combining marks, zero-width spaces, directional overrides, emojis).
    - **Processing & Edge Cases:** Splits string cleanly by Unicode code points, listing each character’s glyph (or visible symbol/badge for control/invisible chars), `U+XXXX` code point, UTF-8 byte sequence (`Hex`), UTF-16 code units, decimal code point, and category classification (`ASCII`, `Whitespace`, `Invisible / Control`, `Emoji`, `Combining`, `Letter/Symbol`).
    - **Options / Toggles:** Input box, Sample invisible-char test, per-row click-to-copy glyph/`U+` code.
    - **Outputs:** Scrollable inspector breakdown table + total UTF-16 length / code point / UTF-8 byte count metrics.

---

### Sub-Category 3.5: Case Transformation (`11` tools, `case-converter`)

All `11` tools mount the shared `case-converter` engine (`impl: "case-converter"`) with a smart word-tokenizer (`tokenizeWords`) splitting on camel/Pascal boundaries (`myURLParser` -> `["my", "URL", "Parser"]`), underscores, hyphens, slashes, dots, whitespace, and numbers, handling single-line & multi-line batch inputs, and rendering all `14` formats simultaneously with the target preset pinned/primary:

61. **`#105` · camelCase** — `/tools/camel-case/` | Cat: `text` (`alsoIn: ["developer"]`) | `preset: { case: "camel" }` | Accepts: `["text"]`
    - **Behavior:** Lowercases first word, capitalizes subsequent words (`myVariableName`), converts multiline lines independently; highlights primary `camelCase` output + shows live cards for all `13` sibling cases (`lowercase`, `UPPERCASE`, `Title Case`, `Sentence case`, `PascalCase`, `snake_case`, `SCREAMING_SNAKE`, `kebab-case`, `Train-Case`, `dot.case`, `path/case`, `aLtErNaTiNg`, `iNVERSE`).

62. **`#106` · PascalCase** — `/tools/pascal-case/` | Cat: `text` (`alsoIn: ["developer"]`) | `preset: { case: "pascal" }` | Accepts: `["text"]`
    - **Behavior:** Capitalizes every word with no delimiter (`MyComponentName`); preserves multiline conversion and instant all-case cards.

63. **`#107` · snake_case** — `/tools/snake-case/` | Cat: `text` (`alsoIn: ["developer"]`) | `preset: { case: "snake" }` | Accepts: `["text"]`
    - **Behavior:** Joins lowercase tokens with `_` (`my_variable_name`).

64. **`#108` · kebab-case** — `/tools/kebab-case/` | Cat: `text` (`alsoIn: ["developer"]`) | `preset: { case: "kebab" }` | Accepts: `["text"]`
    - **Behavior:** Joins lowercase tokens with `-` (`my-css-class`).

65. **`#111` · CONSTANT_CASE** — `/tools/constant-case/` | Cat: `text` (`alsoIn: ["developer"]`) | `preset: { case: "screamingSnake" }` | Accepts: `["text"]`
    - **Behavior:** Joins uppercase tokens with `_` (`MY_CONSTANT_KEY` / `SCREAMING_SNAKE`).

66. **`#112` · dot.case** — `/tools/dot-case/` | Cat: `text` (`alsoIn: ["developer"]`) | `preset: { case: "dot" }` | Accepts: `["text"]`
    - **Behavior:** Joins lowercase tokens with `.` (`my.config.key`).

67. **`#113` · path/case** — `/tools/path-case/` | Cat: `text` (`alsoIn: ["developer"]`) | `preset: { case: "path" }` | Accepts: `["text"]`
    - **Behavior:** Joins lowercase tokens with `/` (`src/components/button`).

68. **`#114` · lowercase** — `/tools/lowercase/` | Cat: `text` (`alsoIn: ["developer"]`) | `preset: { case: "lower" }` | Accepts: `["text"]`
    - **Behavior:** Locale-aware full lowercase transformation (`hello world`).

69. **`#115` · UPPERCASE** — `/tools/uppercase/` | Cat: `text` (`alsoIn: ["developer"]`) | `preset: { case: "upper" }` | Accepts: `["text"]`
    - **Behavior:** Locale-aware full uppercase transformation (`HELLO WORLD`).

70. **`#116` · Title Case** — `/tools/title-case/` | Cat: `text` (`alsoIn: ["developer"]`) | `preset: { case: "title" }` | Accepts: `["text"]`
    - **Behavior:** Capitalizes words following English title rules (keeping minor articles/conjunctions/prepositions like `a`, `an`, `the`, `and`, `of`, `in`, `to` lowercase unless first or last word).

71. **`#117` · Sentence case** — `/tools/sentence-case/` | Cat: `text` (`alsoIn: ["developer"]`) | `preset: { case: "sentence" }` | Accepts: `["text"]`
    - **Behavior:** Capitalizes first character after sentence boundaries (`.`, `!`, `?`, newlines) and lowercases remaining characters cleanly.

---

### Sub-Category 3.6: Cryptography, Auth, Tokens, Keys & Identifiers (`12` tools)

72. **`#004` · JWT Decoder** — `/tools/jwt-decoder/` | Cat: `developer` (`alsoIn: ["security"]`) | `impl: "jwt-decoder"` (`preset: null`) | Accepts: `[]` | `featured: true`
    - **Inputs:** Compact 3-part JWS JWT (`header.payload.signature`, also stripping leading `Bearer ` automatically if pasted); optional HMAC secret input (`HS256`/`HS384`/`HS512`) or PEM/JWK public key verify input.
    - **Processing & Edge Cases:** Base64URL-decodes Header & Payload UTF-8 JSON without uploading; color-codes token sections (coral Header, blue Payload, mint Signature); translates standard numeric claims (`iat`, `exp`, `nbf`) into readable ISO/relative countdown timestamps (`Expired ... ago` / `Expires in ...`); verifies HMAC signature via `crypto.subtle` locally when secret is provided (displaying explicit notice `"Decoding does not verify the signature."` otherwise).
    - **Options / Toggles:** `Sample`, `Clear`, `Copy Header`, `Copy Payload`, HMAC `Secret` verification field + `UTF-8` / `Base64` secret encoding awareness.
    - **Outputs:** Pretty Header JSON + Claims JSON + Human Claim Table + Verification Badge (`Valid signature` / `Invalid signature` / `Unverified`).

73. **`#084` · JWT Generator / Signer** — `/tools/jwt-generator/` | Cat: `developer` (`alsoIn: ["security"]`) | `impl: "jwt-generator"` (`preset: null`) | Accepts: `[]` | Related: `jwt-decoder`, `key-pair-generator`
    - **Inputs:** `Algorithm` (`HS256`, `HS384`, `HS512`, `RS256`, `PS256`, `ES256`, `EdDSA`), editable `Header` JSON, editable `Payload` JSON (with quick `iat` / `exp` helpers), and `Secret` (for HMAC) or `Private key (PKCS#8 PEM)` / instant ephemeral keypair generator button.
    - **Processing & Edge Cases:** Signs JWT via native `crypto.subtle.sign` cleanly inside browser (`Ed25519`/`ECDSA P-256`/`RSA-PSS`/`RSASSA-PKCS1-v1_5`/`HMAC`); validates JSON syntax and key algorithm matching with descriptive PEM parsing errors.
    - **Options / Toggles:** Algorithm picker, quick claim insert (`+1h exp`, `now iat`), key generator helper, `Copy JWT`.
    - **Outputs:** Signed 3-segment color-coded compact JWT string.

74. **`#011` · Hash Generator** — `/tools/hash-generator/` | Cat: `developer` (`alsoIn: ["security"]`) | `impl: "hash-generator"` (`preset: null`) | Accepts: `["any"]` | Action: `"Compute hash"`
    - **Inputs:** `Text` tab (UTF-8 input) or `Files` tab (dropped/opened files of any size); optional `Secret key` when `HMAC` mode enabled.
    - **Processing & Edge Cases:** Uses `crypto.subtle.digest` / `crypto.subtle.sign("HMAC", ...)` (and `hash.worker.ts` for files) to compute **`SHA-256`, `SHA-384`, `SHA-512`, and `SHA-1`** digests simultaneously; includes `"Paste an expected hash to verify"` comparison field returning exact case-insensitive Match / Mismatch badge. Handles 0-byte empty string and multi-hundred-MB files cleanly.
    - **Options / Toggles:** Input tab (`Text` | `Files`), Output format (`Hex` | `Base64`), `Uppercase` toggle, `HMAC` toggle (`Secret key`), Verification input, per-row `Copy`.
    - **Outputs:** 4 concurrent cryptographic digest rows + live verification indicator.

75. **`#129` · File Hash / Checksum** — `/tools/file-hash/` | Cat: `security` (`alsoIn: ["files", "developer"]`) | `impl: "hash-generator"` (`preset: { tab: "file" }`) | Accepts: `["any"]` | Action: `"Checksum"`
    - **Inputs:** Any dropped/selected local file(s) (`hash-generator` preset to `Files` tab) + optional expected checksum paste.
    - **Processing & Edge Cases:** Streams local file buffer into Web Crypto inside `hash.worker.ts` (emitting progress if large) to produce `SHA-256`, `SHA-384`, `SHA-512`, `SHA-1` checksums and compares case-insensitively against pasted `sha256sum` output (auto-ignoring trailing filename if pasted from `sha256sum file.zip`).
    - **Options / Toggles:** `Hex`/`Base64`, `Uppercase`, Expected checksum input, `Copy`, `Download checksums.txt`.
    - **Outputs:** Verified file digest table (`filename`, byte size, checksums, Pass/Fail match status).

76. **`#012` · UUID Generator** — `/tools/uuid-generator/` | Cat: `developer` (`alsoIn: []`) | `impl: "uuid-generator"` (`preset: null`) | Accepts: `[]` | Popular Hub card
    - **Inputs:** Version/kind (`v4 · random` | `v7 · time-ordered` | `Nano ID`), batch `Count` (`1`–`1000`), and optional UUID Validator paste field (`"Paste a UUID"`).
    - **Processing & Edge Cases:** Generates cryptographically random `v4` UUIDs (`crypto.randomUUID()`), RFC 9562 monotonic `v7` UUIDs (`48-bit Unix ms + 12-bit rand_a + 62-bit rand_b` via `crypto.getRandomValues`), and validates/inspects any pasted UUID (extracting RFC version, variant, and embedded `v7`/`v1` timestamp!).
    - **Options / Toggles:** `v4 · random` / `v7 · time-ordered` / `Nano ID`, `Count`, `Uppercase` toggle, `Hyphens` toggle, `Braces` (`{...}`) toggle, `Regenerate`, `Copy all`, `Download .txt`.
    - **Outputs:** Monospace batch list of generated IDs + Inspector panel.

77. **`#013` · Nano ID Generator** — `/tools/nanoid-generator/` | Cat: `developer` (`alsoIn: []`) | `impl: "uuid-generator"` (`preset: { kind: "nanoid" }`) | Accepts: `[]`
    - **Inputs:** ID `Length` (default `21`), custom URL-safe/custom `Alphabet`, batch `Count`.
    - **Processing & Edge Cases:** Uses rejection-sampling over `crypto.getRandomValues` (`bitmask` unbiased distribution matching official Nano ID algorithm) so characters never suffer modulo bias; warns cleanly if alphabet length `< 2` or empty.
    - **Options / Toggles:** `Nano ID` mode selected, Alphabet presets (`URL-safe`, `Hex`, `Alphanumeric`, `Custom`), `Length`, `Count`, `Regenerate`, `Copy`, `Download`.
    - **Outputs:** Unbiased CSPRNG Nano ID batch list + collision probability estimate.

78. **`#127` · Random String Generator** — `/tools/random-string/` | Cat: `security` (`alsoIn: ["developer"]`) | `impl: "password-generator"` (`preset: { mode: "random" }`) | Accepts: `[]`
    - **Inputs:** String `Length`, character pool (`A-z 0-9`, `a-z 0-9`, `Hex`, `Digits`, `Base58`, `Custom`), batch `Count`.
    - **Processing & Edge Cases:** Uses unbiased modulo-rejection over `crypto.getRandomValues` (zero `Math.random()`); handles ambiguous character exclusion (`Avoid look-alikes (Il1O0)`), empty custom charset validation, and entropy bit display (`log2(pool^length)`).
    - **Options / Toggles:** Charset selector, custom `"Characters to use"`, toggles (`Lowercase a–z`, `Uppercase A–Z`, `Digits 0–9`, `Symbols !@#`, `Avoid look-alikes (Il1O0)`), `Length`, `Count`, `Regenerate`, `Copy`.
    - **Outputs:** Cryptographically random strings + entropy strength readout.

79. **`#128` · Secret Key Generator** — `/tools/secret-generator/` | Cat: `security` (`alsoIn: ["developer"]`) | `impl: "password-generator"` (`preset: { mode: "secret" }`) | Accepts: `[]`
    - **Inputs:** Bit length (`128`, `256`, `384`, `512` bits) + encoding format (`Hex`, `Base64`, `Base64URL`, `ENV VAR`).
    - **Processing & Edge Cases:** Draws exact random bytes from `crypto.getRandomValues(new Uint8Array(bits / 8))` and encodes cleanly to Hex, Base64, or paddingless URL-safe Base64URL ready for JWT secrets, webhook signing keys, or `.env` files.
    - **Options / Toggles:** `Secret key` mode active, byte/bit strength selector, encoding format buttons, `Regenerate`, `Copy`.
    - **Outputs:** Copy-ready cryptographic secret(s).

80. **`#130` · 2FA Code Generator (TOTP)** — `/tools/totp-generator/` | Cat: `security` (`alsoIn: ["developer"]`) | `impl: "totp-generator"` (`preset: null`) | Accepts: `[]`
    - **Inputs:** Base32 Secret (`JBSWY3DPEHPK3PXP`) or full `otpauth://totp/...` URI paste + Issuer (`My Service`), Account (`you@example.com`), Digits (`6` | `8`), Period (`30 s` | `60 s`), Algorithm (`SHA-1` | `SHA-256` | `SHA-512`).
    - **Processing & Edge Cases:** Implements exact RFC 6238 / RFC 4226 HOTP/TOTP via Web Crypto `HMAC` on the decoded Base32 secret (`counter = Math.floor(nowSec / period)` + dynamic truncation); ticks countdown timer smoothly every second, parses pasted `otpauth://` URLs directly, generates random Base32 secrets on click, and renders scannable `qrcode` QR SVG/Canvas for mobile authenticator apps.
    - **Options / Toggles:** `Digits` (`6`, `8`), `Period` (`30 s`, `60 s`), `Algorithm` (`SHA-1`, `SHA-256`, `SHA-512`), `Random secret` generator, `Copy code`, `Copy otpauth URI`, `Download QR PNG`.
    - **Outputs:** Live large monospace `6`/`8`-digit TOTP code + live remaining-seconds progress ring + setup QR code card.

81. **`#131` · Key Pair Generator** — `/tools/key-pair-generator/` | Cat: `security` (`alsoIn: ["developer"]`) | `impl: "key-generator"` (`preset: null`) | Accepts: `[]` | Related: `ssh-key-generator`, `rsa-key-generator`, `jwt-generator`
    - **Inputs:** Algorithm (`Ed25519`, `RSA 2048`, `RSA 3072`, `RSA 4096`, `ECDSA P-256`, `ECDSA P-384`), View format (`OpenSSH`, `PEM`, `JWK`), optional Key Comment (`you@laptop`).
    - **Processing & Edge Cases:** Calls `crypto.subtle.generateKey(..., true, ...)` locally, exports SPKI (`-----BEGIN PUBLIC KEY-----`), PKCS#8 (`-----BEGIN PRIVATE KEY-----`), JWK JSON, and OpenSSH wire-format public keys (`ssh-ed25519` / `ssh-rsa` / `ecdsa-sha2-nistp256` + SHA-256 fingerprint!), falling back cleanly with an explanatory error if a browser lacks native WebCrypto `Ed25519` support (Chromium 113+ supports natively).
    - **Options / Toggles:** Algorithm picker, Format switcher (`OpenSSH` | `PEM` | `JWK`), comment input, `Regenerate`, `Copy Public`, `Copy Private`, `Download`.
    - **Outputs:** Paired `Public Key` and `Private Key` cards + SHA-256 fingerprint readout.

82. **`#132` · SSH Key Generator** — `/tools/ssh-key-generator/` | Cat: `security` (`alsoIn: ["developer"]`) | `impl: "key-generator"` (`preset: { alg: "ed25519", view: "ssh" }`) | Accepts: `[]`
    - **Inputs:** Comment (`you@laptop`), algorithm (`Ed25519` default, switchable to `RSA 2048`/`3072`/`4096`, `ECDSA`).
    - **Processing & Edge Cases:** Encodes OpenSSH `authorized_keys` public line (`ssh-ed25519 AAAA... you@laptop`) and private key pair with exact filenames (`id_ed25519` / `id_ed25519.pub`) ready for `~/.ssh` and GitHub.
    - **Options / Toggles:** `key-generator` preset to `alg: "ed25519"`, `view: "ssh"`.
    - **Outputs:** `.pub` line + private key + fingerprint + Download buttons.

83. **`#133` · RSA Key Generator** — `/tools/rsa-key-generator/` | Cat: `security` (`alsoIn: ["developer"]`) | `impl: "key-generator"` (`preset: { alg: "rsa-3072", view: "pem" }`) | Accepts: `[]`
    - **Inputs:** Modulus size (`RSA 2048`, `RSA 3072`, `RSA 4096`), View (`PEM` | `JWK` | `OpenSSH`).
    - **Processing & Edge Cases:** Generates RSA-OAEP / RSASSA-PKCS1-v1_5 keys (`publicExponent: 65537`), formats 64-char-wrapped Base64 PEM blocks (`SPKI` public / `PKCS#8` private), handles busy spinner while generating 4096-bit prime pairs.
    - **Options / Toggles:** `key-generator` preset to `alg: "rsa-3072"`, `view: "pem"`.
    - **Outputs:** PEM SPKI & PKCS#8 pair with Copy & Download.

---

### Sub-Category 3.7: HTTP, APIs, URLs & Git Workflows (`18` tools)

84. **`#052` · HTTP Client** — `/tools/http-client/` | Cat: `developer` (`alsoIn: []`) | `impl: "http-client"` (`preset: null`) | Accepts: `[]` | Related: `curl-converter`, `http-status`, `http-headers-reference`, `json-formatter`
    - **Inputs:** HTTP Method (`GET`, `POST`, `PUT`, `PATCH`, `DELETE`, `HEAD`, `OPTIONS`), Request URL (default `https://httpbin.org/get?hello=world`), editable Query Params table, editable Headers key-value list, Body mode (`No body`, `JSON`, `Text`, `Form`), and cURL paste importer (`"Import a cURL command"`). State auto-persists in IndexedDB `kv`.
    - **Processing & Edge Cases:** Executes `fetch(url, { method, headers, body, credentials: "omit" })` ONLY when `Send` is clicked, measuring round-trip `ms` duration & byte size, auto-detecting JSON response body for pretty syntax formatting, surfacing CORS/network failure guidance explicitly, and displaying the privacy notice `"Sent directly by your browser, no proxy, no server of ours. Cookies aren't included. Servers must allow cross-origin requests (CORS)..."`. Also live-generates client code in `8` languages (`cURL`, `fetch`, `Axios`, `HTTPie`, `Python`, `Node.js`, `Go`, `PHP`).
    - **Options / Toggles:** Top URL bar + `Send`, Main tabs (`Headers & body` | `Code`), Target generator pills (`cURL`, `fetch`, `Axios`, `HTTPie`, `Python`, `Node.js`, `Go`, `PHP`), Import cURL modal/input, Response tabs (`Body`, `Headers`), `Copy response`.
    - **Outputs:** HTTP Status badge + timing + Response Body/Headers OR Generated Request Snippet.

85. **`#053` · cURL Converter** — `/tools/curl-converter/` | Cat: `developer` (`alsoIn: []`) | `impl: "http-client"` (`preset: { tab: "code", mode: "import" }`) | Accepts: `[]`
    - **Inputs:** Pasted POSIX shell `curl` command (`-X`, `--request`, `-H`, `--header`, `-d`, `--data`, `--data-raw`, `-u`, `-A`, compressed `--compressed`, multiline `\` line continuations, single/double quoted args).
    - **Processing & Edge Cases:** Tokenizes shell quoting safely, hydrates the structured HTTP Client model (Method, URL, Query, Headers, Body), and outputs idiomatic code in `fetch`, `Axios`, `HTTPie`, `Python requests`, `Node.js`, `Go net/http`, `PHP cURL`, or normalized `cURL`.
    - **Options / Toggles:** cURL import input, target language selector (`fetch`, `Axios`, `Python`, `Go`, `PHP`, `Node.js`, `HTTPie`, `cURL`), `Copy code`.
    - **Outputs:** Clean target HTTP client snippet.

86. **`#054` · cURL Generator** — `/tools/curl-generator/` | Cat: `developer` (`alsoIn: []`) | `impl: "http-client"` (`preset: { tab: "code", target: "curl" }`) | Accepts: `[]`
    - **Inputs:** Method, URL, headers, body inside `http-client`.
    - **Processing & Edge Cases:** Escapes single quotes safely for POSIX shells (`'\''`) and formats clean `-X`, `-H`, `-d` flags.
    - **Options / Toggles:** `tab: "code"`, `target: "curl"`.
    - **Outputs:** Ready-to-run shell `curl` command.

87. **`#055` · fetch() Code Generator** — `/tools/fetch-generator/` | Cat: `developer` (`alsoIn: []`) | `impl: "http-client"` (`preset: { tab: "code", target: "fetch" }`) | Accepts: `[]`
    - **Inputs:** Request method, URL, headers, JSON/text/form body.
    - **Processing & Edge Cases:** Emits modern `async/await` `fetch(url, { method, headers, body })` snippet (using `JSON.stringify(...)` cleanly for valid JSON bodies, `URLSearchParams` for form bodies).
    - **Options / Toggles:** `tab: "code"`, `target: "fetch"`.
    - **Outputs:** Copyable JavaScript `fetch()` code.

88. **`#056` · Axios Code Generator** — `/tools/axios-generator/` | Cat: `developer` (`alsoIn: []`) | `impl: "http-client"` (`preset: { tab: "code", target: "axios" }`) | Accepts: `[]`
    - **Inputs:** Request config inside `http-client`.
    - **Processing & Edge Cases:** Emits clean `axios.request({ method, url, params, headers, data })` JavaScript code splitting query parameters cleanly when helpful.
    - **Options / Toggles:** `tab: "code"`, `target: "axios"`.
    - **Outputs:** Copyable Axios code snippet.

89. **`#057` · HTTPie Command Generator** — `/tools/httpie-generator/` | Cat: `developer` (`alsoIn: []`) | `impl: "http-client"` (`preset: { tab: "code", target: "httpie" }`) | Accepts: `[]`
    - **Inputs:** Request config inside `http-client`.
    - **Processing & Edge Cases:** Translates HTTP headers (`Header:Value`), JSON body items (`key=val` / `:=raw`), form `--form`, and URL query items (`key==val`) into idiomatic `http` CLI syntax.
    - **Options / Toggles:** `tab: "code"`, `target: "httpie"`.
    - **Outputs:** Copyable `http ...` command.

90. **`#046` · URL Parser** — `/tools/url-parser/` | Cat: `developer` (`alsoIn: []`) | `impl: "url-tools"` (`preset: { mode: "parse" }`) | Accepts: `["text"]` | Related: `url-cleaner`, `query-string-builder`, `url-encoder`
    - **Inputs:** Any full URL (`https://user:pass@example.com:8443/docs/v2?page=1&tag=a&tag=b#top`) or bare query string (`?a=1&b=2`).
    - **Processing & Edge Cases:** Parses cleanly via `new URL(...)` (auto-prepending `https://` fallback if host pasted without scheme, or parsing relative `?query`), extracting `protocol`, `username`, `password`, `hostname`, `port`, `pathname`, `search`, `hash`, plus an editable decoded key-value table supporting duplicate keys cleanly.
    - **Options / Toggles:** Mode tabs (`Parse`, `Clean`, `Query builder`, `UTM builder`), per-component `Copy`.
    - **Outputs:** Structured component cards + decoded Query Parameters table.

91. **`#047` · URL Cleaner** — `/tools/url-cleaner/` | Cat: `developer` (`alsoIn: ["security", "social"]`) | `impl: "url-tools"` (`preset: { mode: "clean" }`) | Accepts: `[]` | Popular Hub card
    - **Inputs:** Single URL or multiline batch of tracking-laden links (`?utm_source=...&fbclid=...&gclid=...&mc_cid=...&igshid=...&_hsenc=...`).
    - **Processing & Edge Cases:** Strips exhaustive curated blocklist of tracking/ad-click query parameters (`utm_*`, `mtm_*`, `pk_*`, `hsa_*`, `vero_*`, `oly_*`, `ref_src`, `_hsenc`, `_hsmi`, `fbclid`, `gclid`, `gclsrc`, `dclid`, `gbraid`, `wbraid`, `msclkid`, `yclid`, `twclid`, `ttclid`, `li_fat_id`, `igshid`, `igsh`, `mc_cid`, `mc_eid`, `mkt_tok`, `_ga`, `_gl`, `s_cid`, `ncid`, `cmpid`, `spm`, `scid`, `si`, `feature`, `wickedid`, `rb_clickid`, `epik`, `srsltid`) while keeping meaningful parameters (`?v=`, `?id=`, `?q=`) intact unless `"Remove all parameters"` is toggled; also strips `#fragment` when `"Remove #fragment"` is enabled.
    - **Options / Toggles:** `"Remove all parameters"`, `"Remove #fragment"`, `"Copy clean link"`, removed-parameter audit pills.
    - **Outputs:** Clean tracking-free URL(s) + count of stripped trackers.

92. **`#048` · UTM Cleaner** — `/tools/utm-cleaner/` | Cat: `developer` (`alsoIn: []`) | `impl: "url-tools"` (`preset: { mode: "clean" }`) | Accepts: `[]`
    - **Inputs:** URL(s) with UTM parameters.
    - **Processing & Edge Cases:** Preset directly into `url-tools` `clean` mode removing `utm_source`, `utm_medium`, `utm_campaign`, `utm_term`, `utm_content`, `utm_id`, plus major click-ID trackers.
    - **Options / Toggles:** `Remove all parameters`, `Remove #fragment`, `Copy clean link`.
    - **Outputs:** Stripped URL + summary of removed parameters.

93. **`#049` · Query String Builder** — `/tools/query-string-builder/` | Cat: `developer` (`alsoIn: []`) | `impl: "url-tools"` (`preset: { mode: "query" }`) | Accepts: `[]`
    - **Inputs:** `Base URL (optional)` + interactive repeatable `key` / `value` rows (add/remove/toggle enable).
    - **Processing & Edge Cases:** Composes RFC 3986 percent-encoded or `Encode spaces as +` (`URLSearchParams`) query string appended cleanly to existing query params on Base URL without double-encoding or losing `#hash`.
    - **Options / Toggles:** Add/Remove param rows, `Base URL (optional)`, `Encode spaces as +` toggle, `Copy`.
    - **Outputs:** Built `?key=value` string or full composed URL.

94. **`#050` · Query String Parser** — `/tools/query-string-parser/` | Cat: `developer` (`alsoIn: []`) | `impl: "url-tools"` (`preset: { mode: "parse" }`) | Accepts: `[]`
    - **Inputs:** URL or `?foo=bar&arr=1&arr=2` query string.
    - **Processing & Edge Cases:** Decodes every parameter key & value cleanly (`decodeURIComponent` + `+` as space handling), displays multi-value parameters sequentially without overwriting duplicates, and exports as JSON object if desired.
    - **Options / Toggles:** Mode `Parse`, copy individual parameter values or JSON map.
    - **Outputs:** Decoded parameter key-value list.

95. **`#051` · UTM Link Builder** — `/tools/utm-builder/` | Cat: `developer` (`alsoIn: ["business", "social"]`) | `impl: "url-tools"` (`preset: { mode: "utm" }`) | Accepts: `[]`
    - **Inputs:** Landing Page `URL` + `utm_source`, `utm_medium`, `utm_campaign`, `utm_term`, `utm_content`.
    - **Processing & Edge Cases:** Validates landing URL scheme, skips blank UTM fields cleanly, preserves non-UTM query params & `#fragment`, and builds compliant analytics campaign URL.
    - **Options / Toggles:** Quick channel presets (`Newsletter`, `Social`, `Paid Search`), `Encode spaces as +`, `Copy campaign link`.
    - **Outputs:** Shareable UTM-tagged URL + live parameter preview.

96. **`#061` · Gitignore Generator** — `/tools/gitignore-generator/` | Cat: `developer` (`alsoIn: []`) | `impl: "git-tools"` (`preset: { mode: "gitignore" }`) | Accepts: `[]` | Related: `conventional-commit`, `git-commands`, `semver-calculator`
    - **Inputs:** Toggleable stack checkboxes (`Node.js`, `Next.js`, `React (Vite / CRA)`, `Python`, `Go`, `Rust`, `Java / Gradle / Maven`, `.NET`, `Ruby / Rails`, `PHP / Composer`, `Swift / Xcode`, `Android`, `Terraform`, `Docker`, plus IDE/OS presets: macOS `.DS_Store`, Windows `Thumbs.db`, VS Code, JetBrains) + custom lines textarea (`*.local.json\n/tmp`).
    - **Processing & Edge Cases:** Combines checked template blocks under section headers (`# === Node.js ===`), optionally deduplicates identical ignore rules across combined templates cleanly, and appends custom patterns at the bottom.
    - **Options / Toggles:** Multi-select stack/IDE/OS chips, Custom rules textarea, `Copy`, `Download .gitignore`.
    - **Outputs:** Complete ready-to-commit `.gitignore` file.

97. **`#062` · Conventional Commit Builder** — `/tools/conventional-commit/` | Cat: `developer` (`alsoIn: []`) | `impl: "git-tools"` (`preset: { mode: "commit" }`) | Accepts: `[]`
    - **Inputs:** `Type` dropdown (`feat`..`revert` across all `11` exact Conventional Commits types), `Scope`, `Description` (with live 50/72-char header length meter), `Body` (`"Why the change was made…"`), `Breaking change` toggle + breaking footer description, optional issue reference (`Refs #123`).
    - **Processing & Edge Cases:** Formats valid Conventional Commits 1.0.0 message (`feat(scope)!: description\n\nbody\n\nBREAKING CHANGE: ...`), enforces subject imperative style hints, and emits ready-to-run `git commit -m ...` shell command alongside raw commit message.
    - **Options / Toggles:** `11` commit types, `Breaking change` toggle, `Copy message`, `Copy git commit command`.
    - **Outputs:** Formatted Conventional Commit message + shell command.

98. **`#063` · Git Branch Name Generator** — `/tools/git-branch-name/` | Cat: `developer` (`alsoIn: []`) | `impl: "git-tools"` (`preset: { mode: "branch" }`) | Accepts: `[]`
    - **Inputs:** Prefix/type (`feat/`, `fix/`, `hotfix/`, `chore/`, `docs/`, `refactor/`), optional `Ticket ID` (e.g. `ENG-142`), and plain-English task title (`"Add OAuth2 PKCE login flow"`).
    - **Processing & Edge Cases:** Sanitizes ticket & title into Git ref-safe ASCII lowercase slugs (`feat/eng-142-add-oauth2-pkce-login-flow`), removing illegal Git ref chars (`~ ^ : ? * [ \ .. @{`), collapsing `-`, and warning/truncating past safe branch lengths.
    - **Options / Toggles:** Branch prefix pills, Separator (`-` / `_`), Case style, `Copy branch name`, `Copy git checkout -b`.
    - **Outputs:** Clean branch identifier & `git switch -c ...` command.

99. **`#064` · SemVer Calculator** — `/tools/semver-calculator/` | Cat: `developer` (`alsoIn: []`) | `impl: "git-tools"` (`preset: { mode: "semver" }`) | Accepts: `[]`
    - **Inputs:** Version string (e.g. `2.4.1-beta.1+build.42`), optional Second Version to compare, optional npm range expression (`^2.1.0`, `~2.4.0`, `>=1.0.0 <3.0.0`, `1.x`).
    - **Processing & Edge Cases:** Parses strict SemVer 2.0.0 (`major`, `minor`, `patch`, `prerelease[]`, `build[]`), calculates all 7 next-bump versions (`patch`, `minor`, `major`, `prepatch`, `preminor`, `premajor`, `prerelease`), runs SemVer precedence comparison (`<`, `=`, `>`), and evaluates npm-style comparator ranges (`^`, `~`, `*`, `x`, `>=`, `<=`, `||`).
    - **Options / Toggles:** Bump buttons, Range tester input, Comparison input, click-to-copy any bumped version.
    - **Outputs:** Parsed version breakdown cards, 1-click next version matrix, range satisfaction pass/fail badge.

100. **`#065` · SemVer Parser** — `/tools/semver-parser/` | Cat: `developer` (`alsoIn: []`) | `impl: "git-tools"` (`preset: { mode: "semver" }`) | Accepts: `[]`
     - **Inputs:** Any SemVer string (`v1.2.3-rc.2+2026`).
     - **Processing & Edge Cases:** Strips optional leading `v`, validates SemVer 2.0.0 regex, decomposes Major, Minor, Patch, Prerelease identifiers, and Build metadata (explicitly noting build metadata does not affect precedence).
     - **Options / Toggles:** Same `git-tools` `semver` panel.
     - **Outputs:** Clean parsed part cards + precedence & bump matrix.

101. **`#066` · GitHub URL Parser** — `/tools/github-url-parser/` | Cat: `developer` (`alsoIn: []`) | `impl: "git-tools"` (`preset: { mode: "github" }`) | Accepts: `[]`
     - **Inputs:** Any GitHub URL (`repo`, `/blob/branch/path`, `/tree/branch/dir`, `/raw/...`, `git@github.com:owner/repo.git`, `https://github.com/owner/repo.git`, PR/commit URLs).
     - **Processing & Edge Cases:** Extracts `owner`, `repo`, `ref/branch`, `path`, and constructs ready-to-copy links: HTTPS Clone (`https://github.com/o/r.git`), SSH Clone (`git@github.com:o/r.git`), Raw file (`https://raw.githubusercontent.com/...`), jsDelivr CDN link, Archive ZIP URL, and GitHub CLI `gh repo clone o/r`.
     - **Options / Toggles:** URL input, Sample link, individual per-URL `Copy` buttons.
     - **Outputs:** Parsed repo metadata + derived clone/raw/ZIP/CDN link table.

---

### Sub-Category 3.8: Networking, Time, Numbers & System Utilities (`10` tools)

102. **`#085` · Subnet / CIDR Calculator** — `/tools/subnet-calculator/` | Cat: `developer` (`alsoIn: []`) | `impl: "network-tools"` (`preset: { mode: "subnet" }`) | Accepts: `[]` | Related: `cidr-splitter`, `ip-range-to-cidr`, `ipv6-calculator`, `ip-converter`
     - **Inputs:** `"IPv4 address with prefix or mask"` (`192.168.10.42/24` or `192.168.10.42 255.255.255.0`).
     - **Processing & Edge Cases:** Uses unsigned 32-bit bitwise arithmetic (`>>> 0`) to compute Network Address, Broadcast Address, Subnet Mask, Wildcard Mask (`~mask >>> 0`), First Usable Host, Last Usable Host, Total Addresses (`2^(32-prefix)`), Usable Hosts (special-casing `/31` RFC 3021 point-to-point = `2` hosts and `/32` single host = `1`), IP Class & Scope (`Private RFC 1918`, `CGNAT RFC 6598`, `Loopback`, `Link-Local`, `Public`), and Binary dotted representation.
     - **Options / Toggles:** Mode tabs (`Subnet`, `Split`, `Range → CIDR`, `IPv6`, `Convert IP`), quick CIDR slider/input, per-card `Copy`.
     - **Outputs:** Structured IPv4 subnet breakdown cards + binary mask visualization.

103. **`#086` · Subnet Splitter** — `/tools/cidr-splitter/` | Cat: `developer` (`alsoIn: []`) | `impl: "network-tools"` (`preset: { mode: "split" }`) | Accepts: `[]`
     - **Inputs:** Parent IPv4 CIDR (`10.0.0.0/16`) + target `"New prefix"` (`/17`..`/32`, capped safely at max printable count e.g. `256`–`1024` rows to protect browser DOM performance with clear notice if exceeded).
     - **Processing & Edge Cases:** Validates `newPrefix > parentPrefix` and subdivides parent block into equal consecutive CIDRs displaying index, network CIDR, host range, and host count per subnet.
     - **Options / Toggles:** `Split` mode active, New prefix selector/input, Copy/Download subnet list.
     - **Outputs:** Table of equal child subnets.

104. **`#087` · IP Range to CIDR** — `/tools/ip-range-to-cidr/` | Cat: `developer` (`alsoIn: []`) | `impl: "network-tools"` (`preset: { mode: "range" }`) | Accepts: `[]`
     - **Inputs:** `"First address"` (`192.168.1.5`) and `"Last address"` (`192.168.2.20`).
     - **Processing & Edge Cases:** Auto-swaps or validates `first <= last`, iteratively greedily computes the maximal aligned power-of-two CIDR block starting at `current` not exceeding `last` (`lsb` alignment & remaining range size), producing the minimal exact covering set of CIDR blocks for firewall ACLs.
     - **Options / Toggles:** `Range → CIDR` mode active, `Copy CIDR list`.
     - **Outputs:** Minimal covering list of `A.B.C.D/P` CIDR blocks + address counts.

105. **`#088` · IPv6 Calculator** — `/tools/ipv6-calculator/` | Cat: `developer` (`alsoIn: []`) | `impl: "network-tools"` (`preset: { mode: "ipv6" }`) | Accepts: `[]`
     - **Inputs:** `"IPv6 address (optionally /prefix)"` (supports compressed `::`, zone `%eth0` strip warning, IPv4-embedded `::ffff:192.0.2.1`, `/64` prefix).
     - **Processing & Edge Cases:** Parses via `BigInt` (`128-bit`), outputs canonical RFC 5952 compressed address, fully expanded `32-hex` (`8 × 4` zero-padded hextets), `ip6.arpa` reverse DNS PTR nibble name, address scope (`Loopback ::1`, `Unique Local fc00::/7`, `Link-Local fe80::/10`, `Multicast ff00::/8`, `Documentation 2001:db8::/32`, `Global Unicast`), and network prefix start/end range in `BigInt`.
     - **Options / Toggles:** `IPv6` mode active, per-field `Copy`.
     - **Outputs:** Comprehensive IPv6 address & prefix report.

106. **`#089` · IP Address Converter** — `/tools/ip-converter/` | Cat: `developer` (`alsoIn: []`) | `impl: "network-tools"` (`preset: { mode: "convert" }`) | Accepts: `[]`
     - **Inputs:** `"IPv4 address, decimal or hex"` (`192.168.1.1`, `3232235777`, `0xc0a80101`, `11000000.10101000.00000001.00000001`).
     - **Processing & Edge Cases:** Auto-detects format (dotted decimal, 32-bit unsigned integer `0..4294967295`, `0x` hex, 32-bit binary) and converts simultaneously into Dotted Decimal, 32-bit Integer, Dotted Hex, `0x` Hex Integer, 32-bit Dotted Binary, and IPv4-mapped IPv6 (`::ffff:c0a8:0101` & `::ffff:192.168.1.1`).
     - **Options / Toggles:** `Convert IP` mode active, individual format `Copy` buttons.
     - **Outputs:** Multi-format IPv4 equivalence table.

107. **`#090` · chmod Calculator** — `/tools/chmod-calculator/` | Cat: `developer` (`alsoIn: []`) | `impl: "chmod-calculator"` (`preset: null`) | Accepts: `[]`
     - **Inputs:** 3×3 Owner/Group/Public `Read (4)`, `Write (2)`, `Execute (1)` checkboxes + Special bits (`setuid (4000)`, `setgid (2000)`, `sticky (1000)`), OR direct editable `Octal` input (`755` / `0755` / `4755`) and `Symbolic` input (`rwxr-xr-x`).
     - **Processing & Edge Cases:** Keeps checkboxes, octal numeric value, symbolic string (`-rwxr-xr-x` / `drwxr-xr-x`), ready-to-copy `chmod 755 file` CLI command, and calculated `umask` (`0022` -> directory `755` / file `644`) strictly in two-way sync! Preserves `"Apply a chmod expression"` presets (`644`, `755`, `600`, `400`, `777`, `1777`).
     - **Options / Toggles:** 12 permission checkboxes, Octal/Symbolic sync inputs, `File`/`Directory` mode toggle, `Copy command`, quick presets.
     - **Outputs:** Synchronized octal/symbolic/umask cards + CLI command.

108. **`#014` · Timestamp Converter** — `/tools/timestamp-converter/` | Cat: `developer` (`alsoIn: ["utilities"]`) | `impl: "timestamp-converter"` (`preset: null`) | Accepts: `[]` | Popular Hub card
     - **Inputs:** Unix timestamp (number in auto-detected or manual `Unit`: `Auto`, `s`, `ms`, `µs`, `ns`), ISO 8601 / RFC 2822 date string, or date-time picker + target IANA Timezone selector (`Intl.supportedValuesOf("timeZone")`).
     - **Processing & Edge Cases:** Smartly distinguishes seconds (`< 1e11`), milliseconds (`< 1e14`), microseconds (`< 1e17`), and nanoseconds (`>= 1e17`) in `Auto` mode; outputs Unix seconds, milliseconds, ISO 8601 (UTC), Local time, RFC 2822, Relative time (`"in 2 hours"` / `"3 days ago"`), Day of year & ISO Week number, and converted `"In time zone"`. Includes live ticking current Unix epoch banner (`Now`) with Pause/Copy.
     - **Options / Toggles:** `Unit` (`Auto`, `s`, `ms`, `µs`, `ns`), Timezone search/select, `"Set to now"`, live clock toggle, per-row `Copy`.
     - **Outputs:** Multi-format time equivalence cards + live epoch ticker.

109. **`#104` · Unix Timestamp** — `/tools/unix-timestamp/` | Cat: `utilities` (`alsoIn: ["developer"]`) | `impl: "timestamp-converter"` (`preset: { now: true }`) | Accepts: `[]`
     - **Inputs:** Opens `timestamp-converter` seeded immediately to the current live Unix epoch clock (`now: true`) with live ticking seconds/ms counter at the top and bi-directional converter right below.
     - **Processing & Edge Cases:** Exact parity with `timestamp-converter`; handles leap years, negative pre-1970 timestamps, and overflow dates cleanly.
     - **Options / Toggles:** Pause/Resume live clock, `Copy` seconds / milliseconds / ISO UTC, unit overrides.
     - **Outputs:** Live ticking epoch hero card + full format conversions.

110. **`#021` · Cron Expression Helper** — `/tools/cron-helper/` | Cat: `developer` (`alsoIn: []`) | `impl: "cron-helper"` (`preset: null`) | Accepts: `[]`
     - **Inputs:** 5-field POSIX/standard cron expression (`minute hour day-of-month month day-of-week`, e.g. `*/15 9-17 * * 1-5`) OR interactive dropdown/preset builders (`Every minute`, `Every 5 min`, `Hourly`, `Daily midnight`, `Weekdays 9am`, `Monthly 1st`, plus `@hourly`/`@daily`/`@weekly`/`@monthly`/`@yearly` aliases).
     - **Processing & Edge Cases:** Validates numeric ranges (`0-59`, `0-23`, `1-31`, `1-12` + `JAN-DEC`, `0-7` + `SUN-SAT`), lists, ranges `a-b`, steps `*/n`, translates into crisp plain-English schedule description, handles POSIX OR-logic nuance when both `DOM` and `DOW` are restricted (`!= *`), and iteratively computes the next `N` (default `5`–`10`) scheduled fire timestamps in Local or UTC time safely (stopping with warning on impossible dates like Feb 31!).
     - **Options / Toggles:** Interactive 5-field breakdown inputs, quick preset chips, Next-N runs count / Local-UTC timezone toggle, `Copy expression`.
     - **Outputs:** Human-readable schedule card + field explanation pills + upcoming execution timestamp table.

111. **`#126` · Number Base Converter** — `/tools/number-base-converter/` | Cat: `utilities` (`alsoIn: ["developer"]`) | `impl: "number-tools"` (`preset: { mode: "base" }`) | Accepts: `[]`
     - **Inputs:** Arbitrary-length integer/value + source radix selector (`2`, `8`, `10`, `16`, or any custom radix **`2`–`36`**) OR mode switcher to `Roman numerals` / `Number to words` (`Words` / `Cheque / invoice` + `British "and"`).
     - **Processing & Edge Cases:** Uses JavaScript `BigInt` parsing/conversion so arbitrarily huge 64-bit / 128-bit / 256-bit integers convert with zero IEEE-754 floating-point precision loss! Also computes fixed-width 8/16/32/64-bit **two’s complement** representation for signed negative numbers and ignores optional prefixes (`0b`, `0o`, `0x`) or `_` digit separators.
     - **Options / Toggles:** Tabs (`Number bases`, `Roman numerals`, `Number to words`), Base selector `2–36`, Two’s complement bit width (`8`/`16`/`32`/`64`), per-base `Copy`.
     - **Outputs:** Simultaneous Binary (Base 2), Octal (Base 8), Decimal (Base 10), Hexadecimal (Base 16), and Custom Base `2–36` cards + grouped nibble binary readout.

---

### Sub-Category 3.9: Frontend CSS, Colors, Icons & Visual Assets (`14` tools)

112. **`#118` · Color Picker** — `/tools/color-tools/` | Cat: `design` (`alsoIn: ["developer"]`) | `impl: "color-tools"` (`preset: null`) | Accepts: `[]` | `featured: true` (Design) | Popular Hub card
     - **Inputs:** Color swatch/hex/CSS color input (`#7b9cff, rgb(…), hsl(…), or a name`, supporting named CSS colors, `hex`/`hexa`, `rgb()`, `hsl()`, `hsv()`, `oklch()`), interactive SV gradient canvas + hue/alpha sliders, plus Chromium `EyeDropper` eyedropper trigger (gracefully hidden/disabled if unsupported).
     - **Processing & Edge Cases:** Performs exact color-space conversions across **`HEX`, `RGB`, `HSL`, `HSV`, and `OKLCH`** (sRGB ↔ linear RGB ↔ OKLab ↔ OKLCH gamut-aware math), generates **`6` Color Harmonies** (`Complementary`, `Analogous`, `Triadic`, `Split`, `Tetradic`, `Mono`), Tailwind-style `50–950` shade **`Scale`** tokens (copyable as CSS custom properties / JSON), and random **`Palette generator`** (`crypto.getRandomValues`).
     - **Options / Toggles:** Tabs (`Convert`, `Harmonies`, `Scale`, `Palette generator`), Eyedropper button, Harmony selector pills, per-format & CSS variables `Copy`.
     - **Outputs:** Color preview tile + 5-space numeric inputs/copy rows + Harmony/Scale swatches.

113. **`#119` · Contrast Checker** — `/tools/contrast-checker/` | Cat: `design` (`alsoIn: ["developer"]`) | `impl: "contrast-checker"` (`preset: null`) | Accepts: `[]` | Popular Hub card
     - **Inputs:** `Text color` (hex/CSS + picker) and `Background color` (hex/CSS + picker + optional alpha compositing over background + `Swap colors` button).
     - **Processing & Edge Cases:** Computes exact WCAG 2.1 relative luminance ($L = 0.2126 R + 0.7152 G + 0.0722 B$ after sRGB linearization) and contrast ratio $(L_1 + 0.05) / (L_2 + 0.05)$ from `1:1` to `21:1`; evaluates **5 exact WCAG badges** (`AA · normal text` `>= 4.5`, `AA · large text` `>= 3.0`, `AAA · normal text` `>= 7.0`, `AAA · large text` `>= 4.5`, `UI components & graphics` `>= 3.0`), and offers automatic closest-passing color auto-fix suggestion!
     - **Options / Toggles:** Color inputs + pickers, Swap button, `"Suggest accessible fix"` button, sample normal/large/button UI preview.
     - **Outputs:** Live numeric ratio (`e.g., 14.12 : 1`) + 5 PASS/FAIL WCAG badges + live typography preview card.

114. **`#120` · CSS clamp() Generator** — `/tools/clamp-generator/` | Cat: `design` (`alsoIn: ["developer"]`) | `impl: "clamp-generator"` (`preset: null`) | Accepts: `[]` | Related: `type-scale`, `spacing-calculator`, `px-to-rem`
     - **Inputs:** `Min size` (`px`/`rem`), `Max size`, `From viewport` (e.g. `375px`), `To viewport` (e.g. `1440px`), `Root font size` (default `16px`), interactive `Preview viewport` slider + editable `Preview text`.
     - **Processing & Edge Cases:** Computes exact linear interpolation formula: `slope = (max - min) / (toVp - fromVp)`, `intercept = min - slope * fromVp`, formatted in rem + vw (`clamp(1.25rem, 0.8929rem + 1.4286vw, 2.5rem)`), handling inverted `min > max` scales or invalid equal viewports (`toVp === fromVp`) with clean validation messages; renders live responsive preview scaled to current `Preview viewport`.
     - **Options / Toggles:** Unit controls, `Preview viewport` scrubber, `Copy CSS`.
     - **Outputs:** Copy-ready CSS `clamp(...)` declaration (and optional `--fluid-*` custom property rule) + interactive live size graph/preview.

115. **`#122` · px ⇄ rem / em Converter** — `/tools/px-to-rem/` | Cat: `design` (`alsoIn: ["developer", "utilities"]`) | `impl: "formula-calculator"` (`preset: { formula: "px-rem" }`) | Accepts: `[]`
     - **Inputs:** `Convert` mode (`px → rem / em` | `rem / em → px`), `Value` (default `24`), `Root / parent font size` (`16px` default, `root > 0` validated).
     - **Processing & Edge Cases:** Exact formula parity: `rem = value / root` (or `px = value * root`), computes `Pixels` / `rem` (`4` decimal places max trimmed), `em (same parent size)`, and `Percent of root`, plus quick reference table (`10, 12, 14, 16, 18, 20, 24, 32, 48, 64px`) inside `CalcLayout`.
     - **Options / Toggles:** Direction select, Copy per `ResultCard`.
     - **Outputs:** `CalcLayout` result cards + formula explainer.

116. **`#123` · Viewport Unit Calculator** — `/tools/viewport-calculator/` | Cat: `design` (`alsoIn: ["developer", "utilities"]`) | `impl: "formula-calculator"` (`preset: { formula: "viewport" }`) | Accepts: `[]`
     - **Inputs:** `Value` (`5` default), `Unit` (`vw`, `vh`, `vmin`, `vmax`, `px`), `Viewport width` (`1440px`), `Viewport height` (`900px`).
     - **Processing & Edge Cases:** Converts input to Pixels (`px`), `vw`, `vh`, and `rem (16px root)` simultaneously inside `CalcLayout`; guards against zero/negative viewport dimensions cleanly.
     - **Options / Toggles:** Unit dropdown, Copy result cards, common breakpoint presets (`390×844`, `768×1024`, `1440×900`).
     - **Outputs:** `Pixels`, `vw`, `vh`, `rem (16px root)` cards.

117. **`#124` · 8px Grid Calculator** — `/tools/grid-calculator/` | Cat: `design` (`alsoIn: ["developer", "utilities"]`) | `impl: "formula-calculator"` (`preset: { formula: "grid-8" }`) | Accepts: `[]`
     - **Inputs:** `Value` (`37px` default), `Grid base` (`8px` default, editable e.g. `4px` / `8px`).
     - **Processing & Edge Cases:** Calculates `Nearest on grid` (`Math.round(val / base) * base`, e.g. `40px` with sub-label `"5 × 8px"`), `Round down`, `Round up`, and a `10`-step `Scale` series (`8 · 16 · 24 · ... · 80`).
     - **Options / Toggles:** Custom base input, Copy on any result card.
     - **Outputs:** Snapped spacing values & 10-step grid scale.

118. **`#125` · Golden Ratio Calculator** — `/tools/golden-ratio/` | Cat: `design` (`alsoIn: ["developer", "utilities"]`) | `impl: "formula-calculator"` (`preset: { formula: "golden-ratio" }`) | Accepts: `[]`
     - **Inputs:** `Size` (`960px` default).
     - **Processing & Edge Cases:** Uses $\varphi = (1 + \sqrt{5}) / 2 \approx 1.6180339887$: computes `Larger part (a)` = `size / φ` (with sub `"a + b = size"`), `Smaller part (b)` = `size - size / φ`, `× φ` = `size * φ`, and 5-step modular `Type scale (÷/× φ)` (`[size/φ², size/φ, size, size*φ, size*φ²]`).
     - **Options / Toggles:** Numeric size input, Copy cards.
     - **Outputs:** Golden split & modular scale inside `CalcLayout`.

119. **`#091` · Code to Image** — `/tools/code-to-image/` | Cat: `developer` (`alsoIn: ["design", "social"]`) | `impl: "code-to-image"` (`preset: null`) | Accepts: `["text"]`
     - **Inputs:** Source code snippet (in `Code` editor inside `ToolLayout` inspector/stage) or dropped code file; Language (`auto`, TypeScript, JavaScript, HTML, CSS, JSON, SQL, Python, Bash, Plain); Theme palette (`Ink`, `Paper`, `Midnight`, `Solar`); Background style; Padding; Corner radius; `Window controls` (traffic dots) toggle; `Line numbers` toggle; Font family/size; Export scale (`1x`/`2x`).
     - **Processing & Edge Cases:** Runs lightweight client-side token syntax highlighter (`--syn-*` palettes mapped per theme), renders high-DPI retina Canvas 2D mockup frame with soft drop shadow & optional window titlebar inside `ToolLayout`, and exports lossless PNG/WebP or SVG directly to disk or clipboard (`ClipboardItem`).
     - **Options / Toggles:** Right `288px` inspector (`Style`, `Code` tabs / controls), `Window controls`, `Line numbers`, `Copy PNG`, `Download PNG`.
     - **Outputs:** Live visual stage preview + crisp high-DPI exported code image.

120. **`#092` · Favicon Generator** — `/tools/favicon-generator/` | Cat: `images` (`alsoIn: ["design", "developer"]`) | `impl: "favicon-generator"` (`preset: null`) | Accepts: `["image", "svg"]` | Action: `"Make favicons"` | Related: `image-to-ico`, `app-icon-generator`, `text-favicon`
     - **Inputs:** `Source` switcher (`Image` dropzone/SVG upload OR `Letter / emoji` text input e.g. `"A"` or `"🚀"` + background color + text font/color) + `Shape` (`Square`, `Rounded`, `Circle`) + `Fill background` toggle.
     - **Processing & Edge Cases:** Draws crisp downsampled Canvas frames at exact favicon specs (`16×16`, `32×32`, `48×48`, `64×64` for multi-image binary **`favicon.ico`** PNG-in-ICO container + `180×180` `apple-touch-icon.png` + `192×192` & `512×512` PWA PNG icons), auto-generates `site.webmanifest` JSON and HTML `<link>` tags, and packages all artifacts into one `.zip` archive (or individual downloads).
     - **Options / Toggles:** Source (`Image` | `Letter / emoji`), `Shape` (`Square`, `Rounded`, `Circle`), `Fill background`, selectable `.ico` sizes (`16, 32, 48`), `Web app manifest` fields, `Download ZIP`, `Copy <link> tags`.
     - **Outputs:** Multi-size live preview tiles (`16px` browser tab mockup, `180px` Apple Touch, `192px`/`512px`) + downloadable `favicon.ico` & `.zip` bundle.

121. **`#093` · App Icon Generator** — `/tools/app-icon-generator/` | Cat: `images` (`alsoIn: ["developer"]`) | `impl: "favicon-generator"` (`preset: { mode: "app" }`) | Accepts: `["image", "svg"]`
     - **Inputs:** Square high-res logo image/SVG (or letter/emoji icon) inside `favicon-generator` `mode: "app"`.
     - **Processing & Edge Cases:** Generates complete **iOS (`AppIcon.appiconset` JSON + `@1x/@2x/@3x` sizes up to `1024×1024`) and Android (`mipmap-mdpi/hdpi/xhdpi/xxhdpi/xxxhdpi` `48..192px` + Play Store `512×512`)** PNG directory hierarchy inside a single downloadable ZIP file using high-quality Canvas resampling (`imageSmoothingQuality = "high"`).
     - **Options / Toggles:** Platform selection (`iOS`, `Android`, `Both`), shape/padding/background controls, `Download AppIcons.zip`.
     - **Outputs:** Organized ZIP package containing all mobile launcher sizes.

122. **`#094` · Sprite Sheet Generator** — `/tools/sprite-sheet-generator/` | Cat: `images` (`alsoIn: ["developer", "design"]`) | `impl: "sprite-sheet"` (`preset: null`) | Accepts: `["image"]`
     - **Inputs:** Multiple dropped/selected icon or animation frame images (`PNG`/`WebP`/`SVG`).
     - **Processing & Edge Cases:** Computes sprite layout using either `Uniform grid` (fixed `Columns`, `0 = auto`) or compact bin-packed `Packed rows`, respects configurable `Padding` (`px`) to avoid texture bleeding, composites all frames onto a single Canvas sheet exported as `PNG` / `JPEG` / `WebP` / `AVIF`, and generates synchronized `CSS` background-position sprite classes (`.{prefix}-{name}`) AND `JSON` frame coordinate atlas `{ frames: { name: { frame: { x, y, w, h } } } }`.
     - **Options / Toggles:** Format (`PNG`, `JPEG`, `WebP`, `AVIF`), Layout (`Uniform grid`, `Packed rows`), `Columns (0 = auto)`, `Padding`, `Class prefix`, Metadata (`CSS` | `JSON`), `Download Sheet + Atlas ZIP`.
     - **Outputs:** Interactive visual sprite preview canvas + Copyable/Downloadable PNG/CSS/JSON bundle.

123. **`#095` · Placeholder Image Generator** — `/tools/placeholder-image/` | Cat: `images` (`alsoIn: ["developer", "design"]`) | `impl: "placeholder-image"` (`preset: null`) | Accepts: `[]`
     - **Inputs:** `Preset` (e.g. `1200×630`, `1920×1080`, `800×600`, `400×400`), custom `Width` & `Height` (guarded up to safe max canvas bounds e.g. `4096×4096`), overlay `Text` (defaults to `{width} × {height}` when empty), `Background` color, `Text` color, `Pattern` (`None`, `Cross`, `Grid`), `Format` (`PNG`, `JPG`, `WebP`, `SVG`).
     - **Processing & Edge Cases:** Draws crisp vector SVG (or pixel Canvas raster with exact centered auto-fitted typography and geometric background overlay) locally with zero external placeholder services.
     - **Options / Toggles:** Dimensions/presets, color pickers, Pattern switcher, Format selector, `Copy SVG`, `Copy data URI`, `Download`.
     - **Outputs:** Instant visual preview + raster/SVG download or inline Data URI.

124. **`#134` · Open Graph Image (1200×630)** — `/tools/og-image-maker/` | Cat: `social` (`alsoIn: ["developer"]`) | `impl: "social-image"` (`preset: { size: "og-image" }`) | Accepts: `["image"]` | Related: `social-image-maker`, `social-image-resizer`, `social-character-counter`
     - **Inputs:** Title, Subtitle/tag, Site/author handle, optional Brand Logo/Photo image (`Fill` / `Fit` crop), Background mode (`Solid`, `Linear gradient`, `Radial gradient`, `Mesh gradient`, `Noise / grain`, `Dots`, `Grid`, `Stripes`, `Diagonal lines`, `Checkerboard`, `Waves`, `Zigzag`, `Triangles`, `Circles`), Alignment (`Left`, `Center`), Card/overlay style (`Card`, `Dark`, `None`).
     - **Processing & Edge Cases:** Locks canvas dimensions cleanly to standard Open Graph **`1200 × 630`** (with switchable social sizes inside `social-image` if desired), includes `"Show safe area"` overlay guide, wraps multi-line typography safely inside Canvas 2D, and exports crisp PNG/JPEG/WebP + ready-to-paste `<meta property="og:image" ...>` HTML snippet.
     - **Options / Toggles:** `ToolLayout` right inspector tabs (`Format`, `Photo`, `Background`, `Text`), `"Show safe area"` toggle, `Download PNG`.
     - **Outputs:** Live `1200×630` Open Graph card preview + exported image.

125. **`#097` · HTML to PDF** — `/tools/html-to-pdf/` | Cat: `pdf` (`alsoIn: ["developer"]`) | `impl: "text-to-pdf"` (`preset: { source: "html" }`) | Accepts: `["html"]`
     - **Inputs:** HTML source code (or `Markdown`/`Text` switchable via `Source` segmented control) or dropped `.html` file, plus optional document `Title`, `Paper` (`Letter` | `A4`), `Font` (`Sans` | `Serif` | `Mono`), `Font size`, `Margins`, `Page numbers` toggle.
     - **Processing & Edge Cases:** Sanitizes user HTML strictly via `DOMPurify` (stripping `<script>`, `on*` handlers, `javascript:` URLs), renders live print-styled preview inside sandboxed container/iframe, and triggers crisp native browser PDF pagination (`window.print()` via isolated print stylesheet / print iframe OR paginated vector PDF builder per browser mode — matching live caption `"Print sanitized HTML as a PDF via your browser"`).
     - **Options / Toggles:** `Source` (`HTML` | `Markdown` | `Text`), Paper (`Letter` | `A4`), Typography/Margin controls, `Page numbers`, `Print / Save as PDF`.
     - **Outputs:** Styled `Print preview` + printable PDF output.

---

### Sub-Category 3.10: Browser / File Diagnostics & Developer References (`9` tools)

126. **`#121` · Hex Viewer** — `/tools/hex-viewer/` | Cat: `files` (`alsoIn: ["developer"]`) | `impl: "hex-viewer"` (`preset: null`) | Accepts: `["any"]` | Action: `"View bytes"`
     - **Inputs:** Any dropped or opened local file (binary, image, ELF/PE, ZIP, PDF, font) OR pasted string; `"Search"` query (`Auto`, `Hex`, `Text`, e.g. `PNG` or `89 50 4e 47`), `"Go to offset"` (`0x400` or `1024`), `"Bytes per row"` (`8` | `16` | `32`).
     - **Processing & Edge Cases:** Reads binary slices via `FileReader`/`Blob.slice` (virtualizing/paging large multi-MB files cleanly so DOM never renders 10 million nodes!), displays Offset (`00000000`), Hex column, and printable ASCII gutter (`·` for non-printable), identifies file magic signature (`sniffSignature`), highlights search hits, and inspects selected byte offsets as `uint8`, `int8`, `uint16 LE/BE`, `uint32 LE/BE`, `float32`, binary bits, and UTF-8 preview!
     - **Options / Toggles:** `Bytes per row` (`8`, `16`, `32`), Search mode (`Auto`, `Hex`, `Text`), Offset jump box, page navigation / `Copy hex slice`.
     - **Outputs:** Offset + Hex + ASCII dump + live Byte Inspector card.

127. **`#024` · User-Agent Inspector** — `/tools/user-agent/` | Cat: `developer` (`alsoIn: []`) | `impl: "user-agent"` (`preset: null`) | Accepts: `[]`
     - **Inputs:** Pasted User-Agent string (pre-populated with `navigator.userAgent` on load + clickable preset UA examples for Chrome, Safari iOS, Firefox, Edge, curl, Googlebot, Android WebView).
     - **Processing & Edge Cases:** Parses Browser name/version, Rendering Engine (`Blink`, `Gecko`, `WebKit`), OS & version, Device architecture (`ARM64`, `x86_64`), and Device Type (`Desktop`, `Mobile`, `Tablet`, `Bot/Crawler`), gracefully handling empty or non-standard UAs.
     - **Options / Toggles:** Sample UA switcher chips, `"Use my browser"` reset, `Copy summary`.
     - **Outputs:** Categorized structured identity cards + token breakdown.

128. **`#025` · Browser Info** — `/tools/browser-info/` | Cat: `developer` (`alsoIn: []`) | `impl: "browser-info"` (`preset: null`) | Accepts: `[]`
     - **Inputs:** Read directly from live client browser APIs on mount (`window.screen`, `navigator`, `Intl`, `<canvas>` WebGL context probe, media/storage feature detection).
     - **Processing & Edge Cases:** Collects zero-upload diagnostics grouped cleanly under `Browser`, `Screen` (viewport `px`, screen dimensions, `devicePixelRatio`, color gamut `P3`/`sRGB`, color depth, prefers-color-scheme, prefers-reduced-motion), and `System` (OS/platform, `hardwareConcurrency`, `deviceMemory` if exposed, timezone via `Intl`, language preferences, online status, WebGL renderer/vendor, Cookies/IndexedDB/ServiceWorker/WebCrypto/WebAssembly/Canvas availability).
     - **Options / Toggles:** Live viewport resize listener, `"Copy report"` (exports JSON or Markdown diagnostic bundle).
     - **Outputs:** Clean diagnostic card grid.

129. **`#026` · Keyboard Inspector** — `/tools/keyboard-tester/` | Cat: `developer` (`alsoIn: []`) | `impl: "keyboard-tester"` (`preset: null`) | Accepts: `[]`
     - **Inputs:** Live `keydown` / `keyup` DOM keyboard events anywhere inside focused workspace (without hijacking `Cmd/Ctrl+K` or standard tab focus traps).
     - **Processing & Edge Cases:** Displays giant live readout of `event.key`, `event.code`, deprecated `keyCode`/`which`, `location` (`Standard` / `Left` / `Right` / `Numpad`), active modifier pills (`Shift`, `Ctrl`, `Alt`, `Meta`), `repeat`, and interactive visual ANSI QWERTY keycap map + scrollable recent keypress history table + UnitKit app shortcut reference list.
     - **Options / Toggles:** History clear button, prevent-default capture toggle (optional so Space/Arrows inspect smoothly without scrolling page), Copy key event JSON.
     - **Outputs:** Hero `key`/`code` telemetry panel + highlighted visual keymap + keypress history log.

130. **`#022` · HTTP Status Codes** — `/tools/http-status/` | Cat: `developer` (`alsoIn: []`) | `impl: "http-status"` (`preset: null`) | Accepts: `[]`
     - **Inputs:** Instant search (`"Search: 404, redirect, rate limit…"`) + status class filter chips (`All`, `1xx Informational`, `2xx Success`, `3xx Redirection`, `4xx Client Error`, `5xx Server Error`).
     - **Processing & Edge Cases:** Searches live across every standard HTTP status code (`100`–`599`, ~60+ RFC 9110 / WebDAV codes), reason phrase, summary description, cacheability, and typical API usage guidance; clicking/expanding shows detailed `"When to use"` / `"Typical response"` notes.
     - **Options / Toggles:** Instant filter input, `All`/`1xx`..`5xx` pills, click-to-copy status code/title.
     - **Outputs:** Filtered list of HTTP status reference cards.

131. **`#023` · MIME Type Lookup** — `/tools/mime-lookup/` | Cat: `developer` (`alsoIn: ["files"]`) | `impl: "mime-lookup"` (`preset: null`) | Accepts: `[]`
     - **Inputs:** Search query (`".webp, application/json, spreadsheet…"`), supporting lookup by extension (with or without leading `.`), full MIME string, or category/keyword.
     - **Processing & Edge Cases:** Queries comprehensive built-in dataset (~150+ web, document, archive, media, font, data, code MIME types) bidirectionally (extension ⇄ MIME type + compressibility/charset notes).
     - **Options / Toggles:** Category chips (`All`, `Text & Code`, `Images`, `Documents`, `Audio & Video`, `Archives`, `Fonts`), click-to-copy MIME type or extension.
     - **Outputs:** Instant searchable MIME dictionary table.

132. **`#058` · HTTP Headers Reference** — `/tools/http-headers-reference/` | Cat: `developer` (`alsoIn: []`) | `impl: "reference"` (`preset: { set: "http-headers" }`) | Accepts: `[]`
     - **Inputs:** Search query + tab switcher (`HTTP headers`, `Git commands`, `ASCII table`) + header direction/category filters (`Request`, `Response`, `Caching`, `CORS`, `Security`).
     - **Processing & Edge Cases:** Displays exhaustive reference cards explaining syntax, example values, and security/caching gotchas for standard HTTP request, response, caching, representation, CORS, and security headers (`Authorization`, `Cache-Control`, `Connection`, `Content-Disposition`, `Content-Encoding`, `Content-Length`, `Content-Security-Policy`, `Access-Control-Allow-Origin`, `Strict-Transport-Security`, `ETag`, `Vary`, `X-Frame-Options`, `Permissions-Policy`).
     - **Options / Toggles:** Filter search, category chips, one-click Copy example header.
     - **Outputs:** Searchable HTTP headers encyclopedia.

133. **`#059` · Git Command Reference** — `/tools/git-commands/` | Cat: `developer` (`alsoIn: []`) | `impl: "reference"` (`preset: { set: "git" }`) | Accepts: `[]`
     - **Inputs:** Search filter + task group filters (`Undo & Recovery`, `Branching`, `Rebase & Merge`, `Stash`, `Inspect & Diff`, `Remotes & Tags`, `Cleanup`).
     - **Processing & Edge Cases:** Provides copy-ready Git recipes with clear `"What it does"` + `"Danger / safe"` warnings (e.g. `git reset --soft HEAD~1`, `git reflog`, `git worktree add`, `git cherry-pick`, `git bisect`).
     - **Options / Toggles:** Search input, topic filter chips, `Copy command` button on every recipe card.
     - **Outputs:** Categorized Git cookbook & undo recipes.

134. **`#060` · ASCII Table** — `/tools/ascii-table/` | Cat: `developer` (`alsoIn: []`) | `impl: "reference"` (`preset: { set: "ascii" }`) | Accepts: `[]`
     - **Inputs:** Search filter (by char, decimal `0`–`127`, hex `0x41`, HTML entity, or control code description like `NUL`, `LF`, `ESC`) + group toggle (`All 128`, `Control (0–31, 127)`, `Printable (32–126)`).
     - **Processing & Edge Cases:** Renders all **exact `128` 7-bit ASCII code points (`0`–`127`)** cleanly showing Glyph / Control Abbr, `Dec`, `Hex`, `Oct`, `Binary`, HTML entity, and meaning (e.g. `0x0A = LF / Line Feed`), with click-to-copy cell values.
     - **Options / Toggles:** Range filter, search input, click-to-copy Decimal/Hex/Glyph.
     - **Outputs:** Complete interactive 128-row ASCII reference table.

---

## 4. Core User Flows & Acceptance Criteria

### 4.1 Flow 1 — Discover & Filter on `/developer/` Hub
1. User navigates to `/developer/`.
   - **AC-1.1:** Hero shows `04 Category`, `Developer tools` (`80px` desktop / `48px` mobile), badge `134 tools`, and `.local-note` (`Everything runs locally`).
   - **AC-1.2:** `Featured` displays exactly 3 preview cards (`Regex Tester`, `Diff Checker`, `JWT Decoder`) in `1.3fr 1fr 1fr` desktop columns; `Popular` displays 8 compact cards.
   - **AC-1.3:** Typing `jwt` in `#cat-search` (or pressing `/` then typing) immediately hides `Featured` & `Popular` and filters `All Developer tools` using exact `searchTools()` ranking; clicking a `Works with JSON` chip filters to the `17` JSON-accepting tools and toggles off on second click.
   - **AC-1.4:** Switching `Sort` to `A–Z` sorts filtered cards alphabetically; `Recently used` prioritizes tools recorded in IndexedDB `recents`.

### 4.2 Flow 2 — Quick Navigation via `Cmd+K` / `Ctrl+K` Command Palette
1. User presses `Cmd+K` / `Ctrl+K` from any route or inside an input.
   - **AC-2.1:** Modal dialog opens immediately with auto-focused input; typing `"base64"` shows `Base64 Encoder`, `Base64 Decoder`, and `Image to Base64` in score order.
   - **AC-2.2:** Pressing `ArrowDown` moves `--yellow` highlight cleanly into viewport (`scrollIntoView`), `Enter` closes the modal and navigates directly to `/tools/<id>/`, `Esc` closes cleanly.

### 4.3 Flow 3 — Run Any Tool with File Drop / Invalid Payload / Export
1. User drops a `.json` file onto `/` or directly inside `/tools/json-formatter/` (or pastes malformed JSON `{bad: 1}`).
   - **AC-3.1:** Magic-byte / text classifier detects `JSON` cleanly with zero network uploads (`0` outbound `POST`/`PUT` requests in DevTools Network tab).
   - **AC-3.2:** Valid JSON formats immediately, records tool usage (`recents` + optional file metadata if `rememberFiles: true`), and updates desktop `ToolShell` status footer (`line count / byte delta`). Clicking `Copy` triggers `"Copied to clipboard"` toast and swaps icon to `Check` for `1200ms`; clicking `Download` downloads `.json` Blob locally.
   - **AC-3.3:** Malformed JSON shows contextual `ErrorNotice` / line-column diagnostic without crashing `ToolShell` (`ErrorBoundary` remains intact).

### 4.4 Flow 4 — Heavy Off-Thread Processing & Offline Use
1. User enters a large payload diff (`diff-checker`) or complex regex (`regex-tester`) or switches browser DevTools to `Offline` after first load.
   - **AC-4.1:** Heavy computations execute in Web Workers (`diff.worker.ts` / `regex.worker.ts`); cancelling/changing input mid-run aborts stale requests cleanly via `AbortSignal` / `worker.terminate()` without freezing UI interaction.
   - **AC-4.2:** `/developer/` and loaded `/tools/*` routes continue functioning identically while offline via `/sw.js`.

---

## 5. Post-Clone Improvisation & Extension Roadmap

Once the developer toolbox passes parity QA checks, the architecture directly supports Phase 5 extensions without refactoring core tools (`UnitKit` custom rebrand active at `https://unitkit.site`):

1. **Brand Reskinning in Minutes:** Swap brand tokens (`--paper`, `--accent`, `--lavender`, `--r-*`, `--font-*`) in `globals.css` and `BrandMark` in `src/config/site.ts` (`design.md` Section 5).
2. **Multi-Tool Pipeline Chaining (Workspaces / Flows):** Compose pure `/lib/tools/*.ts` transformers linearly (e.g., `JSON Path Extract → Sort Keys → Convert to TypeScript` or `Base64 Decode → Hex Viewer → Hash Check`) using `setHandoff` / pipeline runner hooks without changing individual tool logic.
3. **Optional CodeMirror / Monaco Upgrade:** Swap the inner editor component inside `DualPaneLayout`, `json-studio`, and `code-playground` with lazy CodeMirror 6 extensions while preserving identical `value`/`onChange`/`status` contracts.
4. **Full Multi-Category Expansion:** Enable sibling category routes (`/images/`, `/pdf/`, `/data/`, `/text/`, `/design/`, `/files/`, `/utilities/`, `/business/`, `/social/`, `/security/`, `/media/`) in `src/app/[category]/page.tsx` using the exact same `<CategoryView />` component already shipped for `/developer/`.
5. **Localized Routing (`24` Languages):** Populate lazy locale dictionaries under `src/lib/i18n/dictionaries/<code >.json` hooked to `LanguagePicker` (`24` LTR + RTL locales already modeled in `src/lib/i18n/locales.ts`).
