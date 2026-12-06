/*
 * Copyright (c) Corinvo, LLC. and affiliates.
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 */

import fc from 'fast-check';
import { describe, expect, it } from 'vitest';

import { convexHull } from '../src/geometry/convexHull';
import { isPointInPolygon } from '../src/geometry/isPointInPolygon';

import type { Point } from '../src/types';

const key = ([x, y]: Point): string => `${x},${y}`;
const sortedKeys = (points: readonly Point[]): string[] => points.map(key).sort();

describe('convexHull', () => {
  it('returns the corners of a square, and leaves out a point inside it', () => {
    const hull = convexHull([
      [0, 0],
      [4, 0],
      [4, 4],
      [0, 4],
      [2, 2]
    ]);

    expect(sortedKeys(hull)).toEqual(['0,0', '0,4', '4,0', '4,4']);
  });

  it('leaves out points along an edge', () => {
    const hull = convexHull([
      [0, 0],
      [2, 0],
      [4, 0],
      [4, 4],
      [0, 4]
    ]);

    expect(sortedKeys(hull)).toEqual(['0,0', '0,4', '4,0', '4,4']);
  });

  it('starts from the leftmost point and goes around in order', () => {
    const hull = convexHull([
      [4, 4],
      [0, 0],
      [0, 4],
      [4, 0]
    ]);

    expect(hull[0]).toEqual([0, 0]);

    // Going around a square, every step changes exactly one coordinate.
    hull.forEach((point, index) => {
      const next = hull[(index + 1) % hull.length]!;

      expect(Number(point[0] !== next[0]) + Number(point[1] !== next[1])).toBe(1);
    });
  });

  it('wraps two rectangles of different widths in a six-cornered shape', () => {
    // A narrow box above a wide one, as a trigger above a panel.
    const hull = convexHull([
      [4, 0],
      [6, 0],
      [6, 2],
      [4, 2],
      [0, 5],
      [10, 5],
      [10, 9],
      [0, 9]
    ]);

    expect(sortedKeys(hull)).toEqual(['0,5', '0,9', '10,5', '10,9', '4,0', '6,0']);
  });

  it('drops duplicate points', () => {
    expect(
      convexHull([
        [0, 0],
        [0, 0],
        [3, 0],
        [3, 0],
        [0, 3]
      ])
    ).toHaveLength(3);
  });

  it('returns fewer than three distinct points as they are', () => {
    expect(convexHull([])).toEqual([]);
    expect(convexHull([[1, 2]])).toEqual([[1, 2]]);
    expect(
      convexHull([
        [3, 3],
        [1, 1],
        [1, 1]
      ])
    ).toEqual([
      [1, 1],
      [3, 3]
    ]);
  });

  it('returns the two ends of points that are all in a line', () => {
    expect(
      sortedKeys(
        convexHull([
          [0, 0],
          [1, 1],
          [2, 2],
          [3, 3]
        ])
      )
    ).toEqual(['0,0', '3,3']);
  });

  it('does not change the array it is given', () => {
    const points: Point[] = [
      [4, 4],
      [0, 0],
      [0, 4]
    ];

    convexHull(points);

    expect(points).toEqual([
      [4, 4],
      [0, 0],
      [0, 4]
    ]);
  });

  describe('for any set of points', () => {
    const point = fc.tuple(fc.integer({ min: -50, max: 50 }), fc.integer({ min: -50, max: 50 }));
    const points = fc.array(point, { minLength: 3, maxLength: 40 });

    it('only returns points it was given', () => {
      fc.assert(
        fc.property(points, (given) => {
          const known = new Set(given.map(key));

          return convexHull(given).every((corner) => known.has(key(corner)));
        })
      );
    });

    it('is the same whatever order the points come in', () => {
      fc.assert(
        fc.property(points, (given) => {
          expect(sortedKeys(convexHull([...given].reverse()))).toEqual(
            sortedKeys(convexHull(given))
          );
        })
      );
    });

    it('contains the middle of every pair of its points', () => {
      fc.assert(
        fc.property(points, (given) => {
          const hull = convexHull(given);

          fc.pre(hull.length >= 3);

          // The centre of the hull is strictly inside it, so nudging each
          // midpoint a little towards it keeps the test off the edges.
          const centre: Point = [
            hull.reduce((sum, [x]) => sum + x, 0) / hull.length,
            hull.reduce((sum, [, y]) => sum + y, 0) / hull.length
          ];

          for (const a of given) {
            for (const b of given) {
              const middle: Point = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
              const nudged: Point = [
                middle[0] + (centre[0] - middle[0]) * 0.01,
                middle[1] + (centre[1] - middle[1]) * 0.01
              ];

              expect(isPointInPolygon(nudged, hull)).toBe(true);
            }
          }
        }),
        { numRuns: 50 }
      );
    });
  });
});
