/*
 * Copyright (c) Corinvo, LLC. and affiliates.
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 */

import fc from 'fast-check';
import { floor as mathjsFloor } from 'mathjs';
import { describe, expect, it } from 'vitest';

import { floor } from '../src/arithmetic/floor';

describe('floor', () => {
  describe('matches Math.floor', () => {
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
      0.999999,
      -0.000001,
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
    ])('floor(%s)', (value) => {
      expect(floor(value)).toBe(Math.floor(value));
    });

    it('for any double, including NaN, the infinities and negative zero', () => {
      fc.assert(
        fc.property(fc.double(), (value) => {
          expect(Object.is(floor(value), Math.floor(value))).toBe(true);
        }),
        { numRuns: 5000 }
      );
    });

    it('when decimals is passed explicitly as 0', () => {
      fc.assert(
        fc.property(fc.double(), (value) => {
          expect(Object.is(floor(value, 0), Math.floor(value))).toBe(true);
        }),
        { numRuns: 2000 }
      );
    });
  });

  describe('follows the ECMAScript rules for Math.floor', () => {
    it('returns NaN for NaN', () => {
      expect(floor(Number.NaN)).toBeNaN();
    });

    it('returns +0 for +0 and -0 for -0', () => {
      expect(Object.is(floor(0), 0)).toBe(true);
      expect(Object.is(floor(-0), -0)).toBe(true);
    });

    it('returns the infinities unchanged', () => {
      expect(floor(Number.POSITIVE_INFINITY)).toBe(Number.POSITIVE_INFINITY);
      expect(floor(Number.NEGATIVE_INFINITY)).toBe(Number.NEGATIVE_INFINITY);
    });

    it('returns +0 for values between 0 and 1', () => {
      for (const value of [Number.MIN_VALUE, 0.000001, 0.5, 0.999999999999]) {
        expect(Object.is(floor(value), 0)).toBe(true);
      }
    });

    it('returns integral values unchanged', () => {
      for (const value of [1, -1, 7, -7, 2 ** 31, -(2 ** 31), 2 ** 53, 1e300, -1e300]) {
        expect(floor(value)).toBe(value);
      }
    });

    it('returns the greatest integer that is not greater than the value', () => {
      fc.assert(
        fc.property(fc.double({ min: -1e15, max: 1e15, noNaN: true }), (value) => {
          const result = floor(value);

          expect(Number.isInteger(result)).toBe(true);
          expect(result).toBeLessThanOrEqual(value);
          expect(result + 1).toBeGreaterThan(value);
        }),
        { numRuns: 2000 }
      );
    });

    it('satisfies floor(x) = -ceil(-x)', () => {
      fc.assert(
        fc.property(fc.double({ noNaN: true }), (value) => {
          expect(Object.is(floor(value), -Math.ceil(-value))).toBe(true);
        }),
        { numRuns: 2000 }
      );
    });
  });

  describe('with decimals', () => {
    it.each([
      [3.212, 2, 3.21],
      [3.288, 2, 3.28],
      [-4.212, 2, -4.22],
      [-4.782, 2, -4.79],
      [3.24, 1, 3.2],
      [-2.71, 1, -2.8],
      [1.999, 0, 1],
      [0.1 + 0.2, 1, 0.3],
      [1234.5678, 3, 1234.567],
      [5, 2, 5]
    ])('floor(%s, %s) is %s', (value, decimals, expected) => {
      expect(floor(value, decimals)).toBe(expected);
    });

    it('does not lose a digit to binary floating point', () => {
      // 4.35 * 100 is 434.99999999999994, so multiplying first would give 4.34.
      expect(floor(4.35, 2)).toBe(4.35);
      expect(floor(1.005, 3)).toBe(1.005);
      expect(floor(8.345, 3)).toBe(8.345);
      expect(floor(-4.35, 2)).toBe(-4.35);
    });

    it('rounds to tens and hundreds with negative decimals', () => {
      expect(floor(1234.5, -2)).toBe(1200);
      expect(floor(1299, -2)).toBe(1200);
      expect(floor(-1234.5, -2)).toBe(-1300);
      expect(floor(15, -1)).toBe(10);
    });

    it('handles numbers written in exponent form', () => {
      expect(floor(1.23456e-7, 9)).toBe(1.23e-7);
      expect(floor(1.5e21, 2)).toBe(1.5e21);
      expect(floor(-1.23456e-7, 9)).toBe(-1.24e-7);
    });

    it('keeps NaN, the infinities and the zeros unchanged', () => {
      expect(floor(Number.NaN, 2)).toBeNaN();
      expect(floor(Number.POSITIVE_INFINITY, 2)).toBe(Number.POSITIVE_INFINITY);
      expect(floor(Number.NEGATIVE_INFINITY, 2)).toBe(Number.NEGATIVE_INFINITY);
      expect(Object.is(floor(0, 2), 0)).toBe(true);
      expect(Object.is(floor(-0, 2), -0)).toBe(true);
    });

    it('never returns a value above the input, and stays within one step of it', () => {
      fc.assert(
        fc.property(
          fc.double({ min: -1e9, max: 1e9, noNaN: true }),
          fc.integer({ min: 0, max: 6 }),
          (value, decimals) => {
            const result = floor(value, decimals);
            const step = 10 ** -decimals;

            expect(result).toBeLessThanOrEqual(value);
            expect(value - result).toBeLessThan(step * (1 + 1e-9));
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

            expect(floor(value, decimals)).toBe(value);
          }
        ),
        { numRuns: 3000 }
      );
    });

    it('NT0702: throws a RangeError when decimals is not an integer', () => {
      expect(() => floor(1.5, 1.5)).toThrow(RangeError);
      expect(() => floor(1.5, 1.5)).toThrow(
        '[necto.math] NT0702: floor requires an integer number of decimals, received 1.5.'
      );
      expect(() => floor(1.5, Number.NaN)).toThrow(
        '[necto.math] NT0702: floor requires an integer number of decimals, received NaN.'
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
      [-2.71, 1],
      [6.283185307179586, 2],
      [6.283185307179586, 3]
    ])('on the examples from its documentation: floor(%s, %s)', (value, decimals) => {
      expect(floor(value, decimals)).toBe(mathjsFloor(value, decimals));
    });

    it('for everyday decimal values', () => {
      fc.assert(
        fc.property(
          fc.integer({ min: -1_000_000, max: 1_000_000 }),
          fc.integer({ min: 0, max: 3 }),
          fc.integer({ min: 0, max: 3 }),
          (whole, scale, decimals) => {
            const value = Number(`${whole}e-${scale}`);

            expect(floor(value, decimals)).toBe(mathjsFloor(value, decimals));
          }
        ),
        { numRuns: 20000 }
      );
    });

    it('except where mathjs loses precision on large values', () => {
      expect(floor(9999694.7, 5)).toBe(9999694.7);
      expect(mathjsFloor(9999694.7, 5)).toBe(9999694.69999);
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

            const kept = decimals >= scale ? whole : Math.floor(whole / 10 ** (scale - decimals));
            const expected = Number(`${kept}e-${Math.min(decimals, scale)}`);

            expect(floor(value, decimals)).toBe(expected);
          }
        ),
        { numRuns: 20000 }
      );
    });
  });
});
