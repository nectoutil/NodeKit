/*
 * Copyright (c) Corinvo, LLC. and affiliates.
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 */

import { describe, expect, it } from 'vitest';

import { isPointInPolygon } from '../src/geometry/isPointInPolygon';

import type { Point } from '../src/types';

const SQUARE: Point[] = [
  [0, 0],
  [10, 0],
  [10, 10],
  [0, 10]
];

// An L: a square with its top-right quarter cut away.
const L_SHAPE: Point[] = [
  [0, 0],
  [5, 0],
  [5, 5],
  [10, 5],
  [10, 10],
  [0, 10]
];

describe('isPointInPolygon', () => {
  it.each([
    [[5, 5], true],
    [[1, 9], true],
    [[9.99, 0.01], true],
    [[-1, 5], false],
    [[11, 5], false],
    [[5, -1], false],
    [[5, 11], false],
    [[100, 100], false]
  ] as Array<[Point, boolean]>)('square: %j is inside: %s', (point, expected) => {
    expect(isPointInPolygon(point, SQUARE)).toBe(expected);
  });

  it('gives the same answer whichever way round the corners are listed', () => {
    const reversed = [...SQUARE].reverse();

    expect(isPointInPolygon([5, 5], reversed)).toBe(true);
    expect(isPointInPolygon([15, 5], reversed)).toBe(false);
  });

  it('works for a shape that is not convex', () => {
    expect(isPointInPolygon([2, 2], L_SHAPE)).toBe(true);
    expect(isPointInPolygon([8, 8], L_SHAPE)).toBe(true);
    expect(isPointInPolygon([2, 8], L_SHAPE)).toBe(true);

    // In the part that was cut away.
    expect(isPointInPolygon([8, 2], L_SHAPE)).toBe(false);
  });

  it('works for a triangle', () => {
    const triangle: Point[] = [
      [0, 0],
      [10, 0],
      [5, 10]
    ];

    expect(isPointInPolygon([5, 3], triangle)).toBe(true);
    expect(isPointInPolygon([1, 8], triangle)).toBe(false);
    expect(isPointInPolygon([9, 8], triangle)).toBe(false);
  });

  it('is false when there are fewer than three corners', () => {
    expect(isPointInPolygon([0, 0], [])).toBe(false);
    expect(isPointInPolygon([0, 0], [[0, 0]])).toBe(false);
    expect(
      isPointInPolygon(
        [1, 1],
        [
          [0, 0],
          [2, 2]
        ]
      )
    ).toBe(false);
  });

  it('works with negative and fractional coordinates', () => {
    const shape: Point[] = [
      [-2.5, -2.5],
      [2.5, -2.5],
      [2.5, 2.5],
      [-2.5, 2.5]
    ];

    expect(isPointInPolygon([0, 0], shape)).toBe(true);
    expect(isPointInPolygon([-2.4, 2.4], shape)).toBe(true);
    expect(isPointInPolygon([-2.6, 0], shape)).toBe(false);
  });
});
