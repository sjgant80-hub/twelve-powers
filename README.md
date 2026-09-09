# Twelve Powers

**Live tool: https://sjgant80-hub.github.io/twelve-powers/**

A **completeness linter** for anything you build. Not syntax — wholeness: answer twelve
questions about a build, spec, or repo, and the missing powers become the next-build
roadmap. The linter never says "good" or "bad"; it names what is missing and which gap to
close first — boundary first, always.

## The twelve questions

| power | the question |
|---|---|
| RELATION | do its parts connect — interfaces, APIs, how the pieces talk? |
| STRUCTURE | is there a stable frame that holds — schema, architecture, the spine? |
| MANIFESTATION | does it output something real — a deliverable, not just internal logic? |
| IGNITION | is there an entry point or trigger that starts it? |
| CONTAINMENT | is there a boundary — scope, data limits, things it refuses to do? |
| BALANCE | does it hold its opposites — edge cases, error handling, the two-sided? |
| WISDOM | does it carry judgment — the why, the good call, not just rules? |
| FLOW | does it move and adapt — state changes, the dynamic, no freezing? |
| UNION | do the parts integrate into one, or sit bolted-on beside each other? |
| WHOLENESS | is it self-complete — runs without external crutches? |
| LIFE | does it grow, learn, improve — a feedback loop, not static? |
| REUNIFICATION | does it gather to one coherent purpose, not scatter? |

## Scoring

`completeness = (strong + 0.5 × weak) / 12` → verdicts **whole** (100) / **mature** (≥75)
/ **forming** (≥42) / **fragile** — thresholds sit on the score's reachable lattice so
every boundary is testable. The headline names the single most critical missing power
(containment-first pinned order). Diagnostic shapes: output+trigger with six or more
powers missing reads as "a script, not a system."

## Proof

- `kernel.mjs` — one pure, total scorer. Mutation gate **CLEAN: 16/16 killed, zero
  survivors, zero exemptions** (13 tests; thresholds, arithmetic, and criticality order
  pinned numerically). CI re-runs the vendored gate on every push:

  ```
  node tools/witness.mjs mutate kernel.mjs --timeout 30000 --cap 160 --test node --test kernel.test.mjs
  ```

- `index.html` — the tool page carries `kernel.mjs` verbatim between generated markers;
  CI regenerates and diffs, so the live scorer cannot diverge from the gated one.
- Pure client-side. Nothing you enter leaves the page.

Companion instrument: [structural-alignment](https://github.com/sjgant80-hub/structural-alignment)
(a *capability containment* lint — what may a build touch; this one is *completeness* —
is the build whole).

MIT.
