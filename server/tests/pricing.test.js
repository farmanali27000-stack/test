import { test } from 'node:test';
import assert from 'node:assert/strict';
import { calculateEstimate, HENNA_TYPES } from '../utils/pricing.js';

test('natural henna costs the base price', () => {
  assert.equal(calculateEstimate(20, 'natural').estimatedPrice, 20);
});

test('multipliers are applied and rounded to 2 decimals', () => {
  assert.equal(calculateEstimate(15, 'black').estimatedPrice, 18.75);
  assert.equal(calculateEstimate(10.33, 'glitter').estimatedPrice, 13.43);
});

test('every listed henna type has a price', () => {
  for (const type of HENNA_TYPES) {
    assert.ok(calculateEstimate(10, type).estimatedPrice > 0);
  }
});

test('an unknown henna type throws', () => {
  assert.throws(() => calculateEstimate(10, 'gold'), /Unknown henna type/);
});
