/**
 * Copyright (c) Corinvo, LLC. and affiliates.
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 *
 */

/**
 * Returns the smallest value after converting each argument to a number.
 *
 * @param args - Values to convert to numbers and compare.
 * @returns The smallest converted value, `Infinity` when no values are given,
 * or `NaN` when an argument converts to `NaN`.
 * @throws {TypeError} If an argument is a `BigInt`, `Symbol`, or cannot be
 * converted to a number.
 */
export function min(...args: unknown[]): number {
  let minimum: number = Infinity;
  let hasNaN: boolean = false;

  for (let index: number = 0; index < args.length; index++) {
    const current: number = +(args[index] as number);

    if (Number.isNaN(current)) {
      hasNaN = true;
      continue;
    }

    if (current < minimum || (current === 0 && minimum === 0 && 1 / current === -Infinity)) {
      minimum = current;
    }
  }

  return hasNaN ? NaN : minimum;
}
