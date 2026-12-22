'use client'

import { Canvas, useFrame } from '@react-three/fiber'
import { useGLTF } from '@react-three/drei'
import { useMemo, useRef, Suspense } from 'react'
import * as THREE from 'three'
import { useReducedMotion } from 'framer-motion'

/**
 * AvatarHead3D — a real 3D head mesh (open-source, CC-BY Lee Perry-Smith) rendered as a
 * live wireframe "compute avatar" with a sweeping scan plane, echoing the Zhovon systems
 * reference. Rotates continuously; reduced-motion holds a static 3/4 pose.
 */

function Head({ reduced }: { reduced: boolean }) {
    const { scene } = useGLTF('/models/head.glb')
    const group = useRef<THREE.Group>(null)
    const scan = useRef<THREE.Mesh>(null)

    // Pull the head geometry out of the loaded scene, centered on the origin.
    const geometry = useMemo(() => {
        let g: THREE.BufferGeometry | null = null
        scene.traverse((o) => {
            const m = o as THREE.Mesh
            if (m.isMesh && !g) g = m.geometry
        })
        const geo = (g ? (g as THREE.BufferGeometry).clone() : new THREE.IcosahedronGeometry(1, 4))
        geo.center()
        geo.computeBoundingSphere()
        return geo
    }, [scene])

    // Scale so the head's bounding sphere fits a consistent radius.
    const scale = useMemo(() => (geometry.boundingSphere ? 1.7 / geometry.boundingSphere.radius : 1), [geometry])

    useFrame((state, delta) => {
        if (group.current) {
            if (reduced) group.current.rotation.set(0, 0.5, 0)
            else group.current.rotation.y += delta * 0.4
        }
        if (scan.current) {
            const t = reduced ? 0 : state.clock.elapsedTime
            scan.current.position.y = Math.sin(t * 0.8) * 1.4
            const mat = scan.current.material as THREE.MeshBasicMaterial
            mat.opacity = 0.35 + Math.abs(Math.sin(t * 0.8)) * 0.25
        }
    })

    return (
        <group ref={group} scale={scale}>
            {/* dark inner shell for depth so the front wireframe reads as a surface */}
            <mesh geometry={geometry} scale={0.985}>
                <meshBasicMaterial color="#04060c" transparent opacity={0.9} />
            </mesh>
            {/* wireframe skin */}
            <mesh geometry={geometry}>
                <meshBasicMaterial color="#9ec1ff" wireframe transparent opacity={0.5} />
            </mesh>
            {/* sweeping scan plane */}
            <mesh ref={scan} rotation={[-Math.PI / 2, 0, 0]}>
                <planeGeometry args={[4, 4]} />
                <meshBasicMaterial color="#22d3ee" transparent opacity={0.4} side={THREE.DoubleSide} blending={THREE.AdditiveBlending} depthWrite={false} />
            </mesh>
        </group>
    )
}

export default function AvatarHead3D({ className = '' }: { className?: string }) {
    const reduced = useReducedMotion() ?? false
    return (
        <div className={className}>
            <Canvas camera={{ position: [0, 0, 5], fov: 40 }} dpr={[1, 2]} gl={{ alpha: true, antialias: true }}>
                <ambientLight intensity={0.6} />
                <pointLight position={[3, 3, 4]} intensity={20} color="#60a5fa" />
                <Suspense fallback={null}>
                    <Head reduced={reduced} />
                </Suspense>
            </Canvas>
        </div>
    )
}

useGLTF.preload('/models/head.glb')
