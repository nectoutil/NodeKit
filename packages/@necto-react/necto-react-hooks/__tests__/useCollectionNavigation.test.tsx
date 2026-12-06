/**
 * Copyright (c) Corinvo, LLC. and affiliates.
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 */

import { useRef, useState } from 'react';
import { useCollectionNavigation } from '@necto-react/hooks';
import { afterEach, describe, it, expect, vi } from 'vitest';
import { act, cleanup, fireEvent, render, screen } from '@testing-library/react';

import type { ReactElement } from 'react';
import type { Key, KeyboardDelegate } from '@necto/types';
import type { SelectionManager } from '@necto-react/types';
import type {
  UseCollectionNavigationReturn,
  UseCollectionNavigationOptions
} from '@necto-react/hooks';

type ListProps = Omit<UseCollectionNavigationOptions, 'ref'> & {
  keys?: Key[];
  onRender?: (collection: UseCollectionNavigationReturn) => void;
};

// A list of buttons wired to the hook, with one outside button on each side.
function List({ keys = ['a', 'b', 'c'], onRender, ...options }: ListProps): ReactElement {
  const ref = useRef<HTMLDivElement>(null);
  const collection = useCollectionNavigation({ ref, ...options });

  onRender?.(collection);

  return (
    <>
      <button data-testid="before">Before</button>
      <div ref={ref} data-testid="list" {...collection.collectionProps}>
        {keys.map((key) => (
          <button
            key={key}
            data-testid={`item-${key}`}
            data-selected={collection.isSelected(key) || undefined}
            {...collection.getItemProps(key)}
          >
            Item {String(key).toUpperCase()}
          </button>
        ))}
      </div>
      <button data-testid="after">After</button>
    </>
  );
}

const item = (key: Key): HTMLElement => screen.getByTestId(`item-${key}`);
const list = (): HTMLElement => screen.getByTestId('list');

const press = (key: string, init: KeyboardEventInit = {}): boolean =>
  fireEvent.keyDown(document.activeElement ?? list(), { key, ...init });

const selected = (): string[] =>
  screen
    .getAllByTestId(/^item-/)
    .filter((element) => element.hasAttribute('data-selected'))
    .map((element) => element.getAttribute('data-key') ?? '');

const tabbable = (): string[] =>
  screen
    .getAllByTestId(/^item-/)
    .filter((element) => element.tabIndex === 0)
    .map((element) => element.getAttribute('data-key') ?? '');

describe('useCollectionNavigation', () => {
  afterEach(() => {
    cleanup();
    vi.useRealTimers();
  });

  describe('what it puts on the elements', () => {
    it('gives every item its key, and the collection its orientation', () => {
      render(<List orientation="horizontal" />);

      expect(item('a')).toHaveAttribute('data-key', 'a');
      expect(item('c')).toHaveAttribute('data-key', 'c');
      expect(list()).toHaveAttribute('data-orientation', 'horizontal');
    });

    it('is one tab stop: the collection itself until an item has focus', () => {
      render(<List />);

      expect(list().tabIndex).toBe(0);
      expect(tabbable()).toEqual([]);

      act(() => item('b').focus());

      expect(list().tabIndex).toBe(-1);
      expect(tabbable()).toEqual(['b']);
    });

    it('makes the selected item the tabbable one before anything is focused', () => {
      render(<List defaultSelectedKey="b" />);

      expect(tabbable()).toEqual(['b']);
    });

    it('marks disabled items, and only those', () => {
      render(<List disabledKeys={['b']} />);

      expect(item('b')).toHaveAttribute('aria-disabled', 'true');
      expect(item('a')).not.toHaveAttribute('aria-disabled');
    });

    it('marks every item when the collection is disabled', () => {
      render(<List isDisabled />);

      for (const key of ['a', 'b', 'c']) {
        expect(item(key)).toHaveAttribute('aria-disabled', 'true');
      }
    });
  });

  describe('arrow keys', () => {
    it('up and down move focus in a vertical collection', () => {
      render(<List />);
      act(() => item('a').focus());

      press('ArrowDown');
      expect(item('b')).toHaveFocus();

      press('ArrowDown');
      expect(item('c')).toHaveFocus();

      press('ArrowUp');
      expect(item('b')).toHaveFocus();
    });

    it('left and right do nothing in a vertical collection', () => {
      render(<List />);
      act(() => item('a').focus());

      press('ArrowRight');
      press('ArrowLeft');

      expect(item('a')).toHaveFocus();
    });

    it('left and right move focus in a horizontal collection, and up and down do nothing', () => {
      render(<List orientation="horizontal" />);
      act(() => item('a').focus());

      press('ArrowRight');
      expect(item('b')).toHaveFocus();

      press('ArrowDown');
      press('ArrowUp');
      expect(item('b')).toHaveFocus();

      press('ArrowLeft');
      expect(item('a')).toHaveFocus();
    });

    it('all four move focus when the orientation is both', () => {
      render(<List orientation="both" />);
      act(() => item('a').focus());

      press('ArrowRight');
      expect(item('b')).toHaveFocus();

      press('ArrowDown');
      expect(item('c')).toHaveFocus();

      press('ArrowLeft');
      press('ArrowUp');
      expect(item('a')).toHaveFocus();
    });

    it('stops at the ends without loop', () => {
      render(<List />);
      act(() => item('c').focus());

      press('ArrowDown');
      expect(item('c')).toHaveFocus();

      act(() => item('a').focus());
      press('ArrowUp');
      expect(item('a')).toHaveFocus();
    });

    it('wraps around with loop', () => {
      render(<List loop />);
      act(() => item('c').focus());

      press('ArrowDown');
      expect(item('a')).toHaveFocus();

      press('ArrowUp');
      expect(item('c')).toHaveFocus();
    });

    it('swaps left and right in a right-to-left collection', () => {
      render(<List orientation="horizontal" direction="rtl" loop />);
      act(() => item('a').focus());

      press('ArrowLeft');
      expect(item('b')).toHaveFocus();

      press('ArrowRight');
      expect(item('a')).toHaveFocus();

      press('ArrowRight');
      expect(item('c')).toHaveFocus();
    });

    it('skips disabled items', () => {
      render(<List disabledKeys={['b']} />);
      act(() => item('a').focus());

      press('ArrowDown');

      expect(item('c')).toHaveFocus();
    });

    it('cancels the key press only when it moves focus', () => {
      render(<List />);
      act(() => item('a').focus());

      expect(press('ArrowDown')).toBe(false);

      act(() => item('c').focus());

      expect(press('ArrowDown')).toBe(true);
    });

    it('Home and End go to the first and last enabled item', () => {
      render(<List keys={['a', 'b', 'c', 'd']} disabledKeys={['a', 'd']} />);
      act(() => item('b').focus());

      press('End');
      expect(item('c')).toHaveFocus();

      press('Home');
      expect(item('b')).toHaveFocus();
    });

    it('keeps number keys as numbers', () => {
      const onSelectionChange = vi.fn();
      const onFocusChange = vi.fn();

      render(
        <List
          keys={[1, 2, 3]}
          selectOnFocus
          onFocusChange={onFocusChange}
          onSelectionChange={onSelectionChange}
        />
      );
      act(() => item(1).focus());

      press('ArrowDown');

      expect(onFocusChange).toHaveBeenLastCalledWith(2);
      expect(onSelectionChange).toHaveBeenLastCalledWith(2);
      expect(selected()).toEqual(['2']);
    });
  });

  describe('selection', () => {
    it('starts with defaultSelectedKey selected', () => {
      render(<List defaultSelectedKey="b" />);

      expect(selected()).toEqual(['b']);
    });

    it('clicking an item selects it and reports it', () => {
      const onSelectionChange = vi.fn();

      render(<List onSelectionChange={onSelectionChange} />);
      fireEvent.click(item('b'));

      expect(selected()).toEqual(['b']);
      expect(onSelectionChange).toHaveBeenCalledWith('b');
    });

    it('does not report selecting the item that is already selected', () => {
      const onSelectionChange = vi.fn();

      render(<List defaultSelectedKey="b" onSelectionChange={onSelectionChange} />);
      fireEvent.click(item('b'));

      expect(onSelectionChange).not.toHaveBeenCalled();
    });

    it('does not select on click when selectOnPress is off', () => {
      render(<List selectOnPress={false} />);
      fireEvent.click(item('b'));

      expect(selected()).toEqual([]);
    });

    it('arrow keys leave the selection alone by default', () => {
      render(<List defaultSelectedKey="a" />);
      act(() => item('a').focus());

      press('ArrowDown');

      expect(selected()).toEqual(['a']);
    });

    it('with selectOnFocus, the selection follows the arrow keys, Home and End', () => {
      const onSelectionChange = vi.fn();

      render(<List defaultSelectedKey="a" selectOnFocus onSelectionChange={onSelectionChange} />);
      act(() => item('a').focus());

      press('ArrowDown');
      expect(selected()).toEqual(['b']);

      press('End');
      expect(selected()).toEqual(['c']);

      press('Home');
      expect(selected()).toEqual(['a']);
      expect(onSelectionChange.mock.calls).toEqual([['b'], ['c'], ['a']]);
    });

    it('Enter and Space select the focused item without cancelling the key press', () => {
      render(<List />);
      act(() => item('b').focus());

      expect(press('Enter')).toBe(true);
      expect(selected()).toEqual(['b']);

      act(() => item('c').focus());

      expect(press(' ')).toBe(true);
      expect(selected()).toEqual(['c']);
    });

    it('follows a controlled selectedKey and reports what it wants', () => {
      const onSelectionChange = vi.fn();
      const { rerender } = render(<List selectedKey="a" onSelectionChange={onSelectionChange} />);

      fireEvent.click(item('b'));

      expect(onSelectionChange).toHaveBeenCalledWith('b');
      expect(selected()).toEqual(['a']);

      rerender(<List selectedKey="b" onSelectionChange={onSelectionChange} />);

      expect(selected()).toEqual(['b']);
    });

    it('a controlled null means nothing is selected', () => {
      render(<List selectedKey={null} />);
      fireEvent.click(item('a'));

      expect(selected()).toEqual([]);
    });

    it('does not select a disabled item', () => {
      const onSelectionChange = vi.fn();

      render(<List disabledKeys={['b']} onSelectionChange={onSelectionChange} />);
      fireEvent.click(item('b'));

      expect(selected()).toEqual([]);
      expect(onSelectionChange).not.toHaveBeenCalled();
    });

    it('selects nothing when the collection is disabled', () => {
      render(<List isDisabled />);
      fireEvent.click(item('a'));

      expect(selected()).toEqual([]);
    });

    it('with selectionMode none, nothing is ever selected', () => {
      const onSelectionChange = vi.fn();

      render(
        <List
          selectionMode="none"
          defaultSelectedKey="a"
          selectOnFocus
          onSelectionChange={onSelectionChange}
        />
      );
      act(() => item('a').focus());
      press('ArrowDown');
      fireEvent.click(item('c'));

      expect(selected()).toEqual([]);
      expect(onSelectionChange).not.toHaveBeenCalled();
      expect(item('b')).toHaveFocus();
    });

    it('select and clearSelection work from code', () => {
      let collection!: UseCollectionNavigationReturn;

      render(<List onRender={(value) => (collection = value)} />);

      act(() => collection.select('c'));
      expect(collection.selectedKey).toBe('c');
      expect(selected()).toEqual(['c']);

      act(() => collection.clearSelection());
      expect(collection.selectedKey).toBeNull();
    });
  });

  describe('Escape', () => {
    it('clears the selection and cancels the key press', () => {
      const onSelectionChange = vi.fn();

      render(<List defaultSelectedKey="a" onSelectionChange={onSelectionChange} />);
      act(() => item('a').focus());

      expect(press('Escape')).toBe(false);
      expect(selected()).toEqual([]);
      expect(onSelectionChange).toHaveBeenCalledWith(null);
    });

    it('is left alone when nothing is selected', () => {
      render(<List />);
      act(() => item('a').focus());

      expect(press('Escape')).toBe(true);
    });

    it('is left alone when an empty selection is disallowed', () => {
      render(<List defaultSelectedKey="a" disallowEmptySelection />);
      act(() => item('a').focus());

      expect(press('Escape')).toBe(true);
      expect(selected()).toEqual(['a']);
    });

    it('is left alone when escapeBehavior is none', () => {
      render(<List defaultSelectedKey="a" escapeBehavior="none" />);
      act(() => item('a').focus());

      expect(press('Escape')).toBe(true);
      expect(selected()).toEqual(['a']);
    });
  });

  describe('focus', () => {
    it('reports the focused item, once for each change', () => {
      const onFocusChange = vi.fn();

      render(<List onFocusChange={onFocusChange} />);
      act(() => item('a').focus());
      press('ArrowDown');

      expect(onFocusChange.mock.calls).toEqual([['a'], ['b']]);
    });

    it('returns the focused key', () => {
      let collection!: UseCollectionNavigationReturn;

      render(<List onRender={(value) => (collection = value)} />);

      expect(collection.focusedKey).toBeNull();

      act(() => item('b').focus());

      expect(collection.focusedKey).toBe('b');
    });

    it('focusing the collection itself moves focus to the selected item', () => {
      render(<List defaultSelectedKey="b" />);

      act(() => list().focus());

      expect(item('b')).toHaveFocus();
    });

    it('focusing the collection with nothing selected moves focus to the first item', () => {
      render(<List />);

      act(() => list().focus());

      expect(item('a')).toHaveFocus();
    });

    it('goes to the first enabled item when the selected one is disabled', () => {
      render(<List defaultSelectedKey="a" disabledKeys={['a']} />);

      act(() => list().focus());

      expect(item('b')).toHaveFocus();
    });

    it('clicking another item moves the tab stop to it', () => {
      render(<List />);
      act(() => item('a').focus());
      act(() => item('c').focus());

      expect(tabbable()).toEqual(['c']);

      press('ArrowUp');

      expect(item('b')).toHaveFocus();
    });

    it('comes back to the item it left', () => {
      render(<List />);
      act(() => item('c').focus());
      act(() => screen.getByTestId('after').focus());
      act(() => list().focus());

      expect(item('c')).toHaveFocus();
    });

    it('focus moves there from code', () => {
      let collection!: UseCollectionNavigationReturn;

      render(<List onRender={(value) => (collection = value)} />);

      act(() => collection.focus('c'));

      expect(item('c')).toHaveFocus();
      expect(collection.focusedKey).toBe('c');
    });

    it('does not focus a disabled item from code', () => {
      let collection!: UseCollectionNavigationReturn;

      render(<List disabledKeys={['b']} onRender={(value) => (collection = value)} />);

      act(() => collection.focus('b'));

      expect(collection.focusedKey).toBeNull();
    });

    it('Shift+Tab moves focus to the collection, so the browser leaves it', () => {
      render(<List />);
      act(() => item('c').focus());

      press('Tab', { shiftKey: true });

      expect(list()).toHaveFocus();
    });

    it('leaves Shift+Tab alone when Tab navigation is allowed', () => {
      render(<List allowsTabNavigation />);
      act(() => item('c').focus());

      press('Tab', { shiftKey: true });

      expect(item('c')).toHaveFocus();
    });

    it('calls onFocusItem in place of focusing the element', () => {
      const onFocusItem = vi.fn();

      render(<List onFocusItem={onFocusItem} />);
      act(() => item('a').focus());
      press('ArrowDown');

      expect(onFocusItem).toHaveBeenLastCalledWith('b');
      expect(item('a')).toHaveFocus();
    });
  });

  describe('autoFocus', () => {
    it('does not take focus by default', () => {
      render(<List defaultSelectedKey="b" />);

      expect(item('b')).not.toHaveFocus();
    });

    it('focuses the selected item', () => {
      render(<List autoFocus defaultSelectedKey="b" />);

      expect(item('b')).toHaveFocus();
    });

    it('focuses the first item when nothing is selected', () => {
      render(<List autoFocus />);

      expect(item('a')).toHaveFocus();
    });

    it('focuses the last item when asked for the last', () => {
      render(<List autoFocus="last" />);

      expect(item('c')).toHaveFocus();
    });

    it('focuses the collection itself when it has no items', () => {
      render(<List autoFocus keys={[]} />);

      expect(list()).toHaveFocus();
    });
  });

  describe('type-ahead', () => {
    const Named = (options: Omit<ListProps, 'keys'>): ReactElement => {
      const ref = useRef<HTMLDivElement>(null);
      const collection = useCollectionNavigation({ ref, ...options });

      return (
        <div ref={ref} data-testid="list" {...collection.collectionProps}>
          {['Apple', 'Banana', 'Blueberry', 'Cherry pie'].map((name) => (
            <button key={name} data-testid={`item-${name}`} {...collection.getItemProps(name)}>
              {name}
            </button>
          ))}
        </div>
      );
    };

    it('moves focus to the item whose text starts with what is typed', () => {
      render(<Named />);
      act(() => item('Apple').focus());

      press('c');

      expect(item('Cherry pie')).toHaveFocus();
    });

    it('builds on what was typed just before', () => {
      render(<Named />);
      act(() => item('Apple').focus());

      press('b');
      expect(item('Banana')).toHaveFocus();

      press('l');
      expect(item('Blueberry')).toHaveFocus();
    });

    it('starts over after a pause', () => {
      vi.useFakeTimers();
      render(<Named />);
      act(() => item('Apple').focus());

      press('b');
      act(() => void vi.advanceTimersByTime(600));
      press('c');

      expect(item('Cherry pie')).toHaveFocus();
    });

    it('a space counts as text once something has been typed', () => {
      render(<Named />);
      act(() => item('Apple').focus());

      for (const key of ['c', 'h', 'e', 'r', 'r', 'y', ' ', 'p']) {
        press(key);
      }

      expect(item('Cherry pie')).toHaveFocus();
    });

    it('ignores keys pressed with Control, Meta or Alt', () => {
      render(<Named />);
      act(() => item('Apple').focus());

      press('c', { ctrlKey: true });
      press('c', { metaKey: true });
      press('c', { altKey: true });

      expect(item('Apple')).toHaveFocus();
    });

    it('does nothing when it is turned off', () => {
      render(<Named typeAhead={false} />);
      act(() => item('Apple').focus());

      press('c');

      expect(item('Apple')).toHaveFocus();
    });
  });

  describe('replacing the built-in parts', () => {
    it('uses a keyboard delegate that is passed in', () => {
      // Moves two at a time.
      const keyboardDelegate: KeyboardDelegate = {
        getKeyBelow: (key) => ({ a: 'c', b: 'd' })[String(key)] ?? null,
        getKeyAbove: (key) => ({ c: 'a', d: 'b' })[String(key)] ?? null,
        getFirstKey: () => 'a',
        getLastKey: () => 'd'
      };

      render(<List keys={['a', 'b', 'c', 'd']} keyboardDelegate={keyboardDelegate} />);
      act(() => item('a').focus());

      press('ArrowDown');

      expect(item('c')).toHaveFocus();
    });

    it('returns the delegate and the selection manager it is using', () => {
      const keyboardDelegate: KeyboardDelegate = { getFirstKey: () => 'a' };
      let collection!: UseCollectionNavigationReturn;

      render(
        <List keyboardDelegate={keyboardDelegate} onRender={(value) => (collection = value)} />
      );

      expect(collection.keyboardDelegate).toBe(keyboardDelegate);
      expect(collection.selectionManager.selectionMode).toBe('single');
    });

    it('uses a selection manager that is passed in, and ignores its own selection options', () => {
      function Custom(): ReactElement {
        const [keys, setKeys] = useState<Set<Key>>(new Set(['a']));
        const [focusedKey, setFocusedKey] = useState<Key | null>(null);
        const focused = useRef<Key | null>(null);
        const isFocused = useRef(false);

        const selectionManager: SelectionManager = {
          get focusedKey() {
            return focused.current;
          },
          setFocusedKey(key) {
            focused.current = key;
            setFocusedKey(key);
          },
          get isFocused() {
            return isFocused.current;
          },
          setFocused(value) {
            isFocused.current = value;
          },
          selectionMode: 'multiple',
          selectedKeys: keys,
          firstSelectedKey: [...keys][0] ?? null,
          isSelected: (key) => keys.has(key),
          replaceSelection: (key) => setKeys(new Set([key])),
          extendSelection: (key) => setKeys((previous) => new Set(previous).add(key)),
          toggleSelection: () => {},
          selectAll: () => setKeys(new Set(['a', 'b', 'c'])),
          clearSelection: () => setKeys(new Set())
        };

        void focusedKey;

        return <List selectionManager={selectionManager} defaultSelectedKey="c" />;
      }

      render(<Custom />);

      expect(selected()).toEqual(['a']);

      act(() => item('a').focus());
      press('ArrowDown', { shiftKey: true });

      expect(selected()).toEqual(['a', 'b']);

      // Control on most platforms, Command on macOS.
      press('a', { ctrlKey: true, metaKey: true });

      expect(selected()).toEqual(['a', 'b', 'c']);
    });

    it('takes disallowEmptySelection from a selection manager that has it', () => {
      const clearSelection = vi.fn();

      const selectionManager: SelectionManager = {
        focusedKey: 'a',
        setFocusedKey: () => {},
        isFocused: true,
        setFocused: () => {},
        selectionMode: 'single',
        disallowEmptySelection: true,
        selectedKeys: new Set(['a']),
        isSelected: (key) => key === 'a',
        replaceSelection: () => {},
        extendSelection: () => {},
        toggleSelection: () => {},
        selectAll: () => {},
        clearSelection
      };

      render(<List selectionManager={selectionManager} />);

      expect(fireEvent.keyDown(list(), { key: 'Escape' })).toBe(true);
      expect(clearSelection).not.toHaveBeenCalled();
    });
  });

  describe('virtual focus', () => {
    it('keeps DOM focus on the collection and tracks the item in state', () => {
      let collection!: UseCollectionNavigationReturn;

      render(<List shouldUseVirtualFocus onRender={(value) => (collection = value)} />);

      expect(list()).not.toHaveAttribute('tabindex');
      expect(item('a')).not.toHaveAttribute('tabindex');

      act(() => collection.focus('a'));
      fireEvent.keyDown(list(), { key: 'ArrowDown' });

      expect(collection.focusedKey).toBe('b');
      expect(item('b')).not.toHaveFocus();
    });
  });
});
