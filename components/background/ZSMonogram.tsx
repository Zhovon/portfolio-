'use client'

import { AnimatePresence, motion, useReducedMotion } from 'framer-motion'
import { useEffect, useState } from 'react'
import dynamic from 'next/dynamic'

// Real WebGL logo for the preloader lock-in (client-only).
const BrandLogo3D = dynamic(() => import('@/components/three/BrandLogo3D'), { ssr: false })

/**
 * Brief first-load preloader built around the 3D logo. Shows once per session,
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
        // Mark as preloaded only once the timer actually dismisses it. Setting the flag
        // up-front strands the dismiss timer under React Strict Mode (dev double-invoke):
        // the cleanup clears the first timer, and the second run early-returns on the flag
        // before scheduling a replacement — leaving the overlay stuck on screen.
        const id = setTimeout(() => {
            setShow(false)
            sessionStorage.setItem('zs_preloaded', '1')
        }, 1600)
        return () => clearTimeout(id)
    }, [reduce])

    return (
        <AnimatePresence>
            {show && (
                <motion.div
                    initial={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: 0.5, ease: 'easeInOut' }}
                    className="pointer-events-none fixed inset-0 z-[200] flex items-center justify-center bg-[#020202]"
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
