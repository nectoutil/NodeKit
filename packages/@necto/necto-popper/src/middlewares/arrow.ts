/**
 * Copyright (c) Corinvo, LLC. and affiliates.
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 *
 */

import { clamp } from '@necto/math';

import { getSide } from '../placement';
import { createMiddleware } from '../create-middleware';

import type { Middleware } from '../types';

export interface ArrowOptions {
  /**
   * The arrow element to position.
   */
  element: HTMLElement | null;

  /**
   * Padding from the edges of the floating element.
   * @default 0
   */
  padding?: number;
}

/**
 * Creates an arrow middleware that positions an arrow element.
 * @param options - The arrow element and padding options.
 * @returns A middleware that computes arrow positioning data.
 */
export function arrow(options: ArrowOptions): Middleware {
  const { element, padding = 0 } = options;

  return createMiddleware('arrow', (state) => {
    if (!element) {
      return {};
    }

    const { placement, rects } = state;
    const side = getSide(placement);
    const isVertical: boolean = side === 'top' || side === 'bottom';
    const axis = isVertical ? 'x' : 'y';
    const size = isVertical ? 'width' : 'height';

    const arrowLength: number = element.offsetWidth;
    const referenceCenter: number = rects.reference[axis] + rects.reference[size] / 2;
    const center: number = referenceCenter - state[axis] - arrowLength / 2;
    const arrowOffset: number = clamp(
      center,
      padding,
      rects.floating[size] - arrowLength - padding
    );

    return {
      data: {
        x: isVertical ? arrowOffset : undefined,
        y: isVertical ? undefined : arrowOffset
      }
    };
  });
}
