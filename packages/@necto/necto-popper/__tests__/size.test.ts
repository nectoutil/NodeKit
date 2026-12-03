/*
 * Copyright (c) Corinvo, LLC. and affiliates.
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 */

import { describe, it, expect, vi } from 'vitest';
import { size } from '../src/middlewares/size';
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

/** A 200 x 300 floating element placed at (x, y). */
function placed(placement: MiddlewareState['placement'], x: number, y: number): MiddlewareState {
  return makeState({
    x,
    y,
    placement,
    rects: {
      reference: { x: 360, y: 270, width: 80, height: 30 },
      floating: { x: 0, y: 0, width: 200, height: 300 }
    }
  });
}

type Available = { availableWidth: number; availableHeight: number };

describe('size middleware', () => {
  it('should have name "size"', () => {
    expect(size().name).toBe('size');
  });

  it('reports the room below for a bottom placement', async () => {
    // Placed at y = 400 in a 600px tall boundary: 200px of room.
    const result = await size().fn(placed('bottom', 300, 400));

    expect((result.data as Available).availableHeight).toBe(200);
  });

  it('reports the room above for a top placement', async () => {
    // Its bottom edge is at y = 250, so there is 250px between it and the top.
    const result = await size().fn(placed('top', 300, -50));

    expect((result.data as Available).availableHeight).toBe(250);
  });

  it('reports the room to the right for a right placement', async () => {
    const result = await size().fn(placed('right', 700, 100));

    expect((result.data as Available).availableWidth).toBe(100);
  });

  it('reports the room to the left for a left placement', async () => {
    // Its right edge is at x = 120.
    const result = await size().fn(placed('left', -80, 100));

    expect((result.data as Available).availableWidth).toBe(120);
  });

  it('reports the full boundary across the placement axis', async () => {
    const vertical = await size().fn(placed('bottom', 300, 400));
    const horizontal = await size().fn(placed('right', 700, 100));

    expect((vertical.data as Available).availableWidth).toBe(800);
    expect((horizontal.data as Available).availableHeight).toBe(600);
  });

  it('reports more room than the element needs when it fits', async () => {
    // 300px tall at y = 100: fits, with 500px available below y = 100.
    const result = await size().fn(placed('bottom', 300, 100));

    expect((result.data as Available).availableHeight).toBe(500);
  });

  it('takes padding off the available room', async () => {
    const result = await size({ padding: 10 }).fn(placed('bottom', 300, 400));

    expect(result.data).toEqual({ availableHeight: 190, availableWidth: 780 });
  });

  it('measures the computed position, not the unpositioned rect', async () => {
    const low = await size().fn(placed('bottom', 300, 500));
    const high = await size().fn(placed('bottom', 300, 100));

    expect((low.data as Available).availableHeight).toBe(100);
    expect((high.data as Available).availableHeight).toBe(500);
  });

  it('passes the available room and the elements to apply', async () => {
    const apply = vi.fn();
    const state = placed('bottom', 300, 400);

    await size({ apply }).fn(state);

    expect(apply).toHaveBeenCalledTimes(1);
    expect(apply).toHaveBeenCalledWith({
      availableWidth: 800,
      availableHeight: 200,
      elements: state.elements
    });
  });

  it('never passes negative room to apply', async () => {
    const apply = vi.fn();

    // Entirely below the boundary.
    await size({ apply }).fn(placed('bottom', 300, 900));

    expect(apply.mock.calls[0][0].availableHeight).toBe(0);
  });

  it('does not move the floating element', async () => {
    const result = await size().fn(placed('bottom', 300, 400));

    expect(result.x).toBeUndefined();
    expect(result.y).toBeUndefined();
    expect(result.placement).toBeUndefined();
  });
});
