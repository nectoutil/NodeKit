/*
 * Copyright (c) Corinvo, LLC. and affiliates.
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 */

import { page } from 'vitest/browser';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import {
  flip,
  hide,
  size,
  arrow,
  shift,
  offset,
  autoUpdate,
  autoPlacement,
  detectOverflow,
  getElementRects,
  computePosition
} from '../src/index';

import type { Placement, Middleware } from '../src/index';

// These tests position real elements in the browser, with nothing mocked, and
// check where the floating element ends up on screen.

const VIEWPORT = { width: 1000, height: 700 } as const;
const REFERENCE = { width: 80, height: 30 } as const;
const FLOATING = { width: 120, height: 40 } as const;

function box(left: number, top: number, size: { width: number; height: number }): HTMLElement {
  const element = document.createElement('div');

  element.style.cssText = `position: absolute; left: ${left}px; top: ${top}px; width: ${size.width}px; height: ${size.height}px; margin: 0;`;
  document.body.appendChild(element);

  return element;
}

/** Positions the floating element and applies the result, as a caller would. */
async function place(
  reference: Element,
  floating: HTMLElement,
  placement: Placement,
  middleware: Middleware[] = []
) {
  const result = await computePosition(reference, floating, { placement, middleware });

  floating.style.left = `${result.x}px`;
  floating.style.top = `${result.y}px`;

  return result;
}

const rect = (element: Element): DOMRect => element.getBoundingClientRect();

describe('positioning real elements', () => {
  beforeEach(async () => {
    await page.viewport(VIEWPORT.width, VIEWPORT.height);
    document.body.style.cssText = 'margin: 0;';
  });

  afterEach(() => {
    document.body.innerHTML = '';
    document.body.style.cssText = '';
    window.scrollTo(0, 0);
  });

  describe('computePosition', () => {
    it.each([
      ['top', { left: 380, top: 260 }],
      ['bottom', { left: 380, top: 330 }],
      ['left', { left: 280, top: 295 }],
      ['right', { left: 480, top: 295 }],
      ['bottom-start', { left: 400, top: 330 }],
      ['bottom-end', { left: 360, top: 330 }],
      ['right-start', { left: 480, top: 300 }],
      ['right-end', { left: 480, top: 290 }]
    ] as const)('places the floating element on screen for "%s"', async (placement, expected) => {
      const reference = box(400, 300, REFERENCE);
      const floating = box(0, 0, FLOATING);

      await place(reference, floating, placement);

      expect(rect(floating).left).toBe(expected.left);
      expect(rect(floating).top).toBe(expected.top);
    });

    it('applies an offset away from the reference', async () => {
      const reference = box(400, 300, REFERENCE);
      const floating = box(0, 0, FLOATING);

      await place(reference, floating, 'bottom', [offset(12)]);

      expect(rect(floating).top - rect(reference).bottom).toBe(12);
    });

    it('positions correctly on a page that is scrolled', async () => {
      document.body.style.height = '6000px';

      const reference = box(400, 3300, REFERENCE);
      const floating = box(0, 0, FLOATING);

      window.scrollTo(0, 3000);
      await place(reference, floating, 'bottom', [offset(6), flip(), shift()]);

      // On screen the reference is at y = 300, with plenty of room below.
      expect(rect(reference).top).toBe(300);
      expect(rect(floating).top - rect(reference).bottom).toBe(6);
      expect(rect(floating).left).toBe(380);
    });

    it('positions correctly inside a positioned container', async () => {
      const container = box(150, 120, { width: 600, height: 400 });
      const reference = document.createElement('div');
      const floating = document.createElement('div');

      reference.style.cssText =
        'position: absolute; left: 200px; top: 100px; width: 80px; height: 30px;';
      floating.style.cssText = 'position: absolute; left: 0; top: 0; width: 120px; height: 40px;';
      container.append(reference, floating);

      await place(reference, floating, 'bottom');

      expect(rect(floating).top).toBe(rect(reference).bottom);
      expect(rect(floating).left + FLOATING.width / 2).toBe(
        rect(reference).left + REFERENCE.width / 2
      );
    });

    it('positions correctly inside a scrolled container', async () => {
      const container = box(100, 100, { width: 400, height: 300 });
      container.style.overflow = 'auto';

      const inner = document.createElement('div');
      inner.style.cssText = 'position: relative; height: 2000px;';

      const reference = document.createElement('div');
      const floating = document.createElement('div');

      reference.style.cssText =
        'position: absolute; left: 100px; top: 900px; width: 80px; height: 30px;';
      floating.style.cssText = 'position: absolute; left: 0; top: 0; width: 120px; height: 40px;';
      inner.append(reference, floating);
      container.appendChild(inner);

      container.scrollTop = 800;
      await place(reference, floating, 'bottom');

      expect(rect(floating).top).toBe(rect(reference).bottom);
    });
  });

  describe('flip', () => {
    it.each([
      ['top', 'bottom', { left: 400, top: 10 }],
      ['bottom', 'top', { left: 400, top: 660 }],
      ['left', 'right', { left: 10, top: 300 }],
      ['right', 'left', { left: 910, top: 300 }]
    ] as const)(
      'flips "%s" to "%s" at the edge of the viewport',
      async (placement, flipped, at) => {
        const reference = box(at.left, at.top, REFERENCE);
        const floating = box(0, 0, FLOATING);

        const result = await place(reference, floating, placement, [flip()]);

        expect(result.placement).toBe(flipped);
        expect(rect(floating).left).toBeGreaterThanOrEqual(0);
        expect(rect(floating).top).toBeGreaterThanOrEqual(0);
        expect(rect(floating).right).toBeLessThanOrEqual(VIEWPORT.width);
        expect(rect(floating).bottom).toBeLessThanOrEqual(VIEWPORT.height);
      }
    );

    it('does not flip when there is room', async () => {
      const reference = box(400, 300, REFERENCE);
      const floating = box(0, 0, FLOATING);

      expect((await place(reference, floating, 'top', [flip()])).placement).toBe('top');
    });

    it('keeps the offset after flipping', async () => {
      const reference = box(400, 10, REFERENCE);
      const floating = box(0, 0, FLOATING);

      const result = await place(reference, floating, 'top', [offset(12), flip()]);

      expect(result.placement).toBe('bottom');
      expect(rect(floating).top - rect(reference).bottom).toBe(12);
    });

    it('does not flip because of scroll position alone', async () => {
      document.body.style.height = '6000px';

      const reference = box(400, 3300, REFERENCE);
      const floating = box(0, 0, FLOATING);

      window.scrollTo(0, 3000);

      expect((await place(reference, floating, 'bottom', [flip()])).placement).toBe('bottom');
    });

    it('never leaves the floating element covering the reference', async () => {
      for (const [placement, at] of [
        ['top', { left: 400, top: 10 }],
        ['bottom', { left: 400, top: 660 }],
        ['left', { left: 10, top: 300 }],
        ['right', { left: 910, top: 300 }]
      ] as const) {
        const reference = box(at.left, at.top, REFERENCE);
        const floating = box(0, 0, FLOATING);

        await place(reference, floating, placement, [offset(6), flip(), shift()]);

        const a = rect(floating);
        const b = rect(reference);
        const overlaps =
          a.left < b.right && a.right > b.left && a.top < b.bottom && a.bottom > b.top;

        expect(overlaps, placement).toBe(false);

        reference.remove();
        floating.remove();
      }
    });
  });

  describe('shift', () => {
    it('keeps the floating element on screen at the left edge', async () => {
      const reference = box(5, 300, REFERENCE);
      const floating = box(0, 0, FLOATING);

      await place(reference, floating, 'bottom', [shift()]);

      expect(rect(floating).left).toBe(0);
      expect(rect(floating).top).toBe(rect(reference).bottom);
    });

    it('keeps the floating element on screen at the right edge', async () => {
      const reference = box(915, 300, REFERENCE);
      const floating = box(0, 0, FLOATING);

      await place(reference, floating, 'bottom', [shift()]);

      expect(rect(floating).right).toBe(VIEWPORT.width);
    });

    it('leaves a padding from the edge', async () => {
      const reference = box(5, 300, REFERENCE);
      const floating = box(0, 0, FLOATING);

      await place(reference, floating, 'bottom', [shift({ padding: 8 })]);

      expect(rect(floating).left).toBe(8);
    });

    it('does not shift because of scroll position alone', async () => {
      document.body.style.height = '6000px';

      const reference = box(400, 3300, REFERENCE);
      const floating = box(0, 0, FLOATING);

      window.scrollTo(0, 3000);
      await place(reference, floating, 'bottom', [shift()]);

      expect(rect(floating).top).toBe(rect(reference).bottom);
    });
  });

  describe('autoPlacement', () => {
    it.each([
      ['the bottom edge', { left: 400, top: 660 }, 'bottom', 'top'],
      ['the top edge', { left: 400, top: 10 }, 'top', 'bottom'],
      ['the left edge', { left: 10, top: 300 }, 'left', 'right'],
      ['the right edge', { left: 910, top: 300 }, 'right', 'left']
    ] as const)('picks a placement that fits at %s', async (_name, at, from, expected) => {
      const reference = box(at.left, at.top, REFERENCE);
      const floating = box(0, 0, FLOATING);

      const result = await place(reference, floating, from, [
        autoPlacement({ autoAlignment: false })
      ]);

      expect(result.placement).toBe(expected);
      expect(
        detectOverflow({
          x: rect(floating).left,
          y: rect(floating).top,
          width: FLOATING.width,
          height: FLOATING.height
        })
      ).toSatisfy((overflow: Record<string, number>) =>
        Object.values(overflow).every((value) => value <= 0)
      );
    });

    it('keeps the requested placement when it fits', async () => {
      const reference = box(400, 300, REFERENCE);
      const floating = box(0, 0, FLOATING);

      expect((await place(reference, floating, 'left', [autoPlacement()])).placement).toBe('left');
    });

    it('finds the one corner placement that fits', async () => {
      // Bottom-right corner: only above or to the left can fit.
      const reference = box(910, 660, REFERENCE);
      const floating = box(0, 0, FLOATING);

      const result = await place(reference, floating, 'bottom', [autoPlacement()]);

      expect(rect(floating).right).toBeLessThanOrEqual(VIEWPORT.width);
      expect(rect(floating).bottom).toBeLessThanOrEqual(VIEWPORT.height);
      expect(rect(floating).left).toBeGreaterThanOrEqual(0);
      expect(result.placement).toMatch(/^(top|left)/);
    });
  });

  describe('size', () => {
    it('reports the room between the reference and the bottom of the viewport', async () => {
      const reference = box(400, 300, REFERENCE);
      const floating = box(0, 0, { width: 120, height: 600 });
      const apply = vi.fn();

      await place(reference, floating, 'bottom', [size({ apply })]);

      // The reference ends at y = 330 in a 700px tall viewport.
      expect(apply.mock.calls[0][0].availableHeight).toBe(370);
      expect(apply.mock.calls[0][0].availableWidth).toBe(VIEWPORT.width);
    });

    it('reports the room above the reference for a top placement', async () => {
      const reference = box(400, 300, REFERENCE);
      const floating = box(0, 0, { width: 120, height: 600 });
      const apply = vi.fn();

      await place(reference, floating, 'top', [size({ apply })]);

      expect(apply.mock.calls[0][0].availableHeight).toBe(300);
    });

    it('reports the same room on a scrolled page', async () => {
      document.body.style.height = '6000px';

      const reference = box(400, 3300, REFERENCE);
      const floating = box(0, 0, { width: 120, height: 600 });
      const apply = vi.fn();

      window.scrollTo(0, 3000);
      await place(reference, floating, 'bottom', [size({ apply })]);

      expect(apply.mock.calls[0][0].availableHeight).toBe(370);
    });

    it('lets a caller cap the height so the element fits', async () => {
      const reference = box(400, 300, REFERENCE);
      const floating = box(0, 0, { width: 120, height: 600 });

      await place(reference, floating, 'bottom', [
        size({
          apply({ availableHeight, elements }) {
            elements.floating.style.maxHeight = `${availableHeight}px`;
            elements.floating.style.height = 'auto';
            elements.floating.style.minHeight = '0';
          }
        })
      ]);

      expect(rect(floating).bottom).toBeLessThanOrEqual(VIEWPORT.height);
    });
  });

  describe('hide', () => {
    it('reports a reference that has scrolled out of view', async () => {
      document.body.style.height = '6000px';

      const reference = box(400, 300, REFERENCE);
      const floating = box(0, 0, FLOATING);

      const visible = await place(reference, floating, 'bottom', [hide()]);
      expect(visible.middlewareData?.hide).toMatchObject({ referenceHidden: false });

      window.scrollTo(0, 2000);

      const hidden = await place(reference, floating, 'bottom', [hide()]);
      expect(hidden.middlewareData?.hide).toMatchObject({ referenceHidden: true });
    });

    it('reports a floating element that lies entirely outside the viewport', async () => {
      const reference = box(400, 900, REFERENCE);
      const floating = box(0, 0, FLOATING);

      const result = await place(reference, floating, 'bottom', [hide({ strategy: 'escaped' })]);

      expect(result.middlewareData?.hide).toMatchObject({ escaped: true });
    });

    it('does not report a floating element that is on screen', async () => {
      const reference = box(400, 300, REFERENCE);
      const floating = box(0, 0, FLOATING);

      const result = await place(reference, floating, 'bottom', [hide({ strategy: 'escaped' })]);

      expect(result.middlewareData?.hide).toMatchObject({ escaped: false });
    });
  });

  describe('arrow', () => {
    it('points at the centre of the reference', async () => {
      const reference = box(400, 300, REFERENCE);
      const floating = box(0, 0, FLOATING);
      const pointer = document.createElement('div');

      pointer.style.cssText = 'position: absolute; width: 10px; height: 5px;';
      floating.appendChild(pointer);

      const result = await place(reference, floating, 'bottom', [arrow({ element: pointer })]);
      const data = result.middlewareData?.arrow as { x: number };

      pointer.style.left = `${data.x}px`;

      expect(rect(pointer).left + 5).toBe(rect(reference).left + REFERENCE.width / 2);
    });

    it('still points at the reference after a shift', async () => {
      const reference = box(5, 300, REFERENCE);
      const floating = box(0, 0, FLOATING);
      const pointer = document.createElement('div');

      pointer.style.cssText = 'position: absolute; width: 10px; height: 5px;';
      floating.appendChild(pointer);

      const result = await place(reference, floating, 'bottom', [
        shift(),
        arrow({ element: pointer })
      ]);
      const data = result.middlewareData?.arrow as { x: number };

      pointer.style.left = `${data.x}px`;

      expect(rect(floating).left).toBe(0);
      expect(rect(pointer).left + 5).toBe(rect(reference).left + REFERENCE.width / 2);
    });
  });

  describe('getElementRects', () => {
    it('measures the reference in page coordinates and the floating size', () => {
      const reference = box(400, 300, REFERENCE);
      const floating = box(50, 60, FLOATING);

      expect(getElementRects(reference, floating)).toEqual({
        reference: { x: 400, y: 300, width: 80, height: 30 },
        floating: { x: 0, y: 0, width: 120, height: 40 }
      });
    });

    it('includes page scroll for the absolute strategy', () => {
      document.body.style.height = '6000px';

      const reference = box(400, 3300, REFERENCE);
      const floating = box(0, 0, FLOATING);

      window.scrollTo(0, 3000);

      expect(getElementRects(reference, floating).reference.y).toBe(3300);
    });

    it('measures against the viewport for the fixed strategy', () => {
      document.body.style.height = '6000px';

      const reference = box(400, 3300, REFERENCE);
      const floating = box(0, 0, FLOATING);

      floating.style.position = 'fixed';
      window.scrollTo(0, 3000);

      expect(getElementRects(reference, floating, 'fixed').reference.y).toBe(300);
    });
  });

  describe('autoUpdate', () => {
    it('runs the update once immediately', () => {
      const reference = box(400, 300, REFERENCE);
      const floating = box(0, 0, FLOATING);
      const update = vi.fn();

      const stop = autoUpdate(reference, floating, update);

      expect(update).toHaveBeenCalledTimes(1);

      stop();
    });

    it('updates when the page scrolls', async () => {
      document.body.style.height = '6000px';

      const reference = box(400, 300, REFERENCE);
      const floating = box(0, 0, FLOATING);
      const update = vi.fn();
      const stop = autoUpdate(reference, floating, update);

      update.mockClear();
      window.scrollTo(0, 200);

      await expect.poll(() => update.mock.calls.length).toBeGreaterThan(0);

      stop();
    });

    it('updates when the window resizes', async () => {
      const reference = box(400, 300, REFERENCE);
      const floating = box(0, 0, FLOATING);
      const update = vi.fn();
      const stop = autoUpdate(reference, floating, update);

      update.mockClear();
      await page.viewport(900, 650);

      await expect.poll(() => update.mock.calls.length).toBeGreaterThan(0);

      stop();
    });

    it('updates when the reference changes size', async () => {
      const reference = box(400, 300, REFERENCE);
      const floating = box(0, 0, FLOATING);
      const update = vi.fn();
      const stop = autoUpdate(reference, floating, update);

      await expect.poll(() => update.mock.calls.length).toBeGreaterThan(0);
      update.mockClear();
      reference.style.width = '200px';

      await expect.poll(() => update.mock.calls.length).toBeGreaterThan(0);

      stop();
    });

    it('updates when the reference moves without scrolling or resizing', async () => {
      const reference = box(400, 300, REFERENCE);
      const floating = box(0, 0, FLOATING);
      const update = vi.fn();
      const stop = autoUpdate(reference, floating, update);

      await new Promise((resolve) => setTimeout(resolve, 100));
      update.mockClear();
      reference.style.left = '550px';

      await expect.poll(() => update.mock.calls.length, { timeout: 3000 }).toBeGreaterThan(0);

      stop();
    });

    it('keeps the floating element attached as the reference moves', async () => {
      const reference = box(400, 300, REFERENCE);
      const floating = box(0, 0, FLOATING);

      const stop = autoUpdate(reference, floating, () => {
        void place(reference, floating, 'bottom');
      });

      await expect.poll(() => rect(floating).top).toBe(330);

      reference.style.left = '550px';
      reference.style.top = '420px';

      await expect.poll(() => rect(floating).top, { timeout: 3000 }).toBe(450);
      expect(rect(floating).left).toBe(530);

      stop();
    });

    it('stops updating after cleanup', async () => {
      document.body.style.height = '6000px';

      const reference = box(400, 300, REFERENCE);
      const floating = box(0, 0, FLOATING);
      const update = vi.fn();
      const stop = autoUpdate(reference, floating, update);

      await new Promise((resolve) => setTimeout(resolve, 100));
      stop();
      update.mockClear();

      window.scrollTo(0, 300);
      reference.style.left = '600px';
      await new Promise((resolve) => setTimeout(resolve, 400));

      expect(update).not.toHaveBeenCalled();
    });
  });
});
