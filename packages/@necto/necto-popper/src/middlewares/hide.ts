/**
 * Copyright (c) Corinvo, LLC. and affiliates.
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 *
 */

import { detectOverflow } from '../detect-overflow';
import { getFloatingViewportRect } from '../get-element-rects';
import { createMiddleware } from '../create-middleware';

import type { Rect, Middleware, BoundaryOptions, OverflowData } from '../types';

export interface HideOptions extends BoundaryOptions {
  /**
   * The strategy to use for hiding.
   * - 'referenceHidden': Hide when the reference is fully clipped.
   * - 'escaped': Hide when the floating element lies entirely outside the boundary.
   * @default 'referenceHidden'
   */
  strategy?: 'referenceHidden' | 'escaped';
}

/**
 * Creates a hide middleware that determines visibility state.
 * @param options - Configuration options.
 * @returns A middleware that computes hide data.
 */
export function hide(options: HideOptions = {}): Middleware {
  const { strategy = 'referenceHidden', ...detectOverflowOptions } = options;

  return createMiddleware('hide', (state) => {
    const { elements } = state;

    if (strategy === 'referenceHidden') {
      const referenceRect: DOMRect = elements.reference.getBoundingClientRect();
      const overflow: OverflowData = detectOverflow(
        {
          x: referenceRect.x,
          y: referenceRect.y,
          width: referenceRect.width,
          height: referenceRect.height
        },
        detectOverflowOptions
      );

      const referenceHidden: boolean =
        overflow.top >= referenceRect.height ||
        overflow.bottom >= referenceRect.height ||
        overflow.left >= referenceRect.width ||
        overflow.right >= referenceRect.width;

      return {
        data: {
          referenceHidden,
          referenceHiddenOffsets: overflow
        }
      };
    }

    const floatingRect: Rect = getFloatingViewportRect(state);
    const overflow: OverflowData = detectOverflow(floatingRect, detectOverflowOptions);

    return {
      data: {
        escapedOffsets: overflow,
        escaped:
          overflow.top >= floatingRect.height ||
          overflow.bottom >= floatingRect.height ||
          overflow.left >= floatingRect.width ||
          overflow.right >= floatingRect.width
      }
    };
  });
}
