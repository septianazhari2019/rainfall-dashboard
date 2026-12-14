import { test } from 'node:test';
import assert from 'node:assert/strict';
import { summarize, getDateRange } from './rainfall.js';

test('summarize computes totals, rainy days, wettest day and monthly totals', () => {
  const dates = ['2024-01-01', '2024-01-02', '2024-02-01', '2024-02-02'];
  const values = [0, 12.5, 3, null];

  const s = summarize(dates, values);

  assert.equal(s.days, 3);
  assert.equal(s.totalMm, 15.5);
  assert.equal(s.wetDays, 2);
  assert.deepEqual(s.maxDay, { date: '2024-01-02', mm: 12.5 });
  assert.deepEqual(s.monthly, [
    { month: '2024-01', mm: 12.5 },
    { month: '2024-02', mm: 3 },
  ]);
});

test('summarize handles an empty dataset', () => {
  const s = summarize([], []);
  assert.equal(s.days, 0);
  assert.equal(s.averageDailyMm, 0);
  assert.equal(s.maxDay, null);
});

test('getDateRange ends 5 days before today and spans the requested length', () => {
  const today = new Date('2026-12-14T00:00:00Z');
  const range = getDateRange(30, today);

  assert.equal(range.end, '2026-12-09');
  assert.equal(range.start, '2026-11-10');
});
