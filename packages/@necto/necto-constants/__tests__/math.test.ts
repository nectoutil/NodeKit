/*
 * Copyright (c) Corinvo, LLC. and affiliates.
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 */

import { describe, expect, it } from 'vitest';

import { MATH, FLOAT64 } from '../src/index';

describe('MATH', () => {
  // Each constant must be the exact same double as the built-in, not merely close.
  it.each([
    ['E', Math.E],
    ['PI', Math.PI],
    ['TAU', 2 * Math.PI],
    ['LN2', Math.LN2],
    ['LN10', Math.LN10],
    ['LOG2_E', Math.LOG2E],
    ['LOG10_E', Math.LOG10E],
    ['SQRT2', Math.SQRT2],
    ['SQRT1_2', Math.SQRT1_2]
  ] as const)('%s is exactly the built-in value', (name, expected) => {
    expect(MATH[name]).toBe(expected);
  });

  it('has no other entries', () => {
    expect(
      Object.keys(MATH)
        .filter((key) => key !== 'default')
        .sort()
    ).toEqual(['E', 'LN10', 'LN2', 'LOG10_E', 'LOG2_E', 'PI', 'SQRT1_2', 'SQRT2', 'TAU'].sort());
  });
});

describe('FLOAT64', () => {
  it('describes the exponent field of a double', () => {
    expect(FLOAT64.EXPONENT_BIAS).toBe(1023);
    expect(FLOAT64.EXPONENT_MASK).toBe(0x7ff00000);
    expect(FLOAT64.UNIT_EXPONENT_BITS).toBe(0x3ff00000);
  });

  it('has the smallest normal number, 2^-1022', () => {
    expect(FLOAT64.SMALLEST_NORMAL).toBe(2 ** -1022);
    expect(FLOAT64.SMALLEST_NORMAL).toBe(2.2250738585072014e-308);
  });

  it('has the significand width and its power of two', () => {
    expect(FLOAT64.SIGNIFICAND_BITS).toBe(52);
    expect(FLOAT64.TWO_TO_THE_52).toBe(4503599627370496);
    expect(FLOAT64.TWO_TO_THE_52).toBe(Number.MAX_SAFE_INTEGER / 2 + 0.5);
  });

  it('matches how the engine actually stores a double', () => {
    const view = new DataView(new ArrayBuffer(8));

    // 1.0 has an unbiased exponent of 0, so its exponent field holds the bias.
    view.setFloat64(0, 1);
    expect(view.getUint32(0) & FLOAT64.EXPONENT_MASK).toBe(FLOAT64.UNIT_EXPONENT_BITS);
    expect((view.getUint32(0) & FLOAT64.EXPONENT_MASK) >>> 20).toBe(FLOAT64.EXPONENT_BIAS);

    // The smallest normal number has an exponent field of 1; anything below it has 0.
    view.setFloat64(0, FLOAT64.SMALLEST_NORMAL);
    expect((view.getUint32(0) & FLOAT64.EXPONENT_MASK) >>> 20).toBe(1);

    view.setFloat64(0, FLOAT64.SMALLEST_NORMAL / 2);
    expect((view.getUint32(0) & FLOAT64.EXPONENT_MASK) >>> 20).toBe(0);
  });
});
