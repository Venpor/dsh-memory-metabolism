# Benchmark

No numbers are published yet. This page defines how to measure the plugin instead of guessing.

## Metrics

| Metric | How to read it |
|---|---|
| Injected chars per turn | `meta/trace.json`, sum of projected file lengths |
| Retrieval hit rate | sample turns, ask whether the injected entries were relevant |
| Write precision | entries written and still active/used after 7 days |
| Duplicate rate | `/consolidate` groups / total entries |
| Correction rate | `wrong` feedback / feedback events |
| Archive rate | archived entries / written entries |

## Method

1. Use a test profile with a copy of a real memory store.
2. Replay a set of historical sessions; do not feed the old logs into the new plugin as memory.
3. At each turn, record the projected file headings and the retrieved ids.
4. Sample 50 turns and label each injected entry as relevant / neutral / wrong.
5. Compare against the baseline (memory-palace or no injection) on the same turns.

## What not to do

- Do not publish raw session logs or personal memory.
- Do not compare token counts without normalizing by turn count.
- Do not call the gate "learned" until the weights are actually updated from feedback; the current release records feedback and updates per-entry trust, not the gate weights.

The replay harness will live in `tests/replay.mjs` once the storage format is frozen. Until then, report measurements from the console and the trace.
