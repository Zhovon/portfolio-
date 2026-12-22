// Client-side loader for the compiled Rust lock_engine (WebAssembly).
// The .wasm is served from /public/wasm; the JS glue lives beside this file.
// Everything here is browser-only — import it lazily from a client component.

import init, { simulate as wasmSimulate, engine_id } from './wasm_core.js'

export interface WasmWorkerIn {
    id: number
    kind: 'read' | 'write'
    arrival: number
    hold: number
}

export interface WasmWorkerOut extends WasmWorkerIn {
    start?: number
    end?: number
}

let ready: Promise<void> | null = null
let loaded = false

/** Initialise the Wasm module once (idempotent). Resolves when `simulate` is callable. */
export async function loadLockEngine(): Promise<void> {
    if (loaded) return
    if (!ready) {
        // No path: the bundler rewrites `new URL('wasm_core_bg.wasm', import.meta.url)`
        // in the glue to the asset it emits beside this module.
        ready = init().then(() => {
            loaded = true
        })
    }
    await ready
}

/** Run the compiled scheduler. Mirrors the TS reference `simulate()` output shape. */
export function simulateWasm(
    input: WasmWorkerIn[],
    mode: string,
): { workers: WasmWorkerOut[]; maxTick: number } {
    const payload = input.map((w) => ({ id: w.id, kind: w.kind, arrival: w.arrival, hold: w.hold }))
    const raw = JSON.parse(wasmSimulate(JSON.stringify(payload), mode)) as {
        workers: Array<WasmWorkerOut & { start: number | null; end: number | null }>
        maxTick: number
    }
    return {
        workers: raw.workers.map((w) => ({
            ...w,
            start: w.start ?? undefined,
            end: w.end ?? undefined,
        })),
        maxTick: raw.maxTick,
    }
}

export function engineId(): string {
    return engine_id()
}
