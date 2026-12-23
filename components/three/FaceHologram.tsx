'use client'

import { Canvas, useFrame, useThree } from '@react-three/fiber'
import { useTexture } from '@react-three/drei'
import { useMemo, useRef, Suspense } from 'react'
import * as THREE from 'three'
import { useReducedMotion } from 'framer-motion'

/**
 * FaceHologram — a Lusion-style particle portrait: the face rebuilt as a dense, fine
 * point cloud in cool monochrome, emerging from black (dark pixels fade out, lit pixels
 * glow). Subtle depth, gentle rotation to the cursor. Reads as a refined "scan", not a
 * glitchy dot blob.
 */

// Face region of /images/rashed-avatar.png in texture UV (v: 0 bottom … 1 top, flipped).
const CROP = new THREE.Vector4(0.26, 0.5, 0.74, 0.92)

const vertexShader = /* glsl */ `
    uniform sampler2D uTex;
    uniform float uAmp;
    uniform float uSize;
    uniform vec4 uCrop;
    varying float vLum;
    varying float vMask;
    void main() {
        vec2 huv = vec2(mix(uCrop.x, uCrop.z, uv.x), mix(uCrop.y, uCrop.w, uv.y));
        vec3 tx = texture2D(uTex, huv).rgb;
        float l = dot(tx, vec3(0.299, 0.587, 0.114));
        vLum = l;

        vec2 d = (uv - vec2(0.5, 0.52)) / vec2(0.46, 0.5);
        float rad = length(d);
        float ellipse = 1.0 - smoothstep(0.82, 1.0, rad);

        float mx = max(max(tx.r, tx.g), tx.b);
        float mn = min(min(tx.r, tx.g), tx.b);
        float sat = mx > 0.001 ? (mx - mn) / mx : 0.0;
        float bg = (rad > 0.5 && sat < 0.18 && l > 0.42 && l < 0.85) ? 0.0 : 1.0;
        vMask = ellipse * bg;

        vec3 p = position;
        p.z += (l - 0.3) * uAmp;
        vec4 mv = modelViewMatrix * vec4(p, 1.0);
        gl_PointSize = uSize * (6.0 / -mv.z);
        gl_Position = projectionMatrix * mv;
    }
`

const fragmentShader = /* glsl */ `
    varying float vLum;
    varying float vMask;
    void main() {
        vec2 c = gl_PointCoord - 0.5;
        if (dot(c, c) > 0.25) discard;
        float l = smoothstep(0.08, 0.72, vLum);                 // punchy contrast
        vec3 col = mix(vec3(0.05, 0.09, 0.16), vec3(0.80, 0.90, 1.0), l); // cool monochrome
        float alpha = vMask * smoothstep(0.05, 0.40, vLum);     // emerge from black
        if (alpha < 0.03) discard;
        gl_FragColor = vec4(col, alpha);
    }
`

function Cloud({ reduced }: { reduced: boolean }) {
    const tex = useTexture('/images/rashed-avatar.png')
    const group = useRef<THREE.Group>(null)
    const { pointer } = useThree()

    const uniforms = useMemo(
        () => ({
            uTex: { value: tex },
            uAmp: { value: 0.55 },
            uSize: { value: 2.0 },
            uCrop: { value: CROP },
        }),
        [tex],
    )

    useFrame((state) => {
        const t = state.clock.elapsedTime
        if (group.current) {
            if (reduced) {
                group.current.rotation.set(0, -0.12, 0)
            } else {
                const ty = pointer.x * 0.4 + Math.sin(t * 0.25) * 0.05
                const tx = -pointer.y * 0.2
                group.current.rotation.y += (ty - group.current.rotation.y) * 0.05
                group.current.rotation.x += (tx - group.current.rotation.x) * 0.05
            }
        }
    })

    return (
        <group ref={group}>
            <points>
                <planeGeometry args={[2.7, 3.6, 240, 320]} />
                <shaderMaterial vertexShader={vertexShader} fragmentShader={fragmentShader} uniforms={uniforms} transparent depthWrite={false} blending={THREE.NormalBlending} />
            </points>
        </group>
    )
}

export default function FaceHologram({ className = '' }: { className?: string }) {
    const reduced = useReducedMotion() ?? false
    return (
        <div className={className}>
            <Canvas camera={{ position: [0, 0, 4.2], fov: 45 }} dpr={[1, 2]} gl={{ alpha: true, antialias: true }}>
                <Suspense fallback={null}>
                    <Cloud reduced={reduced} />
                </Suspense>
            </Canvas>
        </div>
    )
}
