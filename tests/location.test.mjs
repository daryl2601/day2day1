// Run with: node --experimental-strip-types --test tests/location.test.mjs
import test from 'node:test';
import assert from 'node:assert/strict';
import { cityFromZone, clockIn, zonePlace } from '../src/lib/env.ts';

const NOON_UTC = new Date('2026-12-25T12:00:00Z');
const cases = [
  ['Africa/Lagos', 'Lagos', '13:00', 'afternoon'],
  ['Europe/London', 'London', '12:00', 'afternoon'],
  ['America/New_York', 'New York', '07:00', 'morning'],
  ['Asia/Tokyo', 'Tokyo', '21:00', 'night'],
];
for (const [tz, city, time, part] of cases) {
  test(`${tz}: city, local time and part of day agree`, () => {
    assert.equal(cityFromZone(tz), city);
    const c = clockIn(tz, NOON_UTC);
    assert.equal(c.time, time);
    assert.equal(c.part, part);
    assert.match(c.date, /25 December/);
  });
}
test('zones with no city give no guess (UTC, Etc)', () => {
  assert.equal(cityFromZone('UTC'), null);
  assert.equal(cityFromZone('Etc/GMT+1'), null);
  assert.equal(cityFromZone(undefined), null);
});
test('location denied and no usable time zone: no place, so the page asks kindly', async () => {
  assert.equal(await zonePlace(null), null);
});
test('date can differ by place on the same instant (Tokyo is already tomorrow)', () => {
  const t = new Date('2026-12-25T20:00:00Z');
  assert.match(clockIn('Asia/Tokyo', t).date, /26 December/);
  assert.match(clockIn('America/New_York', t).date, /25 December/);
});
