import { test } from 'node:test';
import assert from 'node:assert/strict';
import { TWELVE, CRITICALITY, lintTwelve } from './kernel.mjs';

const all = (stance) => { const m = {}; for (const t of TWELVE) m[t.power] = stance; return m; };

test('the twelve are exactly twelve, criticality is a permutation, containment first', () => {
  assert.equal(TWELVE.length, 12);
  assert.equal(CRITICALITY.length, 12);
  assert.equal(CRITICALITY[0], 'CONTAINMENT');
  assert.equal(TWELVE[0].power, 'RELATION');
  assert.equal(TWELVE[11].power, 'REUNIFICATION');
  for (const t of TWELVE) assert.equal(CRITICALITY.includes(t.power), true);
});

test('all strong is whole at 100 with the lit headline', () => {
  const r = lintTwelve(all('strong'));
  assert.equal(r.ok, true);
  assert.equal(r.completeness, 100);
  assert.equal(r.verdict, 'whole');
  assert.equal(r.headline, 'the twelve are lit — nothing missing, nothing weak');
  assert.equal(r.missing.length, 0);
  assert.equal(r.notes.length, 0);
});

test('the raw-script shape: output and a trigger, nothing else — 17%, fragile, named', () => {
  const m = all('missing');
  m.MANIFESTATION = 'strong';
  m.IGNITION = 'strong';
  const r = lintTwelve(m);
  assert.equal(r.completeness, 17);
  assert.equal(r.verdict, 'fragile');
  assert.equal(r.headline, 'build CONTAINMENT next — it is the most critical missing power');
  assert.equal(r.notes.some((n) => n.includes('a script, not a system')), true);
  assert.equal(r.notes.some((n) => n.includes('no CONTAINMENT')), true);
});

test('the mature shape: ten strong, two weak — 92%, gaps are the list', () => {
  const m = all('strong');
  m.LIFE = 'weak';
  m.WISDOM = 'weak';
  const r = lintTwelve(m);
  assert.equal(r.completeness, 92);
  assert.equal(r.verdict, 'mature');
  assert.equal(r.headline, 'harden LIFE next — nothing is missing, but it is the most critical weak power');
  assert.equal(r.weak.length, 2);
  assert.equal(r.missing.length, 0);
});

test('completeness arithmetic: weak counts half, rounded', () => {
  const m = all('missing');
  m.RELATION = 'strong'; m.STRUCTURE = 'strong'; m.MANIFESTATION = 'strong'; m.IGNITION = 'strong';
  m.CONTAINMENT = 'weak';
  const r = lintTwelve(m);          // (4 + 0.5) / 12 = 37.5 → 38
  assert.equal(r.completeness, 38);
  assert.equal(r.verdict, 'fragile');
});

test('verdict edges pinned: 75 is mature, 42 is forming, 38 is fragile', () => {
  const nine = all('missing');
  for (const p of ['RELATION','STRUCTURE','MANIFESTATION','IGNITION','CONTAINMENT','BALANCE','WISDOM','FLOW','UNION']) nine[p] = 'strong';
  assert.equal(lintTwelve(nine).completeness, 75);
  assert.equal(lintTwelve(nine).verdict, 'mature');
  const five = all('missing');
  for (const p of ['RELATION','STRUCTURE','MANIFESTATION','IGNITION']) five[p] = 'strong';
  five.CONTAINMENT = 'weak'; five.BALANCE = 'weak';   // (4+1)/12 = 41.67 → 42
  assert.equal(lintTwelve(five).completeness, 42);
  assert.equal(lintTwelve(five).verdict, 'forming');
});

test('the headline follows criticality order among the missing', () => {
  const m = all('strong');
  m.WISDOM = 'missing';
  m.WHOLENESS = 'missing';   // WHOLENESS outranks WISDOM in criticality
  const r = lintTwelve(m);
  assert.equal(r.headline, 'build WHOLENESS next — it is the most critical missing power');
  const m2 = all('strong');
  m2.FLOW = 'missing';
  assert.equal(lintTwelve(m2).headline, 'build FLOW next — it is the most critical missing power');
});

test('diagnostic notes fire on their powers, and only then', () => {
  const m = all('strong');
  m.UNION = 'missing'; m.WHOLENESS = 'missing'; m.LIFE = 'missing';
  const r = lintTwelve(m);
  assert.equal(r.notes.length, 3);
  assert.equal(r.notes.some((n) => n.includes('fragment under load')), true);
  assert.equal(r.notes.some((n) => n.includes('crutches')), true);
  assert.equal(r.notes.some((n) => n.includes('dead on arrival')), true);
  assert.equal(r.notes.some((n) => n.includes('script')), false);
});

test('all twelve are required — an unanswered power is refused by name', () => {
  const m = all('strong');
  delete m.BALANCE;
  const r = lintTwelve(m);
  assert.equal(r.ok, false);
  assert.equal(r.why.startsWith('BALANCE is unanswered'), true);
});

test('unknown powers and bad stances are refused', () => {
  const m = all('strong');
  const r1 = lintTwelve({ ...m, AEON: 'strong' });
  assert.equal(r1.ok, false);
  assert.equal(r1.why, 'unknown power "AEON" — the twelve are fixed');
  const r2 = lintTwelve({ ...m, FLOW: 'meh' });
  assert.equal(r2.ok, false);
  assert.equal(r2.why, 'answer for FLOW must be strong|weak|missing, got "meh"');
});

test('total on garbage, refusal text pinned per guard clause', () => {
  const why = 'lintTwelve reads an answers object: { "<POWER>": "strong"|"weak"|"missing" }';
  assert.equal(lintTwelve('x').why, why);
  assert.equal(lintTwelve(null).why, why);
  assert.equal(lintTwelve(Object.assign([], all('strong'))).why, why);
  assert.equal(lintTwelve(undefined).why, why);
});

test('the lists partition the twelve in fixed order', () => {
  const m = all('weak');
  m.RELATION = 'strong'; m.REUNIFICATION = 'missing';
  const r = lintTwelve(m);
  assert.equal(r.strong.length + r.weak.length + r.missing.length, 12);
  assert.equal(r.strong[0], 'RELATION');
  assert.equal(r.missing[0], 'REUNIFICATION');
  assert.equal(r.weak[0], 'STRUCTURE');            // first weak in TWELVE order
  assert.equal(r.completeness, Math.round(((1 + 0.5 * 10) / 12) * 100)); // 50
  assert.equal(r.completeness, 50);
});

// ── the last boundaries: the quick-hack edge at exactly six missing
test('quick-hack note fires at exactly six missing, not seven required', () => {
  const m = {};
  for (const t of TWELVE) m[t.power] = 'missing';
  m.MANIFESTATION = 'strong'; m.IGNITION = 'strong';
  m.RELATION = 'weak'; m.STRUCTURE = 'weak'; m.BALANCE = 'weak'; m.WISDOM = 'weak';
  const r = lintTwelve(m);                     // 6 missing exactly, 2 strong, 4 weak
  assert.equal(r.missing.length, 6);
  assert.equal(r.notes.some((n) => n.includes('a script, not a system')), true);
  assert.equal(r.completeness, 33);            // (2 + 2) / 12 → 33
});
