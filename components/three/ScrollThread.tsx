'use client'

import { Canvas, useFrame } from '@react-three/fiber'
import { Line } from '@react-three/drei'
import { useEffect, useMemo, useRef } from 'react'
import * as THREE from 'three'
import { useReducedMotion } from 'framer-motion'

/**
 * OpenClaw Scroll Thread — a continuous 3D spline "threading" the page, proving a
 * single connected system rather than isolated sections. Scroll-linked: a glow marker
 * travels the curve with scroll and the whole thread eases as you move. Sits behind
 * content; disabled entirely under reduced-motion.
 */

function Thread() {
    const scroll = useRef(0)
    const group = useRef<THREE.Group>(null)
    const marker = useRef<THREE.Mesh>(null)

    useEffect(() => {
        const onScroll = () => {
            const h = document.documentElement.scrollHeight - window.innerHeight
            scroll.current = h > 0 ? window.scrollY / h : 0
        }
        onScroll()
        window.addEventListener('scroll', onScroll, { passive: true })
        return () => window.removeEventListener('scroll', onScroll)
    }, [])

    const curve = useMemo(
        () =>
            new THREE.CatmullRomCurve3([
                new THREE.Vector3(-1.4, 5.5, 0),
                new THREE.Vector3(1.0, 2.6, -1.2),
                new THREE.Vector3(-1.0, 0, 0.6),
                new THREE.Vector3(1.2, -2.6, -1.0),
                new THREE.Vector3(-1.2, -5.5, 0),
            ]),
        [],
    )
    const points = useMemo(() => curve.getPoints(140).map((p) => [p.x, p.y, p.z] as [number, number, number]), [curve])

    useFrame((state) => {
        const p = Math.min(0.999, Math.max(0.001, scroll.current))
        if (marker.current) marker.current.position.copy(curve.getPointAt(p))
        if (group.current) {
            const target = scroll.current * Math.PI * 0.5 + Math.sin(state.clock.elapsedTime * 0.15) * 0.12
            group.current.rotation.y += (target - group.current.rotation.y) * 0.05
        }
    })

    return (
        <group ref={group}>
            <Line points={points} color="#7c3aed" lineWidth={1.4} transparent opacity={0.45} />
            <mesh ref={marker}>
                <sphereGeometry args={[0.09, 20, 20]} />
                <meshBasicMaterial color="#8b9dff" toneMapped={false} />
            </mesh>
            <pointLight color="#2563eb" intensity={9} distance={6} />
        </group>
    )
}

export default function ScrollThread() {
    const reduced = useReducedMotion()
    if (reduced) return null
    return (
        <div className="fixed inset-0 z-[1] pointer-events-none hidden md:block" aria-hidden>
            <Canvas camera={{ position: [0, 0, 6.5], fov: 45 }} gl={{ alpha: true, antialias: true }} dpr={[1, 1.5]} style={{ pointerEvents: 'none' }}>
                <Thread />
            </Canvas>
        </div>
    )
}
