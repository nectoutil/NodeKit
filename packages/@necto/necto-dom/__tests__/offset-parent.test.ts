/*
 * Copyright (c) Corinvo, LLC. and affiliates.
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 */

import { afterEach, describe, expect, it } from 'vitest';
import { getOffsetParent, isContainingBlock } from '../src/offset-parent';

describe('isContainingBlock', () => {
  afterEach(() => {
    document.body.innerHTML = '';
  });

  function make(style: string): HTMLElement {
    const element = document.createElement('div');
    element.setAttribute('style', style);
    document.body.appendChild(element);
    return element;
  }

  it('returns false for a plain element', () => {
    expect(isContainingBlock(make(''))).toBe(false);
  });

  it('returns true for a transformed element', () => {
    expect(isContainingBlock(make('transform: translateX(10px)'))).toBe(true);
  });

  it('returns true for a filtered element', () => {
    expect(isContainingBlock(make('filter: blur(2px)'))).toBe(true);
  });

  it('returns true for will-change: transform', () => {
    expect(isContainingBlock(make('will-change: transform'))).toBe(true);
  });

  it('returns true for contain: paint', () => {
    expect(isContainingBlock(make('contain: paint'))).toBe(true);
  });
});

describe('getOffsetParent', () => {
  afterEach(() => {
    document.body.innerHTML = '';
    document.body.removeAttribute('style');
  });

  function withOffsetParent(element: HTMLElement, offsetParent: Element | null): HTMLElement {
    Object.defineProperty(element, 'offsetParent', { configurable: true, get: () => offsetParent });
    return element;
  }

  it('falls back to the document element when there is no offset parent', () => {
    const element = withOffsetParent(document.createElement('div'), null);
    document.body.appendChild(element);

    expect(getOffsetParent(element)).toBe(document.documentElement);
  });

  it('returns a positioned ancestor as the offset parent', () => {
    const parent = document.createElement('div');
    parent.style.position = 'relative';
    const element = withOffsetParent(document.createElement('div'), parent);
    parent.appendChild(element);
    document.body.appendChild(parent);

    expect(getOffsetParent(element)).toBe(parent);
  });

  it('uses the document element in place of a static body', () => {
    const element = withOffsetParent(document.createElement('div'), document.body);
    document.body.appendChild(element);

    expect(getOffsetParent(element)).toBe(document.documentElement);
  });

  it('keeps the body when it is positioned', () => {
    document.body.style.position = 'relative';
    const element = withOffsetParent(document.createElement('div'), document.body);
    document.body.appendChild(element);

    expect(getOffsetParent(element)).toBe(document.body);
  });

  it('keeps a static body that is a containing block', () => {
    document.body.style.transform = 'translateX(1px)';
    const element = withOffsetParent(document.createElement('div'), document.body);
    document.body.appendChild(element);

    expect(getOffsetParent(element)).toBe(document.body);
  });
});
