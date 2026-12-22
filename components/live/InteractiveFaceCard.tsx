'use client'

import { motion, useMotionTemplate, useMotionValue, useReducedMotion, useSpring, useTransform } from 'framer-motion'
import Image from 'next/image'
import { useRef } from 'react'

/**
 * InteractiveFaceCard — the real portrait as an interactive holographic "compute avatar":
 * the card tilts in 3D toward the cursor (pointer / drag), with parallax depth, a sweeping
 * scan line, a faint wireframe grid, and a pointer-tracked glare. Reduced-motion = flat & still.
 * Uses CSS 3D transforms (no WebGL, no credits), so it reliably shows the actual face.
 */
export function InteractiveFaceCard() {
    const reduced = useReducedMotion()
    const ref = useRef<HTMLDivElement>(null)

    const px = useMotionValue(0) // -0.5 … 0.5
    const py = useMotionValue(0)
    const sx = useSpring(px, { stiffness: 140, damping: 16 })
    const sy = useSpring(py, { stiffness: 140, damping: 16 })

    const rotateY = useTransform(sx, [-0.5, 0.5], [-20, 20])
    const rotateX = useTransform(sy, [-0.5, 0.5], [14, -14])
    const glareX = useTransform(sx, [-0.5, 0.5], ['15%', '85%'])
    const glareY = useTransform(sy, [-0.5, 0.5], ['15%', '85%'])
    const glare = useMotionTemplate`radial-gradient(circle at ${glareX} ${glareY}, rgba(140,180,255,0.28), transparent 55%)`

    const onMove = (e: React.PointerEvent<HTMLDivElement>) => {
        if (reduced || !ref.current) return
        const r = ref.current.getBoundingClientRect()
        px.set((e.clientX - r.left) / r.width - 0.5)
        py.set((e.clientY - r.top) / r.height - 0.5)
    }
    const reset = () => {
        px.set(0)
        py.set(0)
    }

    return (
        <div style={{ perspective: 1000 }} className="relative select-none">
            <motion.div
                ref={ref}
                onPointerMove={onMove}
                onPointerLeave={reset}
                style={{ rotateX, rotateY, transformStyle: 'preserve-3d' }}
                className="relative rounded-[2rem] sm:rounded-[2.5rem] overflow-hidden bg-[#04060a] border border-white/10 shadow-[0_40px_80px_rgba(0,0,0,0.7),0_0_40px_rgba(37,99,235,0.2)] cursor-grab active:cursor-grabbing"
            >
                <div className="aspect-[3/4] relative">
                    <Image
                        src="/images/rashed-avatar.png"
                        alt="Shahadat Hossain — Zhovon"
                        fill
                        priority
                        className="object-cover object-top"
                        sizes="(max-width: 640px) 260px, (max-width: 1024px) 320px, 440px"
                    />

                    {/* holographic tint */}
                    <div className="absolute inset-0 bg-gradient-to-br from-blue-500/15 via-transparent to-violet-500/20 mix-blend-screen" />

                    {/* faint wireframe grid */}
                    <div
                        className="absolute inset-0 opacity-25"
                        style={{
                            backgroundImage:
                                'linear-gradient(rgba(140,180,255,0.35) 1px, transparent 1px), linear-gradient(90deg, rgba(140,180,255,0.35) 1px, transparent 1px)',
                            backgroundSize: '26px 26px',
                            maskImage: 'radial-gradient(circle at 50% 45%, black 55%, transparent 85%)',
                            WebkitMaskImage: 'radial-gradient(circle at 50% 45%, black 55%, transparent 85%)',
                        }}
                    />

                    {/* pointer-tracked glare */}
                    {!reduced && <motion.div className="absolute inset-0" style={{ background: glare }} />}

                    {/* sweeping scan line */}
                    {!reduced && (
                        <motion.div
                            aria-hidden
                            className="absolute left-0 right-0 h-20 bg-gradient-to-b from-transparent via-cyan-400/20 to-transparent"
                            initial={{ top: '-15%' }}
                            animate={{ top: ['-15%', '115%'] }}
                            transition={{ duration: 3.6, repeat: Infinity, ease: 'easeInOut' }}
                        >
                            <div className="absolute inset-x-0 top-1/2 h-px bg-cyan-300/80 shadow-[0_0_16px_rgba(103,232,249,0.8)]" />
                        </motion.div>
                    )}

                    {/* readability + brand tag (lifted in 3D for parallax depth) */}
                    <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/75 via-transparent to-transparent" />
                    <div className="absolute bottom-0 left-0 right-0 p-3 sm:p-5" style={{ transform: 'translateZ(45px)' }}>
                        <div className="glass-panel rounded-xl sm:rounded-2xl p-2.5 sm:p-3 border-white/10">
                            <p className="text-[8px] sm:text-[9px] font-black uppercase tracking-[0.4em] text-blue-400 mb-0.5">Zhovon Systems</p>
                            <p className="text-white font-black text-xs sm:text-sm tracking-tight">Shahadat Hossain</p>
                        </div>
                    </div>

                    {/* corner scan brackets, lifted for depth */}
                    <div className="pointer-events-none absolute inset-3 sm:inset-4" style={{ transform: 'translateZ(30px)' }}>
                        <span className="absolute top-0 left-0 h-5 w-5 border-l-2 border-t-2 border-cyan-400/60" />
                        <span className="absolute top-0 right-0 h-5 w-5 border-r-2 border-t-2 border-cyan-400/60" />
                        <span className="absolute bottom-0 left-0 h-5 w-5 border-l-2 border-b-2 border-cyan-400/60" />
                        <span className="absolute bottom-0 right-0 h-5 w-5 border-r-2 border-b-2 border-cyan-400/60" />
                    </div>
                </div>
            </motion.div>
        </div>
    )
}
