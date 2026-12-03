/*
 * Copyright (c) Corinvo, LLC. and affiliates.
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 */

import { describe, it, expect, vi } from 'vitest';
import { flip } from '../src/middlewares/flip';
import type { MiddlewareState } from '../src/types';

// Mock @necto/dom to control boundary detection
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
    x: 100,
    y: 200,
    placement: 'bottom',
    strategy: 'absolute',
    rects: {
      reference: { x: 100, y: 150, width: 80, height: 40 },
      floating: { x: 0, y: 0, width: 80, height: 30 }
    },
    elements: {
      reference: document.createElement('div'),
      floating: document.createElement('div')
    },
    ...overrides
  };
}

describe('flip middleware', () => {
  it('should have name "flip"', () => {
    const mw = flip();
    expect(mw.name).toBe('flip');
  });

  it('should not flip when there is no overflow', async () => {
    const mw = flip();
    // Floating is well within viewport (0,0,800,600)
    const result = await mw.fn(makeState());
    expect(result.placement).toBeUndefined();
    expect(result.reset).toBeUndefined();
  });

  // The boundary is mocked to (0, 0) - (800, 600). `x`/`y` are where the
  // floating element would be placed; `rects.floating` only carries its size.

  it('should flip bottom to top when overflowing bottom', async () => {
    const mw = flip();
    const result = await mw.fn(makeState({ placement: 'bottom', x: 100, y: 590 }));

    expect(result.placement).toBe('top');
    expect(result.reset).toBe(true);
  });

  it('should flip top to bottom when overflowing top', async () => {
    const mw = flip();
    const result = await mw.fn(makeState({ placement: 'top', x: 100, y: -20 }));

    expect(result.placement).toBe('bottom');
    expect(result.reset).toBe(true);
  });

  it('should flip left to right when overflowing left', async () => {
    const mw = flip();
    const result = await mw.fn(makeState({ placement: 'left', x: -10, y: 200 }));

    expect(result.placement).toBe('right');
    expect(result.reset).toBe(true);
  });

  it('should flip right to left when overflowing right', async () => {
    const mw = flip();
    const result = await mw.fn(makeState({ placement: 'right', x: 750, y: 200 }));

    expect(result.placement).toBe('left');
    expect(result.reset).toBe(true);
  });

  it('should not flip when only the cross axis overflows', async () => {
    const mw = flip();
    // Placed below, but hanging off the left edge: that is a job for shift.
    const result = await mw.fn(makeState({ placement: 'bottom', x: -40, y: 200 }));

    expect(result.placement).toBeUndefined();
    expect(result.reset).toBeUndefined();
  });

  it('should ignore the unpositioned floating rect', async () => {
    const mw = flip();
    // The size rect sits at the origin; only the computed position matters.
    const result = await mw.fn(
      makeState({
        placement: 'top',
        x: 100,
        y: 300,
        rects: {
          reference: { x: 100, y: 340, width: 80, height: 40 },
          floating: { x: 0, y: -500, width: 80, height: 30 }
        }
      })
    );

    expect(result.placement).toBeUndefined();
  });

  it('should preserve alignment when flipping', async () => {
    const mw = flip();
    const result = await mw.fn(makeState({ placement: 'bottom-start', x: 100, y: 590 }));

    expect(result.placement).toBe('top-start');
  });

  it('should store flip data', async () => {
    const mw = flip();
    const result = await mw.fn(makeState({ placement: 'bottom', x: 100, y: 590 }));

    expect(result.data).toEqual({ flipped: true, originalPlacement: 'bottom' });
  });

  it('should not flip back once it has flipped', async () => {
    const mw = flip();
    // Second pass after a reset: the flipped placement overflows too.
    const result = await mw.fn(
      makeState({
        placement: 'top',
        x: 100,
        y: -20,
        middlewareData: { flip: { flipped: true, originalPlacement: 'bottom' } }
      })
    );

    expect(result.placement).toBeUndefined();
    expect(result.reset).toBeUndefined();
  });
});
