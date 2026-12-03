/**
 * Copyright (c) Corinvo, LLC. and affiliates.
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 *
 */

import { detectOverflow } from '../detect-overflow';
import { createMiddleware } from '../create-middleware';
import { getFloatingViewportRect } from '../get-element-rects';
import { getSide, getAlignment, getOppositeSide } from '../placement';

import type {
  Middleware,
  Placement,
  BoundaryOptions,
  OverflowData,
  Alignment,
  Side
} from '../types';

export interface FlipOptions extends BoundaryOptions {
  /**
   * Fallback placements to try if the main placement doesn't fit.
   */
  fallbackPlacements?: Placement[];
}

/**
 * Creates a flip middleware that changes placement when overflowing.
 * @param options - Configuration options for flip behavior.
 * @returns A middleware that flips placement when there's insufficient space.
 */
export function flip(options: FlipOptions = {}): Middleware {
  return createMiddleware('flip', (state) => {
    const { placement } = state;

    if (state.middlewareData?.flip) {
      return {};
    }

    const overflow: OverflowData = detectOverflow(getFloatingViewportRect(state), options);

    const side = getSide(placement);
    const alignment: Alignment | undefined = getAlignment(placement);

    let shouldFlip: boolean = false;

    switch (side) {
      case 'top':
        shouldFlip = overflow.top > 0;
        break;

      case 'bottom':
        shouldFlip = overflow.bottom > 0;
        break;

      case 'left':
        shouldFlip = overflow.left > 0;
        break;

      case 'right':
        shouldFlip = overflow.right > 0;
        break;
    }

    if (!shouldFlip) {
      return {};
    }

    const oppositeSide: Side = getOppositeSide(side);
    const oppositePlacement: Placement = alignment ? `${oppositeSide}-${alignment}` : oppositeSide;

    return {
      placement: oppositePlacement,
      reset: true,
      data: {
        flipped: true,
        originalPlacement: placement
      }
    };
  });
}
