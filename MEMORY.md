# Session Log

One line per significant decision. Read at session start; see `TASKS.md` for the active plan.

## 2026-12-22 — Engineer-grade portfolio upgrade (branch: feat/engineer-grade-portfolio)
- Synced local branch to `main` (reset, old showcase work backed up at /tmp/branch-casestudy-backup.patch).
- Repositioned the portfolio from "web developer" to "systems/infrastructure engineer" per the
  "Zhovon Master Engineering Blueprint" PDF. Decision: the blueprint is *positioning*, NOT a build
  spec — we did NOT rewrite into Rust/Go microservices; we added client-side set-pieces instead.
- Task plan lives in `TASKS.md` (worked top-to-bottom, each task shippable + browser-verified).
- Added homepage set-pieces: `components/live/ConcurrencyLockLab.tsx` (deterministic lock scheduler),
  `components/live/SystemArchitecture.tsx` (interactive Figure-1 topology),
  `components/live/BookingRaceDemo.tsx` (SELECT…FOR UPDATE no-double-booking proof),
  `components/background/ZSMonogram.tsx` (Z↔S flip mark + first-load preloader).
- Case studies: added `engineeringProofPoint` to `data/projects.ts` (top 5 entries), rendered in the
  case-study hero.
- Real Rust/Wasm: `packages/wasm-core` crate compiled with wasm-pack. Built artifacts committed to
  `lib/wasm/` so Vercel needs NO Rust toolchain. Wired into the Lock Lab behind an engine toggle;
  JS is the default + fallback. `target/` and `pkg/` are gitignored.
- Not pushed — testing on localhost per user. Dev server quirk: Turbopack HMR can't resolve a newly
  added .wasm/3D asset until the dev server is restarted; a fresh server + `npm run build` both resolve it.

## 2026-12-22 — Round 2: brand-true 3D + purple/blue (plan: ~/.claude/plans/whimsical-wishing-codd.md)
- There is a GENERATED Z logo at `public/icon-512.png` (purple→blue, `#7c3aed/#2563eb`). Brand is
  PURPLE/BLUE, not emerald. Retheme swapped emerald/teal→violet/blue site-wide (brand tokens already
  in `app/globals.css` @theme: --color-stellar-purple/blue).
- Z logo rebuilt as REAL 3D WebGL (Three.js/r3f/drei, already installed): `components/three/BrandLogo3D.tsx`
  (rotating beveled extruded Z) in the hero; `ScrollThread.tsx` = OpenClaw scroll spline; preloader uses
  the 3D logo. Face photo (`rashed-avatar.png`) is REFERENCE-ONLY — not on the site.
- OG bug fixed: `og-image.jpg`/`apple-touch-icon.png`/`icon-512.png` were the same square file; metadata
  now uses the dynamic `/api/og` route (1200×630), rethemed purple.
- Hero no longer shows a personal photo — it shows the rotating 3D Z. Confirm with user if they later
  want a photo back.
