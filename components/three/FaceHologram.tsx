'use client'

import { Canvas, useFrame, useThree } from '@react-three/fiber'
import { useTexture } from '@react-three/drei'
import { useMemo, useRef, Suspense } from 'react'
import * as THREE from 'three'
import { useReducedMotion } from 'framer-motion'

/**
 * FaceHologram — the head rebuilt as a real 3D point cloud. The plane samples only the
 * head region of the portrait (elliptical mask drops the background and shoulders), and
 * each point's depth is driven by the image, so the face has pronounced relief you can
 * rotate — a holographic "skin-scan" look (depth inferred from the photo, not a true scan).
 */

// Head region of /images/rashed-avatar.png in texture UV (v: 0 bottom … 1 top).
// Tuned so the cloud is just the head/face, not the suit.
const CROP = new THREE.Vector4(0.2, 0.46, 0.8, 0.98) // minX, minV, maxX, maxV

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
        // elliptical head mask (soft edge) in local uv
        vec2 d = (uv - vec2(0.5, 0.48)) / vec2(0.47, 0.5);
        vMask = 1.0 - smoothstep(0.82, 1.0, length(d));
        vec3 p = position;
        p.z += (l - 0.3) * uAmp;
        vScan = smoothstep(0.05, 0.0, abs(uv.y - uScan));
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
        if (vMask <= 0.03) discard;
        vec2 c = gl_PointCoord - 0.5;
        if (dot(c, c) > 0.25) discard;
        vec3 col = mix(vColor, vec3(0.42, 0.72, 1.0) * dot(vColor, vec3(0.333)), 0.35);
        col += vec3(0.1, 0.65, 0.95) * vScan;
        gl_FragColor = vec4(col, 0.96 * vMask);
    }
`

function Cloud({ reduced }: { reduced: boolean }) {
    const tex = useTexture('/images/rashed-avatar.png')
    const group = useRef<THREE.Group>(null)
    const { pointer } = useThree()

    const uniforms = useMemo(
        () => ({
            uTex: { value: tex },
            uAmp: { value: 1.9 },
            uSize: { value: 2.3 },
            uScan: { value: 0 },
            uCrop: { value: CROP },
        }),
        [tex],
    )

    useFrame((state) => {
        const t = state.clock.elapsedTime
        uniforms.uScan.value = reduced ? -1 : Math.sin(t * 0.5) * 0.5 + 0.5
        if (group.current) {
            if (reduced) {
                group.current.rotation.set(0, -0.25, 0)
            } else {
                const ty = pointer.x * 0.7 + Math.sin(t * 0.3) * 0.1
                const tx = -pointer.y * 0.4
                group.current.rotation.y += (ty - group.current.rotation.y) * 0.06
                group.current.rotation.x += (tx - group.current.rotation.x) * 0.06
            }
        }
    })

    return (
        <group ref={group}>
            <points>
                <planeGeometry args={[3, 3.3, 220, 242]} />
                <shaderMaterial vertexShader={vertexShader} fragmentShader={fragmentShader} uniforms={uniforms} transparent depthWrite={false} />
            </points>
        </group>
    )
}

export default function FaceHologram({ className = '' }: { className?: string }) {
    const reduced = useReducedMotion() ?? false
    return (
        <div className={className}>
            <Canvas camera={{ position: [0, 0, 4.4], fov: 45 }} dpr={[1, 2]} gl={{ alpha: true, antialias: true }}>
                <Suspense fallback={null}>
                    <Cloud reduced={reduced} />
                </Suspense>
            </Canvas>
        </div>
    )
}
