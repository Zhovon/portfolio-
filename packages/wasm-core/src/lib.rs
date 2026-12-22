//! lock_engine — a deterministic tick-based lock scheduler compiled to WebAssembly.
//!
//! Resolves competing lock requests under three disciplines:
//!   - mutex  : one exclusive holder at a time (strict FIFO).
//!   - rwlock : concurrent readers OR one exclusive writer (writer-fair).
//!   - ttl    : exclusive holder that auto-expires after its lease (mechanically exclusive).
//!
//! This is the compiled counterpart of the TypeScript reference implementation that
//! powers the Concurrency-Lock Lab. Same algorithm, same schedule — in Rust.

use serde::{Deserialize, Serialize};
use wasm_bindgen::prelude::*;

#[derive(Deserialize, Clone)]
struct WorkerIn {
    id: i32,
    kind: String,
    arrival: i32,
    hold: i32,
}

#[derive(Serialize, Clone)]
struct WorkerOut {
    id: i32,
    kind: String,
    arrival: i32,
    hold: i32,
    start: Option<i32>,
    end: Option<i32>,
}

#[derive(Serialize)]
struct SimResult {
    workers: Vec<WorkerOut>,
    #[serde(rename = "maxTick")]
    max_tick: i32,
}

const LIMIT: i32 = 60;

fn run(input: Vec<WorkerIn>, mode: &str) -> SimResult {
    let mut workers: Vec<WorkerOut> = input
        .into_iter()
        .map(|w| WorkerOut {
            id: w.id,
            kind: w.kind,
            arrival: w.arrival,
            hold: w.hold,
            start: None,
            end: None,
        })
        .collect();

    for t in 0..=LIMIT {
        // Kinds currently holding at tick t (end is the exclusive release tick).
        let mut live_kinds: Vec<String> = workers
            .iter()
            .filter(|w| matches!((w.start, w.end), (Some(s), Some(e)) if s <= t && t < e))
            .map(|w| w.kind.clone())
            .collect();

        // Candidates: arrived, not yet started — strict FIFO (arrival, then id).
        let mut candidates: Vec<usize> = (0..workers.len())
            .filter(|&i| workers[i].start.is_none() && workers[i].arrival <= t)
            .collect();
        candidates.sort_by(|&a, &b| {
            workers[a]
                .arrival
                .cmp(&workers[b].arrival)
                .then(workers[a].id.cmp(&workers[b].id))
        });

        for ci in candidates.iter().copied() {
            let kind = workers[ci].kind.clone();
            let can_acquire = if mode == "rwlock" {
                if kind == "read" {
                    !live_kinds.iter().any(|k| k == "write")
                } else {
                    live_kinds.is_empty()
                }
            } else {
                live_kinds.is_empty()
            };

            if !can_acquire {
                break; // FIFO barrier — nobody behind jumps the queue.
            }

            workers[ci].start = Some(t);
            workers[ci].end = Some(t + workers[ci].hold);
            live_kinds.push(kind);
        }

        let all_done = workers.iter().all(|w| w.end.map_or(false, |e| e <= t + 1));
        let no_pending = !workers.iter().any(|w| w.start.is_none() && w.arrival <= t);
        if all_done && no_pending {
            break;
        }
    }

    let max_tick = workers.iter().map(|w| w.end.unwrap_or(0)).max().unwrap_or(1) + 1;
    SimResult { workers, max_tick }
}

/// Simulate from a JSON array of `{id, kind, arrival, hold}`; returns
/// `{"workers":[…with start/end…],"maxTick":n}` as a JSON string.
#[wasm_bindgen]
pub fn simulate(input_json: &str, mode: &str) -> String {
    let input: Vec<WorkerIn> = serde_json::from_str(input_json).unwrap_or_default();
    let result = run(input, mode);
    serde_json::to_string(&result).unwrap_or_else(|_| "{\"workers\":[],\"maxTick\":1}".to_string())
}

/// Identifies the compiled engine (handy to prove the Wasm module is actually live).
#[wasm_bindgen]
pub fn engine_id() -> String {
    "lock_engine/rust-wasm/0.1.0".to_string()
}
