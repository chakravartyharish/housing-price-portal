# Editorial Modern — Frontend Redesign Spec

**Date:** 2026-06-10
**Scope:** `task2-portal/web` (Next.js App Router portal)
**Goal:** Replace the generic indigo "SaaS" look with a distinctive, cohesive **Editorial Modern** design system across every page and component.

---

## 1. Design Direction

**Editorial Modern** = the fusion of two approved directions:

- **Editorial Trust** — warmth and credibility (warm paper surfaces, serif display headlines, deep emerald accent, generous whitespace). Appropriate for a tool that places a dollar value on someone's home.
- **Soft Modern / Linear-style** — polish and "designed" feel (subtle gradients, glassy surfaces, soft layered shadows, refined micro-motion, gradient text used sparingly).

Approved decisions:
- **Scope:** Everything — all pages + all shared `ui/` primitives, one cohesive pass.
- **Typography:** Serif display (**Fraunces**) for headlines/big numbers + **Geist** sans for UI/body/labels.
- **Dark mode:** Light only, done well. (Tokens structured so dark can be added later, but not built now.)

---

## 2. Design Tokens (`src/app/globals.css`)

Re-theme the existing token set in place. Keep all current token *names* and the legacy aliases so existing markup (`text-[var(--primary)]`, `.field`, `bg-card`, etc.) upgrades for free.

### Palette
| Role | Value | Notes |
|------|-------|-------|
| `--background` | `#faf8f3` | warm paper |
| `--foreground` | `#1a2420` | warm near-black ink |
| `--card` | `#ffffff` | |
| `--muted-foreground` | `#5b6b63` | warm slate-green |
| `--primary` | `#0f7a5a` | emerald |
| `--primary-hover` | `#0b5e45` | deep emerald |
| `--primary-foreground` | `#ffffff` | |
| `--accent` | `#0ea5a0` | teal — gradient partner + chart accent |
| `--accent-soft` | `#e7f5ef` | mint — active nav / chips |
| `--secondary` | `#f3f1ea` | warm neutral surface |
| `--border` / `--input` | `#e7e3da` | hairline warm border |
| `--ring` | `#0ea5a0` | teal focus ring |
| `--success` | `#0f7a5a` | aligns with brand |
| `--warning` | `#d97706` | amber |
| `--destructive` | `#c2410c` | warm terracotta-red (fits palette better than pure red) |

### Chart palette
`--chart-1: #0f7a5a` (emerald), `--chart-2: #0ea5a0` (teal), `--chart-3: #2563eb` (blue), `--chart-4: #d97706` (amber), `--chart-5: #7c3aed` (violet) — emerald/teal lead, others for multi-series.

### Shadows (replace flat shadows with layered, ink-tinted)
- `.shadow-card`: `0 1px 2px rgb(26 36 32 / .04), 0 8px 24px -12px rgb(26 36 32 / .12)`
- `.shadow-card-lg`: `0 2px 4px rgb(26 36 32 / .05), 0 16px 40px -16px rgb(26 36 32 / .18)`
- Brand button glow: `0 6px 16px rgb(15 122 90 / .32)`

### Surface treatment
- Hero/page background gets two faint radial glows (teal top-right, emerald top-left) layered over `--background`.
- `--radius` stays `0.65rem`; cards use `rounded-xl`/`rounded-2xl` for the softer look.

---

## 3. Typography

- Add **Fraunces** via `next/font/google` in `layout.tsx` as `--font-serif` (variable, optical sizing, weights ~400–700).
- Keep **Geist** as `--font-sans` (default body/UI).
- In `@theme inline`: expose `--font-serif`; add a `font-serif` utility.
- Usage rule: serif for H1/H2 display headlines and hero/result big numbers (e.g., the estimated price); sans for everything else (UI, labels, body, table data, small numbers).

---

## 4. Shared `ui/` Primitives

Polish once; every page inherits. Files in `src/components/ui/`:

- **button.tsx** — primary = emerald→deep-emerald gradient + brand glow + subtle press scale; secondary/outline/ghost refined to warm palette; keep all existing variants (`primary/default/secondary/outline/ghost/danger/destructive/link`) and sizes so call sites don't break.
- **card.tsx** — layered shadow, warm border, `rounded-xl`; keep the back-compat `CardHeader` prop API; allow optional serif title.
- **badge.tsx** — mint/emerald tones, `rounded-full`, keep `tone` prop API.
- **input.tsx / label.tsx** + `.field` — warm border, teal focus ring with soft halo, `0 1px 2px` inset-ish shadow.
- **tabs.tsx** — pill/underline active state in emerald with mint background.
- **table.tsx** — hairline rows, no heavy zebra, sticky header option, serif for numeric emphasis where it reads well.
- **alert.tsx**, **feedback.tsx**, **skeleton.tsx** — re-tint to palette; skeleton uses warm shimmer.
- Verify `index.tsx` re-exports stay intact.

**Constraint:** Preserve every component's existing public prop API. This is a visual refresh, not an API change — call sites across the app must keep working.

---

## 5. Page-by-Page Rollout

1. **Home (`app/page.tsx`)** — implement the approved mockup: glassy nav context, serif hero with emerald→teal gradient accent line, badge, dual CTAs (gradient primary + soft secondary), highlights strip, two app cards with icon tiles, confidence band + sparkline motifs, "Open app" affordance.
2. **AppNav / layout / footer** — glassy sticky nav (`backdrop-blur`, translucent paper), emerald active state on mint, gradient logo tile; footer refined; layout radial-glow background.
3. **Estimator** (`app/estimator/**`, `components/estimator/**`) — form (warm fields, grouped sections), result panel (serif price, confidence band, breakdown), history list, compare view, tabs.
4. **Market** (`app/market/**`, `components/market/**`) — dashboard stat tiles, **Recharts re-themed** to `--chart-*` palette (axes/grid/tooltip/legend styled to warm theme), properties table, what-if tool, export controls.

---

## 6. Motion & Polish

All `@media (prefers-reduced-motion: no-preference)` guarded:
- `fade-in` on route/section mount (already present — keep/extend).
- Card hover lift (`-translate-y-0.5` + shadow-lg) and icon micro-scale.
- Button press scale + gradient.
- Animated focus rings (teal halo).
- Chart entrance animation (Recharts built-in, themed).

Keep it subtle and fast (150–300ms). Nothing flashy.

---

## 7. Build Approach & Verification

Bottom-up, verifying the dev server compiles/renders at each stage:

1. Tokens + fonts (`globals.css`, `layout.tsx`).
2. Shared `ui/` primitives.
3. Home + nav/layout/footer.
4. Estimator pages/components.
5. Market pages/components (incl. Recharts theming).

- **No new dependencies** (Fraunces via `next/font`; Recharts/lucide already present).
- After each stage: `npm run build` (or dev server) must compile with no type/lint errors.
- Manual visual check of each page.

### Out of scope
- Dark mode (light only for now).
- Backend changes (Python/Java services untouched).
- New features or data-flow changes — visual/design only.
- New npm dependencies.

### Success criteria
- Every page and shared component reflects Editorial Modern.
- No regressions: all existing component prop APIs preserved; app builds and renders cleanly.
- Cohesive look across Estimator (Python) and Market (Java) apps.
