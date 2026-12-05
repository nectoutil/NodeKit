/**
 * Copyright (c) Corinvo, LLC. and affiliates.
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 */

import { useSingleSelection } from '@necto-react/hooks';
import { describe, it, expect, vi } from 'vitest';
import { act, renderHook } from '@testing-library/react';

describe('useSingleSelection', () => {
  describe('the selection', () => {
    it('starts with nothing selected', () => {
      const { result } = renderHook(() => useSingleSelection());

      expect(result.current.selectionMode).toBe('single');
      expect(result.current.firstSelectedKey).toBeNull();
      expect(result.current.lastSelectedKey).toBeNull();
      expect(result.current.selectedKeys.size).toBe(0);
      expect(result.current.isSelected('a')).toBe(false);
    });

    it('starts with defaultSelectedKey selected', () => {
      const { result } = renderHook(() => useSingleSelection({ defaultSelectedKey: 'b' }));

      expect(result.current.firstSelectedKey).toBe('b');
      expect(result.current.lastSelectedKey).toBe('b');
      expect([...result.current.selectedKeys]).toEqual(['b']);
      expect(result.current.isSelected('b')).toBe(true);
      expect(result.current.isSelected('a')).toBe(false);
    });

    it('selects an item, replacing the one before', () => {
      const onSelectionChange = vi.fn();
      const { result } = renderHook(() =>
        useSingleSelection({ defaultSelectedKey: 'a', onSelectionChange })
      );

      act(() => result.current.replaceSelection('b'));

      expect([...result.current.selectedKeys]).toEqual(['b']);
      expect(result.current.isSelected('a')).toBe(false);
      expect(onSelectionChange).toHaveBeenCalledWith('b');
    });

    it('toggling and extending also select the one item', () => {
      const { result } = renderHook(() => useSingleSelection({ defaultSelectedKey: 'a' }));

      act(() => result.current.toggleSelection('b'));
      expect([...result.current.selectedKeys]).toEqual(['b']);

      act(() => result.current.extendSelection('c'));
      expect([...result.current.selectedKeys]).toEqual(['c']);
    });

    it('toggling the selected item keeps it selected', () => {
      const { result } = renderHook(() => useSingleSelection({ defaultSelectedKey: 'a' }));

      act(() => result.current.toggleSelection('a'));

      expect(result.current.isSelected('a')).toBe(true);
    });

    it('select all and clear do nothing', () => {
      const onSelectionChange = vi.fn();
      const { result } = renderHook(() =>
        useSingleSelection({ defaultSelectedKey: 'a', onSelectionChange })
      );

      act(() => {
        result.current.selectAll();
        result.current.clearSelection();
      });

      expect([...result.current.selectedKeys]).toEqual(['a']);
      expect(onSelectionChange).not.toHaveBeenCalled();
    });

    it('accepts number keys, and tells 1 from "1"', () => {
      const { result } = renderHook(() => useSingleSelection({ defaultSelectedKey: 1 }));

      expect(result.current.isSelected(1)).toBe(true);
      expect(result.current.isSelected('1')).toBe(false);
    });
  });

  describe('controlled', () => {
    it('follows selectedKey and reports what it wants', () => {
      const onSelectionChange = vi.fn();
      const { result, rerender } = renderHook(
        ({ selectedKey }) => useSingleSelection({ selectedKey, onSelectionChange }),
        { initialProps: { selectedKey: 'a' as string | null } }
      );

      act(() => result.current.replaceSelection('b'));

      expect(onSelectionChange).toHaveBeenCalledWith('b');
      expect(result.current.isSelected('a')).toBe(true);

      rerender({ selectedKey: 'b' });
      expect(result.current.isSelected('b')).toBe(true);
    });

    it('a null selectedKey means nothing is selected, and stays controlled', () => {
      const { result } = renderHook(() => useSingleSelection({ selectedKey: null }));

      act(() => result.current.replaceSelection('a'));

      expect(result.current.selectedKeys.size).toBe(0);
    });
  });

  describe('disabled items', () => {
    it('reports and refuses the disabled keys', () => {
      const onSelectionChange = vi.fn();
      const { result } = renderHook(() =>
        useSingleSelection({ disabledKeys: ['b'], onSelectionChange })
      );

      expect(result.current.isDisabled?.('b')).toBe(true);
      expect(result.current.isDisabled?.('a')).toBe(false);
      expect(result.current.canSelectItem?.('b')).toBe(false);
      expect(result.current.canSelectItem?.('a')).toBe(true);

      act(() => result.current.replaceSelection('b'));

      expect(onSelectionChange).not.toHaveBeenCalled();
      expect(result.current.selectedKeys.size).toBe(0);
    });

    it('takes any iterable of disabled keys', () => {
      const { result } = renderHook(() => useSingleSelection({ disabledKeys: new Set(['a', 2]) }));

      expect(result.current.isDisabled?.('a')).toBe(true);
      expect(result.current.isDisabled?.(2)).toBe(true);
    });

    it('isDisabled turns off every item', () => {
      const onSelectionChange = vi.fn();
      const { result } = renderHook(() =>
        useSingleSelection({ isDisabled: true, onSelectionChange })
      );

      expect(result.current.isDisabled?.('a')).toBe(true);
      expect(result.current.canSelectItem?.('a')).toBe(false);

      act(() => result.current.replaceSelection('a'));

      expect(onSelectionChange).not.toHaveBeenCalled();
    });
  });

  describe('focus', () => {
    it('tracks the focused key without a re-render, and reports it', () => {
      const onFocusChange = vi.fn();
      const { result } = renderHook(() => useSingleSelection({ onFocusChange }));
      const manager = result.current;

      expect(manager.focusedKey).toBeNull();

      act(() => manager.setFocusedKey('b'));

      expect(manager.focusedKey).toBe('b');
      expect(result.current).toBe(manager);
      expect(onFocusChange).toHaveBeenCalledWith('b');

      act(() => manager.setFocusedKey(null));

      expect(manager.focusedKey).toBeNull();
      expect(onFocusChange).toHaveBeenLastCalledWith(null);
    });

    it('tracks whether the collection is focused', () => {
      const { result } = renderHook(() => useSingleSelection());

      expect(result.current.isFocused).toBe(false);

      act(() => result.current.setFocused(true));
      expect(result.current.isFocused).toBe(true);

      act(() => result.current.setFocused(false));
      expect(result.current.isFocused).toBe(false);
    });

    it('keeps the focused key when the selection changes', () => {
      const { result } = renderHook(() => useSingleSelection());

      act(() => result.current.setFocusedKey('b'));
      act(() => result.current.replaceSelection('a'));

      expect(result.current.focusedKey).toBe('b');
    });
  });

  describe('identity', () => {
    it('is the same object between renders while nothing changes', () => {
      const disabledKeys = ['c'];
      const { result, rerender } = renderHook(() =>
        useSingleSelection({ defaultSelectedKey: 'a', disabledKeys })
      );
      const first = result.current;

      rerender();

      expect(result.current).toBe(first);
    });

    it('is a new object when the selection changes, so readers update', () => {
      const { result } = renderHook(() => useSingleSelection({ defaultSelectedKey: 'a' }));
      const first = result.current;

      act(() => result.current.replaceSelection('b'));

      expect(result.current).not.toBe(first);
    });

    it('keeps the same functions when callbacks are passed inline', () => {
      const { result, rerender } = renderHook(() =>
        useSingleSelection({ onSelectionChange: () => {}, onFocusChange: () => {} })
      );
      const { replaceSelection, setFocusedKey } = result.current;

      rerender();

      expect(result.current.replaceSelection).toBe(replaceSelection);
      expect(result.current.setFocusedKey).toBe(setFocusedKey);
    });
  });
});
