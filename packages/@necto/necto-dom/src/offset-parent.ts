/*
 * Copyright (c) Corinvo, LLC. and affiliates.
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 */

import { getOwnerDocument, getOwnerWindow } from './owner';

/**
 * Checks whether an element establishes a containing block for its positioned
 * descendants through CSS such as `transform`, `filter` or `contain: paint`.
 *
 * @param element - The element to check.
 * @returns True if the element is a containing block.
 */
export function isContainingBlock(element: Element): boolean {
  const style: CSSStyleDeclaration = getOwnerWindow(element).getComputedStyle(element);

  const isSet = (value: string | undefined): boolean => Boolean(value) && value !== 'none';

  return (
    isSet(style.transform) ||
    /transform|perspective/.test(style.willChange || '') ||
    isSet(style.filter) ||
    style.contain === 'paint' ||
    ('backdropFilter' in style && isSet((style as CSSStyleDeclaration).backdropFilter))
  );
}

/**
 * Returns the element that an absolutely positioned element is placed relative to.
 *
 * A statically positioned `<body>` is not a real offset parent, so the document
 * element is returned in its place, and also when there is no offset parent.
 *
 * @param element - The positioned element.
 * @returns The offset parent, or the document element.
 */
export function getOffsetParent(element: HTMLElement): Element {
  const ownerDocument: Document = getOwnerDocument(element);
  const offsetParent: Element | null = element.offsetParent;

  if (offsetParent && offsetParent === ownerDocument.body) {
    const position: string = getOwnerWindow(offsetParent).getComputedStyle(offsetParent).position;

    if ((position === 'static' || position === '') && !isContainingBlock(offsetParent)) {
      return ownerDocument.documentElement;
    }
  }

  return offsetParent || ownerDocument.documentElement;
}
