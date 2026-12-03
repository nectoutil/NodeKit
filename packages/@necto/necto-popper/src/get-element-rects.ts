/**
 * Copyright (c) Corinvo, LLC. and affiliates.
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 *
 */

import { assert } from '@necto/assert';
import { isNode, getOwnerWindow, getOffsetParent, getOwnerDocument } from '@necto/dom';

import type { Rect, Strategy, Coordinates, ElementRects, MiddlewareState } from './types';

/**
 * Converts the position a middleware is working with into a viewport-relative
 * rect for the floating element, which is the space boundaries are measured in.
 *
 * @param state - The middleware state (computed x/y, rects, elements, strategy).
 * @returns The floating element's rect in viewport coordinates.
 */
export function getFloatingViewportRect(
  state: Pick<MiddlewareState, 'x' | 'y' | 'rects' | 'elements' | 'strategy'>
): Rect {
  const { floating } = state.elements;
  const offset: Coordinates = getOffsetFromViewport(
    floating,
    getOffsetParent(floating),
    state.strategy
  );

  return {
    x: state.x - offset.x,
    y: state.y - offset.y,
    width: state.rects.floating.width,
    height: state.rects.floating.height
  };
}

/**
 * Measures the reference and floating elements for positioning.
 * The reference rect is relative to the floating element's offset parent;
 * the floating rect contains its measured size with x and y initialized to zero.
 *
 * @param reference - The element to position relative to.
 * @param floating - The element being positioned.
 * @param strategy - The CSS positioning strategy, defaulting to 'absolute'.
 * @returns The reference and floating element rects.
 */
export function getElementRects(
  reference: Element,
  floating: HTMLElement,
  strategy: Strategy = 'absolute'
): ElementRects {
  const offsetParent: Element = getOffsetParent(floating);

  return {
    reference: getRectRelativeToOffsetParent(reference, offsetParent, strategy),
    floating: {
      x: 0,
      y: 0,
      width: floating.getBoundingClientRect().width,
      height: floating.getBoundingClientRect().height
    }
  };
}

function getOffsetFromViewport(
  element: Element,
  offsetParent: Element,
  strategy: Strategy
): Coordinates {
  let scrollLeft: number = 0;
  let scrollTop: number = 0;
  let offsetX: number = 0;
  let offsetY: number = 0;

  const ownerDocument: Document = getOwnerDocument(element);
  const isHTMLElement: boolean = offsetParent instanceof getOwnerWindow(element).HTMLElement;

  const isOffsetParentAnElement: boolean =
    isHTMLElement && offsetParent !== ownerDocument.documentElement;

  if (isOffsetParentAnElement || strategy !== 'fixed') {
    if (isHTMLElement && offsetParent !== ownerDocument.body) {
      scrollLeft = offsetParent.scrollLeft;
      scrollTop = offsetParent.scrollTop;
    } else {
      scrollLeft = ownerDocument.documentElement.scrollLeft;
      scrollTop = ownerDocument.documentElement.scrollTop;
    }

    if (isOffsetParentAnElement) {
      const offsetParentRect: DOMRect = offsetParent.getBoundingClientRect();

      offsetX = offsetParentRect.x + (offsetParent as HTMLElement).clientLeft;
      offsetY = offsetParentRect.y + (offsetParent as HTMLElement).clientTop;
    }
  }

  return {
    x: scrollLeft - offsetX,
    y: scrollTop - offsetY
  };
}

function getRectRelativeToOffsetParent(
  element: Element,
  offsetParent: Element,
  strategy: Strategy
): Rect {
  assert(
    isNode(element),
    __DEV__
      ? `[necto.popper] NT0501: getElementRects requires a DOM element as the reference, received ${element === null ? 'null' : typeof element}.`
      : '[necto.popper] NT0501: https://necto.dev/errors/NT0501'
  );

  const elementRect: DOMRect = element.getBoundingClientRect();
  const offset: Coordinates = getOffsetFromViewport(element, offsetParent, strategy);

  return {
    x: elementRect.x + offset.x,
    y: elementRect.y + offset.y,
    width: elementRect.width,
    height: elementRect.height
  };
}
