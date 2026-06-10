# Editorial Modern — Frontend Redesign Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Re-skin the entire `task2-portal/web` Next.js portal from the generic indigo "SaaS" look to a distinctive, cohesive **Editorial Modern** design system (warm paper surfaces, serif display headlines, emerald/teal brand, soft layered shadows, refined motion) across every page and shared component.

**Architecture:** Token-first. We re-theme CSS variables in `globals.css` and add the Fraunces serif font, then polish the shared `ui/` primitives (which every page consumes), then sweep the bespoke page markup (home, Estimator, Market) and re-theme the Recharts colors. Public prop APIs of all components are preserved — this is a visual refresh, not an API change.

**Tech Stack:** Next.js 16 App Router, React 19, Tailwind CSS v4 (`@theme inline` tokens), CVA, `next/font/google` (Fraunces + Geist), Recharts, lucide-react. **No new npm dependencies.**

**Working directory:** all paths below are relative to `task2-portal/web/`.

---

## Verification model (read first)

This is a visual redesign, so "tests" are **build + lint + visual check**, not unit tests:

- **Build/type/lint gate** (run after every task): from `task2-portal/web/`:
  ```bash
  npm run lint && npx tsc --noEmit && npm run build
  ```
  Expected: exit 0, no type errors, no lint errors, build completes.
- **Visual check:** `npm run dev`, open the affected route, confirm it renders with the new theme and no console errors. The backends (Python :8000, Java :8080) may be down — pages should still render their shells/empty states; that's fine for visual verification.

**Invariant for every task:** do not change any component's exported props, names, or signatures. Only change classNames, tokens, markup structure for layout, and color values.

---

## File structure (what changes)

| File | Responsibility | Change |
|------|----------------|--------|
| `src/app/globals.css` | Design tokens, base styles, helpers | Re-theme palette, shadows, surface glows |
| `src/app/layout.tsx` | Fonts, root shell | Add Fraunces; expose `--font-serif`; bg glows |
| `src/components/ui/*.tsx` | Shared primitives | Re-theme button/card/badge/input/label/tabs/table/alert/feedback/skeleton |
| `src/app/page.tsx` | Home | Apply approved hero/cards mockup details |
| `src/components/AppNav.tsx` | Top nav | Glassy nav, emerald active state, gradient logo |
| `src/components/estimator/*.tsx` | Estimator UI | Serif on big numbers, token colors |
| `src/components/market/DashboardCharts.tsx` | Charts | Map hardcoded hex → `var(--chart-*)`, theme tooltip/grid |
| `src/components/market/WhatIfTool.tsx` | What-if charts | Map hardcoded hex → tokens |
| `src/app/market/page.tsx`, `src/app/estimator/page.tsx` + sub-pages | Page composition | Mostly inherit; minor heading/serif tweaks |

---

## Task 1: Re-theme design tokens in `globals.css`

**Files:**
- Modify: `src/app/globals.css` (the `:root` block, the `.shadow-card*` helpers, the `body` background)

- [ ] **Step 1: Replace the `:root` token values**

In `src/app/globals.css`, replace the entire `:root { ... }` block (from `:root {` through its closing `}` that ends with the chart palette) with:

```css
:root {
  --radius: 0.65rem;

  /* Surfaces & text — warm paper */
  --background: #faf8f3;          /* warm paper */
  --foreground: #1a2420;          /* warm near-black ink */
  --card: #ffffff;
  --card-foreground: #1a2420;
  --popover: #ffffff;
  --popover-foreground: #1a2420;

  /* Brand — emerald + teal */
  --primary: #0f7a5a;             /* emerald */
  --primary-hover: #0b5e45;       /* deep emerald */
  --primary-foreground: #ffffff;

  /* Neutrals */
  --secondary: #f3f1ea;           /* warm neutral surface */
  --secondary-foreground: #1a2420;
  --muted: #5b6b63;               /* warm slate-green (legacy text alias) */
  --muted-foreground: #5b6b63;
  --accent: #0ea5a0;              /* teal — gradient partner + chart accent */
  --accent-soft: #e7f5ef;         /* mint — active nav / soft chips */
  --accent-foreground: #1a2420;

  /* Status */
  --success: #0f7a5a;
  --success-foreground: #ffffff;
  --warning: #d97706;             /* amber */
  --destructive: #c2410c;         /* warm terracotta-red */
  --danger: #c2410c;              /* legacy alias */
  --destructive-foreground: #ffffff;

  /* Lines & focus */
  --border: #e7e3da;              /* hairline warm border */
  --input: #e7e3da;
  --ring: #0ea5a0;                /* teal focus ring */

  /* Chart palette — emerald/teal lead */
  --chart-1: #0f7a5a;
  --chart-2: #0ea5a0;
  --chart-3: #2563eb;
  --chart-4: #d97706;
  --chart-5: #7c3aed;
}
```

- [ ] **Step 2: Add the serif font variable to the `@theme inline` block**

In the `@theme inline { ... }` block, find the line:

```css
  --font-sans: var(--font-geist-sans), ui-sans-serif, system-ui, sans-serif;
```

and add directly beneath it:

```css
  --font-serif: var(--font-fraunces), Georgia, "Times New Roman", serif;
```

- [ ] **Step 3: Upgrade the shadow helpers**

Replace the `.shadow-card` and `.shadow-card-lg` rules with layered, ink-tinted versions:

```css
/* Soft elevation helper for hero/cards */
.shadow-card {
  box-shadow:
    0 1px 2px 0 rgb(26 36 32 / 0.04),
    0 8px 24px -12px rgb(26 36 32 / 0.12);
}
.shadow-card-lg {
  box-shadow:
    0 2px 4px 0 rgb(26 36 32 / 0.05),
    0 16px 40px -16px rgb(26 36 32 / 0.18);
}
```

- [ ] **Step 4: Add warm radial glows to the body background**

Replace the `body { ... }` rule's `background:` line. Change:

```css
body {
  background: var(--background);
```

to:

```css
body {
  background:
    radial-gradient(900px 380px at 88% -6%, rgb(14 165 160 / 0.08), transparent 60%),
    radial-gradient(720px 320px at 2% 2%, rgb(15 122 90 / 0.06), transparent 55%),
    var(--background);
  background-attachment: fixed;
```

(Keep the remaining `body` declarations — `color`, `font-family`, smoothing — unchanged.)

- [ ] **Step 5: Verify build + visual**

Run: `npm run lint && npx tsc --noEmit && npm run build`
Expected: exit 0.
Then `npm run dev`, open `http://localhost:3000` — the page background should be warm paper with faint emerald/teal glows; existing buttons/cards should now be emerald-toned. (Serif headlines come in Task 2.)

- [ ] **Step 6: Commit**

```bash
git add src/app/globals.css
git commit -m "feat(web): re-theme design tokens to Editorial Modern palette"
```

---

## Task 2: Add the Fraunces serif font

**Files:**
- Modify: `src/app/layout.tsx`

- [ ] **Step 1: Import and configure Fraunces alongside Geist**

In `src/app/layout.tsx`, find:

```tsx
import { Geist } from "next/font/google";
```

Replace with:

```tsx
import { Geist, Fraunces } from "next/font/google";
```

Then find:

```tsx
const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});
```

and add directly beneath it:

```tsx
const fraunces = Fraunces({
  variable: "--font-fraunces",
  subsets: ["latin"],
  axes: ["opsz"],
});
// Note: Fraunces is a variable font — do NOT add a `weight` array; Next.js
// rejects `axes` + `weight` together. The variable weight axis covers 400–700.
```

- [ ] **Step 2: Apply the font variable to `<html>`**

Find the `<html ...>` opening tag:

```tsx
<html lang="en" className={`${geistSans.variable} h-full antialiased`}>
```

Replace with:

```tsx
<html
  lang="en"
  className={`${geistSans.variable} ${fraunces.variable} h-full antialiased`}
>
```

- [ ] **Step 3: Verify build + visual**

Run: `npm run lint && npx tsc --noEmit && npm run build`
Expected: exit 0 (Next downloads Fraunces at build time).
Visual: not visible yet until headlines get `font-serif` (Task 4+). Confirm no build error referencing the font.

- [ ] **Step 4: Commit**

```bash
git add src/app/layout.tsx
git commit -m "feat(web): add Fraunces serif display font via next/font"
```

---

## Task 3: Polish shared `ui/` primitives

These are the multiplier — every page inherits. Preserve all exported names, variants, and props. Each sub-step is one file.

**Files:**
- Modify: `src/components/ui/button.tsx`, `card.tsx`, `badge.tsx`, `input.tsx`, `label.tsx`, `tabs.tsx`, `table.tsx`, `alert.tsx`, `feedback.tsx`, `skeleton.tsx`

- [ ] **Step 1: `button.tsx` — gradient primary + press feedback**

In the `cva(...)` base string, append `active:scale-[0.98]` before the trailing `cursor-pointer`. Then replace the `primary` and `default` variant values (keep all other variants and the `size` block unchanged):

```tsx
        primary:
          "bg-gradient-to-br from-primary to-[var(--primary-hover)] text-primary-foreground shadow-[0_6px_16px_-4px_rgb(15_122_90_/_0.45)] hover:brightness-[1.05]",
        default:
          "bg-gradient-to-br from-primary to-[var(--primary-hover)] text-primary-foreground shadow-[0_6px_16px_-4px_rgb(15_122_90_/_0.45)] hover:brightness-[1.05]",
```

- [ ] **Step 2: `card.tsx` — softer radius**

In the `Card` component's `cn(...)`, change `rounded-xl` to `rounded-2xl`. Leave `CardHeader/Title/Description/Content/Footer` markup and the back-compat prop API unchanged.

- [ ] **Step 3: `badge.tsx` — warm tones**

Replace the `tone` variants object values with palette-aligned tones (keep keys identical so call sites work):

```tsx
        default: "border-transparent bg-secondary text-secondary-foreground",
        primary: "border-transparent bg-[var(--accent-soft)] text-[var(--primary-hover)]",
        success: "border-transparent bg-[var(--accent-soft)] text-[var(--primary-hover)]",
        accent: "border-transparent bg-[var(--accent-soft)] text-[var(--accent)]",
        warning: "border-transparent bg-amber-100 text-amber-700",
        outline: "border-border bg-transparent text-foreground",
```

- [ ] **Step 4: `input.tsx` — warm focus halo**

No structural change needed (it already uses `border-input`, `ring-ring`, `bg-card`). Confirm it reads `focus-visible:ring-ring/35` and `focus-visible:border-ring` — these now resolve to teal automatically. No edit required unless those classes are missing; if so, ensure the focus classes match the snippet in `globals.css` `.field:focus-visible`. Skip the commit-only-this-file if unchanged.

- [ ] **Step 5: `label.tsx`**

No change needed (uses `text-foreground`, inherits new ink). Skip.

- [ ] **Step 6: `tabs.tsx` — emerald active pill**

In `TabsList`, change `bg-secondary` to `bg-[var(--accent-soft)]/60`. In `TabsTrigger`, change the active-state classes:

```tsx
        "data-[state=active]:bg-card data-[state=active]:text-[var(--primary-hover)] data-[state=active]:shadow-card",
```

- [ ] **Step 7: `table.tsx` — warm hover, no change to API**

In `TableRow`, change `hover:bg-secondary/60` to `hover:bg-[var(--accent-soft)]/40`. Leave everything else.

- [ ] **Step 8: `alert.tsx` — re-tint info to teal**

In the `tone` variants, replace the `info` value (keep `danger/destructive/success/warning` as-is — red/green/amber read correctly for status):

```tsx
        info: "border-[color-mix(in_srgb,var(--accent)_30%,white)] bg-[var(--accent-soft)] text-[var(--primary-hover)]",
```

- [ ] **Step 9: `feedback.tsx` — spinner + stat accent**

In `Spinner`, the class `border-t-primary` already resolves to emerald — no change. In `StatCard`, the icon wrapper already uses `bg-[var(--accent-soft)] text-primary` — no change. **Add serif to the value**: change

```tsx
      <p className="mt-2 text-2xl font-semibold tracking-tight tabular-nums">
```

to

```tsx
      <p className="mt-2 font-serif text-2xl font-semibold tracking-tight tabular-nums">
```

- [ ] **Step 10: `skeleton.tsx` — warm shimmer base**

Change `bg-secondary` to `bg-[var(--secondary)]` (identical visual but explicit) — actually leave as `bg-secondary`. No change needed. Skip.

- [ ] **Step 11: Verify build + visual**

Run: `npm run lint && npx tsc --noEmit && npm run build`
Expected: exit 0.
Visual: open `http://localhost:3000` — buttons now have a gradient + soft glow; badges are mint; tabs (visible on Estimator/Market) show emerald active state.

- [ ] **Step 12: Commit**

```bash
git add src/components/ui
git commit -m "feat(web): polish shared ui primitives for Editorial Modern"
```

---

## Task 4: Home page + nav + layout shell

**Files:**
- Modify: `src/app/page.tsx`, `src/components/AppNav.tsx`, `src/app/layout.tsx`

- [ ] **Step 1: Serif hero headline + softer hero radius (`page.tsx`)**

In `src/app/page.tsx`, the hero `<h1>`: change

```tsx
          <h1 className="text-4xl font-bold tracking-tight sm:text-5xl">
```

to

```tsx
          <h1 className="font-serif text-4xl font-bold tracking-tight sm:text-5xl">
```

And change the accent span's gradient. Replace:

```tsx
            <span className="text-primary">analyze the whole market</span>.
```

with:

```tsx
            <span className="bg-gradient-to-r from-primary to-accent bg-clip-text text-transparent">
              analyze the whole market
            </span>
            .
```

- [ ] **Step 2: Section heading serif (`page.tsx`)**

Change the "Applications" heading:

```tsx
          <h2 className="text-xl font-semibold tracking-tight">Applications</h2>
```

to

```tsx
          <h2 className="font-serif text-2xl font-semibold tracking-tight">Applications</h2>
```

And the app-card titles `<h3 className="text-lg font-semibold">{title}</h3>` → add `font-serif`:

```tsx
                    <h3 className="font-serif text-lg font-semibold">{title}</h3>
```

- [ ] **Step 3: Primary CTA gradient (`page.tsx`)**

The hero "Try the Estimator" link currently uses `bg-primary ... hover:bg-[var(--primary-hover)]`. Replace those two utility tokens with the gradient:

```tsx
              className="inline-flex h-11 items-center gap-2 rounded-xl bg-gradient-to-br from-primary to-[var(--primary-hover)] px-6 text-sm font-medium text-primary-foreground shadow-[0_6px_16px_-4px_rgb(15_122_90_/_0.45)] transition hover:brightness-105"
```

(Leave the secondary "Explore the Market" link as-is, just change its `rounded-md` to `rounded-xl` to match.)

- [ ] **Step 4: Glassy nav + gradient logo (`AppNav.tsx`)**

The header already uses `bg-card/80 backdrop-blur`. Change it to warm paper translucency:

```tsx
    <header className="sticky top-0 z-40 border-b border-border bg-[var(--background)]/70 backdrop-blur-md supports-[backdrop-filter]:bg-[var(--background)]/60">
```

Change the logo tile from solid primary to gradient:

```tsx
          <span className="grid size-9 place-items-center rounded-lg bg-gradient-to-br from-primary to-accent text-primary-foreground shadow-card">
```

The active link already uses `bg-[var(--accent-soft)] text-primary` — change `text-primary` to `text-[var(--primary-hover)]` for contrast on mint.

- [ ] **Step 5: Footer (`layout.tsx`)**

No structural change required; it already uses `border-border` + `text-muted-foreground` and inherits the warm theme. Skip unless you want a serif touch — optional: wrap the footer brand in a `font-serif` span (not required).

- [ ] **Step 6: Verify build + visual**

Run: `npm run lint && npx tsc --noEmit && npm run build`
Expected: exit 0.
Visual: `http://localhost:3000` — serif hero with emerald→teal gradient accent line, glassy nav, gradient logo, gradient primary CTA, serif card titles.

- [ ] **Step 7: Commit**

```bash
git add src/app/page.tsx src/components/AppNav.tsx src/app/layout.tsx
git commit -m "feat(web): redesign home, nav, and shell for Editorial Modern"
```

---

## Task 5: Estimator pages & components

The Estimator consumes themed primitives, so most styling is inherited. The targeted work is serif on the big price and removing any hardcoded colors.

**Files:**
- Modify: `src/components/estimator/ResultPanel.tsx`, `EstimatorForm.tsx`, `EstimatorWorkspace.tsx`, `EstimatorTabs.tsx`, and `src/app/estimator/compare/page.tsx`, `src/app/estimator/history/page.tsx`

- [ ] **Step 1: Serif on the estimated price (`ResultPanel.tsx`)**

In `src/components/estimator/ResultPanel.tsx`, change the big value line:

```tsx
          <p className="mt-1 text-4xl font-bold tracking-tight">
```

to

```tsx
          <p className="mt-1 font-serif text-4xl font-bold tracking-tight">
```

- [ ] **Step 2: Audit the Estimator components for hardcoded colors**

Run from `task2-portal/web/`:
```bash
grep -rn "#[0-9a-fA-F]\{3,6\}\|indigo\|sky-\|slate-\|gray-\|bg-blue\|text-blue" src/components/estimator src/app/estimator
```
For each hit, replace the hardcoded color with the nearest token utility: brand → `text-primary`/`bg-primary`, muted text → `text-muted-foreground`, surfaces → `bg-card`/`bg-secondary`, borders → `border-border`, accent → `text-accent`/`bg-[var(--accent-soft)]`. If the grep returns nothing, no edits needed.

- [ ] **Step 3: Serif on section/result headings (`ResultPanel.tsx`, workspace)**

For any heading rendered with `text-xl`/`text-2xl` `font-semibold` that titles a result or panel, add `font-serif`. Read each of `ResultPanel.tsx`, `EstimatorWorkspace.tsx`, `EstimatorTabs.tsx` and apply `font-serif` to the largest display heading only (not to labels, table headers, or body). Leave `CardTitle` (already centrally styled) alone.

- [ ] **Step 4: Verify build + visual**

Run: `npm run lint && npx tsc --noEmit && npm run build`
Expected: exit 0.
Visual: `npm run dev`, open `http://localhost:3000/estimator`. The form, tabs, and (after a prediction, or empty state) the result panel render in the warm theme with a serif price. Backend down is OK — confirm the shell + form render and tabs switch.

- [ ] **Step 5: Commit**

```bash
git add src/components/estimator src/app/estimator
git commit -m "feat(web): apply Editorial Modern to Estimator pages"
```

---

## Task 6: Market dashboard, charts & what-if

The charts hardcode the old indigo palette. Map them to the new `--chart-*` tokens and theme axes/tooltip/grid.

**Files:**
- Modify: `src/components/market/DashboardCharts.tsx`, `src/components/market/WhatIfTool.tsx`, `src/components/market/PropertiesExplorer.tsx`, `src/app/market/page.tsx`

- [ ] **Step 1: Remap the bar palette (`DashboardCharts.tsx`)**

In `src/components/market/DashboardCharts.tsx`, replace:

```tsx
const BAR_COLORS = ["#4f46e5", "#0ea5e9", "#16a34a", "#f59e0b", "#ef4444", "#8b5cf6"];
```

with:

```tsx
const BAR_COLORS = [
  "var(--chart-1)",
  "var(--chart-2)",
  "var(--chart-3)",
  "var(--chart-4)",
  "var(--chart-5)",
  "var(--primary-hover)",
];
```

- [ ] **Step 2: Remap inline chart hex (`DashboardCharts.tsx`)**

Replace the bar fill `fill="#4f46e5"` with `fill="var(--chart-1)"`, and the line/area `stroke="#0ea5e9"` with `stroke="var(--chart-2)"`. Then read the file for any `CartesianGrid`, `XAxis`, `YAxis`, `Tooltip` props: set grid `stroke="var(--border)"`, axis `stroke="var(--muted-foreground)"` with `tick={{ fill: "var(--muted-foreground)", fontSize: 12 }}`, and if a `<Tooltip />` has no `contentStyle`, add:

```tsx
                contentStyle={{
                  background: "var(--card)",
                  border: "1px solid var(--border)",
                  borderRadius: "0.65rem",
                  fontSize: "12px",
                }}
```

- [ ] **Step 3: Remap what-if chart hex (`WhatIfTool.tsx`)**

In `src/components/market/WhatIfTool.tsx`, replace `<Cell fill="#4f46e5" />` with `<Cell fill="var(--chart-1)" />` and `<Cell fill="#94a3b8" />` with `<Cell fill="var(--muted-foreground)" />`. The existing `text-[var(--primary)]`, `accent-[var(--primary)]`, and `text-[var(--muted)]` references already resolve to the new tokens — leave them.

- [ ] **Step 4: Serif on the market section titles (`page.tsx` / cards)**

In `src/app/market/page.tsx`, the `CardHeader title="Feature summary"` uses the central `CardTitle` (already styled) — no change. If `DashboardCharts.tsx` renders its own chart titles with `text-lg`/`text-xl font-semibold`, add `font-serif` to those display titles only.

- [ ] **Step 5: Audit Market components for hardcoded colors**

Run:
```bash
grep -rn "#[0-9a-fA-F]\{3,6\}\|indigo\|sky-[0-9]\|slate-[0-9]\|bg-blue\|text-blue" src/components/market src/app/market
```
Replace remaining hits with tokens (same mapping rules as Task 5 Step 2). Chart data colors should use `var(--chart-*)`.

- [ ] **Step 6: Verify build + visual**

Run: `npm run lint && npx tsc --noEmit && npm run build`
Expected: exit 0.
Visual: `npm run dev`, open `http://localhost:3000/market`. If the Java backend is up, charts render in emerald/teal/blue/amber/violet with themed grid/tooltip; if down, the error `Alert` renders in the warm theme. Also check `/market/what-if` and `/market/properties`.

- [ ] **Step 7: Commit**

```bash
git add src/components/market src/app/market
git commit -m "feat(web): re-theme Market dashboard and charts for Editorial Modern"
```

---

## Task 7: Final sweep & full verification

**Files:**
- Modify: any file surfaced by the global audit below

- [ ] **Step 1: Global hardcoded-color audit**

Run from `task2-portal/web/`:
```bash
grep -rn "#[0-9a-fA-F]\{3,6\}\|\bindigo\|\bsky-[0-9]\|\bbg-blue\|\btext-blue" src --include=*.tsx --include=*.ts | grep -v "var(--"
```
Expected ideal: only intentional status colors remain (amber/red/green in `alert.tsx`/`badge.tsx`). Replace any stray brand-indigo or hardcoded surface/border hex with the matching token. Re-run until clean.

- [ ] **Step 2: Confirm serif is applied where intended**

Run:
```bash
grep -rn "font-serif" src
```
Expected: present on the home hero + section/card titles, StatCard value, ResultPanel price, and any large display headings. Body, labels, table headers, and small numbers stay sans (no `font-serif`).

- [ ] **Step 3: Full build + lint + types**

Run: `npm run lint && npx tsc --noEmit && npm run build`
Expected: exit 0, clean.

- [ ] **Step 4: Visual pass across every route**

`npm run dev`, then load and eyeball each:
`/`, `/estimator`, `/estimator/history`, `/estimator/compare`, `/market`, `/market/properties`, `/market/what-if`.
Confirm: warm paper bg + glows, glassy nav with emerald active, serif headlines, gradient primary buttons, emerald/teal charts, no indigo remnants, no console errors. Check reduced-motion by toggling OS setting (animations should disable).

- [ ] **Step 5: Commit any sweep fixes**

```bash
git add -A src
git commit -m "chore(web): final Editorial Modern color/serif sweep"
```

---

## Self-review notes (author)

- **Spec coverage:** §2 tokens → Task 1; §3 typography → Task 2 + serif steps in 3–6; §4 primitives → Task 3; §5 pages → Tasks 4–6; §6 motion → button press (T3), hover lifts already in markup, fade-in already in globals, reduced-motion verified (T7 S4); §7 build approach/verification → per-task gates + Task 7. All covered.
- **No new deps:** Fraunces via `next/font`, charts/icons already installed. ✔
- **API preservation:** every primitive edit changes only classNames/variant *values* and keeps exported names/props. ✔
- **Token consistency:** all references use the names defined in Task 1 (`--primary`, `--primary-hover`, `--accent`, `--accent-soft`, `--chart-1..5`, `--muted-foreground`, `--border`). ✔
