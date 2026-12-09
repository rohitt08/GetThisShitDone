# Design System & UI/UX Direction (`design.md`)

**Brand & Production Target:** `https://unikit.site` (UniKit Local Toolbox)
**Cross-References:** [rules.md](./rules.md) · [README.md](./README.md)

---

## 1. Aesthetic Philosophy: Warm Drafting Studio

UniKit uses a tactile **60-30-10 Matte Drafting Studio** aesthetic engineered for zero-noise scanning, crisp instrument precision, and strict WCAG AA contrast across 548+ client-side tools:

- **Strict 60-30-10 Color System:**
  - **60% Dominant Canvas (`--paper`):** Warm stone canvas `#F5F2EB` (`#171412` dark companion).
  - **30% Secondary Surfaces & Ink (`--surface`, `--paper-2`, `--surface-2`, `--edge`, `--ink`):** Warm linen panels/cards `#EAE4D7`, subtle recessed header wells `#E0D8C7`, recessed matte fields `#FAF8F3`, crisp `1px` structural stone dividers (`#CEC5B2` / `#B5A891`), and deep charcoal ink `#1C1917` / `#44403C` / `#57534E`.
  - **10% Primary Accent (`--accent`, `--focus`, `--accent-ink`):** Burnt copper-orange `#EA580C` for primary CTAs (paired with `#171310` foreground for `5.19:1` AA small-text contrast), active navigation indicators, active controls, and focus rings, plus `#9A3412` for inline text links (`>= 5.8:1` AA on `#EAE4D7` and `#F5F2EB`).
- **Flat Matte 6px Geometry & Zero Ornamental Noise:** Every container, button, input, chip, modal, and panel adopts crisp `6px` corners (`--r: 6px`), flat matte solid fills, and `1px` structural borders. Decorative gradients, drop shadows, glassmorphism blurs, rotated shapes, `.stripes` hatches, and watermark glyphs are prohibited. (Only image-editing tools retain `.checker` as a functional transparency indicator.)
- **8px Spacing Rhythm & Compact Headers:** All spacing follows an `8px` rhythm (`8px`, `16px`, `24px`, `32px`, `48px`). Tall decorative heroes are replaced with compact left-aligned functional headers (`<= 36px` H1) focused on immediate tool launch.

---

## 2. Design Tokens Specification (`src/app/globals.css`)

Hardcoded visual hex/RGB values outside `globals.css` are prohibited (see [rules.md](./rules.md)).

### 2.1 Color, Radius & Typography Tokens

```css
:root {
  color-scheme: light;

  /* 60% Dominant Canvas */
  --paper: #F5F2EB;

  /* 30% Secondary Surfaces */
  --paper-2: #EAE4D7;
  --surface: #EAE4D7;
  --surface-2: #E0D8C7;
  --surface-hover: #E3DCCD;
  --field: #FAF8F3;

  /* Ink Hierarchy (WCAG AA on #F5F2EB & #EAE4D7) */
  --ink: #1C1917;       /* ~13.8:1 on #EAE4D7, 15.6:1 on #F5F2EB */
  --ink-rgb: 28 25 23;
  --ink-2: #44403C;     /* ~8.1:1 on #EAE4D7, 9.2:1 on #F5F2EB */
  --ink-3: #57534E;     /* ~6.0:1 on #EAE4D7, 6.8:1 on #F5F2EB */
  --ink-4: #6C665E;     /* ~4.52:1 on #EAE4D7, 5.1:1 on #F5F2EB */

  /* 1px Structural Borders & Hover States */
  --line-soft: #DDD5C4;
  --line-mid: #CEC5B2;
  --edge: #CEC5B2;
  --edge-strong: #B5A891;
  --hover: #1C19170D;
  --active: #1C19171A;
  --on-cat: #1C1917;
  --cat: #EAE4D7;

  /* 10% Accent & Focus */
  --accent: #EA580C;
  --accent-hover: #DC4E07;
  --accent-fg: #171310;  /* 5.19:1 WCAG AA */
  --accent-ink: #9A3412; /* >=5.8:1 WCAG AA text links */
  --accent-soft: #EA580C1F;
  --focus: #EA580C;

  /* Semantic Status Colors */
  --success: #15693B;
  --warning: #8F4F00;
  --danger: #B91C1C;
  --danger-fg: #FFFFFF;
  --success-soft: #15693B1A;
  --warning-soft: #8F4F001A;
  --danger-soft: #B91C1C1A;

  /* Unified 6px Corner Geometry */
  --r-xs: 4px;
  --r-sm: 6px;
  --r: 6px;
  --r-lg: 6px;
  --bw: 1px;
}

html[data-theme="dark"] {
  color-scheme: dark;

  --paper: #171412;
  --paper-2: #221E1A;
  --surface: #221E1A;
  --surface-2: #2C2722;
  --surface-hover: #29241F;
  --field: #12100E;

  --ink: #F5F2EB;
  --ink-rgb: 245 242 235;
  --ink-2: #D6CFC2;
  --ink-3: #ABA294;
  --ink-4: #8A8174;

  --line-soft: #332E28;
  --line-mid: #403931;
  --edge: #38322C;
  --edge-strong: #4D453C;
  --hover: #F5F2EB0D;
  --active: #F5F2EB1A;
  --on-cat: #F5F2EB;
  --cat: #221E1A;

  --accent: #EA580C;
  --accent-hover: #F97316;
  --accent-fg: #171310;
  --accent-ink: #FB923C;
  --accent-soft: #EA580C29;
  --focus: #EA580C;
}
```

### 2.2 Typography System (`next/font/google`)

| Role | Font Family | Weights | Tracking / Sizing | Usage |
| :--- | :--- | :--- | :--- | :--- |
| **Headings** | `Plus Jakarta Sans` (`--font-display`) | `600`, `700` | `-0.025em` to `-0.03em` (`24px`–`36px` titles) | Page `<h1>`, section `<h2>`, card `<h3>` titles |
| **Body & Controls** | `Inter` (`--font-sans`) | `400`, `500` | Normal (`13px`–`15px`) | Prose, form labels, buttons, tabs, navigation links |
| **Code & Technical Values** | `JetBrains Mono` (`--font-mono`) | `400`, `500` | `tabular-nums` (`11px`–`13px`) | Editors, counts, byte sizes, specs, `<kbd>` keys |

### 2.3 Iconography

All UI icons use `lucide-react` exclusively with uniform **`1.75px` stroke weight** (`strokeWidth={1.75}`).

---

## 3. Structural Layout & Components

### 3.1 Top Utility Command-Bar & Slide Drawer (`AppShell`, `NavigationBar`, `NavDrawer`)
- **Top Sticky Command-Bar (`56px`, `#EAE4D7`, `1px` bottom border):**
  - Left: Menu/Directory toggle button + `BrandMark` (`6px` architectural keycap mark) + `UNIKIT` wordmark + desktop `Categories` drawer trigger.
  - Center: Integrated Search Trigger (`Search 548 tools, formats, actions…` + `Ctrl+K` keycap, `#FAF8F3` `6px` box).
  - Right: Primary route links (`Home`, `Recent`, `Favorites`, `Settings`, `Privacy`) + `Local` indicator pill + Language selector on mobile.
- **Navigation Drawer (`NavDrawer`, clean `<dialog>` slide-over from left):**
  - Houses quick nav links, all 12 categories + expandable `Career` (`1` + `Expand Career tools` chevron) section, and pinned footer attribution `© 2026 UniKit · All Rights Reserved`.
- **Page Footer (`AppFooter`):** Rendered cleanly at the bottom of standard directory/utility pages (`© 2026 UniKit · All Rights Reserved`, Privacy, Contact, Settings, Issues).

### 3.2 Home, Category Hubs & Tool Workspaces
- **Home (`/`):** Asymmetric 2-column top workbench (`7` cols left compact header + quick-launch pills; `5` cols right live Dropzone) over a **3-column** category grid and a 2-column popular tools + Career spotlight row.
- **Category Hubs (`/[category]/`):** Compact left-aligned header bar with inline `#cat-search` filter and `134 tools` counter badge, crisp **3-column** Featured spec grid with top `2px` `#EA580C` accent line, and **3-column** All Tools directory grid.
- **Split-Pane Tool Workspaces (`DualPaneLayout`, `WorkbenchPane`):** Unified outer `6px` `#EAE4D7` frame with `1px` center divider, `36px` `#E0D8C7` toolbar headers, monospace metrics, and matching action pills (`Sample`, `Open file`, `Swap`, `Copy`, `Clear`, `Download`).
