/**
 * Copyright (c) Corinvo, LLC. and affiliates.
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 *
 */

import { max } from '@necto/math';

import { computeCoords } from '../compute-coords';
import { detectOverflow } from '../detect-overflow';
import { createMiddleware } from '../create-middleware';
import { ALL_SIDES, ALL_ALIGNMENTS } from '../constants';
import { getFloatingViewportRect } from '../get-element-rects';
import { getSide, getAlignment, getOppositeSide } from '../placement';

import type {
  Middleware,
  Placement,
  OverflowData,
  BoundaryOptions,
  Alignment,
  Side
} from '../types';

export interface AutoPlacementOptions extends BoundaryOptions {
  /**
   * Allowed placements to choose from.
   */
  allowedPlacements?: Placement[];

  /**
   * Whether to also auto-align.
   * @default true
   */
  autoAlignment?: boolean;
}

/**
 * Creates an auto-placement middleware that picks the best placement.
 * @param options - Configuration options.
 * @returns A middleware that automatically selects optimal placement.
 */
export function autoPlacement(options: AutoPlacementOptions = {}): Middleware {
  const { allowedPlacements, autoAlignment = true, ...detectOverflowOptions } = options;

  return createMiddleware('autoPlacement', (state) => {
    const { rects, placement } = state;

    if (state.middlewareData?.autoPlacement) {
      return {};
    }

    const placements: Placement[] =
      allowedPlacements ??
      (autoAlignment
        ? ALL_SIDES.flatMap((side) =>
            ALL_ALIGNMENTS.map((alignment) =>
              alignment ? (`${side}-${alignment}` as Placement) : side
            )
          )
        : ALL_SIDES);

    const alignment: Alignment | undefined = getAlignment(placement);
    const oppositeSide: Side = getOppositeSide(getSide(placement));
    const opposite: Placement = alignment ? `${oppositeSide}-${alignment}` : oppositeSide;

    const preference = (candidate: Placement): number =>
      candidate === placement ? 0 : candidate === opposite ? 1 : 2;

    const sorted = placements
      .map((candidate, index) => {
        const overflow: OverflowData = detectOverflow(
          getFloatingViewportRect({ ...state, ...computeCoords(candidate, rects) }),
          detectOverflowOptions
        );

        return {
          index,
          placement: candidate,
          overflow:
            max(0, overflow.top) +
            max(0, overflow.right) +
            max(0, overflow.bottom) +
            max(0, overflow.left)
        };
      })
      .sort(
        (a, b) =>
          a.overflow - b.overflow ||
          preference(a.placement) - preference(b.placement) ||
          a.index - b.index
      );

    const bestPlacement: Placement = sorted[0]?.placement ?? placement;

    const data = {
      overflows: sorted.map((entry) => entry.overflow),
      placements: sorted.map((entry) => entry.placement)
    };

    if (bestPlacement !== placement) {
      return {
        data,
        reset: true,
        placement: bestPlacement
      };
    }

    return {
      data
    };
  });
}
