/**
 * Copyright (c) Corinvo, LLC. and affiliates.
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 *
 */

import { crossProduct } from './crossProduct';

import type { Point } from '../types';

/**
 * Returns the convex hull of a set of points: the smallest convex polygon
 * containing all of them.
 *
 * @param points - The points to wrap.
 * @returns The hull's corners, in order starting from the leftmost point.
 */
export function convexHull(points: readonly Point[]): Point[] {
  const sorted: Point[] = [...points]
    .sort((a: Point, b: Point): number => a[0] - b[0] || a[1] - b[1])
    .filter(
      (point: Point, index: number, all: Point[]): boolean =>
        index === 0 || point[0] !== all[index - 1]![0] || point[1] !== all[index - 1]![1]
    );

  if (sorted.length < 3) {
    return sorted;
  }

  // Andrew's monotone chain that builds one side of the hull, dropping points that bend inwards.
  const buildSide = (ordered: readonly Point[]): Point[] => {
    const side: Point[] = [];

    for (const point of ordered) {
      while (
        side.length >= 2 &&
        crossProduct(side[side.length - 2]!, side[side.length - 1]!, point) <= 0
      ) {
        side.pop();
      }

      side.push(point);
    }

    side.pop();

    return side;
  };

  return [...buildSide(sorted), ...buildSide([...sorted].reverse())];
}
