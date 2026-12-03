/*
 * Copyright (c) Corinvo, LLC. and affiliates.
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 */

import { describe, it, expect, vi } from 'vitest';
import { detectOverflow, hasOverflow } from '../src/detect-overflow';

// The boundary is fixed at (0, 0) - (800, 600) so results do not depend on the window.
vi.mock('@necto/dom', async (importOriginal) => ({
  ...(await importOriginal<typeof import('@necto/dom')>()),
  getContainmentRect: () => ({
    top: 0,
    right: 800,
    bottom: 600,
    left: 0
  })
}));

describe('detectOverflow', () => {
  it('returns negative values on every side for a rect inside the boundary', () => {
    expect(detectOverflow({ x: 100, y: 50, width: 200, height: 100 })).toEqual({
      top: -50,
      left: -100,
      right: -500,
      bottom: -450
    });
  });

  it('returns zero for a rect that touches the boundary exactly', () => {
    expect(detectOverflow({ x: 0, y: 0, width: 800, height: 600 })).toEqual({
      top: 0,
      left: 0,
      right: 0,
      bottom: 0
    });
  });

  it.each([
    ['top', { x: 100, y: -30, width: 100, height: 100 }, 30],
    ['left', { x: -20, y: 100, width: 100, height: 100 }, 20],
    ['right', { x: 750, y: 100, width: 100, height: 100 }, 50],
    ['bottom', { x: 100, y: 550, width: 100, height: 100 }, 50]
  ] as const)('returns a positive value for overflow on the %s', (side, rect, expected) => {
    expect(detectOverflow(rect)[side]).toBe(expected);
  });

  it('shrinks the boundary by a single padding value on every side', () => {
    expect(detectOverflow({ x: 0, y: 0, width: 800, height: 600 }, { padding: 10 })).toEqual({
      top: 10,
      left: 10,
      right: 10,
      bottom: 10
    });
  });

  it('shrinks the boundary by per-side padding', () => {
    const overflow = detectOverflow(
      { x: 0, y: 0, width: 800, height: 600 },
      { padding: { top: 5, right: 15 } }
    );

    expect(overflow).toEqual({ top: 5, left: 0, right: 15, bottom: 0 });
  });
});

describe('hasOverflow', () => {
  it('is false for a rect inside the boundary', () => {
    expect(hasOverflow({ x: 100, y: 100, width: 100, height: 100 })).toBe(false);
  });

  it('is false for a rect that touches the boundary exactly', () => {
    expect(hasOverflow({ x: 0, y: 0, width: 800, height: 600 })).toBe(false);
  });

  it('is true when any side overflows', () => {
    expect(hasOverflow({ x: -1, y: 100, width: 100, height: 100 })).toBe(true);
    expect(hasOverflow({ x: 100, y: 550, width: 100, height: 100 })).toBe(true);
  });

  it('is true when padding pushes a fitting rect over', () => {
    expect(hasOverflow({ x: 0, y: 0, width: 800, height: 600 }, { padding: 1 })).toBe(true);
  });
});
