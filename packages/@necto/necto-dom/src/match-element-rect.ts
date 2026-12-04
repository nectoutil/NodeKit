/*
 * Copyright (c) Corinvo, LLC. and affiliates.
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 */

import { toPx } from './css';
import { isNode } from './node';

import type { ElementRect } from './types/match-element-rect';

/**
 * Moves and sizes an absolutely or fixed positioned element to cover an
 * element or a box in viewport coordinates.
 *
 * Sets inline `top`, `left`, `width`, `height` and `margin`, but not
 * `position`. Leaves the element unchanged if the target has no size.
 *
 * @param element - The positioned element to move.
 * @param target - The element or box to cover.
 * @returns True if the element was moved.
 */
export function matchElementRect(element: HTMLElement, target: Element | ElementRect): boolean {
  const rect: ElementRect = isNode(target) ? target.getBoundingClientRect() : target;

  if (!(rect.width > 0) || !(rect.height > 0)) {
    return false;
  }

  Object.assign(element.style, {
    top: toPx(0),
    left: toPx(0),
    margin: toPx(0),
    width: toPx(rect.width),
    height: toPx(rect.height)
  });

  const origin: DOMRect = element.getBoundingClientRect();

  Object.assign(element.style, {
    top: toPx(rect.top - origin.top),
    left: toPx(rect.left - origin.left)
  });

  return true;
}
