/*
 * Copyright (c) Corinvo, LLC. and affiliates.
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 */

import { describe, it, expect, vi } from 'vitest';
import { computePosition } from '../src/compute-position';
import { createMiddleware } from '../src/create-middleware';

// Mock getElementRects to return controlled values
vi.mock('../src/get-element-rects', () => ({
  getElementRects: () => ({
    reference: { x: 200, y: 300, width: 100, height: 40 },
    floating: { x: 0, y: 0, width: 80, height: 30 }
  })
}));

describe('computePosition', () => {
  const reference = document.createElement('div');
  const floating = document.createElement('div');

  it('should return default bottom placement coords', async () => {
    const result = await computePosition(reference, floating);
    expect(result.placement).toBe('bottom');
    expect(result.strategy).toBe('absolute');
    // bottom center: x=200+50-40=210, y=300+40=340
    expect(result.x).toBe(210);
    expect(result.y).toBe(340);
  });

  it('should respect placement option', async () => {
    const result = await computePosition(reference, floating, {
      placement: 'top'
    });
    expect(result.placement).toBe('top');
    expect(result.y).toBe(270); // 300 - 30
  });

  it('should respect strategy option', async () => {
    const result = await computePosition(reference, floating, {
      strategy: 'fixed'
    });
    expect(result.strategy).toBe('fixed');
  });

  it('should apply middleware that modifies x/y', async () => {
    const nudge = createMiddleware('nudge', () => ({
      x: 999,
      y: 888
    }));

    const result = await computePosition(reference, floating, {
      middleware: [nudge]
    });
    expect(result.x).toBe(999);
    expect(result.y).toBe(888);
  });

  it('should apply middleware that changes placement', async () => {
    const forceTop = createMiddleware('forceTop', () => ({
      placement: 'top' as const
    }));

    const result = await computePosition(reference, floating, {
      placement: 'bottom',
      middleware: [forceTop]
    });
    expect(result.placement).toBe('top');
  });

  it('should recalculate coords on middleware reset', async () => {
    const flipToTop = createMiddleware('flipToTop', (state) => {
      if (state.placement === 'bottom') {
        return { placement: 'top' as const, reset: true };
      }
      return {};
    });

    const result = await computePosition(reference, floating, {
      placement: 'bottom',
      middleware: [flipToTop]
    });
    expect(result.placement).toBe('top');
    // After reset, coords should be recalculated for 'top'
    expect(result.y).toBe(270);
  });

  it('should re-run earlier middleware after a reset', async () => {
    const nudge = createMiddleware('nudge', (state) => ({
      y: state.placement === 'top' ? state.y - 10 : state.y + 10
    }));
    const flipToTop = createMiddleware('flipToTop', (state) => {
      if (state.placement === 'bottom') {
        return { placement: 'top' as const, reset: true };
      }
      return {};
    });

    const result = await computePosition(reference, floating, {
      placement: 'bottom',
      middleware: [nudge, flipToTop]
    });

    // The nudge is applied again for the new placement instead of being lost.
    expect(result.placement).toBe('top');
    expect(result.y).toBe(260);
  });

  it('should let a middleware reset only once', async () => {
    let calls = 0;
    const alwaysReset = createMiddleware('alwaysReset', () => {
      calls += 1;
      return { reset: true };
    });

    await computePosition(reference, floating, { middleware: [alwaysReset] });

    expect(calls).toBe(2);
  });

  it('should pass earlier middleware data to later middleware', async () => {
    let seen: unknown;
    const first = createMiddleware('first', () => ({ data: { a: 1 } }));
    const second = createMiddleware('second', (state) => {
      seen = state.middlewareData?.first;
      return {};
    });

    await computePosition(reference, floating, { middleware: [first, second] });

    expect(seen).toEqual({ a: 1 });
  });

  it('should accumulate middleware data', async () => {
    const mw1 = createMiddleware('first', () => ({
      data: { a: 1 }
    }));
    const mw2 = createMiddleware('second', () => ({
      data: { b: 2 }
    }));

    const result = await computePosition(reference, floating, {
      middleware: [mw1, mw2]
    });
    expect(result.middlewareData).toEqual({
      first: { a: 1 },
      second: { b: 2 }
    });
  });

  it('should run middleware sequentially', async () => {
    const order: string[] = [];
    const mw1 = createMiddleware('first', () => {
      order.push('first');
      return { x: 50 };
    });
    const mw2 = createMiddleware('second', (state) => {
      order.push('second');
      // Should see the x from mw1
      return { x: state.x + 10 };
    });

    const result = await computePosition(reference, floating, {
      middleware: [mw1, mw2]
    });
    expect(order).toEqual(['first', 'second']);
    expect(result.x).toBe(60);
  });

  it('should handle async middleware', async () => {
    const asyncMw = createMiddleware('async', async () => {
      return { x: 42, y: 24 };
    });

    const result = await computePosition(reference, floating, {
      middleware: [asyncMw]
    });
    expect(result.x).toBe(42);
    expect(result.y).toBe(24);
  });

  it('should handle empty middleware array', async () => {
    const result = await computePosition(reference, floating, {
      middleware: []
    });
    expect(result.x).toBe(210);
    expect(result.y).toBe(340);
  });

  it('NT0501: should throw when the reference is not a DOM element', async () => {
    await expect(computePosition(null as unknown as Element, floating)).rejects.toThrow(
      '[necto.popper] NT0501: computePosition requires a DOM element as the reference, received null.'
    );
  });

  it('NT0502: should throw when the floating element is not a DOM element', async () => {
    await expect(computePosition(reference, {} as unknown as HTMLElement)).rejects.toThrow(
      '[necto.popper] NT0502: computePosition requires a DOM element as the floating element, received object.'
    );
  });

  it('NT0503: should throw for an invalid placement', async () => {
    await expect(
      computePosition(reference, floating, { placement: 'middle' as unknown as 'top' })
    ).rejects.toThrow('[necto.popper] NT0503: "middle" is not a valid placement.');
  });

  it('NT0504: should throw when a middleware has no name', () => {
    expect(() => createMiddleware('', () => ({}))).toThrow(
      '[necto.popper] NT0504: createMiddleware requires a non-empty string name, received an empty string.'
    );
  });

  it('NT0505: should throw when a middleware has no function', () => {
    expect(() => createMiddleware('broken', undefined as unknown as () => object)).toThrow(
      '[necto.popper] NT0505: createMiddleware requires a function for "broken", received undefined.'
    );
  });
});
