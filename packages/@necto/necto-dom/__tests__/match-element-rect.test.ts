/*
 * Copyright (c) Corinvo, LLC. and affiliates.
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 */

import { afterEach, describe, expect, it, vi } from 'vitest';
import { matchElementRect } from '../src/match-element-rect';

// jsdom does no layout, so each element is given the box a browser would
// report. The moved element reports the origin of the ancestor it is
// positioned against plus its own inline `top` and `left`, as a browser would.
function box(left: number, top: number, width: number, height: number): DOMRect {
  return { left, top, width, height, right: left + width, bottom: top + height } as DOMRect;
}

function makeTarget(left: number, top: number, width: number, height: number): HTMLElement {
  const element = document.createElement('div');

  element.getBoundingClientRect = (): DOMRect => box(left, top, width, height);
  document.body.appendChild(element);

  return element;
}

function makePositioned(origin: { left: number; top: number }): HTMLElement {
  const element = document.createElement('span');

  element.style.position = 'absolute';
  element.getBoundingClientRect = (): DOMRect =>
    box(
      origin.left + (parseFloat(element.style.left) || 0),
      origin.top + (parseFloat(element.style.top) || 0),
      parseFloat(element.style.width) || 1,
      parseFloat(element.style.height) || 1
    );
  document.body.appendChild(element);

  return element;
}

function expectOver(element: HTMLElement, target: HTMLElement): void {
  const actual = element.getBoundingClientRect();
  const wanted = target.getBoundingClientRect();

  expect(actual.left).toBeCloseTo(wanted.left);
  expect(actual.top).toBeCloseTo(wanted.top);
  expect(actual.width).toBeCloseTo(wanted.width);
  expect(actual.height).toBeCloseTo(wanted.height);
}

describe('matchElementRect', () => {
  afterEach(() => {
    document.body.innerHTML = '';
  });

  it('moves and sizes the element over the target', () => {
    const target = makeTarget(120, 80, 20, 24);
    const element = makePositioned({ left: 0, top: 0 });

    expect(matchElementRect(element, target)).toBe(true);

    expect(element.style.left).toBe('120px');
    expect(element.style.top).toBe('80px');
    expect(element.style.width).toBe('20px');
    expect(element.style.height).toBe('24px');
    expectOver(element, target);
  });

  it('allows for the origin of the ancestor the element is positioned against', () => {
    const target = makeTarget(120, 80, 20, 20);
    const element = makePositioned({ left: 45, top: 30 });

    matchElementRect(element, target);

    expect(element.style.left).toBe('75px');
    expect(element.style.top).toBe('50px');
    expectOver(element, target);
  });

  it('uses negative offsets when the target is before the origin', () => {
    const target = makeTarget(10, 5, 20, 20);
    const element = makePositioned({ left: 45, top: 30 });

    matchElementRect(element, target);

    expect(element.style.left).toBe('-35px');
    expect(element.style.top).toBe('-25px');
    expectOver(element, target);
  });

  it('keeps fractions of a pixel', () => {
    const target = makeTarget(45.5, 340.25, 19.75, 20.5);
    const element = makePositioned({ left: 12.25, top: 0.5 });

    matchElementRect(element, target);

    expect(element.style.width).toBe('19.75px');
    expect(element.style.height).toBe('20.5px');
    expectOver(element, target);
  });

  it('clears the margin, which would shift the element off the target', () => {
    const target = makeTarget(120, 80, 20, 20);
    const element = makePositioned({ left: 0, top: 0 });

    element.style.margin = '-1px';
    matchElementRect(element, target);

    expect(element.style.margin).toBe('0px');
  });

  it('ignores where the element was before', () => {
    const target = makeTarget(120, 80, 20, 20);
    const element = makePositioned({ left: 45, top: 30 });

    element.style.left = '999px';
    element.style.top = '-400px';
    element.style.width = '3px';
    matchElementRect(element, target);

    expectOver(element, target);
  });

  it('follows the target when it is called again after the target moves', () => {
    const target = makeTarget(120, 80, 20, 20);
    const element = makePositioned({ left: 45, top: 30 });

    matchElementRect(element, target);
    target.getBoundingClientRect = (): DOMRect => box(300, 210, 44, 28);
    matchElementRect(element, target);

    expectOver(element, target);
    expect(element.style.width).toBe('44px');
  });

  it('accepts a box in place of an element', () => {
    const element = makePositioned({ left: 45, top: 30 });

    expect(matchElementRect(element, { left: 200, top: 100, width: 60, height: 18 })).toBe(true);

    expect(element.style.left).toBe('155px');
    expect(element.style.top).toBe('70px');
    expect(element.style.width).toBe('60px');
    expect(element.style.height).toBe('18px');
  });

  it('accepts a DOMRect, such as the box of a text selection', () => {
    const element = makePositioned({ left: 0, top: 0 });

    matchElementRect(element, box(10, 20, 30, 40));

    expect(element.style.left).toBe('10px');
    expect(element.style.top).toBe('20px');
  });

  it.each([
    ['no width', 120, 80, 0, 20],
    ['no height', 120, 80, 20, 0],
    ['no size at all', 0, 0, 0, 0]
  ])('leaves the element alone when the target has %s', (_name, left, top, width, height) => {
    const target = makeTarget(left, top, width, height);
    const element = makePositioned({ left: 0, top: 0 });

    element.style.left = '7px';
    element.style.margin = '-1px';

    expect(matchElementRect(element, target)).toBe(false);
    expect(element.style.left).toBe('7px');
    expect(element.style.margin).toBe('-1px');
    expect(element.style.width).toBe('');
  });

  it('leaves the element alone when a box has a size that is not a number', () => {
    const element = makePositioned({ left: 0, top: 0 });

    expect(matchElementRect(element, { left: 0, top: 0, width: NaN, height: 20 })).toBe(false);
    expect(element.style.width).toBe('');
  });

  it('does not set the position or any other style', () => {
    const target = makeTarget(120, 80, 20, 20);
    const element = makePositioned({ left: 0, top: 0 });

    element.style.position = 'fixed';
    element.style.opacity = '0';
    matchElementRect(element, target);

    expect(element.style.position).toBe('fixed');
    expect(element.style.opacity).toBe('0');
    expect(element.style.length).toBe(7);
  });

  it('measures the target once and the element once', () => {
    const target = makeTarget(120, 80, 20, 20);
    const element = makePositioned({ left: 0, top: 0 });
    const measureTarget = vi.spyOn(target, 'getBoundingClientRect');
    const measureElement = vi.spyOn(element, 'getBoundingClientRect');

    matchElementRect(element, target);

    expect(measureTarget).toHaveBeenCalledTimes(1);
    expect(measureElement).toHaveBeenCalledTimes(1);
  });
});
