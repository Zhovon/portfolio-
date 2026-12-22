# Portfolio Upgrade — Engineer-Grade Repositioning

**Source of truth for this effort.** Derived from the "Zhovon Master Engineering Blueprint."
We do **not** rebuild in Rust/Go/microservices. We make the *existing Next.js 16 / Vercel
portfolio* convincingly present Zhovon as an engineer-grade, self-hosted infrastructure
builder — using real, client-side interactive set-pieces instead of prose.

Work top-to-bottom. Each task is independently shippable (build stays green). Check off as done.

---

## Guiding principles
- Keep the Next.js/Vercel/Supabase stack. No rewrite.
- Every "wow" element runs client-side in the visitor's browser — no backend theater.
- `npm run build` must pass after each task. No new lint **errors** (pre-existing warnings OK).
- Respect `prefers-reduced-motion`. Zero layout shift (CLS 0) on new set-pieces.
- Dark sci-fi theme: black bg, emerald/teal/purple, `glass-panel`, uppercase tracking labels.

---

## Task 1 — Positioning & copy pass  ✅
Reframe the narrative from "web developer" to "systems/infrastructure engineer."
- [x] Fix velocity section copy in `HomeClient.tsx` (typo `I don"t` → `I don't`; tighten message).
- [x] Reframe the "velocity" manifesto toward: first-party systems, memory-safe boundaries,
      observable modules, strongly-typed contracts — in Zhovon's voice, not buzzword soup.
- [x] Fix the "Next-Gen Stack" card: it said "Next.js 15" — now **Next.js 16 / React 19**.
- [x] Add a one-line "Engineering Proof Point" tagline under the hero headline.
- [~] Nav labels left as-is ("Contact Protocol" already fits the voice).
**Done when:** copy reads senior, no typos, versions correct, build green. ✅

## Task 2 — Concurrency-Lock Lab (flagship interactive widget)  ✅
The single most impressive element from the blueprint. Pure client-side TS/React.
- [x] New `components/live/ConcurrencyLockLab.tsx` — interactive Mutex / RWLock / TTL-lease sim.
- [x] Visitor injects competing lock requests; live timeline bars show acquire/wait/expire.
- [x] Deterministic tick-based scheduler (schedule computed up front, revealed per tick — no fake timers).
- [x] Added as homepage section (`#lock-lab`) before pricing.
- [x] Reduced-motion fallback: jumps straight to the fully-resolved schedule.
- [x] Browser-verified: Mutex = strict FIFO single-holder; RWLock = concurrent readers +
      exclusive writer + writer-fairness (reader_4 waits behind writer_3). Zero race violations.
**Done when:** widget is interactive, correct, 60fps, mobile-safe, build green. ✅

## Task 3 — Live Systems Architecture diagram  ✅
Interactive version of the blueprint's Figure 1.
- [x] New `components/live/SystemArchitecture.tsx` — client → Caddy → 6 Go services → PG/Redis.
- [x] Hover/tap a node → inspector reveals its responsibility + enforced contract (array-driven).
- [x] Animated request-flow pulse dots along edges; disabled under reduced-motion.
- [x] Added as homepage section (`#architecture`) just before the Lock Lab.
- [x] Browser-verified: hover swaps the inspector (telemetry-svc, client, etc.) correctly.
**Done when:** diagram renders, nodes interactive, no CLS, build green. ✅

## Task 4 — Z/S animated brand monogram + preloader  ✅
- [x] `components/background/ZSMonogram.tsx` — 3D-flip monogram transitioning Z (Zhovon) ↔ S (Systems).
- [x] Added to the homepage nav beside the ZHOVON wordmark; animates on an interval.
- [x] `ZSPreloader` — brief first-load overlay (once/session, soft 1.05s timeout).
- [x] Reduced-motion: monogram renders a static crisp "Z"; preloader skipped entirely.
- [x] Browser-verified: caught mid-flip showing the "S" face in the nav; no layout shift.
**Done when:** monogram animates smoothly, degrades cleanly, build green. ✅

## Task 5 — Case studies reframed as "Engineering Proof Points"  ✅
- [x] Added `engineeringProofPoint?: string` to the `Project` interface.
- [x] Authored proof points for the 5 strongest entries (tailor-saas, rukaya-ai,
      project-nebula, void-analytics, core-protocol) — each a single hard technical fact.
- [x] Case-study hero (`projects/[slug]`) renders it as a dedicated emerald callout.
- [x] Browser-verified on project-nebula: callout renders with correct copy.
**Done when:** top case studies read engineer-grade, pages render, build green. ✅

## Task 6 — Booking "no double-booking" demo  ✅
- [x] `components/live/BookingRaceDemo.tsx` — 5 buyers race one slot; row-lock serializes them.
- [x] Live client cards (Booked/Taken) + a transaction log showing BEGIN/SELECT…FOR UPDATE/
      COMMIT vs ROLLBACK; random winner each replay; invariant readout.
- [x] Reduced-motion resolves instantly. Wired into homepage (`#booking-race`) after the Lock Lab.
- [x] Browser-verified: fired 5 → exactly one COMMIT (client_4), four ROLLBACK. Oversell impossible.
**Done when:** demo deterministic + clear, build green. ✅

## Task 7 — One real Rust/Wasm module  ✅
Authenticity: the lock_engine is genuinely compiled Rust, not just TS.
- [x] `packages/wasm-core` Rust crate — tick-based scheduler (mutex/rwlock/ttl) + `engine_id()`.
- [x] Built with `wasm-pack --target web`; artifacts committed to `lib/wasm/` (glue + .wasm).
      Vercel needs NO Rust — it imports the prebuilt package. `target/`+`pkg/` gitignored.
- [x] Wired into the Lab behind an "engine: js / wasm" toggle; JS is default + fallback on error.
- [x] Footer shows the live engine id (`lock_engine/rust-wasm/0.1.0`) when Wasm is active.
- [x] Browser-verified on a FRESH dev server: toggles to WASM, computes identical correct
      schedule, zero console errors. (Earlier errors were a stale pre-existing dev server.)
**Done when:** wasm loads cleanly OR is cleanly deferred; build green either way. ✅

## Task 8 — Polish, perf, and ship  ✅
- [x] Reduced-motion audit: every new set-piece degrades (lab → resolved schedule, architecture →
      no flow dots, monogram → static Z, preloader skipped, booking → instant resolve).
- [x] CLS guarded via fixed sizes / min-heights on the timeline, log panel, inspector, monogram.
- [x] Lint: 0 errors; +2 set-state-in-effect warnings (matchMedia/sessionStorage sync) consistent
      with existing project conventions. Generated wasm glue is eslint-ignored.
- [x] Final `npm run build` green — 31 pages, 13 case studies prerendered.
- [x] `MEMORY.md` decision log written.
**Done when:** build green, no regressions, memory updated. ✅

---

### Tasks 1–8 complete. Not pushed (testing on localhost per user).

# Round 2 — Brand-true 3D + purple/blue retheme (plan: whimsical-wishing-codd.md)
Superseded the earlier "3D face" idea: user clarified the **logo** is the moving 3D element,
brand is **purple/blue**, and the face photo is **reference-only** (not on the site).

## Phase A — Purple/blue retheme  ✅
- [x] Swapped emerald/teal → violet/blue across app + components (~237 occurrences, 20 files);
      glow `rgba(16,185,129)` → `rgba(124,58,237)`. Brand tokens already existed in globals.css.

## Phase B — True 3D Z brand logo  ✅
- [x] `components/three/BrandLogo3D.tsx` — extruded, beveled Z (Three.js), purple/blue metallic,
      rim-lit, continuously rotating. Replaced the hero photo panel. Lazy ssr:false + flat-Z
      fallback; reduced-motion = static pose. Browser-verified rotating, zero WebGL errors.

## Phase C — 3D WebGL preloader  ✅
- [x] `ZSPreloader` now renders the real 3D logo as a lock-in (once/session, 1.6s, reduced-motion skip).

## Phase D — OpenClaw scroll thread  ✅
- [x] `components/three/ScrollThread.tsx` — scroll-linked 3D spline + travelling marker, behind
      content (md+), reduced-motion disabled. Mounted in HomeClient. Browser-verified visible.

## Phase E — OG image + icon fix  ✅
- [x] Metadata now points to the dynamic `/api/og` (proper 1200×630) instead of the byte-identical
      square `og-image.jpg`; OG card rethemed emerald → brand purple. Verified `image/png` 1200×630.

## Phase F — Verify + ship  ✅
- [x] Browser-verified each element; both WebGL canvases run clean. Lint 0 errors; build green.
- [x] Not pushed (localhost testing per user).

---

### Progress log
- Round 1 (Tasks 1–8): copy, lock lab, architecture, monogram, proof points, booking, wasm, polish.
- Round 2 (Phases A–F): purple/blue retheme + real 3D logo, preloader, scroll thread, OG fix.
