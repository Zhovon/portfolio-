'use client'

import { motion } from 'framer-motion'
import type { Transition } from 'framer-motion'
import Link from 'next/link'
import dynamic from 'next/dynamic'
import { ChevronRight, Code2, Zap, Globe, ArrowUpRight } from 'lucide-react'

// Real orbitable 3D bust (generated from the portrait) — client-only WebGL.
const FaceMesh3D = dynamic(() => import('@/components/three/FaceMesh3D'), {
    ssr: false,
    loading: () => <div className="absolute inset-0" />,
})

const floatTransition = (duration: number, delay = 0): Transition => ({
    duration,
    repeat: Infinity,
    ease: 'easeInOut' as const,
    delay,
})

export function Hero() {
    return (
        <section id="hero" className="relative min-h-screen flex items-center overflow-x-hidden">

            {/* ── Background glows ── */}
            <div className="pointer-events-none absolute inset-0 overflow-hidden">
                <div className="absolute top-1/4 left-1/4 w-[600px] h-[600px] bg-violet-500/8 rounded-full blur-[120px]" />
                <div className="absolute bottom-1/4 right-1/4 w-[500px] h-[500px] bg-cyan-500/6 rounded-full blur-[100px]" />
                <div className="absolute top-0 right-0 w-[400px] h-[800px] bg-blue-400/5 blur-[80px]" />
            </div>

            <div className="relative z-10 w-full max-w-[1400px] mx-auto px-5 sm:px-8 lg:px-16 py-24 lg:py-0">
                <div className="flex flex-col lg:flex-row items-center gap-10 lg:gap-16 min-h-[100dvh] lg:min-h-0 lg:py-20">

                    {/* ── LEFT: Text content ── */}
                    <div className="flex-1 flex flex-col justify-center order-2 lg:order-1 text-center lg:text-left w-full">

                        {/* Status badge */}
                        <motion.div
                            initial={{ opacity: 0, y: -10 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ delay: 0.2, duration: 0.8 }}
                            className="inline-flex items-center mb-5 sm:mb-6 mx-auto lg:mx-0"
                        >
                            <div className="flex items-center gap-2 bg-violet-500/10 border border-violet-500/20 rounded-full px-4 py-2">
                                <span className="w-2 h-2 rounded-full bg-violet-500 animate-pulse shadow-[0_0_8px_rgba(124,58,237,0.8)]" />
                                <span className="text-[10px] font-black uppercase tracking-[0.35em] text-violet-400">Available for Projects</span>
                            </div>
                        </motion.div>

                        {/* Main heading */}
                        <motion.div
                            initial={{ opacity: 0, y: 40 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ delay: 0.35, duration: 1, ease: [0.16, 1, 0.3, 1] }}
                        >
                            <h1 className="font-black tracking-tighter text-white leading-[0.85] mb-4 sm:mb-5 lg:mb-6">
                                <span className="block text-[17vw] sm:text-[13vw] lg:text-[8vw] xl:text-[7rem]">FUTURE</span>
                                <span className="block text-[17vw] sm:text-[13vw] lg:text-[8vw] xl:text-[7rem] bg-gradient-to-r from-violet-400 via-blue-300 to-cyan-400 bg-clip-text text-transparent italic">BUILT.</span>
                            </h1>
                            <p className="flex items-center gap-2 justify-center lg:justify-start text-[10px] sm:text-[11px] font-mono uppercase tracking-[0.25em] text-violet-400/80">
                                <span className="h-1.5 w-1.5 rounded-full bg-violet-500 shadow-[0_0_10px_rgba(124,58,237,0.8)]" />
                                First-party systems · memory-safe boundaries · HTTP/3
                            </p>
                        </motion.div>

                        {/* Name + title */}
                        <motion.div
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ delay: 0.55, duration: 0.8 }}
                            className="mb-6 sm:mb-8 lg:mb-10"
                        >
                            <p className="text-white/90 text-base sm:text-lg lg:text-xl font-bold mb-1">Shahadat Hossain</p>
                            <p className="text-gray-500 text-xs sm:text-sm font-medium tracking-[0.12em] sm:tracking-[0.15em] uppercase">
                                SaaS Architect &amp; Full-Stack Engineer — Est. 2019
                            </p>
                        </motion.div>

                        {/* Stat chips */}
                        <motion.div
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ delay: 0.7, duration: 0.8 }}
                            className="flex flex-wrap gap-2 sm:gap-3 mb-8 sm:mb-10 lg:mb-12 justify-center lg:justify-start"
                        >
                            {[
                                { icon: Code2, label: '50+ Projects', color: 'text-violet-400', bg: 'bg-violet-500/10 border-violet-500/20' },
                                { icon: Zap, label: '5+ Years Exp.', color: 'text-blue-400', bg: 'bg-blue-500/10 border-blue-500/20' },
                                { icon: Globe, label: 'Global Clients', color: 'text-cyan-400', bg: 'bg-cyan-500/10 border-cyan-500/20' },
                            ].map(({ icon: Icon, label, color, bg }) => (
                                <div key={label} className={`flex items-center gap-2 border rounded-full px-3 sm:px-4 py-1.5 sm:py-2 ${bg}`}>
                                    <Icon className={`w-3 h-3 sm:w-3.5 sm:h-3.5 ${color}`} />
                                    <span className={`text-[10px] sm:text-[11px] font-black uppercase tracking-wider ${color}`}>{label}</span>
                                </div>
                            ))}
                        </motion.div>

                        {/* CTA buttons */}
                        <motion.div
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ delay: 0.85, duration: 0.8 }}
                            className="flex flex-col xs:flex-row sm:flex-row gap-3 justify-center lg:justify-start"
                        >
                            <Link
                                href="/contact"
                                className="group flex items-center justify-center gap-3 px-6 sm:px-7 py-3.5 sm:py-4 bg-white text-black text-[10px] sm:text-[11px] font-black uppercase tracking-[0.2em] rounded-full hover:bg-violet-400 transition-all duration-300 hover:scale-105 shadow-[0_0_30px_rgba(255,255,255,0.15)]"
                            >
                                Initiate Project
                                <ChevronRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                            </Link>
                            <Link
                                href="/projects"
                                className="group flex items-center justify-center gap-3 px-6 sm:px-7 py-3.5 sm:py-4 glass-panel text-white text-[10px] sm:text-[11px] font-black uppercase tracking-[0.2em] rounded-full hover:bg-white/5 transition-all border-white/10"
                            >
                                View Archive
                                <ArrowUpRight className="w-4 h-4 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform" />
                            </Link>
                        </motion.div>
                    </div>

                    {/* ── RIGHT: Photo panel ── */}
                    <motion.div
                        initial={{ opacity: 0, y: 30 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.3, duration: 1.2, ease: [0.16, 1, 0.3, 1] }}
                        className="flex-shrink-0 order-1 lg:order-2 relative w-full max-w-[260px] sm:max-w-[320px] lg:max-w-[400px] xl:max-w-[440px] mx-auto lg:mx-0"
                    >
                        {/* Ambient glow */}
                        <div className="absolute inset-[-20px] rounded-[3rem] bg-gradient-to-br from-violet-500/20 via-blue-400/10 to-cyan-500/20 blur-2xl" />

                        {/* Rotating gradient border */}
                        <div className="absolute inset-0 rounded-[2rem] sm:rounded-[2.5rem] p-[2px] bg-gradient-to-br from-violet-500 via-blue-400 to-cyan-500 opacity-60 animate-spin-slow" />

                        {/* Lusion-style particle portrait with HUD framing */}
                        <div className="relative rounded-[2rem] sm:rounded-[2.5rem] overflow-hidden bg-black border border-white/10 shadow-[0_40px_80px_rgba(0,0,0,0.8),0_0_50px_rgba(37,99,235,0.14)]">
                            <div className="aspect-[3/4] relative">
                                <FaceMesh3D className="absolute inset-0" />

                                {/* HUD overlay */}
                                <div className="pointer-events-none absolute inset-0 font-mono text-cyan-300/60">
                                    {/* corner crosshairs */}
                                    <span className="absolute top-4 left-4 text-xs">+</span>
                                    <span className="absolute top-4 right-4 text-xs">+</span>
                                    <span className="absolute bottom-16 left-4 text-xs">+</span>
                                    <span className="absolute bottom-16 right-4 text-xs">+</span>
                                    {/* tick ruler */}
                                    <div className="absolute top-6 left-1/2 -translate-x-1/2 flex items-end gap-1 opacity-50">
                                        {Array.from({ length: 13 }).map((_, i) => (
                                            <span key={i} className={`w-px bg-cyan-300/70 ${i % 4 === 0 ? 'h-2.5' : 'h-1.5'}`} />
                                        ))}
                                    </div>
                                    {/* labels */}
                                    <span className="absolute top-5 left-4 text-[8px] tracking-[0.3em] text-white/40">[[ 006 ]]</span>
                                    <span className="absolute bottom-16 right-4 text-[8px] tracking-[0.3em] text-white/40">EXE#30</span>
                                    <span className="absolute left-4 bottom-24 text-[8px] tracking-[0.3em] text-white/30 rotate-180 [writing-mode:vertical-rl]">LIVE · SCAN</span>
                                </div>

                                <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent" />
                                <div className="absolute bottom-0 left-0 right-0 p-3 sm:p-5">
                                    <div className="glass-panel rounded-xl sm:rounded-2xl p-2.5 sm:p-3 border-white/10">
                                        <p className="text-[8px] sm:text-[9px] font-black uppercase tracking-[0.4em] text-blue-400 mb-0.5">Zhovon Systems · live scan</p>
                                        <p className="text-white font-black text-xs sm:text-sm tracking-tight">Shahadat Hossain</p>
                                    </div>
                                </div>
                            </div>
                        </div>

                        {/* ── Floating badges (hidden on mobile, shown sm+) ── */}

                        {/* GitHub badge — left */}
                        <motion.div
                            animate={{ y: [-6, 6, -6] }}
                            transition={floatTransition(4)}
                            className="hidden sm:block absolute -left-12 top-10 lg:-left-14"
                        >
                            <div className="glass-panel rounded-2xl px-3 py-2.5 border border-white/10 shadow-[0_8px_32px_rgba(0,0,0,0.5)] flex items-center gap-2">
                                <div className="w-6 h-6 rounded-full bg-violet-500/20 border border-violet-500/30 flex items-center justify-center flex-shrink-0">
                                    <div className="w-2 h-2 rounded-full bg-violet-500 animate-pulse" />
                                </div>
                                <div>
                                    <p className="text-[8px] font-black uppercase tracking-widest text-gray-500 leading-none mb-0.5">GitHub</p>
                                    <p className="text-white text-xs font-black leading-none">Active Today</p>
                                </div>
                            </div>
                        </motion.div>

                        {/* Experience badge — right */}
                        <motion.div
                            animate={{ y: [6, -6, 6] }}
                            transition={floatTransition(5, 0.5)}
                            className="hidden sm:block absolute -right-10 top-1/4 lg:-right-14"
                        >
                            <div className="glass-panel rounded-2xl px-3 py-2.5 border border-white/10 shadow-[0_8px_32px_rgba(0,0,0,0.5)] text-center">
                                <p className="text-[8px] font-black uppercase tracking-widest text-gray-500 mb-0.5">Exp.</p>
                                <p className="text-xl font-black text-white leading-none">5+</p>
                                <p className="text-[8px] text-violet-400 font-bold uppercase tracking-wider">Yrs</p>
                            </div>
                        </motion.div>

                        {/* Stack badge — left bottom */}
                        <motion.div
                            animate={{ y: [-4, 4, -4] }}
                            transition={floatTransition(3.5, 1)}
                            className="hidden sm:block absolute -left-10 bottom-28 lg:-left-14"
                        >
                            <div className="glass-panel rounded-2xl px-3 py-2.5 border border-white/10 shadow-[0_8px_32px_rgba(0,0,0,0.5)]">
                                <p className="text-[8px] font-black uppercase tracking-widest text-gray-500 mb-1.5">Stack</p>
                                <div className="flex gap-1">
                                    {['TS', 'RX', 'NX'].map((s) => (
                                        <span key={s} className="text-[8px] font-black px-1.5 py-1 rounded-md bg-violet-500/10 border border-violet-500/20 text-violet-400">
                                            {s}
                                        </span>
                                    ))}
                                </div>
                            </div>
                        </motion.div>

                        {/* Projects badge — right bottom */}
                        <motion.div
                            animate={{ y: [-6, 6, -6] }}
                            transition={floatTransition(4, 2)}
                            className="hidden sm:block absolute -right-10 bottom-24 lg:-right-14"
                        >
                            <div className="glass-panel rounded-2xl px-3 py-2.5 border border-white/10 shadow-[0_8px_32px_rgba(0,0,0,0.5)] text-center">
                                <p className="text-[8px] font-black uppercase tracking-widest text-gray-500 mb-0.5">Projects</p>
                                <p className="text-xl font-black text-white leading-none">50+</p>
                                <p className="text-[8px] text-blue-400 font-bold uppercase tracking-wider">Done</p>
                            </div>
                        </motion.div>

                        {/* Corner dots */}
                        <div className="absolute -top-3 -right-3 w-5 h-5 rounded-full bg-violet-500 blur-sm opacity-60" />
                        <div className="absolute -bottom-3 -left-3 w-4 h-4 rounded-full bg-cyan-400 blur-sm opacity-50" />
                    </motion.div>

                </div>
            </div>

            {/* Bottom fade */}
            <div className="absolute bottom-0 left-0 right-0 h-24 sm:h-32 bg-gradient-to-t from-[#020202] to-transparent pointer-events-none" />
        </section>
    )
}
