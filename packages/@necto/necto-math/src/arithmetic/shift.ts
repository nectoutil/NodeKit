/*
 * Copyright (c) Corinvo, LLC. and affiliates.
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 */

/**
 * Moves the decimal point of a number by `places` without multiplying.
 *
 * The move is done on the number's decimal text, so 4.35 shifted two places is
 * exactly 435, where `4.35 * 100` would be 434.99999999999994.
 *
 * @internal
 */
export function shift(value: number, places: number): number {
  const [mantissa, exponent = '0'] = String(value).split('e');

  return Number(`${mantissa}e${Number(exponent) + places}`);
}
