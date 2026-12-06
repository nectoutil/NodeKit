/*
 * Copyright (c) Corinvo, LLC. and affiliates.
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 */

'use client';

import { useEffect, useRef } from 'react';
import { isCtrlKeyPressed, isMac } from '@necto/platform';
import { mergeProps, mergeDefaults } from '@necto/mergers';
import { focusWithoutScrolling, scrollIntoView } from '@necto/dom';

import { useMount } from '../useMount';
import { useUnmount } from '../useUnmount';
import { useEventListener } from '../useEventListener';
import { useEventCallback } from '../useEventCallback';

import type {
  UseCollectionNavigationReturn,
  UseCollectionNavigationOptions
} from './useCollectionNavigation.types';
import type { Key } from '@necto/types';
import type { FocusStrategy } from '@necto-react/types';
import type { KeyboardEvent, FocusEvent, MouseEvent } from 'react';

/**
 * Handles keyboard navigation and selection for collections.
 * Supports lists, grids, tabs, menus, and other selectable collections.
 */
export function useCollectionNavigation(
  options: UseCollectionNavigationOptions
): UseCollectionNavigationReturn {
  const {
    ref,
    autoFocus,
    shouldFocusWrap,
    scrollRef,
    direction,
    orientation,
    onNavigate,
    onFocusItem,
    selectOnFocus,
    escapeBehavior,
    disallowSelectAll,
    disallowTypeAhead,
    allowsTabNavigation,
    shouldUseVirtualFocus,
    disallowEmptySelection,
    selectionManager: manager,
    keyboardDelegate: delegate
  } = mergeDefaults(options, {
    selectOnFocus: false,
    isVirtualized: false,
    shouldFocusWrap: false,
    disallowSelectAll: false,
    disallowTypeAhead: false,
    autoFocus: false as const,
    direction: 'ltr' as const,
    allowsTabNavigation: false,
    shouldUseVirtualFocus: false,
    orientation: 'vertical' as const,
    escapeBehavior: 'clearSelection' as const,
    disallowEmptySelection: options.selectionManager.disallowEmptySelection ?? false
  });

  const effectiveScrollRef = scrollRef ?? ref;
  const scrollPos = useRef<{ top: number; left: number }>({ top: 0, left: 0 });
  const lastFocusedKey = useRef(manager.focusedKey);
  const typeAheadBuffer = useRef<string>('');
  const typeAheadTimeout = useRef<ReturnType<typeof setTimeout> | null>(null);

  const navigateToKey = useEventCallback(
    (key: Key | null | undefined, e?: KeyboardEvent, childFocus?: FocusStrategy): void => {
      if (key == null) return;

      manager.setFocusedKey(key, childFocus);
      onNavigate?.(key);

      if (e?.shiftKey && manager.selectionMode === 'multiple') {
        manager.extendSelection(key);
      } else if (selectOnFocus && !(isMac() ? e?.metaKey : e?.ctrlKey)) {
        manager.replaceSelection(key);
      }
    }
  );

  const focusItem = useEventCallback((key: Key): void => {
    if (onFocusItem) {
      onFocusItem(key);
      return;
    }

    const element: HTMLElement | null =
      ref.current?.querySelector<HTMLElement>(`[data-key="${key}"]`) ?? null;
    if (element && !shouldUseVirtualFocus) {
      focusWithoutScrolling(element);
    }
  });

  const onKeyDown = useEventCallback((e: KeyboardEvent): void => {
    if (!disallowTypeAhead && e.key.length === 1 && !e.ctrlKey && !e.metaKey && !e.altKey) {
      if (typeAheadTimeout.current) {
        clearTimeout(typeAheadTimeout.current);
      }

      typeAheadBuffer.current += e.key;

      const key: Key | null =
        delegate.getKeyForSearch?.(typeAheadBuffer.current, manager.focusedKey) ?? null;
      if (key != null) {
        e.preventDefault();
        navigateToKey(key, e);
      }

      typeAheadTimeout.current = setTimeout((): void => {
        typeAheadBuffer.current = '';
      }, 500);

      return;
    }

    const isRtl: boolean = direction === 'rtl';

    switch (e.key) {
      case 'ArrowDown': {
        if (delegate.getKeyBelow) {
          let nextKey: Key | null =
            manager.focusedKey != null
              ? delegate.getKeyBelow(manager.focusedKey)
              : (delegate.getFirstKey?.() ?? null);

          if (nextKey == null && shouldFocusWrap) {
            nextKey = delegate.getFirstKey?.() ?? null;
          }

          if (nextKey != null) {
            e.preventDefault();
            navigateToKey(nextKey, e);
          }
        }
        break;
      }

      case 'ArrowUp': {
        if (delegate.getKeyAbove) {
          let nextKey: Key | null =
            manager.focusedKey != null
              ? delegate.getKeyAbove(manager.focusedKey)
              : (delegate.getLastKey?.() ?? null);

          if (nextKey == null && shouldFocusWrap) {
            nextKey = delegate.getLastKey?.() ?? null;
          }

          if (nextKey != null) {
            e.preventDefault();
            navigateToKey(nextKey, e);
          }
        }
        break;
      }

      case 'ArrowLeft': {
        if (delegate.getKeyLeftOf) {
          let nextKey: Key | null =
            manager.focusedKey != null ? delegate.getKeyLeftOf(manager.focusedKey) : null;

          if (nextKey == null && shouldFocusWrap) {
            nextKey = isRtl
              ? (delegate.getFirstKey?.() ?? null)
              : (delegate.getLastKey?.() ?? null);
          }

          if (nextKey != null) {
            e.preventDefault();
            navigateToKey(nextKey, e, isRtl ? 'first' : 'last');
          }
        }
        break;
      }

      case 'ArrowRight': {
        if (delegate.getKeyRightOf) {
          let nextKey: Key | null =
            manager.focusedKey != null ? delegate.getKeyRightOf(manager.focusedKey) : null;

          if (nextKey == null && shouldFocusWrap) {
            nextKey = isRtl
              ? (delegate.getLastKey?.() ?? null)
              : (delegate.getFirstKey?.() ?? null);
          }

          if (nextKey != null) {
            e.preventDefault();
            navigateToKey(nextKey, e, isRtl ? 'last' : 'first');
          }
        }
        break;
      }

      case 'Home': {
        if (delegate.getFirstKey) {
          e.preventDefault();
          const firstKey: Key | null = delegate.getFirstKey();
          manager.setFocusedKey(firstKey);

          if (firstKey != null) {
            if (isCtrlKeyPressed(e) && e.shiftKey && manager.selectionMode === 'multiple') {
              manager.extendSelection(firstKey);
            } else if (selectOnFocus) {
              manager.replaceSelection(firstKey);
            }
          }
        }
        break;
      }

      case 'End': {
        if (delegate.getLastKey) {
          e.preventDefault();
          const lastKey: Key | null = delegate.getLastKey();
          manager.setFocusedKey(lastKey);

          if (lastKey != null) {
            if (isCtrlKeyPressed(e) && e.shiftKey && manager.selectionMode === 'multiple') {
              manager.extendSelection(lastKey);
            } else if (selectOnFocus) {
              manager.replaceSelection(lastKey);
            }
          }
        }
        break;
      }

      case 'PageDown': {
        if (delegate.getKeyPageBelow && manager.focusedKey != null) {
          const nextKey: Key | null = delegate.getKeyPageBelow(manager.focusedKey);
          if (nextKey != null) {
            e.preventDefault();
            navigateToKey(nextKey, e);
          }
        }
        break;
      }

      case 'PageUp': {
        if (delegate.getKeyPageAbove && manager.focusedKey != null) {
          const nextKey: Key | null = delegate.getKeyPageAbove(manager.focusedKey);
          if (nextKey != null) {
            e.preventDefault();
            navigateToKey(nextKey, e);
          }
        }
        break;
      }

      case 'a': {
        if (isCtrlKeyPressed(e) && manager.selectionMode === 'multiple' && !disallowSelectAll) {
          e.preventDefault();
          manager.selectAll();
        }
        break;
      }

      case 'Escape': {
        if (
          escapeBehavior === 'clearSelection' &&
          !disallowEmptySelection &&
          manager.selectedKeys.size > 0
        ) {
          e.stopPropagation();
          e.preventDefault();
          manager.clearSelection();
        }
        break;
      }

      case 'Tab': {
        if (!allowsTabNavigation && ref.current) {
          if (e.shiftKey) {
            ref.current.focus();
          }
        }
        break;
      }
    }
  });

  const onFocus = useEventCallback((e: FocusEvent): void => {
    if (manager.isFocused) return;

    manager.setFocused(true);

    if (manager.focusedKey == null) {
      const relatedTarget = e.relatedTarget as Element | null;
      const isBackward: boolean =
        relatedTarget != null &&
        Boolean(
          e.currentTarget.compareDocumentPosition(relatedTarget) & Node.DOCUMENT_POSITION_FOLLOWING
        );

      let keyToFocus: Key | null = null;

      if (isBackward) {
        keyToFocus = manager.lastSelectedKey ?? delegate.getLastKey?.() ?? null;
      } else {
        keyToFocus = manager.firstSelectedKey ?? delegate.getFirstKey?.() ?? null;
      }

      if (keyToFocus != null) {
        manager.setFocusedKey(keyToFocus);
        if (selectOnFocus && !manager.isSelected(keyToFocus)) {
          manager.replaceSelection(keyToFocus);
        }
      }
    } else if (effectiveScrollRef.current) {
      effectiveScrollRef.current.scrollTop = scrollPos.current.top;
      effectiveScrollRef.current.scrollLeft = scrollPos.current.left;
    }

    if (manager.focusedKey != null) {
      focusItem(manager.focusedKey);
    }
  });

  const onBlur = useEventCallback((e: FocusEvent): void => {
    const relatedTarget = e.relatedTarget as HTMLElement | null;
    const currentTarget = e.currentTarget as HTMLElement;

    if (!currentTarget.contains(relatedTarget)) {
      manager.setFocused(false);
    }
  });

  const onMouseDown = useEventCallback((e: MouseEvent): void => {
    if (effectiveScrollRef.current === e.target) {
      e.preventDefault();
    }
  });

  // Track scroll position
  useEventListener(
    'scroll',
    (): void => {
      scrollPos.current = {
        top: effectiveScrollRef.current?.scrollTop ?? 0,
        left: effectiveScrollRef.current?.scrollLeft ?? 0
      };
    },
    effectiveScrollRef,
    { passive: true }
  );

  // Auto-focus on mount
  useMount((): void => {
    if (!autoFocus) return;

    let focusedKey: Key | null = null;

    if (autoFocus === 'first') {
      focusedKey = delegate.getFirstKey?.() ?? null;
    } else if (autoFocus === 'last') {
      focusedKey = delegate.getLastKey?.() ?? null;
    }

    if (manager.selectedKeys.size > 0) {
      for (const key of manager.selectedKeys) {
        if (manager.canSelectItem?.(key) !== false) {
          focusedKey = key;
          break;
        }
      }
    }

    manager.setFocused(true);
    manager.setFocusedKey(focusedKey);

    if (focusedKey == null && !shouldUseVirtualFocus && ref.current) {
      ref.current.focus();
    }
  });

  useEffect((): void => {
    if (!manager.isFocused || manager.focusedKey == null) return;
    if (manager.focusedKey === lastFocusedKey.current) return;

    const element: HTMLElement | null =
      ref.current?.querySelector<HTMLElement>(`[data-key="${manager.focusedKey}"]`) ?? null;
    if (element && effectiveScrollRef.current) {
      scrollIntoView(effectiveScrollRef.current, element);
    }

    lastFocusedKey.current = manager.focusedKey;
  }, [manager.isFocused, manager.focusedKey, ref, effectiveScrollRef]);

  useUnmount((): void => {
    if (typeAheadTimeout.current) {
      clearTimeout(typeAheadTimeout.current);
    }
  });

  // Compute tabIndex
  const tabIndex: number | undefined = shouldUseVirtualFocus
    ? undefined
    : manager.focusedKey == null
      ? 0
      : -1;

  return {
    collectionProps: mergeProps({
      onKeyDown,
      onFocus,
      onBlur,
      onMouseDown,
      tabIndex,
      'data-orientation': orientation
    })
  };
}
