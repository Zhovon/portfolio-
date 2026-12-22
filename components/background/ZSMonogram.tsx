'use client'

import { AnimatePresence, motion, useReducedMotion } from 'framer-motion'
import { useEffect, useState } from 'react'
import dynamic from 'next/dynamic'

// Real WebGL logo for the preloader lock-in (client-only).
const BrandLogo3D = dynamic(() => import('@/components/three/BrandLogo3D'), { ssr: false })

/**
 * Z/S monogram — a 3D flip transitioning between "Z" (Zhovon) and "S" (Systems),
 * proving the "first-party systems" positioning right in the brand mark.
 * Under reduced-motion it renders a static, crisp "Z".
 */
export function ZSMonogram({ size = 32, className = '' }: { size?: number; className?: string }) {
    const reduce = useReducedMotion()
    const [face, setFace] = useState(0) // 0 => Z, 1 => S

    useEffect(() => {
        if (reduce) return
        const id = setInterval(() => setFace((f) => (f === 0 ? 1 : 0)), 3200)
        return () => clearInterval(id)
    }, [reduce])

    const glyphStyle: React.CSSProperties = {
        position: 'absolute',
        inset: 0,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        fontWeight: 900,
        fontStyle: 'italic',
        fontSize: size * 0.72,
        lineHeight: 1,
        backfaceVisibility: 'hidden',
        WebkitBackfaceVisibility: 'hidden',
    }

    if (reduce) {
        return (
            <span
                className={`relative inline-block ${className}`}
                style={{ width: size, height: size }}
                aria-label="Zhovon Systems"
            >
                <span
                    style={{ ...glyphStyle, position: 'static' }}
                    className="bg-gradient-to-br from-violet-300 via-blue-300 to-cyan-400 bg-clip-text text-transparent"
                >
                    Z
                </span>
            </span>
        )
    }

    return (
        <span
            className={`relative inline-block ${className}`}
            style={{ width: size, height: size, perspective: 400 }}
            aria-label="Zhovon Systems"
        >
            <motion.span
                className="absolute inset-0"
                style={{ transformStyle: 'preserve-3d' }}
                animate={{ rotateY: face === 0 ? 0 : 180 }}
                transition={{ duration: 0.9, ease: [0.16, 1, 0.3, 1] }}
            >
                <span
                    style={glyphStyle}
                    className="bg-gradient-to-br from-violet-300 via-blue-300 to-cyan-400 bg-clip-text text-transparent"
                >
                    Z
                </span>
                <span
                    style={{ ...glyphStyle, transform: 'rotateY(180deg)' }}
                    className="bg-gradient-to-br from-cyan-400 via-blue-300 to-violet-300 bg-clip-text text-transparent"
                >
                    S
                </span>
            </motion.span>
        </span>
    )
}

/**
 * Brief first-load preloader built around the monogram. Shows once per session,
 * auto-dismisses on a short soft timeout, and is skipped entirely under reduced-motion.
 * Fixed overlay — no layout shift on the content beneath.
 */
export function ZSPreloader() {
    const reduce = useReducedMotion()
    const [show, setShow] = useState(false)

    useEffect(() => {
        if (reduce) return
        if (typeof window === 'undefined') return
        if (sessionStorage.getItem('zs_preloaded') === '1') return
        setShow(true)
        sessionStorage.setItem('zs_preloaded', '1')
        const id = setTimeout(() => setShow(false), 1600)
        return () => clearTimeout(id)
    }, [reduce])

    return (
        <AnimatePresence>
            {show && (
                <motion.div
                    initial={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: 0.5, ease: 'easeInOut' }}
                    className="fixed inset-0 z-[200] flex items-center justify-center bg-[#020202]"
                >
                    <motion.div
                        initial={{ scale: 0.9, opacity: 0 }}
                        animate={{ scale: 1, opacity: 1 }}
                        transition={{ duration: 0.4, ease: 'easeOut' }}
                        className="flex flex-col items-center gap-4"
                    >
                        <div className="relative h-32 w-32">
                            <div className="absolute inset-[-10%] rounded-full bg-violet-500/20 blur-2xl" />
                            <BrandLogo3D className="absolute inset-0" />
                        </div>
                        <div className="h-px w-24 overflow-hidden bg-white/10">
                            <motion.div
                                className="h-full bg-gradient-to-r from-violet-400 to-cyan-400"
                                initial={{ x: '-100%' }}
                                animate={{ x: '0%' }}
                                transition={{ duration: 0.9, ease: 'easeInOut' }}
                            />
                        </div>
                        <p className="text-[9px] font-black uppercase tracking-[0.5em] text-white/40">
                            Initializing
                        </p>
                    </motion.div>
                </motion.div>
            )}
        </AnimatePresence>
    )
}
