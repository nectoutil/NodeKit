/*
 * Copyright (c) Corinvo, LLC. and affiliates.
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 */

import type { Padding, OverflowData } from './types';

/**
 * Resolves padding to all four sides.
 * @param padding - The padding value or object.
 * @returns Resolved padding for all sides.
 */
export function resolvePadding(padding: Padding = 0): Required<{
  top: number;
  right: number;
  bottom: number;
  left: number;
}> {
  if (typeof padding === 'number') {
    return {
      top: padding,
      right: padding,
      bottom: padding,
      left: padding
    };
  }

  return {
    top: padding.top ?? 0,
    right: padding.right ?? 0,
    bottom: padding.bottom ?? 0,
    left: padding.left ?? 0
  };
}

/**
 * Checks if there's any overflow on any side.
 * @param overflow - The overflow data to check.
 * @returns True if any side has overflow.
 */
export function hasAnyOverflow(overflow: OverflowData): boolean {
  return overflow.top > 0 || overflow.right > 0 || overflow.bottom > 0 || overflow.left > 0;
}
