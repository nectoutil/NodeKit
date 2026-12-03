/*
 * Copyright (c) Corinvo, LLC. and affiliates.
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 */

import fc from 'fast-check';
import { min as mathjsMin } from 'mathjs';
import { describe, expect, it } from 'vitest';

import { min } from '../src/statistics/min';

describe('min', () => {
  describe('matches Math.min', () => {
    it.each([
      [[3, -2, 1]],
      [[1]],
      [[-1, -2, -3]],
      [[0, -0]],
      [[-0, 0]],
      [[Number.MAX_VALUE, Number.MIN_VALUE]],
      [[Number.POSITIVE_INFINITY, 1]],
      [[Number.NEGATIVE_INFINITY, 1]],
      [[Number.NaN, 1]],
      [[1, Number.NaN]],
      [[1.5, 1.25, 1.75]]
    ])('min(...%j)', (values) => {
      expect(Object.is(min(...values), Math.min(...values))).toBe(true);
    });

    it('for any list of doubles, including NaN, the infinities and negative zero', () => {
      fc.assert(
        fc.property(fc.array(fc.double(), { maxLength: 20 }), (values) => {
          expect(Object.is(min(...values), Math.min(...values))).toBe(true);
        }),
        { numRuns: 10000 }
      );
    });

    it('for values that have to be converted to numbers', () => {
      const anything = fc.oneof(
        fc.double(),
        fc.integer(),
        fc.boolean(),
        fc.constant(null),
        fc.constant(undefined),
        fc.string(),
        fc.constantFrom('1', ' 2 ', '0x10', '1e3', '', 'abc'),
        fc.array(fc.integer(), { maxLength: 2 })
      );

      fc.assert(
        fc.property(fc.array(anything, { maxLength: 8 }), (values) => {
          expect(Object.is(min(...values), Math.min(...(values as number[])))).toBe(true);
        }),
        { numRuns: 5000 }
      );
    });
  });

  // The rules ECMA-262 gives for Math.min, which the test262 conformance
  // suite checks every JavaScript engine against.
  describe('follows the ECMAScript rules for Math.min', () => {
    it('returns Number.POSITIVE_INFINITY with no arguments', () => {
      expect(min()).toBe(Number.POSITIVE_INFINITY);
    });

    it('returns NaN if any argument is NaN', () => {
      expect(min(Number.NaN)).toBeNaN();
      expect(min(1, Number.NaN, 3)).toBeNaN();
      expect(min(undefined, 1)).toBeNaN();
    });

    it('treats +0 as larger than -0', () => {
      expect(Object.is(min(0, -0), -0)).toBe(true);
      expect(Object.is(min(-0, 0), -0)).toBe(true);
    });

    it('converts its arguments to numbers', () => {
      expect(min('2', '10')).toBe(2);
      expect(min(true, false)).toBe(0);
      expect(min(null, 5)).toBe(0);
    });

    it('throws for BigInt and Symbol values', () => {
      expect(() => min(1n)).toThrow(TypeError);
      expect(() => min(Symbol('x'))).toThrow(TypeError);
    });

    it('still converts, and so still throws, after a NaN', () => {
      expect(() => min(Number.NaN, 1n)).toThrow(TypeError);
      expect(() => Math.min(Number.NaN, 1n as unknown as number)).toThrow(TypeError);
    });
  });

  describe('behaves like a minimum', () => {
    const numbers = fc.array(fc.double({ noNaN: true }), { minLength: 1, maxLength: 20 });

    it('returns one of its arguments', () => {
      fc.assert(
        fc.property(numbers, (values) => {
          expect(values.some((value) => Object.is(value, min(...values)))).toBe(true);
        })
      );
    });

    it('is not above any argument', () => {
      fc.assert(
        fc.property(numbers, (values) => {
          const result = min(...values);

          for (const value of values) {
            expect(result).toBeLessThanOrEqual(value);
          }
        })
      );
    });

    it('does not depend on the order of its arguments', () => {
      fc.assert(
        fc.property(numbers, (values) => {
          expect(Object.is(min(...values), min(...[...values].reverse()))).toBe(true);
        })
      );
    });

    it('is the opposite of max on negated values', () => {
      fc.assert(
        fc.property(numbers, (values) => {
          expect(Object.is(min(...values), -Math.max(...values.map((value) => -value)))).toBe(true);
        })
      );
    });
  });

  describe('agrees with mathjs', () => {
    it.each([[[2, 1, 4, 3]], [[2, 3, 1]], [[2.7, 7.1, -4.5, 2.0, 4.1]], [[-1, -2, -3]]])(
      'min(...%j)',
      (values) => {
        expect(min(...values)).toBe(mathjsMin(...values));
      }
    );

    it('for any list of numbers with up to three decimals', () => {
      fc.assert(
        fc.property(
          fc.array(fc.integer({ min: -1_000_000_000, max: 1_000_000_000 }), {
            minLength: 1,
            maxLength: 20
          }),
          (wholes) => {
            const values = wholes.map((whole) => whole / 1000);

            expect(min(...values) === mathjsMin(...values)).toBe(true);
          }
        ),
        { numRuns: 5000 }
      );
    });

    it('except that mathjs treats numbers within a tiny tolerance as equal', () => {
      // min compares exactly, like Math.min. mathjs considers -5e-324 equal
      // to 0 and returns whichever came first.
      expect(min(0, -5e-324)).toBe(-5e-324);
      expect(Math.min(0, -5e-324)).toBe(-5e-324);
      expect(mathjsMin(0, -5e-324)).toBe(0);
    });
  });
});
