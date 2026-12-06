/*
 * Copyright (c) Corinvo, LLC. and affiliates.
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 */

import { mergeDefaults } from '@necto/mergers';
import { useMemo, useRef, useState } from 'react';

import { useEventCallback } from '../useEventCallback';

import type { Key } from '@necto/types';
import type { EventCallback } from '../useEventCallback';
import type { SelectionManager } from '@necto-react/types';
import type { Dispatch, RefObject, SetStateAction } from 'react';
import type { UseSingleSelectionOptions } from './useSingleSelection.types';

/**
 * React hook that builds the selection manager for a collection in which at
 * most one item is selected, such as a tab list, a radio group or a segmented
 * control. Pass the result to `useCollectionNavigation`.
 *
 * The selection can be controlled with `selectedKey`, or left to the hook
 * with `defaultSelectedKey`. Which item has focus is tracked inside the hook.
 *
 * @param {UseSingleSelectionOptions} [options] - The selection, the disabled items, and callbacks.
 * @returns {SelectionManager} A selection manager for single selection.
 */
export function useSingleSelection(options: UseSingleSelectionOptions = {}): SelectionManager {
  const {
    isDisabled,
    disabledKeys,
    defaultSelectedKey,
    disallowEmptySelection,
    selectedKey: controlledKey,

    // Callbacks
    onFocusChange,
    onSelectionChange
  } = mergeDefaults(options, {
    isDisabled: false,
    defaultSelectedKey: null,
    disallowEmptySelection: false
  });

  const [uncontrolledKey, setUncontrolledKey] = useState<Key | null>(defaultSelectedKey);
  const selectedKey: Key | null =
    controlledKey !== undefined ? (controlledKey as Key | null) : uncontrolledKey;

  const focusedKeyRef: RefObject<Key | null> = useRef<Key | null>(null);
  const isFocusedRef: RefObject<boolean> = useRef<boolean>(false);

  const disabledSet: Set<Key> = useMemo((): Set<Key> => new Set(disabledKeys), [disabledKeys]);

  const select: EventCallback<[key: Key], void> = useEventCallback((key: Key): void => {
    if (isDisabled || disabledSet.has(key)) {
      return;
    }

    if (controlledKey === undefined) {
      setUncontrolledKey(key);
    }

    onSelectionChange?.(key);
  });

  const clear: EventCallback<[], void> = useEventCallback((): void => {
    if (isDisabled || disallowEmptySelection || selectedKey == null) {
      return;
    }

    if (controlledKey === undefined) {
      setUncontrolledKey(null);
    }

    onSelectionChange?.(null);
  });

  const toggle: EventCallback<[key: Key], void> = useEventCallback((key: Key): void =>
    key === selectedKey ? clear() : select(key)
  );

  const setRenderedFocusedKey: Dispatch<SetStateAction<Key | null>> = useState<Key | null>(null)[1];

  const setFocusedKey: EventCallback<[key: Key | null], void> = useEventCallback(
    (key: Key | null): void => {
      if (key != null && (isDisabled || disabledSet.has(key))) {
        return;
      }

      focusedKeyRef.current = key;
      setRenderedFocusedKey(key);
      onFocusChange?.(key);
    }
  );

  return useMemo(
    (): SelectionManager => ({
      get focusedKey(): Key | null {
        return focusedKeyRef.current;
      },
      get isFocused(): boolean {
        return isFocusedRef.current;
      },
      setFocusedKey,
      setFocused: (isFocused: boolean): void => {
        isFocusedRef.current = isFocused;
      },
      selectionMode: 'single',
      disallowEmptySelection,
      firstSelectedKey: selectedKey,
      lastSelectedKey: selectedKey,
      selectedKeys: new Set<Key>(selectedKey == null ? [] : [selectedKey]),
      replaceSelection: select,
      toggleSelection: toggle,
      extendSelection: select,
      selectAll: (): void => {},
      clearSelection: clear,
      isSelected: (key: Key): boolean => key === selectedKey,
      isDisabled: (key: Key): boolean => isDisabled || disabledSet.has(key),
      canSelectItem: (key: Key): boolean => !isDisabled && !disabledSet.has(key)
    }),
    [
      clear,
      select,
      toggle,
      isDisabled,
      selectedKey,
      disabledSet,
      setFocusedKey,
      disallowEmptySelection
    ]
  );
}
