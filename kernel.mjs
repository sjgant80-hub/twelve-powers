// twelve-powers · the completeness linter
//
// A linter not for syntax but for COMPLETENESS: score any build, spec, or repo against
// twelve powers a whole system needs, and the MISSING powers become the next-build
// roadmap. Pure and total — garbage in returns { ok:false, why } and never throws.

export const TWELVE = Object.freeze([
  { power: 'RELATION',      question: 'Do its parts connect — interfaces, APIs, how the pieces talk to each other?' },
  { power: 'STRUCTURE',     question: 'Is there a stable frame that holds — schema, architecture, the spine?' },
  { power: 'MANIFESTATION', question: 'Does it output something real — a deliverable, not just internal logic?' },
  { power: 'IGNITION',      question: 'Is there an entry point or trigger that starts it?' },
  { power: 'CONTAINMENT',   question: 'Is there a boundary — scope, data limits, things it refuses to do?' },
  { power: 'BALANCE',       question: 'Does it hold its opposites — edge cases, error handling, the two-sided?' },
  { power: 'WISDOM',        question: 'Does it carry judgment — the why, the good call, not just rules?' },
  { power: 'FLOW',          question: 'Does it move and adapt — state changes, the dynamic, no freezing?' },
  { power: 'UNION',         question: 'Do the parts integrate into one, or sit bolted-on beside each other?' },
  { power: 'WHOLENESS',     question: 'Is it self-complete — does it run without external crutches?' },
  { power: 'LIFE',          question: 'Does it grow, learn, improve over time — a feedback loop, not static?' },
  { power: 'REUNIFICATION', question: 'Does it gather to one coherent purpose, not scatter?' },
]);

// When more than one power is missing, which gap do you close FIRST? A pinned order,
// containment-first: an unbounded build is a liability before it is a product; then the
// powers that make it real, sovereign, one thing, and alive; then the rest.
export const CRITICALITY = Object.freeze([
  'CONTAINMENT', 'MANIFESTATION', 'WHOLENESS', 'UNION', 'LIFE', 'IGNITION',
  'STRUCTURE', 'RELATION', 'BALANCE', 'FLOW', 'WISDOM', 'REUNIFICATION',
]);

const STANCES = Object.freeze(['strong', 'weak', 'missing']);
const NAMES = TWELVE.map((t) => t.power);

/**
 * lintTwelve(answers) — answers maps EVERY power to 'strong' | 'weak' | 'missing'.
 * All twelve are required: an unanswered power is not a missing power, it is an
 * unasked question, and a completeness read over eleven answers would itself be
 * incomplete. Returns completeness %, the three lists, the headline next build,
 * diagnostic notes, and a verdict.
 */
export function lintTwelve(answers) {
  if (typeof answers !== 'object') return { ok: false, why: 'lintTwelve reads an answers object: { "<POWER>": "strong"|"weak"|"missing" }' };
  if (answers === null) return { ok: false, why: 'lintTwelve reads an answers object: { "<POWER>": "strong"|"weak"|"missing" }' };
  if (Array.isArray(answers)) return { ok: false, why: 'lintTwelve reads an answers object: { "<POWER>": "strong"|"weak"|"missing" }' };
  for (const k of Object.keys(answers)) {
    if (!NAMES.includes(k)) return { ok: false, why: 'unknown power "' + k + '" — the twelve are fixed' };
  }
  for (const p of NAMES) {
    if (answers[p] === undefined) return { ok: false, why: p + ' is unanswered — an unanswered power is not a missing power, it is an unasked question; answer all twelve' };
    if (!STANCES.includes(answers[p])) return { ok: false, why: 'answer for ' + p + ' must be strong|weak|missing, got "' + String(answers[p]) + '"' };
  }
  const strong = NAMES.filter((p) => answers[p] === 'strong');
  const weak = NAMES.filter((p) => answers[p] === 'weak');
  const missing = NAMES.filter((p) => answers[p] === 'missing');
  const completeness = Math.round(((strong.length + 0.5 * weak.length) / 12) * 100);

  let headline;
  if (missing.length > 0) {
    const next = CRITICALITY.find((p) => missing.includes(p));
    headline = 'build ' + next + ' next — it is the most critical missing power';
  } else if (weak.length > 0) {
    const next = CRITICALITY.find((p) => weak.includes(p));
    headline = 'harden ' + next + ' next — nothing is missing, but it is the most critical weak power';
  } else {
    headline = 'the twelve are lit — nothing missing, nothing weak';
  }

  const notes = [];
  if (missing.includes('CONTAINMENT')) notes.push('no CONTAINMENT: no boundary means liability and scope-creep — unsafe for anything with a money or legal door');
  if (missing.includes('LIFE')) notes.push('no LIFE: static, will not improve — dead on arrival for anything meant to learn');
  if (missing.includes('UNION')) notes.push('no UNION: bolted-on parts fragment under load');
  if (missing.includes('WHOLENESS')) notes.push('no WHOLENESS: depends on crutches — not self-complete');
  if (answers.MANIFESTATION === 'strong' && answers.IGNITION === 'strong' && missing.length >= 6) {
    notes.push('the quick-hack shape: output and a trigger with little else — a script, not a system');
  }

  // Thresholds sit ON the reachable lattice (completeness is quantized to Math.round(k*100/24),
  // k = strong*2 + weak): 75 and 42 are attainable scores, so each boundary is testable —
  // a threshold no input can land on is a threshold no test can defend.
  let verdict;
  if (completeness === 100) verdict = 'whole';
  else if (completeness >= 75) verdict = 'mature';
  else if (completeness >= 42) verdict = 'forming';
  else verdict = 'fragile';

  return { ok: true, completeness, verdict, headline, missing, weak, strong, notes };
}
