/*
 * Copyright (c) Corinvo, LLC. and affiliates.
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 */

'use client';

import { isCtrlKeyPressed } from '@necto/platform';
import { mergeProps, mergeDefaults } from '@necto/mergers';
import { scrollIntoView, focusWithoutScrolling } from '@necto/dom';
import { useRef, useMemo, useState, useEffect, useCallback } from 'react';

import { useMount } from '../useMount';
import { useUnmount } from '../useUnmount';
import { useFocusWithin } from '../useFocusWithin';
import { useEventListener } from '../useEventListener';
import { useEventCallback } from '../useEventCallback';
import { useDOMKeyboardDelegate } from '../useDOMKeyboardDelegate';

import type {
  CollectionItemProps,
  UseCollectionNavigationReturn,
  UseCollectionNavigationOptions
} from './useCollectionNavigation.types';
import type { Key, KeyboardDelegate } from '@necto/types';
import type { RefObject, KeyboardEvent, FocusEvent, MouseEvent } from 'react';
import type { DOMAttributes, FocusStrategy, SelectionManager } from '@necto-react/types';

const TYPE_AHEAD_TIMEOUT: number = 500;

/**
 * Adds keyboard navigation and optional selection to a collection.
 *
 * @param {UseCollectionNavigationOptions} options - Navigation and selection options.
 * @returns {UseCollectionNavigationReturn} Collection props and navigation state.
 */
export function useCollectionNavigation(
  options: UseCollectionNavigationOptions
): UseCollectionNavigationReturn {
  const {
    ref,
    loop,
    autoFocus,
    direction,
    scrollRef,
    typeAhead,
    isDisabled,
    orientation,
    disabledKeys,
    selectOnFocus,
    selectOnPress,
    selectionMode,
    escapeBehavior,
    defaultSelectedKey,
    allowsTabNavigation,
    shouldUseVirtualFocus,
    disallowEmptySelection,
    selectedKey: controlledKey,
    keyboardDelegate: customDelegate,
    selectionManager: customManager,

    // Callbacks
    onFocusItem,
    onFocusChange,
    onSelectionChange
  } = mergeDefaults(options, {
    loop: false,
    typeAhead: true,
    autoFocus: false,
    direction: 'ltr',
    isDisabled: false,
    selectOnFocus: false,
    selectOnPress: true,
    orientation: 'vertical',
    selectionMode: 'single',
    defaultSelectedKey: null,
    allowsTabNavigation: false,
    shouldUseVirtualFocus: false,
    escapeBehavior: 'clearSelection',
    disallowEmptySelection: options.selectionManager?.disallowEmptySelection ?? false
  });

  const isSelectable: boolean = selectionMode !== 'none';
  const isControlled: boolean = controlledKey !== undefined;

  const [uncontrolledKey, setUncontrolledKey] = useState<Key | null>(defaultSelectedKey);
  const ownSelectedKey: Key | null = !isSelectable
    ? null
    : isControlled
      ? (controlledKey as Key | null)
      : uncontrolledKey;

  const isFocusedRef: RefObject<boolean> = useRef<boolean>(false);
  const focusedKeyRef: RefObject<Key | null> = useRef<Key | null>(null);
  const setRenderedFocusedKey = useState<Key | null>(null)[1];

  const disabledSet: Set<Key> = useMemo((): Set<Key> => new Set(disabledKeys), [disabledKeys]);

  const isOwnKeyDisabled = useCallback(
    (key: Key): boolean => isDisabled || disabledSet.has(key),
    [isDisabled, disabledSet]
  );

  const selectOwn = useEventCallback((key: Key): void => {
    if (!isSelectable || isOwnKeyDisabled(key) || key === ownSelectedKey) {
      return;
    }

    if (!isControlled) {
      setUncontrolledKey(key);
    }

    onSelectionChange?.(key);
  });

  const clearOwn = useEventCallback((): void => {
    if (!isSelectable || isDisabled || disallowEmptySelection || ownSelectedKey == null) {
      return;
    }

    if (!isControlled) {
      setUncontrolledKey(null);
    }

    onSelectionChange?.(null);
  });

  const toggleOwn = useEventCallback((key: Key): void =>
    key === ownSelectedKey ? clearOwn() : selectOwn(key)
  );

  const setOwnFocusedKey = useEventCallback((key: Key | null): void => {
    if ((key != null && isOwnKeyDisabled(key)) || key === focusedKeyRef.current) {
      return;
    }

    focusedKeyRef.current = key;
    setRenderedFocusedKey(key);
    onFocusChange?.(key);
  });

  const ownManager: SelectionManager = useMemo(
    (): SelectionManager => ({
      get focusedKey(): Key | null {
        return focusedKeyRef.current;
      },
      get isFocused(): boolean {
        return isFocusedRef.current;
      },
      setFocusedKey: setOwnFocusedKey,
      setFocused: (isFocused: boolean): void => {
        isFocusedRef.current = isFocused;
      },
      disallowEmptySelection,
      selectionMode,
      firstSelectedKey: ownSelectedKey,
      lastSelectedKey: ownSelectedKey,
      selectedKeys: new Set<Key>(ownSelectedKey == null ? [] : [ownSelectedKey]),
      replaceSelection: selectOwn,
      toggleSelection: toggleOwn,
      extendSelection: selectOwn,
      selectAll: (): void => {},
      clearSelection: clearOwn,
      isSelected: (key: Key): boolean => key === ownSelectedKey,
      isDisabled: isOwnKeyDisabled,
      canSelectItem: (key: Key): boolean => isSelectable && !isOwnKeyDisabled(key)
    }),
    [
      clearOwn,
      selectOwn,
      toggleOwn,
      selectionMode,
      isSelectable,
      ownSelectedKey,
      isOwnKeyDisabled,
      setOwnFocusedKey,
      disallowEmptySelection
    ]
  );

  const ownDelegate: KeyboardDelegate = useDOMKeyboardDelegate(ref, { direction });

  const manager: SelectionManager = customManager ?? ownManager;
  const delegate: KeyboardDelegate = customDelegate ?? ownDelegate;

  const itemKeys: RefObject<Map<string, Key>> = useRef<Map<string, Key>>(new Map());

  const resolveKey = (key: Key | null | undefined): Key | null =>
    key == null ? null : (itemKeys.current.get(String(key)) ?? key);

  const effectiveScrollRef: RefObject<HTMLElement | null> = scrollRef ?? ref;
  const scrollPosition: RefObject<{ top: number; left: number }> = useRef({ top: 0, left: 0 });
  const lastScrolledKey: RefObject<Key | null> = useRef<Key | null>(null);
  const typeAheadText: RefObject<string> = useRef<string>('');
  const typeAheadTimer: RefObject<ReturnType<typeof setTimeout> | null> = useRef(null);

  const getItemElement = (key: Key): HTMLElement | null =>
    ref.current?.querySelector<HTMLElement>(`[data-key="${CSS.escape(String(key))}"]`) ?? null;

  const focusItem = useEventCallback((key: Key): void => {
    if (onFocusItem) {
      onFocusItem(key);

      return;
    }

    const element: HTMLElement | null = getItemElement(key);

    if (element && !shouldUseVirtualFocus) {
      focusWithoutScrolling(element);
    }
  });

  const navigateTo = useEventCallback(
    (target: Key | null | undefined, event?: KeyboardEvent): void => {
      const key: Key | null = resolveKey(target);

      if (key == null || manager.isDisabled?.(key)) {
        return;
      }

      manager.setFocusedKey(key);
      focusItem(key);

      if (event?.shiftKey && manager.selectionMode === 'multiple') {
        manager.extendSelection(key);
      } else if (selectOnFocus && !(event && isCtrlKeyPressed(event))) {
        manager.replaceSelection(key);
      }
    }
  );

  const getAdjacentKey = (
    next: ((key: Key) => Key | null) | undefined,
    fromStart: (() => Key | null) | undefined,
    wrapTo: (() => Key | null) | undefined
  ): Key | null => {
    if (!next) {
      return null;
    }

    const current: Key | null = manager.focusedKey;
    const found: Key | null = current == null ? (fromStart?.() ?? null) : next(current);

    return found == null && loop && current != null ? (wrapTo?.() ?? null) : found;
  };

  const onKeyDown = useEventCallback((event: KeyboardEvent): void => {
    const first = delegate.getFirstKey?.bind(delegate);
    const last = delegate.getLastKey?.bind(delegate);

    const isRtl: boolean = direction === 'rtl';
    const usesVertical: boolean = orientation !== 'horizontal';
    const usesHorizontal: boolean = orientation !== 'vertical';

    const isTyping: boolean =
      event.key.length === 1 &&
      !event.ctrlKey &&
      !event.metaKey &&
      !event.altKey &&
      (event.key !== ' ' || typeAheadText.current !== '');

    if (typeAhead && isTyping && delegate.getKeyForSearch) {
      if (typeAheadTimer.current) {
        clearTimeout(typeAheadTimer.current);
      }

      typeAheadText.current += event.key;
      typeAheadTimer.current = setTimeout((): void => {
        typeAheadText.current = '';
      }, TYPE_AHEAD_TIMEOUT);

      const match: Key | null = delegate.getKeyForSearch(typeAheadText.current, manager.focusedKey);

      if (match != null) {
        event.preventDefault();
        navigateTo(match, event);
      }

      return;
    }

    let target: Key | null = null;

    switch (event.key) {
      case 'ArrowDown': {
        if (usesVertical) {
          target = getAdjacentKey(delegate.getKeyBelow?.bind(delegate), first, first);
        }

        break;
      }

      case 'ArrowUp': {
        if (usesVertical) {
          target = getAdjacentKey(delegate.getKeyAbove?.bind(delegate), last, last);
        }

        break;
      }

      case 'ArrowRight': {
        if (usesHorizontal) {
          target = isRtl
            ? getAdjacentKey(delegate.getKeyRightOf?.bind(delegate), last, last)
            : getAdjacentKey(delegate.getKeyRightOf?.bind(delegate), first, first);
        }

        break;
      }

      case 'ArrowLeft': {
        if (usesHorizontal) {
          target = isRtl
            ? getAdjacentKey(delegate.getKeyLeftOf?.bind(delegate), first, first)
            : getAdjacentKey(delegate.getKeyLeftOf?.bind(delegate), last, last);
        }

        break;
      }

      case 'Home': {
        target = first?.() ?? null;

        break;
      }

      case 'End': {
        target = last?.() ?? null;

        break;
      }

      case 'PageDown': {
        target =
          manager.focusedKey == null
            ? null
            : (delegate.getKeyPageBelow?.(manager.focusedKey) ?? null);

        break;
      }

      case 'PageUp': {
        target =
          manager.focusedKey == null
            ? null
            : (delegate.getKeyPageAbove?.(manager.focusedKey) ?? null);

        break;
      }

      case 'Enter':
      case ' ': {
        if (manager.focusedKey != null) {
          manager.replaceSelection(manager.focusedKey);
        }

        return;
      }

      case 'a': {
        if (isCtrlKeyPressed(event) && manager.selectionMode === 'multiple') {
          event.preventDefault();
          manager.selectAll();
        }

        return;
      }

      case 'Escape': {
        if (
          escapeBehavior === 'clearSelection' &&
          !disallowEmptySelection &&
          manager.selectedKeys.size > 0
        ) {
          event.stopPropagation();
          event.preventDefault();
          manager.clearSelection();
        }

        return;
      }

      case 'Tab': {
        if (!allowsTabNavigation && event.shiftKey) {
          ref.current?.focus();
        }

        return;
      }

      default: {
        return;
      }
    }

    if (target != null) {
      event.preventDefault();
      navigateTo(target, event);
    }
  });

  const onFocusWithin = useEventCallback((event: FocusEvent): void => {
    manager.setFocused(true);

    if (manager.focusedKey == null) {
      const from = event.relatedTarget as Element | null;

      const isBackward: boolean =
        from != null &&
        Boolean(
          event.currentTarget.compareDocumentPosition(from) & Node.DOCUMENT_POSITION_FOLLOWING
        );

      const selected: Key | null = isBackward
        ? (manager.lastSelectedKey ?? null)
        : (manager.firstSelectedKey ?? null);

      const fallback: Key | null = resolveKey(
        isBackward ? delegate.getLastKey?.() : delegate.getFirstKey?.()
      );

      const key: Key | null =
        selected != null && !manager.isDisabled?.(selected) ? selected : fallback;

      if (key != null) {
        manager.setFocusedKey(key);

        if (selectOnFocus && !manager.isSelected(key)) {
          manager.replaceSelection(key);
        }
      }
    } else if (effectiveScrollRef.current) {
      effectiveScrollRef.current.scrollTop = scrollPosition.current.top;
      effectiveScrollRef.current.scrollLeft = scrollPosition.current.left;
    }

    if (manager.focusedKey != null) {
      focusItem(manager.focusedKey);
    }
  });

  const { focusWithinProps } = useFocusWithin({
    onFocusWithin,
    onBlurWithin: (): void => manager.setFocused(false)
  });

  const onMouseDown = useEventCallback((event: MouseEvent): void => {
    if (effectiveScrollRef.current === event.target) {
      event.preventDefault();
    }
  });

  useEventListener(
    'scroll',
    (): void => {
      scrollPosition.current = {
        top: effectiveScrollRef.current?.scrollTop ?? 0,
        left: effectiveScrollRef.current?.scrollLeft ?? 0
      };
    },
    effectiveScrollRef,
    { passive: true }
  );

  useMount((): void => {
    if (!autoFocus) {
      return;
    }

    const strategy: FocusStrategy | true = autoFocus;

    const selected: Key | undefined = [...manager.selectedKeys].find(
      (key: Key): boolean => manager.canSelectItem?.(key) !== false
    );

    const key: Key | null =
      selected ??
      resolveKey(strategy === 'last' ? delegate.getLastKey?.() : delegate.getFirstKey?.());

    manager.setFocused(true);

    if (key == null) {
      ref.current?.focus();

      return;
    }

    manager.setFocusedKey(key);
    focusItem(key);
  });

  const focusedKey: Key | null = manager.focusedKey;

  useEffect((): void => {
    if (!manager.isFocused || focusedKey == null || focusedKey === lastScrolledKey.current) {
      return;
    }

    const element: HTMLElement | null = getItemElement(focusedKey);

    if (element && effectiveScrollRef.current) {
      scrollIntoView(effectiveScrollRef.current, element);
    }

    lastScrolledKey.current = focusedKey;
  });

  useUnmount((): void => {
    if (typeAheadTimer.current) {
      clearTimeout(typeAheadTimer.current);
    }
  });

  const selectedKey: Key | null = manager.firstSelectedKey ?? null;

  const tabbableKey: Key | null = focusedKey ?? selectedKey;

  const isKeyDisabled = (key: Key): boolean => manager.isDisabled?.(key) ?? false;

  const getItemProps = (key: Key): CollectionItemProps => {
    const isItemDisabled: boolean = isKeyDisabled(key);

    itemKeys.current.set(String(key), key);

    return {
      'data-key': String(key),
      'aria-disabled': isItemDisabled || undefined,
      tabIndex: shouldUseVirtualFocus ? undefined : key === tabbableKey ? 0 : -1,
      onFocus: (): void => {
        if (!isItemDisabled) {
          manager.setFocusedKey(key);
        }
      },
      onClick: (): void => {
        if (selectOnPress && !isItemDisabled) {
          manager.replaceSelection(key);
        }
      }
    };
  };

  const collectionProps: DOMAttributes = mergeProps(focusWithinProps, {
    onKeyDown,
    onMouseDown,
    'data-orientation': orientation,
    tabIndex: shouldUseVirtualFocus ? undefined : focusedKey == null ? 0 : -1
  });

  return {
    focusedKey,
    selectedKey,
    getItemProps,
    collectionProps,
    isDisabled: isKeyDisabled,
    selectionManager: manager,
    keyboardDelegate: delegate,
    focus: (key: Key): void => navigateTo(key),
    isSelected: (key: Key): boolean => manager.isSelected(key),
    select: (key: Key): void => manager.replaceSelection(key),
    clearSelection: (): void => manager.clearSelection()
  } satisfies UseCollectionNavigationReturn;
}
