/*
 * Copyright (c) Corinvo, LLC. and affiliates.
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 */

import { assert } from '@necto/assert';

import { shift } from './shift';

/**
 * Rounds down toward negative infinity, optionally to a decimal place.
 * Negative decimal places round to tens, hundreds, and so on.
 *
 * @param value - The number to round down.
 * @param decimals - Integer decimal places to keep. Defaults to 0.
 * @returns The rounded number.
 * @throws {RangeError} If decimals is not an integer.
 */
export function floor(value: number, decimals: number = 0): number {
  assert(
    Number.isInteger(decimals),
    __DEV__
      ? `[necto.math] NT0702: floor requires an integer number of decimals, received ${String(decimals)}.`
      : '[necto.math] NT0702: https://necto.dev/errors/NT0702',
    RangeError
  );

  if (!Number.isFinite(value) || value === 0) {
    return value;
  }

  if (decimals === 0) {
    return floorToInteger(value);
  }

  return shift(floorToInteger(shift(value, decimals)), -decimals);
}

/**
 * Rounds a finite, non-zero number down to an integer.
 */
function floorToInteger(value: number): number {
  const truncated: number = value - (value % 1);

  return value < truncated ? truncated - 1 : truncated;
}
