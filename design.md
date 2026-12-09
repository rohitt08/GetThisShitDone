# Design System & UI/UX Direction (`design.md`)

**Brand & Production Target:** `https://unikit.site/developer/` (UniKit Local Toolbox)  
**Cross-References:** [prd.md](./prd.md) · [architecture.md](./architecture.md) · [rules.md](./rules.md) · [tasks.md](./tasks.md) · [memory.md](./memory.md)

---

## 1. Aesthetic Philosophy & Visual Audit Summary

UniKit uses a high-craft **Neo-Tactile Editorial Paper & Ink** aesthetic designed to make browser-based developer utilities feel crisp, fast, legible, and tactile:

- **Warm Paper & Crisp Surface Layering:** Instead of harsh `#FFFFFF` / `#000000` sterility, the light theme rests on warm archival paper (`#f7f5f0`), an offset warm-stone sidebar (`#f2efe8`), crisp ivory card surfaces (`#fdfcf9`), and pure white input fields (`#fff`) paired with warm charcoal ink (`#2a2723`). Dark mode inverts into warm obsidian (`#161513` / `#121110` / `#1e1d1b` / `#e6e2da`) while keeping identical structural borders, category hues (desaturated slightly for dark contrast), and tactile offsets.
- **Hairline Borders + Tactile Depth:** Standard containers use `1px` (`var(--bw)`) warm-tinted alpha borders (`var(--edge)`) with soft layered elevation shadows (`--sh-sm` through `--sh-xl`), while interactive primary actions, error notices, and toast banners adopt crisp **2px–4px solid offset shadows** (`.tactile-primary`, `.field:focus`, `ErrorNotice`, `Toaster`) for unambiguous interactive feedback.
- **Color-Coded Category System (`[data-cat]`):** Every category injects `--cat` (plus derived `--cat-soft` at 22% and `--cat-tint` at 14%). For `/developer/`, `--cat` resolves to `--lavender` (`#d2c9f0` light / `#a99fcb` dark) with dark `#111` ink (`--on-cat`) on top of pastel surfaces for guaranteed WCAG AA/AAA readability. Note that cross-listed tools (such as `json-studio` in `data` (`#d6ecaa`) or `totp-generator` in `security` (`#a8dde3`)) retain their primary category's `--cat` color token inside the workspace header and icon tile.
- **Architectural Visual Textures:** Featured card previews and empty states use subtle diagonal `.stripes` hatching (`repeating-linear-gradient(-45deg, transparent 0 8px, rgb(var(--ink-rgb) / .035) 8px 9px)`), `.grid-paper` (`24px × 24px` 1px grid), and `.checker` transparency checkerboards (`16px × 16px` tile).
- **Geometric Editorial Typography:** Headings use tight negative tracking (`-0.02em` to `-0.05em`), heavy weights (`700`–`800`), and tabular numerals (`tabular-nums`) for counts, byte sizes, timings, and line numbers.

---

## 2. Design Tokens Specification

All tokens are defined as CSS custom properties in `src/app/globals.css` and mapped directly into Tailwind CSS v4 `@theme` / utility classes. **Hardcoded hex/RGB values outside `globals.css` are prohibited** (see [rules.md](./rules.md)).

### 2.1 Color, Surface, Border, Radius, Shadow & Motion Tokens (`globals.css`)

```css
:root {
  color-scheme: light;

  /* Background & Surface Hierarchy */
  --paper: #f7f5f0;
  --paper-2: #f2efe8;
  --surface: #fdfcf9;
  --surface-2: #efebe3;
  --field: #ffffff;

  /* Ink / Text Hierarchy */
  --ink: #2a2723;
  --ink-rgb: 42 39 35;
  --ink-2: #4d4943;
  --ink-3: #6e6a62;
  --ink-4: #9e998f;

  /* Borders & Interactive States */
  --line-soft: #2a272314;   /* rgba(42,39,35,0.08) */
  --line-mid: #2a272329;    /* rgba(42,39,35,0.16) */
  --edge: #2a272321;        /* rgba(42,39,35,0.13) */
  --edge-strong: #2a27233d; /* rgba(42,39,35,0.24) */
  --hover: #2a27230a;       /* rgba(42,39,35,0.04) */
  --active: #1111111a;      /* rgba(17,17,17,0.10) */
  --on-cat: #111111;
  --shadow-color: #2a27231a;

  /* Brand & Focus Accent */
  --accent: #3554f5;
  --accent-fg: #ffffff;
  --focus: #3554f5;

  /* Semantic Status Colors */
  --success: #12804a;
  --warning: #9a6500;
  --danger: #d4291b;
  --success-soft: #12804a1f;
  --warning-soft: #9a65001f;
  --danger-soft: #d4291b1a;

  /* Category Palette */
  --blue: #a9b5ef;      /* images */
  --coral: #f3b1a8;     /* pdf */
  --acid: #d6ecaa;      /* data */
  --lavender: #d2c9f0;  /* developer */
  --yellow: #f6dc84;    /* text & default --cat & support */
  --pink: #f2c0d6;      /* design */
  --mint: #aee3c6;      /* files & Local status */
  --orange: #f4c79a;    /* utilities */
  --tan: #e0c7aa;       /* business */
  --rose: #f1b3cb;      /* social */
  --cyan: #a8dde3;      /* security */
  --magenta: #e2b1ec;   /* media */
  --sky: #7fd8ff;       /* career */
  --cat: var(--yellow);

  /* Syntax Highlighting */
  --syn-key: #2f4fe0;
  --syn-string: #17733a;
  --syn-number: #b04a00;
  --syn-keyword: #9b21b8;
  --syn-comment: #77736a;
  --syn-fn: #00707f;

  /* Geometry & Borders */
  --r-sm: 6px;
  --r: 10px;
  --r-lg: 14px;
  --bw: 1px;

  /* Shadows */
  --sh-sm: 0 1px 2px #2a27230f;
  --sh: 0 1px 2px #2a27230d, 0 4px 14px #2a27230f;
  --sh-lg: 0 2px 4px #2a27230d, 0 12px 28px #2a272314;
  --sh-xl: 0 4px 8px #2a27230f, 0 20px 44px #2a27231a;

  /* Motion */
  --dur-fast: 0.12s;
  --dur: 0.18s;
  --dur-slow: 0.24s;
  --ease: cubic-bezier(0.2, 0.8, 0.2, 1);

  /* Typography */
  --font-sans: "Inter Variable", "Inter", -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "Helvetica Neue", Arial, system-ui, sans-serif;
  --font-display: "Inter Variable", "Inter", -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "Helvetica Neue", Arial, system-ui, sans-serif;
  --font-mono: ui-monospace, "SF Mono", SFMono-Regular, "JetBrains Mono", "Cascadia Code", Menlo, Consolas, monospace;

  /* Shell Dimensions */
  --sidebar-width: 248px;
  --header-height: 56px;
}

html[data-theme="dark"] {
  color-scheme: dark;

  --paper: #161513;
  --paper-2: #121110;
  --surface: #1e1d1b;
  --surface-2: #272523;
  --field: #1a1917;

  --ink: #e6e2da;
  --ink-rgb: 230 226 218;
  --ink-2: #c2bdb3;
  --ink-3: #9a958b;
  --ink-4: #6f6a62;

  --line-soft: #ffffff0f;
  --line-mid: #ffffff1f;
  --edge: #ffffff17;
  --edge-strong: #ffffff33;
  --hover: #ffffff0b;
  --active: #f5f2ea1f;
  --shadow-color: #00000059;

  --accent: #8ea2ff;
  --accent-fg: #111111;
  --focus: #8ea2ff;

  --success: #5fd99a;
  --warning: #f2c14e;
  --danger: #ff7a6e;
  --success-soft: #5fd99a24;
  --warning-soft: #f2c14e24;
  --danger-soft: #ff7a6e24;

  --blue: #7f8fd0;
  --coral: #d08f86;
  --acid: #a9c27f;
  --yellow: #d9c06a;
  --lavender: #a99fcb;
  --pink: #c99ab0;
  --mint: #86bfa1;
  --orange: #cfa074;
  --cyan: #83b9bf;
  --magenta: #b98ec4;
  --tan: #b9a084;
  --rose: #c98ca6;
  --sky: #5fb8de;

  --syn-key: #9cb8ff;
  --syn-string: #a8d8a0;
  --syn-number: #f0b96d;
  --syn-keyword: #d9a2f5;
  --syn-comment: #8f8a80;
  --syn-fn: #7fd1d1;

  --sh-sm: 0 1px 2px #0000004d;
  --sh: 0 1px 2px #00000040, 0 6px 18px #00000047;
  --sh-lg: 0 2px 6px #0000004d, 0 14px 32px #00000059;
  --sh-xl: 0 4px 10px #00000052, 0 22px 48px #00000099;
}

/* Category Context Scopes */
[data-cat="images"] { --cat: var(--blue); }
[data-cat="pdf"] { --cat: var(--coral); }
[data-cat="data"] { --cat: var(--acid); }
[data-cat="developer"] { --cat: var(--lavender); }
[data-cat="text"] { --cat: var(--yellow); }
[data-cat="design"] { --cat: var(--pink); }
[data-cat="files"] { --cat: var(--mint); }
[data-cat="utilities"] { --cat: var(--orange); }
[data-cat="security"] { --cat: var(--cyan); }
[data-cat="media"] { --cat: var(--magenta); }
[data-cat="business"] { --cat: var(--tan); }
[data-cat="social"] { --cat: var(--rose); }
[data-cat="career"] { --cat: var(--sky); }

:root, [data-cat] {
  --cat-soft: color-mix(in srgb, var(--cat) 22%, transparent);
  --cat-tint: color-mix(in srgb, var(--cat) 14%, var(--surface));
}
```

### 2.2 Typography Scale

| Role | Font Family | Size | Weight | Line Height | Tracking | Computed Usage |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| **Hero H1 (Desktop)** | `--font-display` | `80px` | `800` | `0.95` (`76px`) | `-0.04em` | `/developer/` hero title (`md:text-[80px]`) |
| **Hero H1 (Mobile)** | `--font-display` | `48px` | `800` | `0.95` | `-0.04em` | `/developer/` mobile hero (`text-[48px]`) |
| **Hero Subtitle** | `--font-sans` | `17px` / `19px` (`md`) | `500` | `1.375` (`snug`) | `normal` | Hero description (`max-w-2xl`) |
| **Section H2** | `--font-display` | `24px` | `800` | `1.0` | `-0.03em` | `Featured`, `Popular`, `All Developer tools` |
| **Featured Card H3** | `--font-display` | `21px` | `800` | `1.0` | `-0.025em` | Featured tool card heading |
| **Workspace H1** | `--font-sans` | `17px` | `700` | `1.25` | `-0.02em` | Active tool header title |
| **Standard Card H3** | `--font-sans` | `16px` | `700` | `1.1` (`17.6px`) | `-0.02em` | Tool card grid title |
| **Compact Card Title** | `--font-sans` | `13.5px` | `800` | `1.25` | `-0.01em` | Popular tool compact card |
| **Body Default** | `--font-sans` | `14px` | `400`–`500` | `1.45` (`20.3px`) | `normal` | Global `body` baseline (`font-feature-settings: "cv11", "ss01", "ss03"`) |
| **Body Sm / Card Desc** | `--font-sans` | `13px` | `400`–`600` | `1.375` | `normal` | Tool descriptions, compact buttons |
| **Label / Eyebrow** | `--font-sans` | `12px` | `600` | `1.33` | `0.01em` | `.label` (`color: var(--ink-3)`) |
| **Mono Code / Counts** | `--font-mono` | `12.5px` / `11px` | `400`–`700` | `1.625` | `normal` | Editors, sidebar counts, `<kbd>` keys (`10.5px`) |

### 2.3 Spacing, Radii, Elevation & Z-Index Layers

- **Spacing Scale:** Tailwind v4 `--spacing: 0.25rem` (`4px` base unit). Page gutters: `16px` (`px-4`) mobile, `40px` (`md:px-10`) hub desktop/tablet, `32px` (`md:px-8`) `ToolPage` desktop. Max container widths: `1320px` (Hub), `1180px` (`PageFrame` for Recent/Favorites/Settings), `1152px` (`max-w-6xl` wide tool pages), `896px` (`max-w-4xl` standard tool pages).
- **Border Radii:** `3px` (`Kbd` keys, `Works with` tag chips), `4px` (category badge number `04`, sidebar child links), `6px` (`--r-sm` buttons, inputs, icon tiles `sm/md`), `10px` (`--r` standard interactive controls, feature preview icon tile), `14px` (`--r-lg` `.card`, `.card-flat`, `.dropzone`).
- **Elevation & Tactile Classes:**
  - `.card`: `bg-[var(--surface)] border border-[var(--edge)] rounded-[var(--r-lg)] shadow-[var(--sh)]`
  - `.card-flat`: `bg-[var(--surface)] border border-[var(--edge)] rounded-[var(--r-lg)]` (no shadow)
  - `.card-ink`: `bg-[var(--ink)] text-[var(--paper)]` (editorial dark/inverse hero cards on Privacy & feature blocks)
  - `.mark`: `bg-[var(--cat)] text-[var(--on-cat)] rounded-[0.18em] px-[0.14em] inline-block`
  - `.press`: `hover:shadow-[var(--sh-lg)] hover:-translate-y-[1px] active:shadow-[var(--sh-sm)] active:translate-y-0`
  - `.tactile`: `bg-[var(--surface)] border border-[var(--edge)] shadow-[var(--sh-sm)] hover:-translate-x-[1px] hover:-translate-y-[1px] hover:shadow-[var(--sh)] active:translate-x-[2px] active:translate-y-[2px] active:shadow-none disabled:transform-none disabled:shadow-none`
  - `.tactile-primary`: `bg-[var(--ink)] text-[var(--paper)] border border-[var(--edge)] shadow-[2px_2px_0_var(--cat)] hover:shadow-[4px_4px_0_var(--cat)] hover:-translate-x-[1px] hover:-translate-y-[1px] active:shadow-none active:translate-x-[2px] active:translate-y-[2px] disabled:transform-none disabled:shadow-none`
  - Mechanical `<kbd>` keycaps (`Kbd`): `border-[1.5px] border-[var(--edge)] bg-[var(--surface-2)] shadow-[1.5px_1.5px_0_var(--shadow-color)]`
  - Neo-tactile `Switch`: square `rounded-[var(--r-sm)]` track with crisp `rounded-[3px]` thumb
- **Z-Index Layers:**
  - `z-10`: Persistent Sidebar, Tool Header, Tool Footer, Mobile Tool Rail
  - `z-20`: Mobile Top Bar, Mobile Bottom Nav
  - `z-50`: Popovers (`StatusPill`, `Related`, `LanguagePicker`)
  - `z-[100]`: Floating Tooltips (`Tooltip` portal)
  - `z-[200]`: Global `Toaster` notification stack
  - `z-[300]`: `Skip to content` accessible focus link
  - Native Top Layer (`<dialog>.showModal()` — unmounted when closed): Command Palette (`720px`), `ShortcutsModal` (`560px`), `ConfirmDialog` (`520px`), `BottomSheet` (`80vh` mobile drawer)

---

## 3. Component & Anatomy Blueprints

### 3.1 App Shell (`Sidebar`, `MobileTopBar`, `MobileBottomNav`)
- **Desktop & Tablet Sidebar (`>= 768px`, hidden below `768px` via `max-md:hidden`):**
  - Expanded width: `248px` (`--sidebar-width`), background `var(--paper-2)`, right border `1px solid var(--edge)`.
  - Collapsed rail width: `64px` (`w-[64px] items-center`), collapses logo to `BrandMark` (`28×28`), search trigger to `40×40` tactile icon button, category items to `40×40` icon buttons with `Tooltip`.
  - Top bar (`56px` height, `border-b border-[var(--edge)]`): `Wordmark` (`24×24` **UniKit** modular `U` + keystone cube `BrandMark` + bold uppercase `UNIKIT` `17px`) + `Collapse sidebar` icon button (`PanelLeftClose` / `PanelLeftOpen`).
  - Search Trigger (`px-3 pt-3 pb-2`): `.field h-10 w-full rounded-md px-2.5` button with `Search` icon, `"Search everything"`, and `<Kbd combo="mod+k" />` (`Ctrl` `K` on Windows/Linux, `⌘` `K` on macOS).
  - Primary Nav: `Home` (`/`), `Recent` (`/recent/`), `Favorites` (`/favorites/` with live numeric badge & up to 5 inline starred links underneath when expanded); active link uses solid `bg-[var(--ink)] text-[var(--paper)]`.
  - Category Nav (`Tools` label `12px font-semibold text-[var(--ink-3)]`): 12 category rows (`Images 99`, `PDF 62`, `Data 38`, `Developer 134`, `Text 69`, `Design 45`, promo `Career 1` injected after `design`, `Files 17`, `Utilities 91`, `Business 32`, `Social 33`, `Security 36`, `Media 41`). Every row (including `Career 1`) uses shared `SidebarCategoryItem`: `20×20` colored `rounded-[4px]` icon tile (`bg-[var(--cat)] text-[#111]`, flipping to `bg-[var(--surface)] text-[var(--ink)]` when active), label, mono count (`font-mono text-[11px]`), and expand/collapse chevron button revealing quick links connected with a left vertical guide line (`border-l border-[var(--edge)]`) plus `"All {N} →"`.
  - Sidebar Footer (`border-t border-[var(--edge)] py-2.5 px-3`): Inline nav links (`Contact`, `Privacy`, `Settings`) + legible `text-[var(--ink-3)]` copyright notice (`© 2026 UniKit · All Rights Reserved`).
- **Mobile Header & Navigation (`< 768px`, hidden on `/tools/*` routes):**
  - `MobileTopBar` (`56px` height, `bg-[var(--surface)] border-b`): `Wordmark` + `StatusPill` (`Local`) + `LanguagePicker` (`h-8 font-mono text-[11px] font-black`) + `Contact` mail icon button (`36×36`).
  - `MobileCategoryStrip` (inside hub container above Hero): Horizontally scrollable `.chip` row of all categories; active category pill receives `bg-[var(--cat)] text-[#111] shadow-[var(--sh-sm)]`.
  - `MobileBottomNav` (`64px` height + `env(safe-area-inset-bottom)`): 5 equal slots — `Home`, `Browse` (opens 2-column category grid `BottomSheet` with Favorites/Privacy shortcuts), centered raised yellow `Search` square (`40×40 bg-[var(--yellow)]`), `Recent`, `Settings`. Active tab renders an inset `4px` rounded top indicator bar (`after:left-3.5 after:right-3.5 after:h-1 after:rounded-b-[3px]`).

### 3.2 Developer Hub (`/developer/`)
1. **Desktop/Tablet Breadcrumb Header (`56px`, `max-md:hidden`):** `← Home` link + `1px` vertical divider + `04 / 12 · Developer` label + right-aligned `StatusPill` (`o Local` green pill with `1.5px` white-filled status dot, opens `"Processing locally"` popover).
2. **Hero Banner Card (`.card relative overflow-hidden p-6 md:p-10`):**
   - Background: `color-mix(in srgb, var(--cat) 30%, var(--surface))` (soft lavender `#ede9f8`-equivalent in light, muted violet `#373342`-equivalent in dark).
   - Decorative Background Glyph: Oversized `{}` `Code2`/Braces icon (`size-72` desktop / `size-44` mobile) positioned `-end-6 -bottom-10` at `opacity-[0.07]`.
   - Eyebrow: Bordered badge `04` (`bg-[var(--surface)] border-[var(--edge-strong)] rounded-[4px] px-1`) + `Category`.
   - Title `<h1>`: `Developer tools` (`80px` desktop, `48px` mobile, `800` weight).
   - Subtitle: `Formatters, encoders, decoders, generators and references.`
   - Meta row: Dark badge `134 tools` (`bg-[var(--ink)] text-[var(--paper)] rounded-md px-3 py-1.5 font-semibold text-[13px]`) + `.local-note` (`9px` mint dot + `Everything runs locally`).
3. **Featured Section (`mt-12`, hidden when search/type filter active):**
   - Heading `Featured` (`24px font-extrabold`) + horizontal `1px` rule.
   - Grid: `grid-cols-1 gap-5 md:grid-cols-[1.3fr_1fr_1fr]` (first featured card `Regex Tester` gets `1.3fr` width on `>= 768px`!).
   - `ToolCard variant="feature"`: Header strip (`Developer` / `Featured` + star if favorited) → `min-h-[150px]` `.stripes bg-[var(--cat-soft)]` visual art preview (syntax-highlighted regex preview for `Regex Tester`, inline red/green diff snippet for `Diff Checker`, tilted rotated lavender key tile for `JWT Decoder`) → body (`sm` `ToolIcon` + `21px` title + `14px` description + `Open →` footer link).
4. **Popular Section (`mt-12`, hidden when search/type filter active):**
   - Heading `Popular` + `1px` rule.
   - Grid: `grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4` (`269px` × 4 cols at `1440px`; 2 cols at `768px`; 1 col at `390px`).
   - `ToolCard variant="compact"`: Horizontal `min-h-[64px]` card (`sm` `32×32` `ToolIcon` + bold `13.5px` title + 2-line `12px` description + hover-revealed `ArrowUpRight`).
5. **All Developer Tools Directory (`mt-12`):**
   - Header Row: Heading `All Developer tools` + flex `1px` rule + inline search box (`#cat-search`, `.field h-10 sm:w-72`, placeholder `"Filter 134 tools"`, `/` global hotkey focus, clear `X` button when non-empty).
   - Sort Bar (`mb-3 flex-wrap gap-2`): Label `Sort` + `.chip` toggles (`Recommended`, `Popular`, `Recently used`, `A–Z`); active uses `.chip-on` (`bg-[var(--ink)] text-[var(--paper)]`).
   - Input Type Filter Bar (`mb-5 flex-wrap gap-2`): `.chip` toggles (`All`, `Works with Text 33`, `Works with JSON 17`, `Works with HTML 5`, `Works with Image 5`, `Works with SQL 3`, `Works with CSV 2` with `font-mono text-[10px] opacity-70` count).
   - Grid: `grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4` (`266px` × 4 cols at `1440px`, `212px` × 2 cols at `768px`, `358px` × 1 col at `390px`).
   - `ToolCard variant="standard"`: `min-h-[148px] p-4 flex-col gap-3`. Top row: `md` (`40×40`) `ToolIcon` + top-right either `Star` + bordered `accepts` badge (`rounded-[3px] border-[1.5px] px-1 text-[9.5px] leading-4 font-semibold`, e.g. `Text`, `JSON`, `Text · JSON`, `SQL`) OR `ArrowUpRight` icon. Bottom block: `16px` title + 2-line clamped `13px` description.
   - Zero-Match Empty State: `.card-flat stripes p-8 text-center` displaying `"No tools match “{query}”"` + `"Try a different word, or search everything with ⌘K."`
6. **Other Categories Footer Strip (`mt-16 border-t border-[var(--edge)] pt-6`):**
   - `Other categories` label + wrapping `.chip` category links with `20×20` tinted icon tile.

### 3.3 Command Palette (`Cmd+K` / `Ctrl+K`)
- `<dialog>` modal (`w-[min(94vw,720px)] mt-[11vh] max-md:mt-3 rounded-xl glass-floating anim-pop`).
- Top input bar (`h-16 border-b px-5`): `20px` `Search` icon + `18px` transparent input (`placeholder="Search tools, categories, recent files…"`) + `<Kbd combo="esc" />`.
- Scrollable results listbox (`max-h-[min(60vh,460px)] p-2`): Section group headers (`Favorites`, `Recent`, `Recent files`, `Categories`, `Tools`, `Navigation`). Each row (`h-12 rounded-md border-2 px-2.5`): `ToolIcon size="sm"` + bold `14.5px` label + truncated `12px` hint + right `CornerDownLeft` arrow or `<Kbd />`. Active/hovered row highlights in `bg-[var(--yellow)] text-[#111] border-[var(--edge)]`!
- Footer (`h-11 border-t bg-[var(--surface-2)] px-5 text-xs font-semibold`): `↑ ↓ navigate` · `↵ open` · right-aligned `.local-note` (`548 tools · runs locally`).

### 3.4 Tool Workspace Shell (`ToolShell`)
Every `/tools/[id]/` route renders inside `ToolShell`:
- **Workspace Header (`h-[56px] border-b bg-[var(--surface)] px-2 md:px-4`):**
  - Mobile back link (`ArrowLeft` to category) · `ToolIcon size="md"` (`max-md:hidden`) · Breadcrumb link (`categoryName` -> `/{category}/`) + `<h1>` (`17px font-bold`) · Favorite `Star` toggle (`IconButton`) · `Related` popover (`Waypoints` icon, 6 tools + `"All {category} tools →"`) · `ToolActions` portal slot (`ml-auto`) · `StatusPill` (`max-md:hidden`) · Mobile `Search` button (`md:hidden`).
- **Optional Hint Banner:** If `tool.hint` exists, dismissible `bg-[var(--cat)] text-[#111] px-4 py-2` strip with `Lightbulb` icon and `X`.
- **Workspace Content Slot:** Fluid `min-h-0 flex-1` rendering one of the 6 Workspace Archetypes (detailed in [architecture.md](./architecture.md)).
- **Desktop Status Footer (`h-7 border-t bg-[var(--surface)] px-4 text-[11.5px] text-[var(--ink-3)] max-md:hidden`):**
  - Left: `8px` status dot (`bg-[var(--mint)]` ready/success, `bg-[var(--coral)]` error, `Loader2` spinner busy) + `aria-live="polite"` status string (`"Ready"` default, e.g. `"2 matches · 2.7 ms"`, `"385 → 308 bytes (−20%)"`).
  - Right: `"Runs in this browser · nothing uploaded"`.
- **Toasts & Error Notices:**
  - `Toaster` (`fixed bottom-10 max-md:bottom-20 left-1/2 -translate-x-1/2 z-[200]`): dark ink pill (`bg-[var(--ink)] text-[var(--paper)] shadow-[4px_4px_0_var(--cat)]`), auto-dismisses after `2200ms` (max 3 stacked).
  - `ErrorNotice` (`role="alert"`): `rounded-[var(--r-lg)] border bg-[var(--surface)] p-4 shadow-[4px_4px_0_var(--danger)]` with coral icon badge, uppercase bold title, reason, corrective action, and optional `Try again` / dismiss button.

### 3.5 Utility Pages (`Contact`, `Privacy Center`, `Settings`)
- **`/contact/` ([ContactClient.tsx](file:///C:/Users/bicky/OneDrive/Desktop/Projects/UniKit/src/components/pages/ContactClient.tsx)):** Editorial `52px`/`80px` heading above a 2-column primary destination grid (**Direct Email** `rohitttworkinfo@gmail.com` with `Send Email` + `Copy email`, **Bug Tracker & Feature Requests** `https://github.com/rohitt08/website-reverse-engineer-skill/issues`), a 3-column guidance grid (`REPORT A BUG`, `REQUEST A TOOL`, `SAY HI`), the interactive bug-report template copier card, and footer links to Privacy Center.
- **`/privacy/` ([PrivacyClient.tsx](file:///C:/Users/bicky/OneDrive/Desktop/Projects/UniKit/src/components/pages/PrivacyClient.tsx)):** Dark `.card.card-ink` editorial hero (`YOUR FILES STAY HERE.` with tilted cyan `.mark`), followed by bordered 2-column (`220px` uppercase left heading + prose) explanations covering zero uploads, network boundaries, local storage quota with live `Erase local data` confirmation, offline SW caching, a live 6-item **Browser Capabilities** grid (`Web Workers`, `OffscreenCanvas`, `Web Crypto`, `WebP`, `AVIF`, `File System Access`), limitations, and contact links.
- **`/settings/` ([SettingsClient.tsx](file:///C:/Users/bicky/OneDrive/Desktop/Projects/UniKit/src/components/pages/SettingsClient.tsx)):** Editorial `52px`/`80px` heading with 7 bordered 2-column rows (`THEME` 50/50 split preview cards `LIGHT`/`DARK`/`SYSTEM`, `SHELL LANGUAGE` 9-language local selector, `RECENT FILES`, `KEEP COPIES`, `SIDEBAR` collapse toggle, `HISTORY & FAVORITES` counters/clear actions, and `LOCAL DATA` danger erase dialog).

---

## 4. Responsive & Interaction Matrix

| Breakpoint | Viewport Audited | Sidebar | Top / Bottom Bars | Featured Grid | Popular Grid | All Tools Grid | Tool Workbench Layout |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| **Mobile (`<640px`)** | `390 × 844` | Hidden (`max-md:hidden`) | `MobileTopBar` (`56px`) + `MobileCategoryStrip` + `MobileBottomNav` (`64px`) | `1 col` (`358px`) | `1 col` (`358px`) | `1 col` (`358px`) | Stacked vertical (`grid-rows-2`), inspector opens via `BottomSheet` |
| **Small (`>=640px`, `sm`)** | — | Hidden until `768px` | Mobile bars until `768px` | `1 col` | `2 cols` | `2 cols` | Stacked vertical (`<768px`) |
| **Tablet (`>=768px`, `md`)** | `768 × 1024` | Visible (`248px` or collapsed `64px`) | Desktop Breadcrumb Header (`56px`), Mobile bars hidden | `3 cols` (`1.3fr 1fr 1fr`) | `2 cols` (`214px` each) | `2 cols` (`212px` each) | Dual-pane `md:grid-cols-2` enabled; `ToolLayout` desktop inspector activates at `768px` (`useIsDesktop`) |
| **Desktop (`>=1024px`, `lg`)** | — | Visible (`248px` / `64px`) | Desktop Header (`56px`) + Workspace Footer (`28px`) | `3 cols` (`1.3fr 1fr 1fr`) | `4 cols` | `3 cols` | `lg:grid-cols-2` dual editors, `lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)]` calc layout |
| **Wide (`>=1280px`, `xl`)** | `1440 × 900` | Visible (`248px` / `64px`) | Desktop Header (`56px`) + Workspace Footer (`28px`) | `3 cols` (`422px / 325px / 325px`) | `4 cols` (`269px` each) | `4 cols` (`266px` each) | Full `1320px` hub width, `288px`–`340px` right inspector panels |

### Interaction & Accessibility Motion Rules
- Micro-interactions animate ONLY `transform`, `box-shadow`, `background-color`, `color`, and `opacity` using `--dur-fast` (`120ms`), `--dur` (`180ms`), `--dur-slow` (`240ms`), and `--ease` (`cubic-bezier(0.2, 0.8, 0.2, 1)`).
- `:focus-visible` renders a crisp `3px solid var(--focus)` outline with `2px` offset (`#3554f5` light / `#8ea2ff` dark). Inputs/fields show `box-shadow: 3px 3px 0 var(--focus)` on focus, and `3px 3px 0 var(--danger)` when `aria-invalid="true"`.
- `@media (prefers-reduced-motion: reduce)` forces `transition-duration: 0.01ms !important` and `animation-duration: 0.01ms !important`.
- Lazy-loaded tool fallback renders a centered pill card with spinning `Loader2` icon and `"Loading tool…"` (`role="status"`).

---

## 5. UniKit Brand Identity, Logo & Asset Specifications

All UI surfaces use the `--paper`, `--surface`, `--ink`, `--cat`, and tactile elevation tokens defined above; brand identity lives cleanly in `BrandMark`, `src/config/site.ts`, and `public/` assets:

| Brand Asset / Lever | File / Token | UniKit Value | Usage & Design Notes |
| :--- | :--- | :--- | :--- |
| **Brand Name & Domain** | `siteConfig.ts`, `metadataBase` | `"UniKit"` (`UNIKIT` wordmark), `"UniKit.site"` (`https://unikit.site`) | Sidebar, mobile top bar, mobile drawer, `<title>`, OpenGraph, canonical URLs, JSON-LD, `sitemap.xml`, `robots.txt` |
| **SVG Logo Mark (`U` + Keystone Block)** | `BrandMark`, `public/logo.svg`, `public/favicon.svg`, `public/icon.svg` | Rounded `#111111` squircle badge (`rx="5"` on `24×24`), cream geometric **`U`** channel (`#fdfcf9`), centered yellow keystone unit (`#ffd84d`), cobalt (`#4d6fff`) left precision rail, and acid-mint (`#b8f34a`) keystone datum square | Crisp legibility at `16px` favicon, `20px–28px` navbars, and `512px` PWA icon |
| **Raster Icons & Touch** | `public/favicon.ico`, `public/apple-touch-icon.png`, `public/icon-192.png`, `public/icon-512.png` | Multi-size `.ico` (`16/32/48`), `180×180` iOS icon, `192×192` & `512×512` PWA manifest PNGs | Linked in `RootLayout` metadata and `manifest.webmanifest` / `manifest.json` |
| **OpenGraph Social Card** | `public/og.png` (`1200×630`) | Grid-paper canvas (`#f7f5f0`), large UniKit geometric badge + bold `UNIKIT` lockup, headline (`"Everything you need. Nothing leaves your device."`), yellow pill `[ UniKit.site ]` with solid `#111111` offset shadow, monospace spec line | Referenced by `og:image` and `twitter:image` across all routes |
| **Paper & Surface Palette** | `--paper`, `--paper-2`, `--surface`, `--surface-2`, `--field` | `#f7f5f0`, `#f2efe8`, `#fdfcf9`, `#efebe3`, `#ffffff` | Archival paper canvas & warm obsidian dark theme |
| **Primary Accent & Highlight** | `--accent`, `--focus`, `--yellow`, `--lavender` | `#3554f5`, `#f6dc84`, `#d2c9f0` | Focus rings, Command Palette highlight, developer hub category tint |
| **Footer & Attribution** | `Sidebar`, `MobileBottomNav`, `PrivacyClient`, `ContactClient`, `SettingsClient` | `© 2026 UniKit · All Rights Reserved` | Pinned desktop sidebar footer, mobile Browse sheet footer, Home footer, Contact, Privacy, & Settings |
| **SEO & AI Discovery** | `layout.tsx`, `sitemap.ts`, `llms.ts`, `robots.txt`, `metadata.ts` | Google verification tag (`<meta name="google-site-verification">`), optional Bing `msvalidate.01`, OpenGraph (`1200×630`), JSON-LD, `/sitemap.xml`, `/llms.txt`, `/llms-full.txt` | Complete search crawler & LLM assistant indexability without runtime tracking |
