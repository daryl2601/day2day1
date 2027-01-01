import { test } from 'node:test';
import assert from 'node:assert/strict';
const { fitToTarget, parseRanges, parseGroups } = await import('../src/lib/fit.ts');
// a synthetic encoder: size grows with quality and with scale squared
const enc = (q, s) => Promise.resolve({ size: Math.round(900000 * s * s * (0.1 + q * q)) });

test('fitToTarget lands within 5% below a reachable target', async () => {
  for (const t of [200000, 300000, 500000]) {
    const r = await fitToTarget(enc, t);
    assert.ok(r.reached); assert.ok(r.result.size <= t, `${r.result.size} <= ${t}`); assert.ok(r.result.size >= t * 0.95, `${r.result.size} >= 95% of ${t}`);
  }
});
test('a target above the best quality returns the best quality, not a smaller one', async () => {
  const r = await fitToTarget(enc, 5_000_000);
  assert.ok(r.reached); assert.equal(r.scale, 1); assert.ok(r.q > 0.9);
});
test('steps the scale down when quality alone is not enough', async () => {
  const r = await fitToTarget(enc, 90000);
  assert.ok(r.reached); assert.ok(r.scale < 1); assert.ok(r.result.size <= 90000);
});
test('an impossible target returns the smallest result and says it was not reached', async () => {
  const r = await fitToTarget(enc, 1000);
  assert.equal(r.reached, false); assert.ok(r.result.size > 1000);
  const floor = await enc(0.6, 0.4); assert.ok(r.result.size <= floor.size);
});
test('page ranges', () => {
  assert.deepEqual(parseRanges('1-3,5,8-10', 10), [1, 2, 3, 5, 8, 9, 10]);
  assert.deepEqual(parseRanges('3-1', 5), [1, 2, 3]);
  assert.equal(parseRanges('0', 5), null); assert.equal(parseRanges('2-9', 5), null); assert.equal(parseRanges('a', 5), null);
  assert.deepEqual(parseGroups('1-2,4', 5), [[1, 2], [4]]);
});
