/**
 * Copyright (c) Corinvo, LLC. and affiliates.
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 *
 */

import { floor, min, max } from '@necto/math';
import { getOwnerWindow, getOwnerDocument, getScrollAncestors } from '@necto/dom';

import type { AutoUpdateOptions } from './types';

/**
 * Automatically updates the floating element position when necessary.
 * @param reference - The reference element.
 * @param floating - The floating element.
 * @param update - The update function to call.
 * @param options - Configuration options.
 * @returns A cleanup function to stop auto-updating.
 */
export function autoUpdate(
  reference: Element,
  floating: HTMLElement,
  update: () => void,
  options: AutoUpdateOptions = {}
): () => void {
  const {
    layoutShift = true,
    elementResize = true,
    ancestorScroll = true,
    ancestorResize = true,
    animationFrame = false
  } = options;

  const ancestors =
    ancestorScroll || ancestorResize
      ? [...getScrollAncestors(reference), ...getScrollAncestors(floating)]
      : [];

  const cleanupFns: Array<() => void> = [];

  if (ancestorScroll) {
    for (const ancestor of ancestors) {
      ancestor.addEventListener('scroll', update, { passive: true });
      cleanupFns.push(() => ancestor.removeEventListener('scroll', update));
    }
  }

  if (ancestorResize) {
    const win: Window & typeof globalThis = getOwnerWindow(reference);

    if (win) {
      win.addEventListener('resize', update);
      cleanupFns.push(() => win.removeEventListener('resize', update));
    }
  }

  let resizeObserver: ResizeObserver | null = null;
  if (elementResize && typeof ResizeObserver !== 'undefined') {
    resizeObserver = new ResizeObserver(() => {
      update();
    });

    resizeObserver.observe(reference);
    resizeObserver.observe(floating);
    cleanupFns.push(() => resizeObserver?.disconnect());
  }

  if (layoutShift && typeof IntersectionObserver !== 'undefined') {
    cleanupFns.push(observeMove(reference, update));
  }

  let frameId: number | null = null;
  if (animationFrame) {
    let prevRect: DOMRect = reference.getBoundingClientRect();

    const frameLoop = () => {
      const newRect: DOMRect = reference.getBoundingClientRect();

      if (
        prevRect.x !== newRect.x ||
        prevRect.y !== newRect.y ||
        prevRect.width !== newRect.width ||
        prevRect.height !== newRect.height
      ) {
        update();
      }

      prevRect = newRect;
      frameId = requestAnimationFrame(frameLoop);
    };

    frameId = requestAnimationFrame(frameLoop);
    cleanupFns.push(() => {
      if (frameId !== null) {
        cancelAnimationFrame(frameId);
      }
    });
  }

  update();

  return () => {
    for (const cleanup of cleanupFns) {
      cleanup();
    }
  };
}

function observeMove(element: Element, onMove: () => void): () => void {
  let observer: IntersectionObserver | null = null;
  let timeoutId: ReturnType<typeof setTimeout> | undefined;

  const root: HTMLElement | undefined = getOwnerDocument(element)?.documentElement;

  function cleanup(): void {
    clearTimeout(timeoutId);
    observer?.disconnect();
    observer = null;
  }

  function refresh(skip: boolean = false, threshold: number = 1): void {
    cleanup();

    if (!root) {
      return;
    }

    const { left, top, width, height } = element.getBoundingClientRect();

    if (!skip) {
      onMove();
    }

    if (!width || !height) {
      return;
    }

    const insetTop: number = floor(top);
    const insetRight: number = floor(root.clientWidth - (left + width));
    const insetBottom: number = floor(root.clientHeight - (top + height));
    const insetLeft: number = floor(left);

    const options: IntersectionObserverInit = {
      rootMargin: `${-insetTop}px ${-insetRight}px ${-insetBottom}px ${-insetLeft}px`,
      threshold: max(0, min(1, threshold)) || 1
    };

    let isFirstUpdate: boolean = true;

    function handleObserve(entries: IntersectionObserverEntry[]): void {
      const ratio: number = entries[0].intersectionRatio;

      if (ratio !== threshold) {
        if (!isFirstUpdate) {
          return refresh();
        }

        if (!ratio) {
          timeoutId = setTimeout(() => refresh(false, 1e-7), 1000);
        } else {
          refresh(false, ratio);
        }
      }

      isFirstUpdate = false;
    }

    try {
      observer = new IntersectionObserver(handleObserve, {
        ...options,
        root: root.ownerDocument
      });
    } catch {
      observer = new IntersectionObserver(handleObserve, options);
    }

    observer.observe(element);
  }

  refresh(true);

  return cleanup;
}
