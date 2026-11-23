# ZIRON Design & Motion Improvement TODO

Actionable implementation plan derived from the design audit against `DESIGN.md` and `Agent.md`.

## Shared Design Rules (Applied Across All Tracks)

- **Tokens only:** Shared `--color-brand-*`, `--ease-brand`, `--default-transition-duration` (`220ms`), and `--duration-gallery` (`700ms`) from `src/styles/index.css`. Zero per-view color duplicates or raw hex values.
- **Cyan budget:** Instrument Cyan (`--color-brand-cyan`) plays at most 2 roles per view (1px seams, underlines, and focus rings are free). Never used as a gradient, glow, shadow, or bar thicker than 1px.
- **Motion discipline:** One easing curve (`--ease-brand: cubic-bezier(0.22, 1, 0.36, 1)`), GPU-composited properties only (`transform`, `opacity`, `filter`), no bounce/spring, no staggered list entrances, no perpetual loops, no page-load choreography.
- **Pointer & reduced motion:** All hover rules guarded inside `@media (hover: hover) and (pointer: fine)`; `prefers-reduced-motion: reduce` removes transforms and replaces motion cleanly.
- **Typography & writing:** Body copy is Exo 2 sentence case at `>= 1rem`. Hyphens (`-`) only - no em dashes.
- **Mobile-first & i18n:** Every screen verified at `320px` width across `en`, `pl`, and `de` with zero horizontal or text overflow.

---

## Track 1: Shared Theme Tokens, View Entry Dissolve & Site Chrome (`foundation-chrome`)

**Files:** `index.html`, `src/styles/index.css`, `src/components/organisms/site-header.module.css`, `src/components/organisms/site-footer.ts`, `src/components/organisms/site-footer.module.css`

- [x] **1.1 Add missing brand & motion tokens to `src/styles/index.css`:**
  - Defined `--color-brand-cyan`, `--color-brand-cyan-ink`, `--color-brand-field-ink`, `--color-brand-ceramic-seam`, `--color-brand-metal-seam`, `--color-brand-cyan-wash`, `--color-brand-carbon-glass`, `--color-brand-footer-seam`, `--motion-press-offset`, `--motion-lift-offset`, and `--motion-arrow-nudge`.
  - Mapped DaisyUI `--color-secondary` to `#71d9ed`, updated `body` to Carbon/Ceramic, and replaced banned `--color-primary` blue `:focus-visible` with `2px solid currentColor; outline-offset: 0.3rem;`.
- [x] **1.2 Progressive page-entry dissolve in `src/styles/index.css`:**
  - Added `@media (prefers-reduced-motion: no-preference)` `ziron-view-enter` opacity dissolve (`220ms var(--ease-brand)`) on `main > :not(site-header)` so `<site-header>` stays anchored while view content settles smoothly (avoids cross-document `@view-transition` blank-`#app` snapshots and Chromium headless compositor deadlocks).
- [x] **1.3 Update `index.html` metadata:**
  - Updated `<meta name="description">` to reflect ZIRON's agricultural, industrial, and technical film/photography focus.
- [x] **1.4 Add registration-seam hairline to `site-header.module.css`:**
  - Replaced raw color literals with `--color-brand-carbon-glass` and `--color-brand-cyan`.
  - Added 1px Instrument Cyan `::after` hairline sweeping left-to-right on fine-pointer hover and locked on `aria-current="page"`, with opacity-only fallback under `prefers-reduced-motion: reduce`.
- [x] **1.5 Upgrade `site-footer.ts` & `site-footer.module.css`:**
  - Added localized Privacy Policy link (`msg('Privacy policy', { id: 'privacy.title' })`) via `localizedViewUrl('privacy')`, guarded fine-pointer hovers, 220ms transitions, and `:focus-visible` outlines.

---

## Track 2: Home View Nameplate Split & Motion Polish (`home-view`)

**Files:** `src/views/home-view.ts`, `src/views/home-view.module.css`

- [x] **2.1 Refactor Home Hero to the ZIRON Asymmetric Split Nameplate:**
  - Replaced full-bleed overlaid hero + gradient scrim with 2-column split (Carbon Ground nameplate cell + 4-column spec rail on the left, clean unobstructed machine photograph on the right) fitting within `calc(100dvh - var(--stage-control-size))` on desktop and stacking cleanly on mobile (`320px+`) across EN/PL/DE.
- [x] **2.2 Refactor Selected Work Cards (`.workCard`) to Solid Caption Plates:**
  - Removed bottom gradient scrim; moved `01`/`02`/`03` and titles into solid Carbon plates below each `4:5` photograph frame with 1px Instrument Cyan registration seams and `700ms` photo hover settle.
- [x] **2.3 Tighten Cyan Budget & Tokenize Colors:**
  - Removed all `--home-*` copies and raw hex literals; kept cyan to 2 roles (hero primary CTA + closing contact band) plus free 1px seams/underlines.
- [x] **2.4 Add Tactile Micro-Interactions & One-Shot Photo Lens Settle:**
  - Added `:active` press detent, Lucide arrow hover nudge, secondary link & list row hover transitions, reduced-motion transform resets, and a cleaned-up one-shot `IntersectionObserver` lens settle (`scale(1.03) -> scale(1)` over `700ms`).

---

## Track 3: Work View, Gallery Grid Fix & Lightbox Polish (`work-gallery`)

**Files:** `src/views/project-view.ts`, `src/views/project-view.module.css`, `src/components/molecules/project-intro.ts`, `src/components/molecules/project-intro.module.css`, `src/components/organisms/project-gallery.ts`, `src/components/organisms/project-gallery.module.css`, `src/components/atoms/arrow-button.module.css`

- [x] **3.1 Fix the Empty Cyan Hole in `project-gallery.module.css`:**
  - Extended desktop `.image8` to `grid-column: 1 / -1; grid-row: 4;` as a panoramic closing frame so zero solid cyan void remains.
- [x] **3.2 Add a Compact Project Index Strip in `project-view.ts`:**
  - Added `01 / 02 / 03` anchor navigation bar directly below `<site-header>` with 1px cyan hover hairlines and clean wrapping at `320px`.
- [x] **3.3 Clean Up `project-intro` Typography & Remove Thick Cyan Bar:**
  - Removed `0.45rem` vertical cyan `.rail` and 3x repeated white logo box; added Steel `01`/`02`/`03` project index and switched `.summary` to sentence-case Exo 2 (`>= 1rem`).
- [x] **3.4 Unify Photo Treatment & Gallery Hover/Credit Motion:**
  - Applied locked `saturate(0.62) contrast(1.08)` -> `saturate(0.9) contrast(1.04)` + `scale(1.045)` over `700ms` across gallery tiles and hero images; paired `.credit` fade with `translateY(0.25rem) -> 0` (fine-pointer guarded).
- [x] **3.5 Polish Lightbox Motion, Preloading & Controls:**
  - Unified close FLIP animation easing to `cubic-bezier(0.22, 1, 0.36, 1)` (`--ease-brand`), added adjacent image preloading, and added `220ms` hover/active/directional arrow-nudge transitions to `.closeButton` and `gallery-arrow`.
- [x] **3.6 Tokenize Colors & Button Detents in `project-view.module.css`:**
  - Removed all `--color-project-*` hex duplicates and added `:active` detent + SVG arrow hover nudge on `.contactAction`.

---

## Track 4: About, Contact & Privacy Views Polish (`about-contact-privacy`)

**Files:** `src/views/about-view.ts`, `src/views/about-view.module.css`, `src/views/contact-view.ts`, `src/views/contact-view.module.css`, `src/views/privacy-view.module.css`

- [x] **4.1 Polish `about-view.ts` & `about-view.module.css`:**
  - Tokenized all colors, replaced `100vh` with `100dvh`, tightened mobile hero height so the rooftop photo sits in view, removed the thick cyan bar, switched body copy to readable sentence-case Exo 2, tightened cyan to 2 roles, unified locked photo grading, and added fine-pointer-guarded CTA hover/active detents and arrow nudge.
- [x] **4.2 Polish `contact-view.ts` & `contact-view.module.css`:**
  - Mounted `<site-footer></site-footer>`, tokenized all colors, added left-to-right 1px Instrument Cyan focus seam + active label highlight, restored 1px cyan underlines on direct/terms links, guarded hovers, added submit button detent/arrow nudge, and added subtle `aria-live` submit handoff highlight.
- [x] **4.3 Polish `privacy-view.module.css`:**
  - Tokenized all colors, tightened cyan budget to `h1` only (Ceramic `h2`/`strong`), and constrained copy measure to `--container-copy` / `35rem`.

---

## Track 5: Review, Translation Sync, E2E Verification & Visual Audit

- [x] **5.1 Sync locales** (`npm run locales:sync`) and pass `npm run test:translations`.
- [x] **5.2 Code review & anti-pattern audit:** zero raw hex duplicates, zero unguarded `:hover`, zero `100vh`, zero thick cyan bars, zero em dashes, full `prefers-reduced-motion: reduce` support.
- [x] **5.3 Quality gates:** `npm run typecheck`, `npm run lint`, `npm run build`, updated `project-view.png` snapshots, and 64/64 Playwright E2E tests passing across desktop & mobile.
- [x] **5.4 Visual inspection:** inspected desktop and mobile screenshots across all 5 views (Home, Work, About, Contact, Privacy).
