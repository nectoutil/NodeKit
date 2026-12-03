/*
 * Copyright (c) Corinvo, LLC. and affiliates.
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 */

import { getOwnerWindow } from './owner';

let supportsPreventScrollCached: boolean | null = null;

/** Detects if the browser supports the preventScroll option in focus() */
export function supportsPreventScroll(): boolean {
  if (supportsPreventScrollCached == null) {
    supportsPreventScrollCached = false;

    if (typeof document !== 'undefined') {
      try {
        const focusElement: HTMLDivElement = document.createElement('div');
        focusElement.focus({
          get preventScroll(): boolean {
            supportsPreventScrollCached = true;
            return true;
          }
        });
      } catch {}
    }
  }

  return supportsPreventScrollCached;
}

/**
 * Scrolls an element into view within a scrollable container.
 *
 * @param scrollContainer - The scrollable container element.
 * @param element - The element to scroll into view.
 * @param options - Optional scroll behavior options.
 */
export function scrollIntoView(
  scrollContainer: HTMLElement,
  element: HTMLElement,
  options?: { block?: ScrollLogicalPosition; inline?: ScrollLogicalPosition }
): void {
  const { block = 'nearest', inline = 'nearest' } = options ?? {};

  const containerRect: DOMRect = scrollContainer.getBoundingClientRect();
  const elementRect: DOMRect = element.getBoundingClientRect();

  // Calculate if element is outside the visible area
  const isAbove: boolean = elementRect.top < containerRect.top;
  const isBelow: boolean = elementRect.bottom > containerRect.bottom;
  const isLeft: boolean = elementRect.left < containerRect.left;
  const isRight: boolean = elementRect.right > containerRect.right;

  // Vertical scrolling
  if (isAbove || isBelow) {
    let scrollTop: number = scrollContainer.scrollTop;

    switch (block) {
      case 'start':
        scrollTop += elementRect.top - containerRect.top;
        break;

      case 'end':
        scrollTop += elementRect.bottom - containerRect.bottom;
        break;

      case 'center': {
        const containerCenter: number = containerRect.top + containerRect.height / 2;
        const elementCenter: number = elementRect.top + elementRect.height / 2;

        scrollTop += elementCenter - containerCenter;

        break;
      }

      case 'nearest':
        if (isAbove) {
          scrollTop += elementRect.top - containerRect.top;
        } else if (isBelow) {
          scrollTop += elementRect.bottom - containerRect.bottom;
        }

        break;
    }

    scrollContainer.scrollTop = scrollTop;
  }

  // Horizontal scrolling
  if (isLeft || isRight) {
    let scrollLeft: number = scrollContainer.scrollLeft;

    switch (inline) {
      case 'start':
        scrollLeft += elementRect.left - containerRect.left;
        break;

      case 'end':
        scrollLeft += elementRect.right - containerRect.right;
        break;

      case 'center': {
        const containerCenter: number = containerRect.left + containerRect.width / 2;
        const elementCenter: number = elementRect.left + elementRect.width / 2;

        scrollLeft += elementCenter - containerCenter;

        break;
      }

      case 'nearest':
        if (isLeft) {
          scrollLeft += elementRect.left - containerRect.left;
        } else if (isRight) {
          scrollLeft += elementRect.right - containerRect.right;
        }

        break;
    }

    scrollContainer.scrollLeft = scrollLeft;
  }
}

/**
 * Lists the ancestors of an element that can scroll or clip it, nearest first,
 * followed by the element's window.
 *
 * @param element - The element whose ancestors to collect.
 * @returns The scrollable ancestors and the owner window.
 */
export function getScrollAncestors(element: Element): Array<Element | Window> {
  const ancestors: Array<Element | Window> = [];
  const ownerWindow: Window & typeof globalThis = getOwnerWindow(element);

  let current: Element | null = element.parentElement;

  while (current) {
    const { overflow, overflowX, overflowY } = ownerWindow.getComputedStyle(current);

    if (/auto|scroll|overlay|hidden/.test(overflow + overflowY + overflowX)) {
      ancestors.push(current);
    }

    current = current.parentElement;
  }

  if (ownerWindow) {
    ancestors.push(ownerWindow);
  }

  return ancestors;
}
