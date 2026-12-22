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
  added .wasm until the dev server is restarted; a fresh server + `npm run build` both resolve it.
