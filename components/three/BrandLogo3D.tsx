'use client'

import { Canvas, useFrame } from '@react-three/fiber'
import { useMemo, useRef, Suspense } from 'react'
import * as THREE from 'three'
import { useReducedMotion } from 'framer-motion'

/**
 * BrandLogo3D — the Zhovon "Z" mark rebuilt as true extruded, beveled 3D geometry
 * (purple→blue, matching the generated logo) and continuously rotating in WebGL.
 * Not a flat image: a real Three.js mesh you can see the depth and bevel on.
 * Reduced-motion → a static angled pose, no spin.
 */

function makeZShape(): THREE.Shape {
    const W = 0.85 // half width
    const H = 1.05 // half height
    const t = 0.42 // bar thickness
    const d = 1.5 // diagonal horizontal lead (× thickness)
    const s = new THREE.Shape()
    s.moveTo(-W, H)
    s.lineTo(W, H)
    s.lineTo(W, H - t)
    s.lineTo(-W + t * d, -H + t)
    s.lineTo(W, -H + t)
    s.lineTo(W, -H)
    s.lineTo(-W, -H)
    s.lineTo(-W, -H + t)
    s.lineTo(W - t * d, H - t)
    s.lineTo(-W, H - t)
    s.closePath()
    return s
}

function ZMesh({ reduced }: { reduced: boolean }) {
    const ref = useRef<THREE.Group>(null)

    const geometry = useMemo(() => {
        const g = new THREE.ExtrudeGeometry(makeZShape(), {
            depth: 0.5,
            bevelEnabled: true,
            bevelThickness: 0.09,
            bevelSize: 0.07,
            bevelSegments: 4,
            steps: 1,
        })
        g.center()
        return g
    }, [])

    useFrame((state, delta) => {
        const g = ref.current
        if (!g) return
        if (reduced) {
            g.rotation.set(-0.12, 0.6, 0)
            return
        }
        g.rotation.y += delta * 0.6
        g.rotation.x = Math.sin(state.clock.elapsedTime * 0.4) * 0.12
    })

    return (
        <group ref={ref}>
            <mesh geometry={geometry}>
                <meshStandardMaterial color="#7c3aed" emissive="#2563eb" emissiveIntensity={0.35} metalness={0.7} roughness={0.25} />
            </mesh>
        </group>
    )
}

export default function BrandLogo3D({ className = '' }: { className?: string }) {
    const reduced = useReducedMotion() ?? false
    return (
        <div className={className}>
            <Canvas camera={{ position: [0, 0, 4.2], fov: 42 }} dpr={[1, 2]} gl={{ alpha: true, antialias: true }}>
                <ambientLight intensity={0.45} />
                <directionalLight position={[3, 4, 5]} intensity={2} color="#a78bfa" />
                <pointLight position={[-4, -2, 3]} intensity={35} color="#2563eb" />
                <pointLight position={[4, 2, -3]} intensity={22} color="#7c3aed" />
                <Suspense fallback={null}>
                    <ZMesh reduced={reduced} />
                </Suspense>
            </Canvas>
        </div>
    )
}
