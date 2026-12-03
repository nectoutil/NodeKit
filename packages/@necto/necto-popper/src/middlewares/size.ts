/**
 * Copyright (c) Corinvo, LLC. and affiliates.
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 *
 */

import { max, min } from '@necto/math';

import { getSide } from '../placement';
import { detectOverflow } from '../detect-overflow';
import { getFloatingViewportRect } from '../get-element-rects';
import { createMiddleware } from '../create-middleware';

import type { Middleware, OverflowData, BoundaryOptions } from '../types';

export interface SizeOptions extends BoundaryOptions {
  /**
   * Function to apply size styles to the floating element.
   */
  apply?: (args: {
    availableWidth: number;
    availableHeight: number;
    elements: {
      reference: Element;
      floating: HTMLElement;
    };
  }) => void;
}

/**
 * Creates a size middleware that constrains the floating element dimensions.
 * @param options - Configuration options for size constraints.
 * @returns A middleware that computes available space.
 */
export function size(options: SizeOptions = {}): Middleware {
  const { apply, ...detectOverflowOptions } = options;

  return createMiddleware('size', (state) => {
    const { rects, elements, placement } = state;

    const side = getSide(placement);
    const isVertical: boolean = side === 'top' || side === 'bottom';

    const overflow: OverflowData = detectOverflow(
      getFloatingViewportRect(state),
      detectOverflowOptions
    );

    const availableHeight: number = isVertical
      ? rects.floating.height - overflow[side]
      : rects.floating.height - overflow.top - overflow.bottom;

    const availableWidth: number = isVertical
      ? rects.floating.width - overflow.left - overflow.right
      : rects.floating.width - overflow[side];

    apply?.({
      availableWidth: max(0, availableWidth),
      availableHeight: max(0, availableHeight),
      elements
    });

    return {
      data: {
        availableWidth,
        availableHeight
      }
    };
  });
}
