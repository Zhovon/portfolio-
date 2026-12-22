'use client'

import { motion } from 'framer-motion'
import { useEffect, useMemo, useRef, useState } from 'react'
import { Lock, Play, Pause, RotateCcw, Plus, Cpu } from 'lucide-react'
import type * as LockEngine from '@/lib/wasm/lockEngine'

/**
 * Concurrency-Lock Lab
 *
 * A deterministic, in-browser simulation of three classic lock disciplines:
 *   - Mutex      : one exclusive holder at a time.
 *   - RWLock     : many concurrent readers OR a single exclusive writer (writer-fair).
 *   - TTL Lease  : exclusive holder that auto-expires after a fixed lease.
 *
 * The schedule is NOT animated with timers — it is *computed* up front by a real
 * tick-based scheduler, then revealed one logical tick at a time. What you watch is
 * the actual resolution the scheduler produced: zero race violations by construction.
 */

type Mode = 'mutex' | 'rwlock' | 'ttl'
type Kind = 'read' | 'write'

interface Worker {
    id: number
    kind: Kind
    arrival: number
    hold: number
    // filled in by the scheduler:
    start?: number
    end?: number
}

const HOLD_READ = 2
const HOLD_WRITE = 3
const HOLD_MUTEX = 3
const LEASE_TTL = 4
const TICK_MS = 650

/** Pure tick-based scheduler. Returns a new worker list with start/end resolved. */
function simulate(input: Worker[], mode: Mode): { workers: Worker[]; maxTick: number } {
    const workers = input.map((w) => ({ ...w, start: undefined as number | undefined, end: undefined as number | undefined }))
    const LIMIT = 60

    for (let t = 0; t <= LIMIT; t++) {
        // Who is still holding at tick t? (end is the exclusive release tick)
        const active = workers.filter((w) => w.start !== undefined && w.end !== undefined && w.start <= t && t < (w.end as number))
        const activeHasWriter = active.some((w) => w.kind === 'write')

        // Candidates: arrived, not yet started — served in strict FIFO (arrival, then id).
        const candidates = workers
            .filter((w) => w.start === undefined && w.arrival <= t)
            .sort((a, b) => a.arrival - b.arrival || a.id - b.id)

        // Snapshot of what's live this tick as we admit more.
        const live = [...active]

        for (const w of candidates) {
            let canAcquire = false
            if (mode === 'rwlock') {
                if (w.kind === 'read') {
                    // Readers share, but never jump ahead of a blocked writer (writer-fair FIFO).
                    canAcquire = !live.some((l) => l.kind === 'write')
                } else {
                    // Writer needs the lock fully drained.
                    canAcquire = live.length === 0
                }
            } else {
                // Mutex and TTL lease are strictly exclusive.
                canAcquire = live.length === 0
            }

            if (!canAcquire) break // FIFO barrier — nobody behind jumps the queue.

            w.start = t
            w.end = t + w.hold
            live.push(w)
        }

        const allDone = workers.every((w) => w.end !== undefined && (w.end as number) <= t + 1)
        if (allDone && candidates.length === 0) break
    }

    const maxTick = workers.reduce((m, w) => Math.max(m, w.end ?? 0), 1)
    return { workers, maxTick: maxTick + 1 }
}

function defaultWorkers(mode: Mode): Worker[] {
    const hold = (k: Kind) => (mode === 'ttl' ? LEASE_TTL : mode === 'rwlock' ? (k === 'read' ? HOLD_READ : HOLD_WRITE) : HOLD_MUTEX)
    if (mode === 'rwlock') {
        const kinds: Kind[] = ['read', 'read', 'write', 'read', 'write']
        return kinds.map((kind, i) => ({ id: i + 1, kind, arrival: i, hold: hold(kind) }))
    }
    return Array.from({ length: 4 }, (_, i) => ({ id: i + 1, kind: 'write' as Kind, arrival: i, hold: hold('write') }))
}

type CellState = 'empty' | 'wait' | 'hold' | 'expire' | 'done'

function cellStateAt(w: Worker, t: number, mode: Mode): CellState {
    if (w.start === undefined || w.end === undefined) return t < w.arrival ? 'empty' : 'wait'
    if (t < w.arrival) return 'empty'
    if (t < w.start) return 'wait'
    if (t < w.end) {
        if (mode === 'ttl' && t === w.end - 1) return 'expire'
        return 'hold'
    }
    return 'done'
}

const MODE_META: Record<Mode, { label: string; blurb: string }> = {
    mutex: { label: 'Mutex', blurb: 'One exclusive holder. Everyone else blocks in strict FIFO order.' },
    rwlock: { label: 'RWLock', blurb: 'Readers run concurrently; a writer takes the lock alone. Writer-fair — readers never starve a waiting writer.' },
    ttl: { label: 'TTL Lease', blurb: 'Holder auto-expires after its lease. No explicit unlock required — the lease reclaims itself.' },
}

export function ConcurrencyLockLab() {
    const [mode, setMode] = useState<Mode>('mutex')
    const [workers, setWorkers] = useState<Worker[]>(() => defaultWorkers('mutex'))
    const [tick, setTick] = useState(0)
    const [playing, setPlaying] = useState(false)
    const [reduced, setReduced] = useState(false)
    const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null)

    // Optional compiled engine: the real Rust/Wasm lock_engine, loaded on demand.
    const [engine, setEngine] = useState<'js' | 'wasm'>('js')
    const [wasmReady, setWasmReady] = useState(false)
    const [wasmLabel, setWasmLabel] = useState<string | null>(null)
    const wasmRef = useRef<typeof LockEngine | null>(null)

    const { workers: scheduled, maxTick } = useMemo(() => {
        if (engine === 'wasm' && wasmReady && wasmRef.current) {
            try {
                return wasmRef.current.simulateWasm(workers, mode)
            } catch {
                return simulate(workers, mode)
            }
        }
        return simulate(workers, mode)
    }, [workers, mode, engine, wasmReady])

    const toggleEngine = async () => {
        if (engine === 'wasm') {
            setEngine('js')
            return
        }
        try {
            const mod = wasmRef.current ?? (await import('@/lib/wasm/lockEngine'))
            wasmRef.current = mod
            await mod.loadLockEngine()
            setWasmLabel(mod.engineId())
            setWasmReady(true)
            setEngine('wasm')
        } catch {
            setEngine('js')
            setWasmReady(false)
        }
    }

    useEffect(() => {
        const mq = window.matchMedia('(prefers-reduced-motion: reduce)')
        const apply = () => setReduced(mq.matches)
        apply()
        mq.addEventListener('change', apply)
        return () => mq.removeEventListener('change', apply)
    }, [])

    // Reduced motion: skip the animated reveal, show the resolved schedule outright.
    useEffect(() => {
        if (reduced) setTick(maxTick)
    }, [reduced, maxTick])

    useEffect(() => {
        if (!playing || reduced) return
        intervalRef.current = setInterval(() => {
            setTick((t) => {
                if (t >= maxTick) {
                    setPlaying(false)
                    return t
                }
                return t + 1
            })
        }, TICK_MS)
        return () => {
            if (intervalRef.current) clearInterval(intervalRef.current)
        }
    }, [playing, reduced, maxTick])

    const changeMode = (m: Mode) => {
        setMode(m)
        setWorkers(defaultWorkers(m))
        setTick(0)
        setPlaying(false)
    }

    const reset = () => {
        setTick(0)
        setPlaying(false)
    }

    const play = () => {
        if (tick >= maxTick) setTick(0)
        setPlaying((p) => !p)
    }

    const inject = (kind: Kind) => {
        if (workers.length >= 8) return
        const arrival = reduced ? 0 : Math.max(0, tick)
        const hold = mode === 'ttl' ? LEASE_TTL : mode === 'rwlock' ? (kind === 'read' ? HOLD_READ : HOLD_WRITE) : HOLD_MUTEX
        const nextId = Math.max(0, ...workers.map((w) => w.id)) + 1
        setWorkers((prev) => [...prev, { id: nextId, kind, arrival, hold }])
    }

    const ticks = Array.from({ length: maxTick }, (_, i) => i)
    const revealed = reduced ? maxTick : tick

    const statusOf = (w: Worker): string => {
        const s = cellStateAt(w, Math.min(revealed, maxTick - 1), mode)
        if (revealed <= w.arrival) return 'QUEUED'
        if (s === 'wait') return 'WAITING'
        if (s === 'hold') return w.kind === 'read' ? 'READING' : 'HOLDING'
        if (s === 'expire') return 'EXPIRING'
        if (s === 'done') return 'DONE'
        return 'QUEUED'
    }

    return (
        <section id="lock-lab" className="relative py-16 sm:py-24 lg:py-32 px-4 sm:px-6 lg:px-20">
            <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_left,rgba(16,185,129,0.08),transparent_45%),radial-gradient(circle_at_bottom_right,rgba(124,58,237,0.08),transparent_45%)]" />
            <div className="relative max-w-6xl mx-auto">
                <div className="mb-8 sm:mb-10 max-w-2xl">
                    <p className="text-[10px] sm:text-xs font-black uppercase tracking-[0.4em] text-emerald-500 mb-3 flex items-center gap-2">
                        <Lock className="w-3.5 h-3.5" /> lock_engine · live
                    </p>
                    <h2 className="text-3xl sm:text-5xl md:text-6xl font-black text-white italic tracking-tighter mb-4">
                        Concurrency-Lock Lab
                    </h2>
                    <p className="text-gray-400 text-sm sm:text-base leading-relaxed">
                        A deterministic scheduler resolving competing lock requests in your browser. Inject contention, press play, and watch the exact schedule the engine computes — acquire, wait, expire — with zero race violations by construction.
                    </p>
                </div>

                <div className="glass-panel rounded-[1.5rem] sm:rounded-[2rem] p-4 sm:p-6 lg:p-8 border-white/10">
                    {/* Controls */}
                    <div className="flex flex-col gap-4 mb-6">
                        <div className="flex flex-wrap items-center gap-2">
                            {(Object.keys(MODE_META) as Mode[]).map((m) => (
                                <button
                                    key={m}
                                    onClick={() => changeMode(m)}
                                    className={`px-3 sm:px-4 py-2 rounded-full text-[10px] sm:text-[11px] font-black uppercase tracking-widest border transition-all ${
                                        mode === m
                                            ? 'bg-emerald-500/15 border-emerald-500/50 text-emerald-300'
                                            : 'border-white/10 text-white/50 hover:text-white/80 hover:border-white/25'
                                    }`}
                                >
                                    {MODE_META[m].label}
                                </button>
                            ))}
                            <span className="text-[10px] sm:text-xs text-gray-500 ml-1 flex-1 min-w-[180px] leading-snug">
                                {MODE_META[mode].blurb}
                            </span>
                        </div>

                        <div className="flex flex-wrap items-center gap-2">
                            <button
                                onClick={play}
                                disabled={reduced}
                                className="flex items-center gap-2 px-4 py-2 rounded-full bg-white text-black text-[10px] sm:text-[11px] font-black uppercase tracking-widest hover:bg-emerald-400 transition-colors disabled:opacity-40 disabled:cursor-not-allowed"
                            >
                                {playing ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
                                {playing ? 'Pause' : tick >= maxTick ? 'Replay' : 'Play'}
                            </button>
                            <button
                                onClick={reset}
                                className="flex items-center gap-2 px-4 py-2 rounded-full border border-white/10 text-white/70 text-[10px] sm:text-[11px] font-black uppercase tracking-widest hover:border-white/30 transition-colors"
                            >
                                <RotateCcw className="w-3.5 h-3.5" /> Reset
                            </button>
                            <div className="w-px h-6 bg-white/10 mx-1 hidden sm:block" />
                            {mode === 'rwlock' ? (
                                <>
                                    <button
                                        onClick={() => inject('read')}
                                        disabled={workers.length >= 8}
                                        className="flex items-center gap-1.5 px-3 py-2 rounded-full border border-cyan-500/30 text-cyan-300 text-[10px] font-black uppercase tracking-widest hover:bg-cyan-500/10 transition-colors disabled:opacity-40"
                                    >
                                        <Plus className="w-3 h-3" /> Reader
                                    </button>
                                    <button
                                        onClick={() => inject('write')}
                                        disabled={workers.length >= 8}
                                        className="flex items-center gap-1.5 px-3 py-2 rounded-full border border-emerald-500/30 text-emerald-300 text-[10px] font-black uppercase tracking-widest hover:bg-emerald-500/10 transition-colors disabled:opacity-40"
                                    >
                                        <Plus className="w-3 h-3" /> Writer
                                    </button>
                                </>
                            ) : (
                                <button
                                    onClick={() => inject('write')}
                                    disabled={workers.length >= 8}
                                    className="flex items-center gap-1.5 px-3 py-2 rounded-full border border-emerald-500/30 text-emerald-300 text-[10px] font-black uppercase tracking-widest hover:bg-emerald-500/10 transition-colors disabled:opacity-40"
                                >
                                    <Plus className="w-3 h-3" /> Inject request
                                </button>
                            )}
                            <button
                                onClick={toggleEngine}
                                title={wasmLabel ?? 'Load the compiled Rust/Wasm lock_engine'}
                                className={`ml-auto flex items-center gap-1.5 px-3 py-2 rounded-full border text-[9px] sm:text-[10px] font-black uppercase tracking-widest transition-all ${
                                    engine === 'wasm'
                                        ? 'border-purple-500/50 bg-purple-500/10 text-purple-300'
                                        : 'border-white/10 text-white/50 hover:text-white/80 hover:border-white/25'
                                }`}
                            >
                                <Cpu className="w-3 h-3" />
                                engine: {engine === 'wasm' ? 'wasm' : 'js'}
                            </button>
                            <span className="text-[10px] font-mono text-gray-500">
                                t = {String(Math.min(revealed, maxTick)).padStart(2, '0')} / {String(maxTick).padStart(2, '0')}
                            </span>
                        </div>
                    </div>

                    {/* Timeline */}
                    <div className="overflow-x-auto">
                        <div className="min-w-[520px] space-y-1.5">
                            {/* tick ruler */}
                            <div className="flex items-center gap-3 pl-[128px] pr-2">
                                <div className="flex-1 grid" style={{ gridTemplateColumns: `repeat(${maxTick}, minmax(0, 1fr))` }}>
                                    {ticks.map((t) => (
                                        <div key={t} className="text-center text-[8px] font-mono text-gray-600">
                                            {t % 2 === 0 ? t : ''}
                                        </div>
                                    ))}
                                </div>
                            </div>

                            {scheduled
                                .slice()
                                .sort((a, b) => a.arrival - b.arrival || a.id - b.id)
                                .map((w) => (
                                    <div key={w.id} className="flex items-center gap-3">
                                        <div className="w-[120px] shrink-0 flex items-center justify-between gap-2 pr-1">
                                            <span className="text-[10px] font-mono text-white/70">
                                                {mode === 'rwlock' ? (w.kind === 'read' ? 'reader' : 'writer') : 'client'}_{w.id}
                                            </span>
                                            <span
                                                className={`text-[8px] font-black uppercase tracking-wider px-1.5 py-0.5 rounded ${
                                                    statusOf(w) === 'HOLDING' || statusOf(w) === 'READING'
                                                        ? 'text-emerald-300 bg-emerald-500/10'
                                                        : statusOf(w) === 'WAITING'
                                                          ? 'text-amber-300 bg-amber-500/10'
                                                          : statusOf(w) === 'EXPIRING'
                                                            ? 'text-red-300 bg-red-500/10'
                                                            : statusOf(w) === 'DONE'
                                                              ? 'text-white/40 bg-white/5'
                                                              : 'text-gray-500 bg-white/5'
                                                }`}
                                            >
                                                {statusOf(w)}
                                            </span>
                                        </div>
                                        <div className="flex-1 grid gap-[2px]" style={{ gridTemplateColumns: `repeat(${maxTick}, minmax(0, 1fr))` }}>
                                            {ticks.map((t) => {
                                                const visible = t <= revealed
                                                const s = visible ? cellStateAt(w, t, mode) : 'empty'
                                                const base = 'h-5 sm:h-6 rounded-[3px] transition-colors duration-200'
                                                const cls =
                                                    s === 'hold'
                                                        ? w.kind === 'read'
                                                            ? 'bg-cyan-500/70 shadow-[0_0_10px_rgba(34,211,238,0.4)]'
                                                            : 'bg-emerald-500/80 shadow-[0_0_10px_rgba(16,185,129,0.5)]'
                                                        : s === 'expire'
                                                          ? 'bg-red-500/70 shadow-[0_0_10px_rgba(239,68,68,0.5)]'
                                                          : s === 'wait'
                                                            ? 'bg-amber-500/25 border border-amber-500/40'
                                                            : s === 'done'
                                                              ? 'bg-white/[0.04]'
                                                              : 'bg-white/[0.03] border border-white/[0.04]'
                                                return <motion.div key={t} layout className={`${base} ${cls}`} />
                                            })}
                                        </div>
                                    </div>
                                ))}
                        </div>
                    </div>

                    {/* Legend */}
                    <div className="flex flex-wrap items-center gap-x-5 gap-y-2 mt-6 pt-5 border-t border-white/5">
                        <Legend swatch="bg-amber-500/25 border border-amber-500/40" label="Waiting" />
                        <Legend swatch="bg-emerald-500/80" label="Holding (write)" />
                        {mode === 'rwlock' && <Legend swatch="bg-cyan-500/70" label="Reading (shared)" />}
                        {mode === 'ttl' && <Legend swatch="bg-red-500/70" label="Lease expiry" />}
                        <Legend swatch="bg-white/[0.04]" label="Released" />
                        <span className="text-[9px] font-mono text-gray-600 ml-auto">
                            {engine === 'wasm' && wasmLabel ? `${wasmLabel} · no race` : 'invariant: ≤ 1 exclusive holder · no race'}
                        </span>
                    </div>
                </div>

                {reduced && (
                    <p className="text-[10px] text-gray-500 mt-3 font-mono">
                        reduced-motion: showing the fully-resolved schedule (animation disabled).
                    </p>
                )}
            </div>
        </section>
    )
}

function Legend({ swatch, label }: { swatch: string; label: string }) {
    return (
        <span className="flex items-center gap-2 text-[10px] text-gray-400">
            <span className={`h-3 w-3 rounded-[3px] ${swatch}`} />
            {label}
        </span>
    )
}
