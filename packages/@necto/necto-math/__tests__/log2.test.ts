/*
 * Copyright (c) Corinvo, LLC. and affiliates.
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 */

import fc from 'fast-check';
import { log2 as mathjsLog2 } from 'mathjs';
import { describe, expect, it } from 'vitest';

import { log2 } from '../src/arithmetic/log2';

/**
 * The distance between two results, measured in units in the last place of
 * the expected value. Engines are not required to round `Math.log2` perfectly,
 * so results are compared within a small number of these steps.
 */
function unitsApart(actual: number, expected: number): number {
  if (Object.is(actual, expected)) {
    return 0;
  }

  const scale = Math.max(Math.abs(expected), Number.MIN_VALUE);
  const unit = 2 ** Math.max(Math.floor(Math.log2(scale)) - 52, -1074);

  return Math.abs(actual - expected) / unit;
}

const TOLERANCE = 4;

describe('log2', () => {
  describe('matches Math.log2', () => {
    it.each([
      1,
      2,
      3,
      5,
      7,
      10,
      100,
      1000,
      0.1,
      0.5,
      0.75,
      1.5,
      1.0000001,
      0.9999999,
      1e-10,
      1e10,
      1e300,
      1e-300,
      Math.PI,
      Math.E,
      Math.SQRT2,
      Math.SQRT1_2,
      Number.MAX_VALUE,
      Number.MIN_VALUE,
      Number.EPSILON,
      Number.MAX_SAFE_INTEGER,
      5e-324,
      2.2250738585072014e-308,
      255,
      256,
      257
    ])('log2(%s)', (value) => {
      expect(unitsApart(log2(value), Math.log2(value))).toBeLessThanOrEqual(TOLERANCE);
    });

    it('for any positive double', () => {
      fc.assert(
        fc.property(fc.double({ min: Number.MIN_VALUE, noNaN: true }), (value) => {
          expect(unitsApart(log2(value), Math.log2(value))).toBeLessThanOrEqual(TOLERANCE);
        }),
        { numRuns: 20000 }
      );
    });

    it('for values close to 1, where the result is close to 0', () => {
      fc.assert(
        fc.property(fc.double({ min: 0.5, max: 2, noNaN: true }), (value) => {
          expect(unitsApart(log2(value), Math.log2(value))).toBeLessThanOrEqual(TOLERANCE);
        }),
        { numRuns: 20000 }
      );
    });

    it('for whole numbers', () => {
      fc.assert(
        fc.property(fc.integer({ min: 1, max: Number.MAX_SAFE_INTEGER }), (value) => {
          expect(unitsApart(log2(value), Math.log2(value))).toBeLessThanOrEqual(TOLERANCE);
        }),
        { numRuns: 20000 }
      );
    });
  });

  describe('is exact for powers of two', () => {
    it('across the whole range of doubles, including subnormals', () => {
      for (let exponent = -1074; exponent <= 1023; exponent++) {
        expect(log2(2 ** exponent)).toBe(exponent);
      }
    });

    it('so the floor of a bit length is never off by one', () => {
      for (let exponent = 1; exponent <= 32; exponent++) {
        const power = 2 ** exponent;

        expect(Math.floor(log2(power))).toBe(exponent);
        expect(Math.floor(log2(power - 1))).toBe(exponent - 1);
        expect(Math.floor(log2(power + 1))).toBe(exponent);
      }
    });

    it('and rounds neighbours of large powers the same way Math.log2 does', () => {
      // Above about 2^47, log2(2^n - 1) is closer to n than any other double,
      // so both implementations correctly return n itself.
      for (let exponent = 33; exponent <= 52; exponent++) {
        const power = 2 ** exponent;

        expect(Math.floor(log2(power - 1))).toBe(Math.floor(Math.log2(power - 1)));
        expect(Math.floor(log2(power + 1))).toBe(Math.floor(Math.log2(power + 1)));
      }
    });
  });

  // The rules ECMA-262 gives for Math.log2, which the test262 conformance
  // suite checks every JavaScript engine against.
  describe('follows the ECMAScript rules for Math.log2', () => {
    it('returns NaN for NaN', () => {
      expect(log2(Number.NaN)).toBeNaN();
    });

    it('returns NaN for negative numbers', () => {
      expect(log2(-1)).toBeNaN();
      expect(log2(-0.000001)).toBeNaN();
      expect(log2(Number.NEGATIVE_INFINITY)).toBeNaN();
    });

    it('returns -Infinity for both zeros', () => {
      expect(log2(0)).toBe(Number.NEGATIVE_INFINITY);
      expect(log2(-0)).toBe(Number.NEGATIVE_INFINITY);
    });

    it('returns +0 for 1', () => {
      expect(Object.is(log2(1), 0)).toBe(true);
    });

    it('returns Infinity for Infinity', () => {
      expect(log2(Number.POSITIVE_INFINITY)).toBe(Number.POSITIVE_INFINITY);
    });
  });

  describe('behaves like a logarithm', () => {
    it('is negative below 1 and positive above it', () => {
      fc.assert(
        fc.property(fc.double({ min: Number.MIN_VALUE, max: 1e300, noNaN: true }), (value) => {
          const result = log2(value);

          if (value < 1) expect(result).toBeLessThan(0);
          if (value > 1) expect(result).toBeGreaterThan(0);
        }),
        { numRuns: 5000 }
      );
    });

    it('never decreases as the input grows', () => {
      fc.assert(
        fc.property(
          fc.double({ min: Number.MIN_VALUE, max: 1e300, noNaN: true }),
          fc.double({ min: Number.MIN_VALUE, max: 1e300, noNaN: true }),
          (first, second) => {
            const [low, high] = first <= second ? [first, second] : [second, first];

            expect(log2(low)).toBeLessThanOrEqual(log2(high));
          }
        ),
        { numRuns: 5000 }
      );
    });

    it('adds 1 when the input doubles', () => {
      fc.assert(
        fc.property(fc.double({ min: 1e-300, max: 1e300, noNaN: true }), (value) => {
          const doubled = log2(value * 2);
          const single = log2(value);
          const scale = Math.max(1, Math.abs(doubled), Math.abs(single));

          expect(Math.abs(doubled - (single + 1))).toBeLessThanOrEqual(4 * Number.EPSILON * scale);
        }),
        { numRuns: 5000 }
      );
    });
  });

  describe('agrees with mathjs', () => {
    it.each([0.03125, 16, 2, 10, 1024, 0.1, 3])('log2(%s)', (value) => {
      expect(unitsApart(log2(value), mathjsLog2(value) as number)).toBeLessThanOrEqual(TOLERANCE);
    });

    it('on the examples from its documentation', () => {
      expect(log2(0.03125)).toBe(-5);
      expect(log2(16)).toBe(4);
      expect(log2(16) / log2(2)).toBe(4);
    });
  });
});
