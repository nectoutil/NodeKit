/*
 * Copyright (c) Corinvo, LLC. and affiliates.
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 */

import fc from 'fast-check';
import { ceil as mathjsCeil } from 'mathjs';
import { describe, expect, it } from 'vitest';

import { ceil } from '../src/arithmetic/ceil';
import { floor } from '../src/arithmetic/floor';

describe('ceil', () => {
  describe('matches Math.ceil', () => {
    it.each([
      3.2,
      3.8,
      -4.2,
      -4.7,
      0.5,
      -0.5,
      1,
      -1,
      42,
      0.000001,
      -0.999999,
      1e21,
      -1e21,
      123456789.987654321,
      Number.MAX_SAFE_INTEGER,
      Number.MIN_SAFE_INTEGER,
      Number.MAX_VALUE,
      -Number.MAX_VALUE,
      Number.MIN_VALUE,
      -Number.MIN_VALUE,
      Number.EPSILON,
      2 ** 52 + 0.5,
      2 ** 53
    ])('ceil(%s)', (value) => {
      expect(Object.is(ceil(value), Math.ceil(value))).toBe(true);
    });

    it('for any double, including NaN, the infinities and negative zero', () => {
      fc.assert(
        fc.property(fc.double(), (value) => {
          expect(Object.is(ceil(value), Math.ceil(value))).toBe(true);
        }),
        { numRuns: 5000 }
      );
    });

    it('when decimals is passed explicitly as 0', () => {
      fc.assert(
        fc.property(fc.double(), (value) => {
          expect(Object.is(ceil(value, 0), Math.ceil(value))).toBe(true);
        }),
        { numRuns: 2000 }
      );
    });
  });

  describe('follows the ECMAScript rules for Math.ceil', () => {
    it('returns NaN for NaN', () => {
      expect(ceil(Number.NaN)).toBeNaN();
    });

    it('returns +0 for +0 and -0 for -0', () => {
      expect(Object.is(ceil(0), 0)).toBe(true);
      expect(Object.is(ceil(-0), -0)).toBe(true);
    });

    it('returns the infinities unchanged', () => {
      expect(ceil(Number.POSITIVE_INFINITY)).toBe(Number.POSITIVE_INFINITY);
      expect(ceil(Number.NEGATIVE_INFINITY)).toBe(Number.NEGATIVE_INFINITY);
    });

    it('returns -0 for values between -1 and 0', () => {
      for (const value of [-Number.MIN_VALUE, -0.000001, -0.5, -0.999999999999]) {
        expect(Object.is(ceil(value), -0)).toBe(true);
      }
    });

    it('returns integral values unchanged', () => {
      for (const value of [1, -1, 7, -7, 2 ** 31, -(2 ** 31), 2 ** 53, 1e300, -1e300]) {
        expect(ceil(value)).toBe(value);
      }
    });

    it('returns the smallest integer that is not less than the value', () => {
      fc.assert(
        fc.property(fc.double({ min: -1e15, max: 1e15, noNaN: true }), (value) => {
          const result = ceil(value);

          expect(Number.isInteger(result)).toBe(true);
          expect(result).toBeGreaterThanOrEqual(value);
          expect(result - 1).toBeLessThan(value);
        }),
        { numRuns: 2000 }
      );
    });

    it('satisfies ceil(x) = -floor(-x)', () => {
      fc.assert(
        fc.property(fc.double({ noNaN: true }), (value) => {
          expect(Object.is(ceil(value), -Math.floor(-value))).toBe(true);
        }),
        { numRuns: 2000 }
      );
    });
  });

  describe('with decimals', () => {
    it.each([
      [3.212, 2, 3.22],
      [3.288, 2, 3.29],
      [-4.212, 2, -4.21],
      [-4.782, 2, -4.78],
      [3.24, 1, 3.3],
      [-2.71, 1, -2.7],
      [1.001, 0, 2],
      [1234.5671, 3, 1234.568],
      [5, 2, 5]
    ])('ceil(%s, %s) is %s', (value, decimals, expected) => {
      expect(ceil(value, decimals)).toBe(expected);
    });

    it('does not gain a digit from binary floating point', () => {
      // 1.1 * 100 is 110.00000000000001, so multiplying first would give 1.11.
      expect(ceil(1.1, 2)).toBe(1.1);
      expect(ceil(4.35, 2)).toBe(4.35);
      expect(ceil(8.345, 3)).toBe(8.345);
      expect(ceil(-1.1, 2)).toBe(-1.1);
    });

    it('rounds to tens and hundreds with negative decimals', () => {
      expect(ceil(1234.5, -2)).toBe(1300);
      expect(ceil(1201, -2)).toBe(1300);
      expect(ceil(-1234.5, -2)).toBe(-1200);
      expect(ceil(11, -1)).toBe(20);
    });

    it('handles numbers written in exponent form', () => {
      expect(ceil(1.23456e-7, 9)).toBe(1.24e-7);
      expect(ceil(1.5e21, 2)).toBe(1.5e21);
      expect(ceil(-1.23456e-7, 9)).toBe(-1.23e-7);
    });

    it('keeps NaN, the infinities and the zeros unchanged', () => {
      expect(ceil(Number.NaN, 2)).toBeNaN();
      expect(ceil(Number.POSITIVE_INFINITY, 2)).toBe(Number.POSITIVE_INFINITY);
      expect(ceil(Number.NEGATIVE_INFINITY, 2)).toBe(Number.NEGATIVE_INFINITY);
      expect(Object.is(ceil(0, 2), 0)).toBe(true);
      expect(Object.is(ceil(-0, 2), -0)).toBe(true);
    });

    it('returns -0 when a negative value rounds up to zero', () => {
      expect(Object.is(ceil(-0.004, 2), -0)).toBe(true);
    });

    it('never returns a value below the input, and stays within one step of it', () => {
      fc.assert(
        fc.property(
          fc.double({ min: -1e9, max: 1e9, noNaN: true }),
          fc.integer({ min: 0, max: 6 }),
          (value, decimals) => {
            const result = ceil(value, decimals);
            const step = 10 ** -decimals;

            expect(result).toBeGreaterThanOrEqual(value);
            expect(result - value).toBeLessThan(step * (1 + 1e-9));
          }
        ),
        { numRuns: 3000 }
      );
    });

    it('leaves a value alone that already has that many decimals', () => {
      fc.assert(
        fc.property(
          fc.integer({ min: -1_000_000_000, max: 1_000_000_000 }),
          fc.integer({ min: 0, max: 6 }),
          (whole, decimals) => {
            const value = Number(`${whole}e-${decimals}`);

            expect(ceil(value, decimals) === value).toBe(true);
          }
        ),
        { numRuns: 3000 }
      );
    });

    it('is never below floor, and equals it only when nothing is rounded', () => {
      fc.assert(
        fc.property(
          fc.double({ min: -1e9, max: 1e9, noNaN: true }),
          fc.integer({ min: 0, max: 6 }),
          (value, decimals) => {
            const up = ceil(value, decimals);
            const down = floor(value, decimals);

            expect(up).toBeGreaterThanOrEqual(down);

            if (up === down) {
              expect(up === value).toBe(true);
            }
          }
        ),
        { numRuns: 3000 }
      );
    });

    it('NT0703: throws a RangeError when decimals is not an integer', () => {
      expect(() => ceil(1.5, 1.5)).toThrow(RangeError);
      expect(() => ceil(1.5, 1.5)).toThrow(
        '[necto.math] NT0703: ceil requires an integer number of decimals, received 1.5.'
      );
      expect(() => ceil(1.5, Number.NaN)).toThrow(
        '[necto.math] NT0703: ceil requires an integer number of decimals, received NaN.'
      );
    });
  });

  describe('agrees with mathjs', () => {
    it.each([
      [3.2, 0],
      [3.8, 0],
      [-4.2, 0],
      [-4.7, 0],
      [3.212, 2],
      [3.288, 2],
      [-4.212, 2],
      [-4.782, 2],
      [3.24, 1],
      [-2.71, 1]
    ])('on the examples from its documentation: ceil(%s, %s)', (value, decimals) => {
      expect(ceil(value, decimals)).toBe(mathjsCeil(value, decimals));
    });

    it('for everyday decimal values', () => {
      fc.assert(
        fc.property(
          fc.integer({ min: -1_000_000, max: 1_000_000 }),
          fc.integer({ min: 0, max: 3 }),
          fc.integer({ min: 0, max: 3 }),
          (whole, scale, decimals) => {
            const value = Number(`${whole}e-${scale}`);

            expect(ceil(value, decimals) === mathjsCeil(value, decimals)).toBe(true);
          }
        ),
        { numRuns: 20000 }
      );
    });
  });

  describe('is exact', () => {
    it('against integer arithmetic for any decimal value', () => {
      fc.assert(
        fc.property(
          fc.integer({ min: -1_000_000_000, max: 1_000_000_000 }),
          fc.integer({ min: 0, max: 8 }),
          fc.integer({ min: 0, max: 8 }),
          (whole, scale, decimals) => {
            const value = Number(`${whole}e-${scale}`);

            const kept = decimals >= scale ? whole : Math.ceil(whole / 10 ** (scale - decimals));
            const expected = Number(`${kept}e-${Math.min(decimals, scale)}`);

            expect(ceil(value, decimals) === expected).toBe(true);
          }
        ),
        { numRuns: 20000 }
      );
    });
  });
});
