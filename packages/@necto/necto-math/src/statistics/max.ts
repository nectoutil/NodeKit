/**
 * Copyright (c) Corinvo, LLC. and affiliates.
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 *
 */

/**
 * Returns the largest value after converting each argument to a number.
 *
 * @param args - Values to convert to numbers and compare.
 * @returns The largest converted value, `-Infinity` when no values are given,
 * or `NaN` when an argument converts to `NaN`.
 * @throws {TypeError} If an argument is a `BigInt`, `Symbol`, or cannot be
 * converted to a number.
 */
export function max(...args: unknown[]): number {
  let maximum: number = -Infinity;
  let hasNaN: boolean = false;

  for (let index: number = 0; index < args.length; index++) {
    const current: number = +(args[index] as number);

    if (Number.isNaN(current)) {
      hasNaN = true;
      continue;
    }

    if (current > maximum || (current === 0 && maximum === 0 && 1 / maximum === -Infinity)) {
      maximum = current;
    }
  }

  return hasNaN ? NaN : maximum;
}
