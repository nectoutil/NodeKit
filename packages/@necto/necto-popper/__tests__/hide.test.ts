/*
 * Copyright (c) Corinvo, LLC. and affiliates.
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 */

import { afterEach, describe, it, expect, vi } from 'vitest';
import { hide } from '../src/middlewares/hide';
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

/** A real reference element, since referenceHidden measures it in the page. */
function referenceAt(left: number, top: number): HTMLElement {
  const element = document.createElement('div');

  element.style.cssText = `position: fixed; left: ${left}px; top: ${top}px; width: 80px; height: 30px;`;
  document.body.appendChild(element);

  return element;
}

function withReference(reference: HTMLElement): MiddlewareState {
  return makeState({ elements: { reference, floating: document.createElement('div') } });
}

describe('hide middleware', () => {
  afterEach(() => {
    document.body.innerHTML = '';
  });

  it('should have name "hide"', () => {
    expect(hide().name).toBe('hide');
  });

  describe('referenceHidden (default)', () => {
    it('is false while the reference is inside the boundary', async () => {
      const result = await hide().fn(withReference(referenceAt(100, 100)));

      expect(result.data).toMatchObject({ referenceHidden: false });
    });

    it('is false while the reference is only partly outside', async () => {
      const result = await hide().fn(withReference(referenceAt(-40, 100)));

      expect(result.data).toMatchObject({ referenceHidden: false });
    });

    it.each([
      ['left', -200, 100],
      ['above', 100, -200],
      ['right', 900, 100],
      ['below', 100, 700]
    ])('is true when the reference is entirely %s of the boundary', async (_side, left, top) => {
      const result = await hide().fn(withReference(referenceAt(left, top)));

      expect(result.data).toMatchObject({ referenceHidden: true });
    });

    it('reports how far the reference overflows each side', async () => {
      const result = await hide().fn(withReference(referenceAt(-40, 100)));
      const offsets = (result.data as { referenceHiddenOffsets: Record<string, number> })
        .referenceHiddenOffsets;

      expect(offsets.left).toBe(40);
      expect(offsets.top).toBe(-100);
    });
  });

  describe('escaped', () => {
    const escaped = (x: number, y: number) => hide({ strategy: 'escaped' }).fn(makeState({ x, y }));

    it('is false while the floating element is inside the boundary', async () => {
      expect((await escaped(350, 300)).data).toMatchObject({ escaped: false });
    });

    it('is false while the floating element is only partly outside', async () => {
      expect((await escaped(-50, 300)).data).toMatchObject({ escaped: false });
      expect((await escaped(350, 580)).data).toMatchObject({ escaped: false });
    });

    it.each([
      ['left', -150, 300],
      ['above', 350, -80],
      ['right', 850, 300],
      ['below', 350, 650]
    ])('is true when the floating element is entirely %s of the boundary', async (_side, x, y) => {
      expect((await escaped(x, y)).data).toMatchObject({ escaped: true });
    });

    it('measures the computed position, not the unpositioned rect', async () => {
      // The size rect sits at the origin, inside the boundary; only x and y count.
      const result = await escaped(-150, 300);
      const offsets = (result.data as { escapedOffsets: Record<string, number> }).escapedOffsets;

      expect(offsets.left).toBe(150);
    });

    it('does not report referenceHidden', async () => {
      expect((await escaped(350, 300)).data).not.toHaveProperty('referenceHidden');
    });
  });
});
