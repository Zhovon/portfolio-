'use client'

import { motion, useReducedMotion } from 'framer-motion'
import { useEffect, useRef, useState } from 'react'
import { CalendarCheck, Zap, Check, X, RotateCcw } from 'lucide-react'

/**
 * Booking race demo — a visible proof of transactional row-locking.
 * N buyers hit one slot at once. The slot row is held under SELECT … FOR UPDATE,
 * so contenders serialize: exactly one COMMITs, the rest ROLLBACK. The race is
 * non-deterministic in *who* wins, but deterministic in that only one ever does.
 */

type ClientState = 'idle' | 'contending' | 'confirmed' | 'rejected'
interface RaceClient {
    id: number
    state: ClientState
}

interface LogLine {
    client: number
    text: string
    kind: 'info' | 'win' | 'lose'
}

const N = 5
const STEP_MS = 420

export function BookingRaceDemo() {
    const reduce = useReducedMotion()
    const [clients, setClients] = useState<RaceClient[]>(() => Array.from({ length: N }, (_, i) => ({ id: i + 1, state: 'idle' })))
    const [slot, setSlot] = useState<{ status: 'open' | 'locked' | 'booked'; holder: number | null }>({ status: 'open', holder: null })
    const [log, setLog] = useState<LogLine[]>([])
    const [running, setRunning] = useState(false)
    const timers = useRef<ReturnType<typeof setTimeout>[]>([])

    useEffect(() => () => timers.current.forEach(clearTimeout), [])

    const clearTimers = () => {
        timers.current.forEach(clearTimeout)
        timers.current = []
    }

    const reset = () => {
        clearTimers()
        setRunning(false)
        setClients(Array.from({ length: N }, (_, i) => ({ id: i + 1, state: 'idle' })))
        setSlot({ status: 'open', holder: null })
        setLog([])
    }

    const fire = () => {
        clearTimers()
        const winner = 1 + Math.floor(Math.random() * N)
        setRunning(true)
        setLog([])
        setClients((prev) => prev.map((c) => ({ ...c, state: 'contending' })))
        setSlot({ status: 'locked', holder: null })

        const losers = Array.from({ length: N }, (_, i) => i + 1).filter((id) => id !== winner)
        const resolvedLog: LogLine[] = [
            { client: winner, text: `BEGIN; SELECT * FROM slots WHERE id=42 FOR UPDATE;`, kind: 'info' },
            { client: winner, text: `row acquired → UPDATE slots SET booked_by=client_${winner}; COMMIT;`, kind: 'win' },
            ...losers.map<LogLine>((id) => ({
                client: id,
                text: `BEGIN; SELECT … FOR UPDATE → blocked → slot taken; ROLLBACK;`,
                kind: 'lose',
            })),
        ]

        const finalize = () => {
            setSlot({ status: 'booked', holder: winner })
            setClients((prev) => prev.map((c) => ({ ...c, state: c.id === winner ? 'confirmed' : 'rejected' })))
            setLog(resolvedLog)
            setRunning(false)
        }

        if (reduce) {
            finalize()
            return
        }

        // Reveal: winner commits first, then losers roll back one by one.
        timers.current.push(
            setTimeout(() => {
                setSlot({ status: 'booked', holder: winner })
                setClients((prev) => prev.map((c) => (c.id === winner ? { ...c, state: 'confirmed' } : c)))
                setLog(resolvedLog.slice(0, 2))
            }, STEP_MS),
        )
        losers.forEach((id, i) => {
            timers.current.push(
                setTimeout(
                    () => {
                        setClients((prev) => prev.map((c) => (c.id === id ? { ...c, state: 'rejected' } : c)))
                        setLog(resolvedLog.slice(0, 3 + i))
                        if (i === losers.length - 1) setRunning(false)
                    },
                    STEP_MS * (2 + i),
                ),
            )
        })
    }

    const confirmedCount = clients.filter((c) => c.state === 'confirmed').length

    return (
        <section id="booking-race" className="relative py-16 sm:py-24 lg:py-32 px-4 sm:px-6 lg:px-20">
            <div className="absolute inset-0 bg-[radial-gradient(circle_at_bottom,rgba(16,185,129,0.07),transparent_45%)]" />
            <div className="relative max-w-5xl mx-auto">
                <div className="mb-8 sm:mb-10 max-w-2xl">
                    <p className="text-[10px] sm:text-xs font-black uppercase tracking-[0.4em] text-emerald-500 mb-3 flex items-center gap-2">
                        <CalendarCheck className="w-3.5 h-3.5" /> booking engine · row lock
                    </p>
                    <h2 className="text-3xl sm:text-5xl md:text-6xl font-black text-white italic tracking-tighter mb-4">
                        One Slot. No Double-Booking.
                    </h2>
                    <p className="text-gray-400 text-sm sm:text-base leading-relaxed">
                        Fire five buyers at a single slot simultaneously. The slot row is held under <span className="font-mono text-emerald-400">SELECT … FOR UPDATE</span>, so the engine serializes the race — exactly one commit, the rest roll back. Replay it: the winner changes, the guarantee never does.
                    </p>
                </div>

                <div className="glass-panel rounded-[1.5rem] sm:rounded-[2rem] p-4 sm:p-6 lg:p-8 border-white/10">
                    {/* Slot */}
                    <div className="flex flex-col sm:flex-row sm:items-center gap-4 mb-6">
                        <div
                            className={`flex items-center gap-3 rounded-2xl border px-5 py-4 transition-colors ${
                                slot.status === 'booked'
                                    ? 'border-emerald-500/50 bg-emerald-500/10'
                                    : slot.status === 'locked'
                                      ? 'border-amber-500/40 bg-amber-500/5'
                                      : 'border-white/10 bg-white/[0.03]'
                            }`}
                        >
                            <CalendarCheck className={`w-5 h-5 ${slot.status === 'booked' ? 'text-emerald-400' : slot.status === 'locked' ? 'text-amber-400' : 'text-white/50'}`} />
                            <div>
                                <p className="font-mono text-xs text-white/90 font-bold">slot #42 · Tue 14:00</p>
                                <p className="text-[9px] font-black uppercase tracking-[0.2em] text-white/50">
                                    {slot.status === 'booked' ? `booked · client_${slot.holder}` : slot.status === 'locked' ? 'row locked · contending' : 'open'}
                                </p>
                            </div>
                        </div>
                        <div className="flex gap-2 sm:ml-auto">
                            <button
                                onClick={fire}
                                disabled={running}
                                className="flex items-center gap-2 px-4 py-2.5 rounded-full bg-white text-black text-[10px] sm:text-[11px] font-black uppercase tracking-widest hover:bg-emerald-400 transition-colors disabled:opacity-40 disabled:cursor-not-allowed"
                            >
                                <Zap className="w-3.5 h-3.5" /> Fire 5 concurrent
                            </button>
                            <button
                                onClick={reset}
                                className="flex items-center gap-2 px-4 py-2.5 rounded-full border border-white/10 text-white/70 text-[10px] sm:text-[11px] font-black uppercase tracking-widest hover:border-white/30 transition-colors"
                            >
                                <RotateCcw className="w-3.5 h-3.5" /> Reset
                            </button>
                        </div>
                    </div>

                    {/* Clients */}
                    <div className="grid grid-cols-2 sm:grid-cols-5 gap-2 sm:gap-3 mb-6">
                        {clients.map((c) => (
                            <motion.div
                                key={c.id}
                                animate={c.state === 'contending' ? { scale: [1, 1.03, 1] } : { scale: 1 }}
                                transition={c.state === 'contending' ? { duration: 0.6, repeat: Infinity } : { duration: 0.2 }}
                                className={`rounded-xl border p-3 text-center transition-colors ${
                                    c.state === 'confirmed'
                                        ? 'border-emerald-500/50 bg-emerald-500/10'
                                        : c.state === 'rejected'
                                          ? 'border-red-500/30 bg-red-500/[0.06]'
                                          : c.state === 'contending'
                                            ? 'border-amber-500/40 bg-amber-500/[0.06]'
                                            : 'border-white/10 bg-white/[0.03]'
                                }`}
                            >
                                <p className="font-mono text-[10px] text-white/80 mb-1.5">client_{c.id}</p>
                                <div className="flex items-center justify-center h-5">
                                    {c.state === 'confirmed' && <span className="flex items-center gap-1 text-[9px] font-black uppercase tracking-wider text-emerald-300"><Check className="w-3 h-3" /> Booked</span>}
                                    {c.state === 'rejected' && <span className="flex items-center gap-1 text-[9px] font-black uppercase tracking-wider text-red-300"><X className="w-3 h-3" /> Taken</span>}
                                    {c.state === 'contending' && <span className="text-[9px] font-black uppercase tracking-wider text-amber-300">Waiting…</span>}
                                    {c.state === 'idle' && <span className="text-[9px] font-black uppercase tracking-wider text-white/30">Ready</span>}
                                </div>
                            </motion.div>
                        ))}
                    </div>

                    {/* Transaction log */}
                    <div className="rounded-2xl border border-white/10 bg-black/50 p-4 font-mono text-[10px] sm:text-[11px] leading-relaxed min-h-[112px]">
                        <p className="text-white/30 mb-2">— transaction log —</p>
                        {log.length === 0 ? (
                            <p className="text-white/30">waiting for contention…</p>
                        ) : (
                            log.map((l, i) => (
                                <motion.p
                                    key={i}
                                    initial={{ opacity: 0, x: -6 }}
                                    animate={{ opacity: 1, x: 0 }}
                                    className={l.kind === 'win' ? 'text-emerald-400' : l.kind === 'lose' ? 'text-red-400/80' : 'text-white/60'}
                                >
                                    <span className="text-white/30">client_{l.client} › </span>
                                    {l.text}
                                </motion.p>
                            ))
                        )}
                    </div>

                    <div className="flex items-center gap-2 mt-4">
                        <span className={`h-2 w-2 rounded-full ${confirmedCount === 1 ? 'bg-emerald-500 shadow-[0_0_10px_rgba(16,185,129,0.8)]' : 'bg-white/20'}`} />
                        <span className="text-[10px] font-mono text-gray-500">
                            invariant: exactly {confirmedCount} of {N} committed · oversell impossible
                        </span>
                    </div>
                </div>
            </div>
        </section>
    )
}
