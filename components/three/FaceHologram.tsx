'use client'

import { Canvas, useFrame, useThree } from '@react-three/fiber'
import { useTexture } from '@react-three/drei'
import { useMemo, useRef, Suspense } from 'react'
import * as THREE from 'three'
import { useReducedMotion } from 'framer-motion'

/**
 * FaceHologram — the portrait rebuilt as a real 3D point cloud. Each pixel becomes a
 * point in space whose depth is driven by the image, so the face has genuine relief you
 * can rotate — a holographic "skin-scan" look (depth is inferred from the photo, not a
 * true depth scan). Rotates to the cursor; reduced-motion holds a static angle.
 */

const vertexShader = /* glsl */ `
    uniform sampler2D uTex;
    uniform float uAmp;
    uniform float uSize;
    uniform float uScan;
    varying vec3 vColor;
    varying float vScan;
    void main() {
        vec3 tx = texture2D(uTex, uv).rgb;
        float l = dot(tx, vec3(0.299, 0.587, 0.114));
        vColor = tx;
        vec3 p = position;
        p.z += (l - 0.35) * uAmp;
        vScan = smoothstep(0.05, 0.0, abs(uv.y - uScan));
        vec4 mv = modelViewMatrix * vec4(p, 1.0);
        gl_PointSize = uSize * (6.0 / -mv.z);
        gl_Position = projectionMatrix * mv;
    }
`

const fragmentShader = /* glsl */ `
    varying vec3 vColor;
    varying float vScan;
    void main() {
        vec2 c = gl_PointCoord - 0.5;
        if (dot(c, c) > 0.25) discard;
        vec3 col = mix(vColor, vec3(0.42, 0.72, 1.0) * dot(vColor, vec3(0.333)), 0.35);
        col += vec3(0.1, 0.65, 0.95) * vScan;
        gl_FragColor = vec4(col, 0.96);
    }
`

function Cloud({ reduced }: { reduced: boolean }) {
    const tex = useTexture('/images/rashed-avatar.png')
    const group = useRef<THREE.Group>(null)
    const { pointer } = useThree()

    const uniforms = useMemo(
        () => ({
            uTex: { value: tex },
            uAmp: { value: 0.9 },
            uSize: { value: 2.4 },
            uScan: { value: 0 },
        }),
        [tex],
    )

    useFrame((state) => {
        const t = state.clock.elapsedTime
        uniforms.uScan.value = reduced ? -1 : (Math.sin(t * 0.5) * 0.5 + 0.5)
        if (group.current) {
            if (reduced) {
                group.current.rotation.set(0, -0.2, 0)
            } else {
                const ty = pointer.x * 0.6 + Math.sin(t * 0.3) * 0.08
                const tx = -pointer.y * 0.35
                group.current.rotation.y += (ty - group.current.rotation.y) * 0.06
                group.current.rotation.x += (tx - group.current.rotation.x) * 0.06
            }
        }
    })

    return (
        <group ref={group}>
            <points>
                <planeGeometry args={[3, 4, 200, 266]} />
                <shaderMaterial vertexShader={vertexShader} fragmentShader={fragmentShader} uniforms={uniforms} transparent depthWrite={false} />
            </points>
        </group>
    )
}

export default function FaceHologram({ className = '' }: { className?: string }) {
    const reduced = useReducedMotion() ?? false
    return (
        <div className={className}>
            <Canvas camera={{ position: [0, 0, 5], fov: 45 }} dpr={[1, 2]} gl={{ alpha: true, antialias: true }}>
                <Suspense fallback={null}>
                    <Cloud reduced={reduced} />
                </Suspense>
            </Canvas>
        </div>
    )
}
