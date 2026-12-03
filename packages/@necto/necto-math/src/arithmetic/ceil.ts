/*
 * Copyright (c) Corinvo, LLC. and affiliates.
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 */

import { assert } from '@necto/assert';

import { shift } from './shift';

/**
 * Rounds up toward positive infinity, optionally to a decimal place.
 * Negative decimal places round to tens, hundreds, and so on.
 *
 * @param value - The number to round up.
 * @param decimals - Integer decimal places to keep. Defaults to 0.
 * @returns The rounded number.
 * @throws {RangeError} If decimals is not an integer.
 */
export function ceil(value: number, decimals: number = 0): number {
  assert(
    Number.isInteger(decimals),
    __DEV__
      ? `[necto.math] NT0703: ceil requires an integer number of decimals, received ${String(decimals)}.`
      : '[necto.math] NT0703: https://necto.dev/errors/NT0703',
    RangeError
  );

  if (!Number.isFinite(value) || value === 0) {
    return value;
  }

  const result: number =
    decimals === 0 ? ceilToInteger(value) : shift(ceilToInteger(shift(value, decimals)), -decimals);

  return result === 0 && value < 0 ? -0 : result;
}

/**
 * Rounds a finite, non-zero number up to an integer.
 */
function ceilToInteger(value: number): number {
  const truncated: number = value - (value % 1);

  return value > truncated ? truncated + 1 : truncated;
}
