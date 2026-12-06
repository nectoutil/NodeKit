/*
 * Copyright (c) Corinvo, LLC. and affiliates.
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 */

import { describe, expect, it } from 'vitest';

import { crossProduct } from '../src/geometry/crossProduct';

describe('crossProduct', () => {
  it('is positive for a counterclockwise turn', () => {
    expect(crossProduct([0, 0], [1, 0], [0, 1])).toBeGreaterThan(0);
  });

  it('is negative for a clockwise turn', () => {
    expect(crossProduct([0, 0], [0, 1], [1, 0])).toBeLessThan(0);
  });

  it('is zero for points in a line', () => {
    expect(crossProduct([0, 0], [1, 1], [2, 2])).toBe(0);
  });

  it('measures from the origin point, not from zero', () => {
    expect(crossProduct([3, 2], [4, 2], [3, 3])).toBe(1);
  });
});
