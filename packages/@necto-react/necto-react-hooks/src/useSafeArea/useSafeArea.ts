/*
 * Copyright (c) Corinvo, LLC. and affiliates.
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 */

'use client';

import { nodeContains } from '@necto/dom';
import { mergeDefaults } from '@necto/mergers';
import { useMemo, useRef, useEffect } from 'react';
import { convexHull, isPointInPolygon } from '@necto/math';

import { useEventCallback } from '../useEventCallback';
import { useEventListener } from '../useEventListener';

import type { RefObject } from 'react';
import type { Point } from '@necto/math';
import type { UseEventListenerOptions } from '../useEventListener';
import type { UseSafeAreaOptions, UseSafeAreaReturn } from './useSafeArea.types';

/**
 * React hook that lets the pointer travel between separate elements without
 * counting as having left them, such as from a button across the gap to the
 * menu it opened.
 *
 * @param {UseSafeAreaOptions} options - The elements, and what to do when the pointer arrives or leaves.
 * @returns {UseSafeAreaReturn} Functions to start and stop watching the pointer.
 */
export function useSafeArea(options: UseSafeAreaOptions): UseSafeAreaReturn {
  const {
    isDisabled,
    getElements,

    // Callbacks
    onEnter,
    onLeave
  } = mergeDefaults(options, {
    isDisabled: false
  });

  const pointer: RefObject<{ point: Point; target: Node | null } | null> = useRef<{
    point: Point;
    target: Node | null;
  } | null>(null);

  const isWatching: RefObject<boolean> = useRef<boolean>(false);

  const stop = useEventCallback((): void => {
    isWatching.current = false;
  });

  const leave = useEventCallback((): void => {
    isWatching.current = false;
    onLeave();
  });

  const check = useEventCallback((): void => {
    if (!isWatching.current) {
      return;
    }

    const elements: Element[] = getElements().filter(
      (element: Element | null | undefined): element is Element => element != null
    );

    if (isDisabled || elements.length === 0) {
      leave();

      return;
    }

    if (!pointer.current) {
      return;
    }

    const { point, target } = pointer.current;

    if (elements.some((element: Element): boolean => nodeContains(element, target))) {
      isWatching.current = false;
      onEnter?.();

      return;
    }

    const area: Point[] = convexHull(
      elements.flatMap((element: Element): Point[] => {
        const { left, top, right, bottom } = element.getBoundingClientRect();

        return [
          [left, top],
          [right, top],
          [right, bottom],
          [left, bottom]
        ];
      })
    );

    if (!isPointInPolygon(point, area)) {
      leave();
    }
  });

  const watch = useEventCallback((): void => {
    isWatching.current = true;
    check();
  });

  const listenerOptions: UseEventListenerOptions = useMemo(
    (): UseEventListenerOptions => ({ enabled: !isDisabled, passive: true }),
    [isDisabled]
  );

  useEventListener(
    'pointermove',
    (event: PointerEvent): void => {
      pointer.current = {
        point: [event.clientX, event.clientY],
        target: event.target as Node | null
      };

      check();
    },
    undefined,
    listenerOptions
  );

  useEventListener(
    'pointerout',
    (event: PointerEvent): void => {
      if (event.relatedTarget == null && isWatching.current) {
        leave();
      }
    },
    undefined,
    listenerOptions
  );

  useEffect((): void => {
    if (isDisabled) {
      pointer.current = null;
    }
  }, [isDisabled]);

  return {
    stop,
    watch
  } satisfies UseSafeAreaReturn;
}
