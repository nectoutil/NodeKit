/*
 * Copyright (c) Corinvo, LLC. and affiliates.
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 */

import { useMemo } from 'react';
import { mergeDefaults } from '@necto/mergers';

import { useEventCallback } from '../useEventCallback';

import type { RefObject } from 'react';
import type { EventCallback } from '../useEventCallback';
import type { Key, KeyboardDelegate } from '@necto/types';
import type { UseDOMKeyboardDelegateOptions } from './useDOMKeyboardDelegate.types';

/**
 * React hook that builds a keyboard delegate from the items found inside an
 * element, in the order they appear in the DOM. Pass the result to
 * `useCollectionNavigation`.
 *
 * The items are read each time a key is asked for, so items that are added,
 * removed or reordered need no registration. Every key it returns is a string,
 * because it is read from an attribute.
 *
 * @param {RefObject<HTMLElement | null>} ref - The element that contains the items.
 * @param {UseDOMKeyboardDelegateOptions} [options] - How items are found and which are skipped.
 * @returns {KeyboardDelegate} A delegate that moves to the next, previous, first and last item, and finds an item by its text.
 */
export function useDOMKeyboardDelegate(
  ref: RefObject<HTMLElement | null>,
  options: UseDOMKeyboardDelegateOptions = {}
): KeyboardDelegate {
  const { itemSelector, keyAttribute, isItemDisabled } = mergeDefaults(options, {
    itemSelector: '[data-key]',
    keyAttribute: 'data-key'
  });

  const isDisabled: EventCallback<[item: HTMLElement], boolean> = useEventCallback(
    (item: HTMLElement): boolean =>
      isItemDisabled
        ? isItemDisabled(item)
        : item.getAttribute('aria-disabled') === 'true' || item.hasAttribute('disabled')
  );

  return useMemo((): KeyboardDelegate => {
    const getAllItems = (): HTMLElement[] =>
      Array.from(ref.current?.querySelectorAll<HTMLElement>(itemSelector) ?? []).filter(
        (item: HTMLElement): boolean => item.hasAttribute(keyAttribute)
      );

    const getItems = (): HTMLElement[] =>
      getAllItems().filter((item: HTMLElement): boolean => !isDisabled(item));

    const getKeys = (): string[] =>
      getItems().map((item: HTMLElement): string => item.getAttribute(keyAttribute) as string);

    const getAdjacent = (key: Key, step: 1 | -1): Key | null => {
      const items: HTMLElement[] = getAllItems();
      const origin: number = items.findIndex(
        (item: HTMLElement): boolean => item.getAttribute(keyAttribute) === String(key)
      );

      if (origin === -1) {
        return null;
      }

      for (let index: number = origin + step; index >= 0 && index < items.length; index += step) {
        if (!isDisabled(items[index])) {
          return items[index].getAttribute(keyAttribute);
        }
      }

      return null;
    };

    return {
      getKeyBelow: (key: Key): Key | null => getAdjacent(key, 1),
      getKeyAbove: (key: Key): Key | null => getAdjacent(key, -1),
      getKeyRightOf: (key: Key): Key | null => getAdjacent(key, 1),
      getKeyLeftOf: (key: Key): Key | null => getAdjacent(key, -1),
      getFirstKey: (): Key | null => getKeys()[0] ?? null,
      getLastKey: (): Key | null => getKeys().at(-1) ?? null,
      getKeyForSearch: (search: string, fromKey?: Key | null): Key | null => {
        const items: HTMLElement[] = getItems();
        const query: string = search.trim().toLowerCase();

        if (!query || items.length === 0) {
          return null;
        }

        const start: number =
          fromKey == null
            ? 0
            : items.findIndex(
                (item: HTMLElement): boolean => item.getAttribute(keyAttribute) === String(fromKey)
              ) + 1;

        for (let offset: number = 0; offset < items.length; offset += 1) {
          const item: HTMLElement = items[(start + offset) % items.length];

          if ((item.textContent ?? '').trim().toLowerCase().startsWith(query)) {
            return item.getAttribute(keyAttribute);
          }
        }

        return null;
      }
    };
  }, [ref, itemSelector, keyAttribute, isDisabled]);
}
