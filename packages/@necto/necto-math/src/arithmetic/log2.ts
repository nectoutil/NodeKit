/*
 * Copyright (c) Corinvo, LLC. and affiliates.
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 */

import { MATH, FLOAT64 } from '@necto/constants';

// The highest odd power used in the series below. With the mantissa reduced to
// [sqrt(1/2), sqrt(2)], later terms are too small to change a double.
const SERIES_LAST_POWER: number = 25;

const bits: DataView = new DataView(new ArrayBuffer(8));

/**
 * Calculates the base 2 logarithm, exactly for powers of two.
 * Special values follow `Math.log2`.
 *
 * @param value - The number to take the logarithm of.
 * @returns The base 2 logarithm of `value`.
 */
export function log2(value: number): number {
  if (Number.isNaN(value) || value < 0) {
    return Number.NaN;
  }

  if (value === 0) {
    return Number.NEGATIVE_INFINITY;
  }

  if (value === Number.POSITIVE_INFINITY) {
    return Number.POSITIVE_INFINITY;
  }

  let exponent: number = 0;
  let normal: number = value;

  if (normal < FLOAT64.SMALLEST_NORMAL) {
    normal *= FLOAT64.TWO_TO_THE_52;
    exponent -= 52;
  }

  bits.setFloat64(0, normal);

  const high: number = bits.getUint32(0);

  exponent += ((high & FLOAT64.EXPONENT_MASK) >>> 20) - FLOAT64.EXPONENT_BIAS;
  bits.setUint32(0, (high & ~FLOAT64.EXPONENT_MASK) | FLOAT64.UNIT_EXPONENT_BITS);

  let mantissa: number = bits.getFloat64(0);

  if (mantissa > MATH.SQRT2) {
    mantissa /= 2;
    exponent += 1;
  }

  if (mantissa === 1) {
    return exponent;
  }

  const ratio: number = (mantissa - 1) / (mantissa + 1);
  const ratioSquared: number = ratio * ratio;

  let series: number = 0;

  for (let power: number = SERIES_LAST_POWER; power >= 1; power -= 2) {
    series = 1 / power + ratioSquared * series;
  }

  return exponent + 2 * ratio * series * MATH.LOG2_E;
}
