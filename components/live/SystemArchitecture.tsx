'use client'

import { motion, useReducedMotion } from 'framer-motion'
import { useState } from 'react'
import { Globe, Shield, Boxes, Database, Cpu } from 'lucide-react'

/**
 * Live Systems Architecture — interactive rendering of the platform topology.
 * Client (Rust/Wasm) → Caddy (HTTP/3, TLS 1.3) → Go service mesh → Postgres + Redis.
 * Select any node to inspect its responsibility and the contracts it enforces.
 * Node data mirrors the Master Engineering Blueprint so the story stays consistent.
 */

interface Node {
    id: string
    label: string
    tag: string
    responsibility: string
    contract: string
}

const SERVICES: Node[] = [
    {
        id: 'gateway-svc',
        label: 'gateway-svc',
        tag: 'ingress',
        responsibility: 'Ingress boundary. IP/token rate limiting, HMAC-SHA256 webhook signature validation, request tracing.',
        contract: 'Enforces replay windows; forwards verified traffic into the internal mTLS mesh.',
    },
    {
        id: 'router-svc',
        label: 'router-svc',
        tag: 'normalize',
        responsibility: 'Normalizes Meta Messenger, WhatsApp, Instagram DM, and email payloads into a unified envelope.',
        contract: 'Writes to leads + lead_events; triggers deterministic lead scoring.',
    },
    {
        id: 'telemetry-svc',
        label: 'telemetry-svc',
        tag: 'ingest',
        responsibility: 'Ingests POST /api/v1/telemetry/events via Redis Streams to absorb spikes without blocking Postgres.',
        contract: 'Monthly-partitioned tables; 90-day raw retention + daily rollups.',
    },
    {
        id: 'admin-booking-svc',
        label: 'admin-booking-svc',
        tag: 'booking',
        responsibility: 'Dark-mode admin UI with MFA/RBAC, SSRF-safe DoH DNS diagnostics, and the first-party booking engine.',
        contract: 'Immutable admin_audit_logs; row-locked booking slots (SELECT … FOR UPDATE).',
    },
    {
        id: 'outreach-worker',
        label: 'outreach-worker',
        tag: 'automation',
        responsibility: 'Runs the 4-touch client outreach state machine with human-in-the-loop amber approval gates.',
        contract: 'Atomically cancels pending outreach touches the instant a booking row commits.',
    },
    {
        id: 'video-bridge-svc',
        label: 'video-bridge-svc',
        tag: 'bridge',
        responsibility: 'Maintains a signed outbound tunnel to local worker nodes for video generation and FFmpeg jobs.',
        contract: 'Redis job queue; exponential backoff; dry-run validation mode.',
    },
]

const CLIENT: Node = {
    id: 'client',
    label: 'Client / Rust+Wasm',
    tag: 'frontend',
    responsibility: 'Leptos UI delegating concurrency simulation, spline math, and telemetry encoding to Wasm in Web Workers.',
    contract: 'Sustains a 60fps budget; validates ZBooking nonces + HMAC before submission.',
}

const CADDY: Node = {
    id: 'caddy',
    label: 'Caddy Reverse Proxy',
    tag: 'gateway',
    responsibility: 'Automatic TLS 1.3 termination, HTTP/3, and mutual TLS between internal services.',
    contract: 'Single ingress on :443; static-compiled, predictable tail latency.',
}

const STORAGE: Node[] = [
    {
        id: 'postgres',
        label: 'PostgreSQL',
        tag: 'relational',
        responsibility: 'Primary relational store with partitioned telemetry tables and transactional row locking.',
        contract: 'SELECT … FOR UPDATE guarantees zero double-bookings or oversell.',
    },
    {
        id: 'redis',
        label: 'Redis',
        tag: 'streams',
        responsibility: 'In-memory cache, session store, and Streams/pub-sub buffer for spike absorption and job queues.',
        contract: 'At-least-once consumer groups; isolates workers from request latency.',
    },
]

const ALL: Record<string, Node> = Object.fromEntries(
    [CLIENT, CADDY, ...SERVICES, ...STORAGE].map((n) => [n.id, n]),
)

function NodeChip({
    node,
    active,
    onSelect,
    icon: Icon,
    accent,
}: {
    node: Node
    active: boolean
    onSelect: (id: string) => void
    icon: typeof Globe
    accent: string
}) {
    return (
        <button
            onMouseEnter={() => onSelect(node.id)}
            onFocus={() => onSelect(node.id)}
            onClick={() => onSelect(node.id)}
            className={`group w-full text-left rounded-xl border px-3 py-2.5 transition-all ${
                active
                    ? 'border-emerald-500/60 bg-emerald-500/10 shadow-[0_0_24px_rgba(16,185,129,0.15)]'
                    : 'border-white/10 bg-white/[0.03] hover:border-white/25'
            }`}
        >
            <div className="flex items-center gap-2.5">
                <span className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-lg border ${active ? 'border-emerald-500/40 bg-black/40' : 'border-white/10 bg-black/40'} ${accent}`}>
                    <Icon className="h-3.5 w-3.5" />
                </span>
                <span className="min-w-0 flex-1">
                    <span className="block truncate font-mono text-[11px] font-bold text-white/90">{node.label}</span>
                    <span className="block text-[8px] font-black uppercase tracking-[0.2em] text-white/40">{node.tag}</span>
                </span>
            </div>
        </button>
    )
}

function FlowConnector({ vertical = false }: { vertical?: boolean }) {
    const reduce = useReducedMotion()
    if (vertical) {
        return (
            <div className="relative mx-auto h-6 w-px bg-gradient-to-b from-emerald-500/40 to-teal-500/10">
                {!reduce && (
                    <motion.span
                        className="absolute left-1/2 h-1.5 w-1.5 -translate-x-1/2 rounded-full bg-emerald-400 shadow-[0_0_8px_rgba(16,185,129,0.9)]"
                        animate={{ top: ['0%', '100%'] }}
                        transition={{ duration: 1.8, repeat: Infinity, ease: 'linear' }}
                    />
                )}
            </div>
        )
    }
    return (
        <div className="relative hidden h-px w-full self-center bg-gradient-to-r from-emerald-500/40 to-teal-500/10 lg:block">
            {!reduce && (
                <motion.span
                    className="absolute top-1/2 h-1.5 w-1.5 -translate-y-1/2 rounded-full bg-emerald-400 shadow-[0_0_8px_rgba(16,185,129,0.9)]"
                    animate={{ left: ['0%', '100%'] }}
                    transition={{ duration: 1.6, repeat: Infinity, ease: 'linear' }}
                />
            )}
        </div>
    )
}

export function SystemArchitecture() {
    const [active, setActive] = useState('admin-booking-svc')
    const node = ALL[active]

    return (
        <section id="architecture" className="relative py-16 sm:py-24 lg:py-32 px-4 sm:px-6 lg:px-20">
            <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_right,rgba(124,58,237,0.08),transparent_45%),radial-gradient(circle_at_bottom_left,rgba(16,185,129,0.07),transparent_45%)]" />
            <div className="relative max-w-6xl mx-auto">
                <div className="mb-8 sm:mb-10 max-w-2xl">
                    <p className="text-[10px] sm:text-xs font-black uppercase tracking-[0.4em] text-emerald-500 mb-3 flex items-center gap-2">
                        <Boxes className="w-3.5 h-3.5" /> system topology · live
                    </p>
                    <h2 className="text-3xl sm:text-5xl md:text-6xl font-black text-white italic tracking-tighter mb-4">
                        Systems Architecture
                    </h2>
                    <p className="text-gray-400 text-sm sm:text-base leading-relaxed">
                        Isolated failure domains behind strongly-typed contracts over HTTP/3 and TLS 1.3. Hover or tap any module to inspect what it owns and the guarantee it enforces.
                    </p>
                </div>

                <div className="glass-panel rounded-[1.5rem] sm:rounded-[2rem] p-4 sm:p-6 lg:p-8 border-white/10">
                    <div className="grid grid-cols-1 lg:grid-cols-[1fr_auto_1fr_auto_1fr] gap-3 lg:gap-2 items-stretch">
                        {/* Client */}
                        <div className="flex flex-col justify-center gap-2">
                            <NodeChip node={CLIENT} active={active === CLIENT.id} onSelect={setActive} icon={Globe} accent="text-cyan-400" />
                        </div>

                        <FlowConnector />
                        <div className="lg:hidden"><FlowConnector vertical /></div>

                        {/* Caddy */}
                        <div className="flex flex-col justify-center gap-2">
                            <NodeChip node={CADDY} active={active === CADDY.id} onSelect={setActive} icon={Shield} accent="text-emerald-400" />
                        </div>

                        <FlowConnector />
                        <div className="lg:hidden"><FlowConnector vertical /></div>

                        {/* Services */}
                        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-1 gap-2">
                            {SERVICES.map((s) => (
                                <NodeChip key={s.id} node={s} active={active === s.id} onSelect={setActive} icon={Cpu} accent="text-teal-400" />
                            ))}
                        </div>
                    </div>

                    {/* Storage row */}
                    <div className="mt-2 lg:mt-3">
                        <div className="hidden lg:flex justify-end">
                            <div className="w-[calc((100%-2rem)/3)]"><FlowConnector vertical /></div>
                        </div>
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 lg:ml-auto lg:w-[calc((100%-2rem)/3)]">
                            {STORAGE.map((s) => (
                                <NodeChip key={s.id} node={s} active={active === s.id} onSelect={setActive} icon={Database} accent="text-purple-400" />
                            ))}
                        </div>
                    </div>

                    {/* Inspector */}
                    <motion.div
                        key={node.id}
                        initial={{ opacity: 0, y: 8 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.3 }}
                        className="mt-5 rounded-2xl border border-white/10 bg-black/40 p-4 sm:p-5"
                    >
                        <div className="flex items-center gap-2 mb-2">
                            <span className="font-mono text-xs font-bold text-emerald-300">{node.label}</span>
                            <span className="text-[8px] font-black uppercase tracking-[0.2em] text-white/40 rounded bg-white/5 px-1.5 py-0.5">{node.tag}</span>
                        </div>
                        <p className="text-sm text-white/80 leading-relaxed mb-2">{node.responsibility}</p>
                        <p className="text-xs text-emerald-400/80 font-mono leading-relaxed">
                            <span className="text-white/40">contract › </span>{node.contract}
                        </p>
                    </motion.div>
                </div>
            </div>
        </section>
    )
}
