/**
 * Copyright (c) Corinvo, LLC. and affiliates.
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 *
 */

import type { Point } from '../types';

/**
 * Returns the cross product of the vectors from `origin` to `a` and from
 * `origin` to `b`. Positive when the turn from `a` to `b` is counterclockwise,
 * negative when it is clockwise, and zero when the three points are in a line.
 *
 * @param origin - The point both vectors start from.
 * @param a - The end of the first vector.
 * @param b - The end of the second vector.
 * @returns The cross product.
 */
export function crossProduct(origin: Point, a: Point, b: Point): number {
  return (a[0] - origin[0]) * (b[1] - origin[1]) - (a[1] - origin[1]) * (b[0] - origin[0]);
}
