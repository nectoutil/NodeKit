/*
 * Copyright (c) Corinvo, LLC. and affiliates.
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 */

import { describe, it, expect, vi } from 'vitest';
import { autoPlacement } from '../src/middlewares/autoPlacement';
import type { MiddlewareState } from '../src/types';

// The boundary is fixed at (0, 0) - (800, 600) so results do not depend on the window.
vi.mock('@necto/dom', async (importOriginal) => ({
  ...(await importOriginal<typeof import('@necto/dom')>()),
  getContainmentRect: () => ({
    top: 0,
    right: 800,
    bottom: 600,
    left: 0
  })
}));

function makeState(overrides: Partial<MiddlewareState> = {}): MiddlewareState {
  return {
    x: 350,
    y: 300,
    placement: 'bottom',
    strategy: 'absolute',
    rects: {
      reference: { x: 360, y: 270, width: 80, height: 30 },
      floating: { x: 0, y: 0, width: 100, height: 50 }
    },
    elements: {
      reference: document.createElement('div'),
      floating: document.createElement('div')
    },
    ...overrides
  };
}

/** A 100 x 50 floating element next to an 80 x 30 reference at the given spot. */
function near(x: number, y: number, placement: MiddlewareState['placement']): MiddlewareState {
  return makeState({
    placement,
    rects: {
      reference: { x, y, width: 80, height: 30 },
      floating: { x: 0, y: 0, width: 100, height: 50 }
    }
  });
}

describe('autoPlacement middleware', () => {
  it('should have name "autoPlacement"', () => {
    expect(autoPlacement().name).toBe('autoPlacement');
  });

  it('keeps the current placement when it fits', async () => {
    const result = await autoPlacement().fn(near(360, 270, 'bottom'));

    expect(result.placement).toBeUndefined();
    expect(result.reset).toBeUndefined();
  });

  it('moves above when there is no room below', async () => {
    const result = await autoPlacement({ autoAlignment: false }).fn(near(360, 560, 'bottom'));

    expect(result.placement).toBe('top');
    expect(result.reset).toBe(true);
  });

  it('moves below when there is no room above', async () => {
    const result = await autoPlacement({ autoAlignment: false }).fn(near(360, 10, 'top'));

    expect(result.placement).toBe('bottom');
  });

  it('moves right when there is no room on the left', async () => {
    const result = await autoPlacement({ allowedPlacements: ['left', 'right'] }).fn(
      near(10, 270, 'left')
    );

    expect(result.placement).toBe('right');
  });

  it('moves left when there is no room on the right', async () => {
    const result = await autoPlacement({ allowedPlacements: ['left', 'right'] }).fn(
      near(710, 270, 'right')
    );

    expect(result.placement).toBe('left');
  });

  it('measures each candidate where it would be placed, not at the origin', async () => {
    // In the bottom-right corner only "top" and "left" based placements fit.
    const result = await autoPlacement({ autoAlignment: false }).fn(near(710, 560, 'bottom'));

    expect(['top', 'left']).toContain(result.placement);

    const data = result.data as { placements: string[]; overflows: number[] };

    expect(data.overflows[0]).toBeLessThan(data.overflows[data.overflows.length - 1]);
  });

  it('only chooses from allowedPlacements', async () => {
    const result = await autoPlacement({ allowedPlacements: ['bottom', 'right'] }).fn(
      near(360, 560, 'bottom')
    );

    expect(result.placement).toBe('right');
  });

  it('uses an aligned placement when it is the only one that fits', async () => {
    // Against the left edge, the centred "bottom" spills over; "bottom-start" does not.
    const result = await autoPlacement({
      allowedPlacements: ['bottom', 'bottom-start']
    }).fn(near(0, 270, 'bottom'));

    expect(result.placement).toBe('bottom-start');
  });

  it('does not consider aligned placements when autoAlignment is false', async () => {
    const result = await autoPlacement({ autoAlignment: false }).fn(near(360, 560, 'bottom'));
    const data = result.data as { placements: string[] };

    expect(data.placements.every((placement) => !placement.includes('-'))).toBe(true);
    expect(data.placements).toHaveLength(4);
  });

  it('reports every candidate, best first', async () => {
    const result = await autoPlacement().fn(near(360, 560, 'bottom'));
    const data = result.data as { placements: string[]; overflows: number[] };

    expect(data.placements).toHaveLength(12);
    expect(data.overflows).toEqual([...data.overflows].sort((a, b) => a - b));
    expect(data.overflows[0]).toBe(0);
  });

  it('respects padding', async () => {
    // 40px of room below the reference: enough for the 50px element only without padding...
    // so with the boundary shrunk by 100px, "bottom" no longer fits and "top" does.
    const state = near(360, 300, 'bottom');

    expect((await autoPlacement({ autoAlignment: false }).fn(state)).placement).toBeUndefined();
    expect(
      (await autoPlacement({ autoAlignment: false, padding: { bottom: 250 } }).fn(state)).placement
    ).toBe('top');
  });

  it('does not choose again once it has run', async () => {
    const result = await autoPlacement().fn({
      ...near(360, 560, 'bottom'),
      middlewareData: { autoPlacement: { placements: ['top'], overflows: [0] } }
    });

    expect(result).toEqual({});
  });
});
