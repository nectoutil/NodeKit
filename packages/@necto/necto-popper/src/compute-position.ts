/**
 * Copyright (c) Corinvo, LLC. and affiliates.
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 *
 */

import { isNode } from '@necto/dom';
import { assert } from '@necto/assert';

import { isPlacement } from './placement';
import { DEFAULT_OPTIONS } from './constants';
import { computeCoords } from './compute-coords';
import { getElementRects } from './get-element-rects';

import type {
  Placement,
  Middleware,
  Coordinates,
  ElementRects,
  MiddlewareResult,
  ComputePositionResult,
  ComputePositionOptions
} from './types';

/**
 * Computes the position of a floating element relative to a reference element.
 * @param reference - The reference element to position against.
 * @param floating - The floating element to be positioned.
 * @param options - Configuration options for placement, strategy, and middleware.
 * @returns A promise resolving to the computed position result.
 */
export async function computePosition(
  reference: Element,
  floating: HTMLElement,
  options: ComputePositionOptions = {}
): Promise<ComputePositionResult> {
  const {
    middleware = [],
    strategy = DEFAULT_OPTIONS.strategy,
    placement = DEFAULT_OPTIONS.placement
  } = options;

  assert(
    isNode(reference),
    __DEV__
      ? `[necto.popper] NT0501: computePosition requires a DOM element as the reference, received ${reference === null ? 'null' : typeof reference}.`
      : '[necto.popper] NT0501: https://necto.dev/errors/NT0501'
  );

  assert(
    isNode(floating),
    __DEV__
      ? `[necto.popper] NT0502: computePosition requires a DOM element as the floating element, received ${floating === null ? 'null' : typeof floating}.`
      : '[necto.popper] NT0502: https://necto.dev/errors/NT0502'
  );

  assert(
    isPlacement(placement),
    __DEV__
      ? `[necto.popper] NT0503: "${String(placement)}" is not a valid placement. Use a side (top, right, bottom, left), optionally followed by -start or -end.`
      : '[necto.popper] NT0503: https://necto.dev/errors/NT0503'
  );

  const rects: ElementRects = getElementRects(reference, floating, strategy);
  let { x, y } = computeCoords(placement, rects);

  const resetBy = new Set<string>();
  let currentPlacement: Placement = placement;
  const middlewareData: Record<string, unknown> = {};

  for (let index: number = 0; index < middleware.length; index++) {
    const mw: Middleware = middleware[index];
    const result: MiddlewareResult = await mw.fn({
      x,
      y,
      rects,
      strategy,
      middlewareData,
      placement: currentPlacement,
      elements: { reference, floating }
    });

    if (result.x !== undefined) {
      x = result.x;
    }

    if (result.y !== undefined) {
      y = result.y;
    }

    if (result.placement !== undefined) {
      currentPlacement = result.placement;
    }

    if (result.data) {
      middlewareData[mw.name] = result.data;
    }

    if (result.reset && !resetBy.has(mw.name)) {
      resetBy.add(mw.name);

      const newCoords: Coordinates = computeCoords(currentPlacement, rects);

      x = newCoords.x;
      y = newCoords.y;
      index = -1;
    }
  }

  return {
    x,
    y,
    strategy,
    middlewareData,
    placement: currentPlacement
  };
}
