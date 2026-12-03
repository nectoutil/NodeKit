/*
 * Copyright (c) Corinvo, LLC. and affiliates.
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 */

import fc from 'fast-check';
import { max as mathjsMax } from 'mathjs';
import { describe, expect, it } from 'vitest';

import { max } from '../src/statistics/max';

describe('max', () => {
  describe('matches Math.max', () => {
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
    ])('max(...%j)', (values) => {
      expect(Object.is(max(...values), Math.max(...values))).toBe(true);
    });

    it('for any list of doubles, including NaN, the infinities and negative zero', () => {
      fc.assert(
        fc.property(fc.array(fc.double(), { maxLength: 20 }), (values) => {
          expect(Object.is(max(...values), Math.max(...values))).toBe(true);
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
          expect(Object.is(max(...values), Math.max(...(values as number[])))).toBe(true);
        }),
        { numRuns: 5000 }
      );
    });
  });

  // The rules ECMA-262 gives for Math.max, which the test262 conformance
  // suite checks every JavaScript engine against.
  describe('follows the ECMAScript rules for Math.max', () => {
    it('returns Number.NEGATIVE_INFINITY with no arguments', () => {
      expect(max()).toBe(Number.NEGATIVE_INFINITY);
    });

    it('returns NaN if any argument is NaN', () => {
      expect(max(Number.NaN)).toBeNaN();
      expect(max(1, Number.NaN, 3)).toBeNaN();
      expect(max(undefined, 1)).toBeNaN();
    });

    it('treats +0 as larger than -0', () => {
      expect(Object.is(max(0, -0), 0)).toBe(true);
      expect(Object.is(max(-0, 0), 0)).toBe(true);
    });

    it('converts its arguments to numbers', () => {
      expect(max('2', '10')).toBe(10);
      expect(max(true, false)).toBe(1);
      expect(max(null, 5)).toBe(5);
    });

    it('throws for BigInt and Symbol values', () => {
      expect(() => max(1n)).toThrow(TypeError);
      expect(() => max(Symbol('x'))).toThrow(TypeError);
    });

    it('still converts, and so still throws, after a NaN', () => {
      expect(() => max(Number.NaN, 1n)).toThrow(TypeError);
      expect(() => Math.max(Number.NaN, 1n as unknown as number)).toThrow(TypeError);
    });
  });

  describe('behaves like a maximum', () => {
    const numbers = fc.array(fc.double({ noNaN: true }), { minLength: 1, maxLength: 20 });

    it('returns one of its arguments', () => {
      fc.assert(
        fc.property(numbers, (values) => {
          expect(values.some((value) => Object.is(value, max(...values)))).toBe(true);
        })
      );
    });

    it('is not below any argument', () => {
      fc.assert(
        fc.property(numbers, (values) => {
          const result = max(...values);

          for (const value of values) {
            expect(result).toBeGreaterThanOrEqual(value);
          }
        })
      );
    });

    it('does not depend on the order of its arguments', () => {
      fc.assert(
        fc.property(numbers, (values) => {
          expect(Object.is(max(...values), max(...[...values].reverse()))).toBe(true);
        })
      );
    });

    it('is the opposite of min on negated values', () => {
      fc.assert(
        fc.property(numbers, (values) => {
          expect(Object.is(max(...values), -Math.min(...values.map((value) => -value)))).toBe(true);
        })
      );
    });
  });

  describe('agrees with mathjs', () => {
    it.each([[[2, 1, 4, 3]], [[2, 3, 1]], [[2.7, 7.1, -4.5, 2.0, 4.1]], [[-1, -2, -3]]])(
      'max(...%j)',
      (values) => {
        expect(max(...values)).toBe(mathjsMax(...values));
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

            expect(max(...values) === mathjsMax(...values)).toBe(true);
          }
        ),
        { numRuns: 5000 }
      );
    });

    it('except that mathjs treats numbers within a tiny tolerance as equal', () => {
      // max compares exactly, like Math.max. mathjs considers 5e-324 equal
      // to 0 and returns whichever came first.
      expect(max(0, 5e-324)).toBe(5e-324);
      expect(Math.max(0, 5e-324)).toBe(5e-324);
      expect(mathjsMax(0, 5e-324)).toBe(0);
    });
  });
});
