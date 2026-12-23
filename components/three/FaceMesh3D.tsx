'use client'

import { Canvas, useFrame } from '@react-three/fiber'
import { useGLTF, OrbitControls } from '@react-three/drei'
import { useEffect, useMemo, useRef, useState, Suspense } from 'react'
import * as THREE from 'three'
import { useReducedMotion } from 'framer-motion'

/**
 * FaceMesh3D — a real, orbitable 3D bust of the subject (generated from the portrait by
 * Hunyuan3D). Rendered as a cool holographic sculpture: dark metallic surface, rim-lit in
 * brand purple/blue, with a faint wireframe overlay. Auto-rotates and drag-to-orbit.
 */

function Model({ reduced }: { reduced: boolean }) {
    const { scene } = useGLTF('/models/face-mesh.glb')
    const group = useRef<THREE.Group>(null)

    const { geometry, scale } = useMemo(() => {
        let g: THREE.BufferGeometry | null = null
        scene.traverse((o) => {
            const m = o as THREE.Mesh
            if (m.isMesh && !g) g = m.geometry
        })
        const geo = (g ? (g as THREE.BufferGeometry).clone() : new THREE.SphereGeometry(1, 32, 32))
        geo.center()
        geo.computeVertexNormals()
        geo.computeBoundingSphere()
        const s = geo.boundingSphere ? 1.5 / geo.boundingSphere.radius : 1
        return { geometry: geo, scale: s }
    }, [scene])

    useFrame((_, delta) => {
        if (group.current && !reduced) group.current.rotation.y += delta * 0.22
    })

    return (
        <group ref={group} scale={scale}>
            {/* dark cool body */}
            <mesh geometry={geometry}>
                <meshStandardMaterial color="#060a12" metalness={0.7} roughness={0.45} emissive="#0c1c38" emissiveIntensity={0.4} />
            </mesh>
            {/* glowing scan wireframe */}
            <mesh geometry={geometry} scale={1.001}>
                <meshBasicMaterial color="#86d4ff" wireframe transparent opacity={0.22} depthWrite={false} blending={THREE.AdditiveBlending} />
            </mesh>
        </group>
    )
}

export default function FaceMesh3D({ className = '' }: { className?: string }) {
    const reduced = useReducedMotion() ?? false
    // Drag-to-orbit only on precise pointers (desktop). On touch, leave it off so a
    // one-finger swipe scrolls the page instead of getting trapped rotating the head.
    const [fine, setFine] = useState(false)
    useEffect(() => {
        const mq = window.matchMedia('(pointer: fine)')
        const apply = () => setFine(mq.matches)
        apply()
        mq.addEventListener('change', apply)
        return () => mq.removeEventListener('change', apply)
    }, [])

    return (
        <div className={className} style={{ touchAction: 'pan-y' }}>
            <Canvas camera={{ position: [0, 0, 5.4], fov: 38 }} dpr={[1, 2]} gl={{ alpha: true, antialias: true }}>
                <ambientLight intensity={0.35} />
                {/* cool key + strong purple/blue rim for the holographic glow */}
                <directionalLight position={[2, 3, 4]} intensity={1.6} color="#cfe0ff" />
                <pointLight position={[-5, 0, 2]} intensity={60} color="#2563eb" />
                <pointLight position={[5, 1, -2]} intensity={45} color="#7c3aed" />
                <pointLight position={[0, 1, -4]} intensity={40} color="#22d3ee" />
                <Suspense fallback={null}>
                    <Model reduced={reduced} />
                </Suspense>
                <OrbitControls enabled={fine} enableZoom={false} enablePan={false} enableDamping dampingFactor={0.08} minPolarAngle={Math.PI / 3} maxPolarAngle={(2 * Math.PI) / 3} rotateSpeed={0.6} />
            </Canvas>
        </div>
    )
}

useGLTF.preload('/models/face-mesh.glb')
