/**
 * Copyright (c) Corinvo, LLC. and affiliates.
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 *
 */

import { min } from '@necto/math';

import { detectOverflow } from '../detect-overflow';
import { createMiddleware } from '../create-middleware';
import { getFloatingViewportRect } from '../get-element-rects';

import type { Middleware, BoundaryOptions, OverflowData } from '../types';

export interface ShiftOptions extends BoundaryOptions {
  /**
   * Maximum distance to shift in pixels.
   */
  maxShift?: number;

  /**
   * Which axes to shift on.
   * @default 'both'
   */
  axis?: 'x' | 'y' | 'both';
}

/**
 * Creates a shift middleware that keeps the floating element within the viewport.
 * @param options - Configuration options for shift behavior.
 * @returns A middleware that shifts position to prevent overflow.
 */
export function shift(options: ShiftOptions = {}): Middleware {
  return createMiddleware('shift', (state) => {
    const { x, y } = state;
    const { maxShift, axis = 'both' } = options;

    const overflow: OverflowData = detectOverflow(getFloatingViewportRect(state), {
      boundary: options.boundary,
      padding: options.padding
    });

    let newX: number = x;
    let newY: number = y;

    if (axis === 'x' || axis === 'both') {
      if (overflow.left > 0) {
        newX += min(overflow.left, maxShift ?? overflow.left);
      } else if (overflow.right > 0) {
        newX -= min(overflow.right, maxShift ?? overflow.right);
      }
    }

    if (axis === 'y' || axis === 'both') {
      if (overflow.top > 0) {
        newY += min(overflow.top, maxShift ?? overflow.top);
      } else if (overflow.bottom > 0) {
        newY -= min(overflow.bottom, maxShift ?? overflow.bottom);
      }
    }

    if (newX !== x || newY !== y) {
      return {
        x: newX,
        y: newY,
        data: {
          shifted: {
            x: newX - x,
            y: newY - y
          }
        }
      };
    }

    return {};
  });
}
