/**
 * Copyright (c) Corinvo, LLC. and affiliates.
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 *
 */

import { min as _min, max as _max } from '../statistics';

/**
 * Restricts a number to the given minimum and maximum.
 *
 * @param value - The number to clamp.
 * @param min - The lower bound, defaulting to negative infinity.
 * @param max - The upper bound, defaulting to infinity.
 * @returns The clamped number.
 */
export function clamp(value: number, min: number = -Infinity, max: number = Infinity): number {
  return _min(_max(value, min), max);
}
