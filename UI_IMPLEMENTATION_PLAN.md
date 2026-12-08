# UI/UX Overhaul Implementation Plan — Clash Royale Deck Analytics

> **Status:** Implemented (30 commits on `main`, verified with `npm run lint` and `npm run build`)  
> **Scope:** Complete frontend audit, design system architecture, UX/accessibility overhaul, and prioritized implementation roadmap for `frontend/`.  
> **Note on Tooling:** No external "Impeccable" skill/plugin is installed in this workspace environment; this plan applies Impeccable-aligned design principles—intentional typography, restrained semantic color, elimination of generic AI "UI slop," structural clarity, and verifiable UX improvements—grounded directly in the existing codebase.

---

## 1. Current UI/UX Audit & Identified Problems

A full inspection of `frontend/index.html`, `frontend/tailwind.config.js`, `frontend/src/index.css`, all 8 components in `frontend/src/components/`, and all 5 pages in `frontend/src/pages/` revealed the following issues:

### 1.1 Design System & CSS Technical Debt
- **Conflicting Font Stacks:** `index.html` loads `Inter` and `Outfit`, `index.css` imports `Plus Jakarta Sans` and `Space Grotesk` via `@import url(...)`, `tailwind.config.js` defines `display: ['Outfit']` and `body: ['Inter']`, and `index.css` overrides `body` to `Plus Jakarta Sans`. `Layout.jsx` even mixes `font-display` and `font-mono` on the same element (`ROYALE`).
- **Global `!important` Overrides:** `index.css` (lines 159–164) forces `.text-slate-500` and `.text-slate-400` to `#94a3b8` and `#cbd5e1` with `!important`, breaking Tailwind utility predictability and muting contrast hierarchy.
- **Unused / Slop CSS Utilities:** `index.css` defines `.glow-cyan`, `.glow-gold`, `.text-glow-gold`, `.text-glow-cyan`, `.cr-card-wrapper`, `.card-badge`, `.gradient-text-gold`, `.gradient-text-cyan`, `.animate-pulse-glow`, and `.recharts-custom-tooltip`—most unused or contributing to generic neon/glassmorphism clutter.
- **Non-Existent Tailwind Classes:** `CardImage.jsx` uses `bg-magenta-500 border-magenta-300` alongside a gradient; `DeckEvaluator.jsx` uses `active:scale-98`, `text-slate-450`, and `hover:border-slate-750` (none of which exist in the Tailwind config).
- **Unused Theme Tokens:** `tailwind.config.js` defines `crown` and `dark` color scales that are ignored across components in favor of ad-hoc `slate-*`, `indigo-*`, `cyan-*`, and hex values (`#070b13`, `#0b0f19`, `#0c1220`).

### 1.2 "UI Slop" & Visual Noise
- **Excessive Glassmorphism & Glows:** Nearly every container uses `.glass-panel` / `.glass-card` with `backdrop-blur`, translucent borders, and neon box-shadows (`shadow-[0_0_20px_...]`, `drop-shadow(0 0 6px ...)`).
- **Distracting Animations:** `CardImage.jsx` runs `animate-[pulse_3s_infinite]` on all Legendary cards; `DeckEvaluator.jsx` pulses the Trophy icon; `ErrorDisplay.jsx` pulses the error icon; `Layout.jsx` and `LoadingSpinner.jsx` add `blur-md` / `blur-xl` halos.
- **Fake / Static Metrics & Raw Markdown:**
  - `MatchupPredictor.jsx` (line 281) hardcodes `"Model Confidence: High"` regardless of actual model output.
  - `DeckEvaluator.jsx` renders literal markdown asterisks `**Evaluate Synergy**` (line 224) and `**{data.weakest_card}**` (line 357) in JSX.

### 1.3 Page-by-Page UX & Usability Flaws
- **`Layout.jsx` (Navigation & Chrome):**
  - Redundant mobile navigation: both a top hamburger menu (`mobileMenuOpen`) AND a fixed bottom tab bar (`navItems.slice(0, 5)`).
  - Bottom tab bar truncates labels via `item.label.split(' ')[0]`, producing **two tabs both labeled `"Deck"`** (`Deck Leaderboard` and `Deck Evaluator`).
  - Sidebar header mixes 3 competing text styles (`ROYALE`, `Analytics`, `ML Matchup & Deck Assistant`).
- **`Dashboard.jsx` (Home Route `/`):**
  - Acts as a static 4-card directory with `/mockups/*.jpg?v=3` thumbnails and zero live meta data, zero dataset/model overview, and zero quick actions into top meta decks.
- **`Leaderboard.jsx`:**
  - `minGames` is hardcoded to `5`, yet the empty state tells users to *"Try lowering the match threshold slider"*—a slider that does not exist.
  - No search, card inclusion filter, or archetype filter.
  - Deck cards omit elixir cost badges on `CardImage`, omit average elixir display, and have no "Copy / Share Deck" or quick-inspect summary.
- **`CardAnalysis.jsx` & `CardPerformanceChart.jsx`:**
  - No card search input and no sorting controls for the 123+ cards.
  - Grid mode hides `win_rate_diff`, `matches_played`, and `rarity` inside a `group-hover:opacity-100` full-card overlay—completely inaccessible on touchscreens and via keyboard.
  - `CardPerformanceChart.jsx` uses `fontSize={9}`/`10` with a fixed `width={110}` Y-axis that clips longer card names.
- **`DeckSelector.jsx` & `DeckEvaluator.jsx`:**
  - `DeckSelector` constrains 120+ cards inside a fixed `h-64` scroll box with only text search (no elixir cost or rarity filters) and dims selected cards to `opacity-30 grayscale`.
  - Removing a card relies on a hover-only red `X` overlay (unclear on touch).
  - Card level inputs (`1–16`) lack quick presets (e.g., Tournament Standard `11`, Max `15`/`16`) and lack clear validation feedback.
- **`MatchupPredictor.jsx`:**
  - `deck1Levels` and `deck2Levels` state hooks exist (lines 50–51) but have no UI controls, so users cannot adjust card levels for matchups.
  - No empty/initial state below the Predict button before a simulation is run.
  - No "Swap Decks" button to flip Blue/Red corners.
  - Grid uses `items-center`, causing vertical misalignment between the two deck builders when search/scroll states differ.

### 1.4 Accessibility & Responsiveness Gaps
- Multiple icon-only buttons lack `aria-label` (`Layout.jsx` menu toggle, `DeckSelector.jsx` clear search, `DeckEvaluator.jsx` & `MatchupPredictor.jsx` reset buttons).
- Inputs use `focus:outline-none` without `focus-visible:ring-*` replacements, breaking keyboard navigation visibility.
- `DataTable.jsx` uses `rowIndex` as React `key` and lacks sortable column headers.

---

## 2. Overall Design Direction & Rationale

### Design Personality: **Tactical Telemetry**
Clash Royale analytics is a competitive strategy and statistical modeling tool—not a generic SaaS marketing site and not a flashy arcade slot machine. The interface should feel like a **precision esports tactical console**: dark, high-contrast, structured, and calm, where the **cards themselves** provide the color and visual richness while the surrounding chrome stays disciplined and legible.

### Core Principles
1. **Surface Discipline over Glassmorphism:** Replace translucent `glass-panel` / `backdrop-blur` layers and neon glows with a crisp 3-tier solid surface hierarchy (`canvas` -> `surface` -> `elevated`) separated by 1px hairline borders.
2. **Typography Built for Scannability:** Standardize on **two** intentional typefaces—`Space Grotesk` (or `Outfit`) for page/section headings and `Inter` for dense UI/tables, paired with `tabular-nums` (`font-variant-numeric: tabular-nums`) on all win rates, elixir costs, ranks, and match counts.
3. **Restrained, Purposeful Color:** Reserve bright accents for semantic meaning:
   - **Primary Action / Focus:** Royal Indigo (`#4f46e5` / `#6366f1`)
   - **Meta / Crown Gold:** Muted Amber (`#eab308` / `#f59e0b`) strictly for S-tier/historical ranks
   - **Semantic Status:** Emerald (favored / underrated / positive delta), Rose/Red (underdog / overrated / threat), Slate (neutral / even)
4. **Zero Fake Data, Zero Hidden Touch Interactions:** Remove hardcoded confidence badges, fix raw markdown strings, and surface key metrics directly on cards without hover-only traps.

---

## 3. Proposed Design System

### 3.1 Color Tokens (CSS Variables + Tailwind Extension)
| Token Role | Hex / Value | Usage |
|---|---|---|
| `--bg-canvas` | `#090d16` | App background |
| `--bg-surface` | `#111827` | Primary cards, sidebar, panels |
| `--bg-elevated` | `#1a2234` | Nested items, table headers, inputs |
| `--border-subtle` | `rgba(148, 163, 184, 0.14)` | Standard 1px container borders |
| `--border-strong` | `rgba(148, 163, 184, 0.28)` | Hover / active borders |
| `--text-primary` | `#f8fafc` | Headings, primary values |
| `--text-secondary` | `#cbd5e1` | Body copy, labels |
| `--text-muted` | `#94a3b8` | Captions, table headers, metadata |
| `--accent-primary` | `#6366f1` | Active nav, primary CTAs, focus rings |
| `--semantic-win` | `#10b981` | Positive win rate delta, favored |
| `--semantic-loss` | `#f43f5e` | Negative delta, underdog, errors |
| `--semantic-warn` | `#f59e0b` | Even matchup, historical rank |

### 3.2 Typography Scale
- **Font Families:**
  - `font-display`: `Space Grotesk` (headings, rank numbers, VS badge)
  - `font-sans`: `Inter` (body, controls, tables, descriptions)
  - `font-mono`: `JetBrains Mono` or system monospace with `tabular-nums` for percentages, Wilson scores, and elixir.
- **Scale:**
  - Page Title: `text-xl sm:text-2xl font-bold tracking-tight`
  - Section Title: `text-sm font-semibold uppercase tracking-wider text-slate-300`
  - Card Title: `text-sm font-semibold text-white`
  - Body / Helper: `text-sm` (`14px`) or `text-xs` (`12px`)—eliminate sub-`10px` (`text-[8px]` / `text-[9px]`) micro-text wherever readability suffers.

### 3.3 Spacing, Radii & Elevation
- **Spacing:** Consistent `4px` base (`p-4` compact, `p-5`/`p-6` panels, `gap-4`/`gap-6` grids, `space-y-6` page sections).
- **Radii:** `rounded-lg` (`8px`) for buttons/inputs/badges, `rounded-xl` (`12px`) for cards/panels—avoid `rounded-3xl` everywhere.
- **Elevation:** Flat 1px borders; reserve shadows strictly for dropdowns/drawers/tooltips.

### 3.4 Shared Component Primitives (to standardize)
- `Panel` / `SectionHeader`: Unified container & header pattern replacing `.glass-panel` / `.glass-card`.
- `Button` variants: `primary`, `secondary`, `ghost`, `danger` with consistent heights (`h-9`, `h-10`, `h-11`) and `focus-visible` rings.
- `Badge` / `StatusPill`: Unified semantic pills for Meta Tiers (`S/A/B`) and Card Status (`Underrated`, `Strong/Meta`, `Weak/Niche`, `Overrated`).
- `EmptyState`: Reusable, actionable empty state component.

---

## 4. Pages & Components Requiring Changes

| Area | Current State | Planned Overhaul |
|---|---|---|
| **Global Styles & Config** (`index.html`, `tailwind.config.js`, `index.css`) | 4 competing fonts, `!important` color overrides, neon/glass CSS | Clean 2-font setup (`Space Grotesk` + `Inter`), semantic CSS variables, remove glow/glass classes and `!important` rules |
| **App Shell** (`Layout.jsx`) | Redundant mobile drawer + bottom bar with duplicate `"Deck"` labels, 3-line logo lockup | Single responsive navigation (sidebar on `lg+`, clean bottom bar with distinct short labels `Home`, `Decks`, `Cards`, `Builder`, `Matchup` on mobile), simplified brand lockup, accessible `aria-label`s |
| **Dashboard** (`Dashboard.jsx`) | Static 4-card page with mockup images and no live data | Live meta command center: API/dataset summary strip (total decks/cards/model status), Top 3 Meta Decks preview from `/leaderboard`, Top Underrated/Overperforming cards from `/card-stats`, plus concise tool launchpad |
| **Deck Leaderboard** (`Leaderboard.jsx`) | Hardcoded `minGames=5` (with false slider message), no search/filters, no elixir display | Add working `minGames` slider/filter, card search & archetype filter, display average elixir + card elixir badges, add "Copy Deck" action, clean up card layout |
| **Card Analytics** (`CardAnalysis.jsx`, `CardPerformanceChart.jsx`) | No search, no sort, hover-only stats overlay, clipped chart labels | Add card search + sort selector (Win Rate, Popularity, Margin, Matches), replace hover-only overlay with always-visible compact metrics on cards, widen chart Y-axis & improve tooltip/axis legibility |
| **Deck Evaluator** (`DeckEvaluator.jsx`, `DeckSelector.jsx`) | Raw `**` markdown, fixed `h-64` picker with no filters, no level presets | Fix markdown strings, add elixir/rarity filter tabs to `DeckSelector`, add explicit remove button on selected cards (touch-friendly), add "Set All Levels" preset (`11` Tournament / `15` Max), refine `WinRateGauge` without SVG glow |
| **Matchup Predictor** (`MatchupPredictor.jsx`) | Unused level state, hardcoded `"Model Confidence: High"`, no empty state, no deck swap | Remove fake confidence label, add collapsible "Adjust Card Levels" per corner (wiring `deck1Levels`/`deck2Levels`), add "Swap Corners" button, add initial empty state, align grid with `items-start` |
| **Shared Primitives** (`CardImage.jsx`, `DataTable.jsx`, `ErrorDisplay.jsx`, `LoadingSpinner.jsx`) | Pulse animations, invalid Tailwind classes, non-sortable table | Remove `animate-pulse` on Legendary cards/icons, fix `bg-magenta-500`, add client-side column sorting & stable keys to `DataTable`, clean up spinner/error states |

---

## 5. Component Architecture Improvements

1. **Extract Reusable UI Primitives (`frontend/src/components/ui/`):**
   - `Button.jsx`, `Badge.jsx`, `Panel.jsx`, `EmptyState.jsx`, `SegmentedControl.jsx` (replacing duplicated tab switchers in `Leaderboard.jsx` and `CardAnalysis.jsx`).
2. **Consolidate Deck Utilities (`frontend/src/utils/constants.js`):**
   - Move `getDeckArchetype`, `getMetaTier`, `AIR_CARDS`, `SPELLS`, `TANKS`, and `formatPercent` into `utils/constants.js` (or `utils/deckStats.js`) instead of duplicating/inlining them in pages.
   - Add a `copyDeckToClipboard` helper with transient "Copied" feedback.
3. **Enhance `DataTable.jsx`:**
   - Support optional `sortable: true` per column, stable `rowKey` prop, and clear sort indicators (`ArrowUpDown`).
4. **Enhance `DeckSelector.jsx`:**
   - Support optional `compact` mode for side-by-side `MatchupPredictor` usage, elixir/rarity filter pills, and accessible `<button>` remove triggers on each slot.

---

## 6. Responsive & Accessibility Improvements

- **Keyboard & Focus:** Add `focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 focus-visible:ring-offset-2 focus-visible:ring-offset-[#090d16]` to all interactive controls.
- **ARIA & Semantics:**
  - Add `aria-label` to all icon-only buttons (reset, clear search, view mode toggles, card remove buttons).
  - Add `aria-current="page"` on active navigation links and `role="tablist"` / `aria-selected` on segmented tabs.
- **Touch & Mobile Usability:**
  - Eliminate hover-only critical information (`CardAnalysis` grid cards, `DeckSelector` slot removal).
  - Ensure all tap targets are at least `36px–44px` (`min-h-[40px]`) on mobile.
  - Fix mobile bottom navigation labels so every route has a unique, unambiguous label.
- **Reduced Motion:** Keep `prefers-reduced-motion` support in `index.css` and ensure `framer-motion` transitions are subtle (`duration: 0.15–0.2s`) and never block interaction.

---

## 7. Prioritized Implementation Phases

### P0 — Critical Usability, Bug Fixes & Anti-Slop Cleanup
1. Remove raw `**` markdown strings in `DeckEvaluator.jsx` and fake `"Model Confidence: High"` in `MatchupPredictor.jsx`.
2. Fix invalid Tailwind classes (`bg-magenta-500`, `active:scale-98`, `text-slate-450`, `hover:border-slate-750`) and remove `!important` color overrides in `index.css`.
3. Fix `Leaderboard.jsx` mismatch by adding the actual `minGames` threshold control (or removing the misleading slider reference) and fixing duplicate `"Deck"` labels in mobile bottom nav (`Layout.jsx`).
4. Remove hover-only stats trap in `CardAnalysis.jsx` and touch-unfriendly slot removal in `DeckSelector.jsx`.
5. Add `aria-label` and `focus-visible` rings across all icon buttons and form inputs.

### P1 — Core Design System & Shared Components
1. Unify fonts (`Space Grotesk` + `Inter`) in `index.html`, `tailwind.config.js`, and `index.css`; establish semantic CSS variables and remove unused glow/glass classes.
2. Create shared UI primitives (`Panel`, `Button`, `Badge`, `SegmentedControl`, `EmptyState`).
3. Refactor `Layout.jsx` (clean sidebar, single mobile nav strategy, refined brand header).
4. Refactor `CardImage.jsx` (remove Legendary `animate-pulse`, clean rarity borders), `WinRateGauge.jsx` (remove SVG drop-shadow/gradient clutter), `LoadingSpinner.jsx`, and `ErrorDisplay.jsx`.
5. Upgrade `DataTable.jsx` with column sorting and stable keys.

### P2 — Individual Page & Workflow Improvements
1. **Dashboard (`Dashboard.jsx`):** Transform into a live Meta Overview with API stats, top decks preview, top underrated cards, and quick-launch links.
2. **Leaderboard (`Leaderboard.jsx`):** Add `minGames` control, deck/card search, archetype filter, card elixir badges, average elixir display, and "Copy Deck" action.
3. **Card Analytics (`CardAnalysis.jsx`, `CardPerformanceChart.jsx`):** Add card search, sort dropdown, always-visible card metrics, and improved chart Y-axis width/readability.
4. **Deck Evaluator (`DeckEvaluator.jsx`, `DeckSelector.jsx`):** Add elixir/rarity filter pills in `DeckSelector`, level quick-presets (`11` / `15`), and clearer swap comparison rows.
5. **Matchup Predictor (`MatchupPredictor.jsx`):** Wire up `deck1Levels` / `deck2Levels` controls, add "Swap Decks" action, add initial empty state, and align dual-corner grid (`items-start`).

### P3 — Polish, Responsive Refinements & Verification
1. Fine-tune tablet (`md`/`lg`) and mobile (`375px`) breakpoints for `DeckSelector`, `MatchupPredictor`, and `CardAnalysis` charts.
2. Audit `tabular-nums` alignment across all numeric columns and gauges.
3. Run `npm run lint` and `npm run build` in `frontend/`, then visually verify every route (`/`, `/leaderboard`, `/cards`, `/evaluator`, `/matchup`) across desktop and mobile viewports.

---

## 8. Files Likely to Be Modified

- **Configuration & Global Styles:**
  - `frontend/index.html`
  - `frontend/tailwind.config.js`
  - `frontend/src/index.css`
- **New Shared Primitives & Utilities:**
  - `frontend/src/components/ui/Button.jsx` (new)
  - `frontend/src/components/ui/Badge.jsx` (new)
  - `frontend/src/components/ui/Panel.jsx` (new)
  - `frontend/src/components/ui/SegmentedControl.jsx` (new)
  - `frontend/src/components/ui/EmptyState.jsx` (new)
  - `frontend/src/utils/constants.js`
- **Existing Shared Components:**
  - `frontend/src/components/Layout.jsx`
  - `frontend/src/components/CardImage.jsx`
  - `frontend/src/components/DataTable.jsx`
  - `frontend/src/components/DeckSelector.jsx`
  - `frontend/src/components/WinRateGauge.jsx`
  - `frontend/src/components/CardPerformanceChart.jsx`
  - `frontend/src/components/LoadingSpinner.jsx`
  - `frontend/src/components/ErrorDisplay.jsx`
- **Pages:**
  - `frontend/src/pages/Dashboard.jsx`
  - `frontend/src/pages/Leaderboard.jsx`
  - `frontend/src/pages/CardAnalysis.jsx`
  - `frontend/src/pages/DeckEvaluator.jsx`
  - `frontend/src/pages/MatchupPredictor.jsx`

---

## 9. Potential Risks & Dependencies

- **Backend API Contracts:** All existing endpoints (`/health`, `/data`, `/leaderboard`, `/model-leaderboard`, `/card-stats`, `/evaluate-deck`, `/predict-matchup`) must remain unchanged; `Dashboard.jsx` live previews should gracefully fall back if the backend is offline.
- **External Card Assets:** `CardImage.jsx` fetches from `https://royaleapi.github.io/cr-api-assets/cards/${slug}.png` (and `/ronin.png`). Error fallback placeholders must remain intact.
- **Browser Compatibility:** `CardAnalysis.jsx` and `DeckEvaluator.jsx` use `Array.prototype.toSorted()`; replacing with `[...arr].sort()` or keeping a safe helper avoids issues on older mobile browsers.
- **Bundle Size & Performance:** Keep `framer-motion` `LazyMotion` and `React.lazy` on `CardPerformanceChart.jsx` (`recharts`) so initial bundle size does not regress.
