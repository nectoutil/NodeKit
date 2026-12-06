/**
 * Copyright (c) Corinvo, LLC. and affiliates.
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 *
 */

import type { Point } from '../types';

/**
 * Tells whether a point lies inside a polygon.
 *
 * The polygon is given as its corners, in order around it, in either
 * direction. It does not have to be convex. A point exactly on an edge may be
 * reported either way.
 *
 * @param point - The point to test.
 * @param polygon - The corners of the polygon, in order around it.
 * @returns Whether the point is inside the polygon. Always false for fewer than three corners.
 */
export function isPointInPolygon(point: Point, polygon: readonly Point[]): boolean {
  if (polygon.length < 3) {
    return false;
  }

  const [x, y] = point;
  let isInside: boolean = false;

  for (
    let index: number = 0, previous: number = polygon.length - 1;
    index < polygon.length;
    previous = index++
  ) {
    const [currentX, currentY] = polygon[index]!;
    const [previousX, previousY] = polygon[previous]!;

    const isEdgeBesideRay: boolean = currentY > y !== previousY > y;

    if (
      isEdgeBesideRay &&
      x < ((previousX - currentX) * (y - currentY)) / (previousY - currentY) + currentX
    ) {
      isInside = !isInside;
    }
  }

  return isInside;
}
