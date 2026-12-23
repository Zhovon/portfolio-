'use client'

import { Canvas, useFrame, useThree } from '@react-three/fiber'
import { useTexture } from '@react-three/drei'
import { useMemo, useRef, Suspense } from 'react'
import * as THREE from 'three'
import { useReducedMotion } from 'framer-motion'

/**
 * FaceHologram — the head rebuilt as a clean 3D point cloud. Samples only the face region
 * of the portrait, keys out the gray studio background in-shader, and gives gentle depth so
 * the face holds together while still reading as a holographic scan. Rotates to the cursor.
 */

// Face region of /images/rashed-avatar.png in texture UV (v: 0 bottom … 1 top, flipped).
const CROP = new THREE.Vector4(0.28, 0.5, 0.72, 0.9) // minX, minV, maxX, maxV

const vertexShader = /* glsl */ `
    uniform sampler2D uTex;
    uniform float uAmp;
    uniform float uSize;
    uniform float uScan;
    uniform vec4 uCrop;
    varying vec3 vColor;
    varying float vScan;
    varying float vMask;
    void main() {
        vec2 huv = vec2(mix(uCrop.x, uCrop.z, uv.x), mix(uCrop.y, uCrop.w, uv.y));
        vec3 tx = texture2D(uTex, huv).rgb;
        float l = dot(tx, vec3(0.299, 0.587, 0.114));
        vColor = tx;

        // soft elliptical crop around the face
        vec2 d = (uv - vec2(0.5, 0.52)) / vec2(0.44, 0.49);
        float rad = length(d);
        float ellipse = 1.0 - smoothstep(0.80, 1.0, rad);

        // key out the low-saturation gray studio background — only in the outer ring,
        // so a desaturated highlight on the face itself is never cut into a hole.
        float mx = max(max(tx.r, tx.g), tx.b);
        float mn = min(min(tx.r, tx.g), tx.b);
        float sat = mx > 0.001 ? (mx - mn) / mx : 0.0;
        float bg = (rad > 0.5 && sat < 0.18 && l > 0.42 && l < 0.85) ? 0.0 : 1.0;

        vMask = ellipse * bg;

        vec3 p = position;
        p.z += (l - 0.3) * uAmp;
        vScan = smoothstep(0.035, 0.0, abs(uv.y - uScan));
        vec4 mv = modelViewMatrix * vec4(p, 1.0);
        gl_PointSize = uSize * (6.0 / -mv.z);
        gl_Position = projectionMatrix * mv;
    }
`

const fragmentShader = /* glsl */ `
    varying vec3 vColor;
    varying float vScan;
    varying float vMask;
    void main() {
        if (vMask <= 0.04) discard;
        vec2 c = gl_PointCoord - 0.5;
        if (dot(c, c) > 0.25) discard;
        vec3 col = mix(vColor, vColor * vec3(0.75, 0.9, 1.2), 0.5); // subtle cool grade, keep likeness
        col += vec3(0.15, 0.6, 0.9) * vScan;                       // scan highlight
        gl_FragColor = vec4(col, vMask);
    }
`

function Cloud({ reduced }: { reduced: boolean }) {
    const tex = useTexture('/images/rashed-avatar.png')
    const group = useRef<THREE.Group>(null)
    const { pointer } = useThree()

    const uniforms = useMemo(
        () => ({
            uTex: { value: tex },
            uAmp: { value: 1.0 },
            uSize: { value: 3.0 },
            uScan: { value: 0 },
            uCrop: { value: CROP },
        }),
        [tex],
    )

    useFrame((state) => {
        const t = state.clock.elapsedTime
        uniforms.uScan.value = reduced ? -1 : Math.sin(t * 0.45) * 0.5 + 0.5
        if (group.current) {
            if (reduced) {
                group.current.rotation.set(0, -0.15, 0)
            } else {
                const ty = pointer.x * 0.45 + Math.sin(t * 0.25) * 0.06
                const tx = -pointer.y * 0.22
                group.current.rotation.y += (ty - group.current.rotation.y) * 0.05
                group.current.rotation.x += (tx - group.current.rotation.x) * 0.05
            }
        }
    })

    return (
        <group ref={group}>
            <points>
                <planeGeometry args={[2.7, 3.6, 200, 260]} />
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
