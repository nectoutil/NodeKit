/**
 * Copyright (c) Corinvo, LLC. and affiliates.
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 */

import { useRef } from 'react';
import { describe, it, expect } from 'vitest';
import { fireEvent, render, renderHook, screen } from '@testing-library/react';
import {
  useSingleSelection,
  useDOMKeyboardDelegate,
  useCollectionNavigation
} from '@necto-react/hooks';

import type { ReactElement, ReactNode } from 'react';
import type { KeyboardDelegate } from '@necto/types';
import type { UseDOMKeyboardDelegateOptions } from '@necto-react/hooks';

// Renders the items and hands the delegate for them back to the test.
function setup(
  items: ReactNode,
  options?: UseDOMKeyboardDelegateOptions
): { delegate: KeyboardDelegate; rerender: (next: ReactNode) => void } {
  let delegate!: KeyboardDelegate;

  function List({ children }: { children: ReactNode }): ReactElement {
    const ref = useRef<HTMLDivElement>(null);

    delegate = useDOMKeyboardDelegate(ref, options);

    return <div ref={ref}>{children}</div>;
  }

  const view = render(<List>{items}</List>);

  return { delegate, rerender: (next) => view.rerender(<List>{next}</List>) };
}

const ITEMS = (
  <>
    <button data-key="a">Apple</button>
    <button data-key="b">Banana</button>
    <button data-key="c">Cherry</button>
  </>
);

describe('useDOMKeyboardDelegate', () => {
  describe('moving between items', () => {
    it('finds the first and last item', () => {
      const { delegate } = setup(ITEMS);

      expect(delegate.getFirstKey?.()).toBe('a');
      expect(delegate.getLastKey?.()).toBe('c');
    });

    it('finds the next item, in either axis', () => {
      const { delegate } = setup(ITEMS);

      expect(delegate.getKeyRightOf?.('a')).toBe('b');
      expect(delegate.getKeyBelow?.('a')).toBe('b');
      expect(delegate.getKeyRightOf?.('b')).toBe('c');
    });

    it('finds the previous item, in either axis', () => {
      const { delegate } = setup(ITEMS);

      expect(delegate.getKeyLeftOf?.('c')).toBe('b');
      expect(delegate.getKeyAbove?.('c')).toBe('b');
      expect(delegate.getKeyLeftOf?.('b')).toBe('a');
    });

    it('returns null past either end, leaving wrapping to the caller', () => {
      const { delegate } = setup(ITEMS);

      expect(delegate.getKeyRightOf?.('c')).toBeNull();
      expect(delegate.getKeyLeftOf?.('a')).toBeNull();
    });

    it('returns null for a key that is not in the list', () => {
      const { delegate } = setup(ITEMS);

      expect(delegate.getKeyRightOf?.('missing')).toBeNull();
      expect(delegate.getKeyLeftOf?.('missing')).toBeNull();
    });

    it('returns null when there are no items', () => {
      const { delegate } = setup(<span>Nothing here</span>);

      expect(delegate.getFirstKey?.()).toBeNull();
      expect(delegate.getLastKey?.()).toBeNull();
      expect(delegate.getKeyRightOf?.('a')).toBeNull();
    });

    it('matches a number key against the string in the attribute', () => {
      const { delegate } = setup(
        <>
          <button data-key="1">One</button>
          <button data-key="2">Two</button>
        </>
      );

      expect(delegate.getKeyRightOf?.(1)).toBe('2');
    });

    it('finds items nested inside other elements, in DOM order', () => {
      const { delegate } = setup(
        <>
          <div>
            <button data-key="a">Apple</button>
          </div>
          <section>
            <span>
              <button data-key="b">Banana</button>
            </span>
          </section>
        </>
      );

      expect(delegate.getKeyRightOf?.('a')).toBe('b');
    });
  });

  describe('disabled items', () => {
    it('skips items with aria-disabled="true"', () => {
      const { delegate } = setup(
        <>
          <button data-key="a">Apple</button>
          <button data-key="b" aria-disabled="true">
            Banana
          </button>
          <button data-key="c">Cherry</button>
        </>
      );

      expect(delegate.getKeyRightOf?.('a')).toBe('c');
      expect(delegate.getKeyLeftOf?.('c')).toBe('a');
    });

    it('moves on from an item that is itself disabled', () => {
      const { delegate } = setup(
        <>
          <button data-key="a">Apple</button>
          <button data-key="b" aria-disabled="true">
            Banana
          </button>
          <button data-key="c">Cherry</button>
        </>
      );

      expect(delegate.getKeyRightOf?.('b')).toBe('c');
      expect(delegate.getKeyLeftOf?.('b')).toBe('a');
    });

    it('skips several disabled items in a row, and stops at the end', () => {
      const { delegate } = setup(
        <>
          <button data-key="a">Apple</button>
          <button data-key="b" disabled>
            Banana
          </button>
          <button data-key="c" aria-disabled="true">
            Cherry
          </button>
          <button data-key="d">Date</button>
          <button data-key="e" disabled>
            Elderberry
          </button>
        </>
      );

      expect(delegate.getKeyRightOf?.('a')).toBe('d');
      expect(delegate.getKeyLeftOf?.('d')).toBe('a');
      expect(delegate.getKeyRightOf?.('d')).toBeNull();
    });

    it('skips items with the disabled attribute', () => {
      const { delegate } = setup(
        <>
          <button data-key="a" disabled>
            Apple
          </button>
          <button data-key="b">Banana</button>
          <button data-key="c" disabled>
            Cherry
          </button>
        </>
      );

      expect(delegate.getFirstKey?.()).toBe('b');
      expect(delegate.getLastKey?.()).toBe('b');
    });

    it('does not skip aria-disabled="false"', () => {
      const { delegate } = setup(
        <>
          <button data-key="a" aria-disabled="false">
            Apple
          </button>
          <button data-key="b">Banana</button>
        </>
      );

      expect(delegate.getFirstKey?.()).toBe('a');
    });

    it('uses a custom test for which items to skip', () => {
      const { delegate } = setup(
        <>
          <button data-key="a" data-locked="">
            Apple
          </button>
          <button data-key="b" aria-disabled="true">
            Banana
          </button>
        </>,
        { isItemDisabled: (item) => item.hasAttribute('data-locked') }
      );

      expect(delegate.getFirstKey?.()).toBe('b');
    });
  });

  describe('finding items', () => {
    it('uses a custom selector and key attribute', () => {
      const { delegate } = setup(
        <>
          <button data-key="ignored">Ignored</button>
          <li role="option" data-value="x">
            X
          </li>
          <li role="option" data-value="y">
            Y
          </li>
        </>,
        { itemSelector: '[role="option"]', keyAttribute: 'data-value' }
      );

      expect(delegate.getFirstKey?.()).toBe('x');
      expect(delegate.getKeyRightOf?.('x')).toBe('y');
    });

    it('leaves out matched elements that have no key attribute', () => {
      const { delegate } = setup(
        <>
          <button className="item">No key</button>
          <button className="item" data-key="a">
            Apple
          </button>
        </>,
        { itemSelector: '.item' }
      );

      expect(delegate.getFirstKey?.()).toBe('a');
    });

    it('sees items that were added, removed or reordered since the last call', () => {
      const { delegate, rerender } = setup(ITEMS);

      rerender(
        <>
          <button data-key="c">Cherry</button>
          <button data-key="a">Apple</button>
          <button data-key="d">Date</button>
        </>
      );

      expect(delegate.getFirstKey?.()).toBe('c');
      expect(delegate.getKeyRightOf?.('a')).toBe('d');
      expect(delegate.getKeyRightOf?.('b')).toBeNull();
    });

    it('returns null for everything before the container is mounted', () => {
      const { result } = renderHook(() => useDOMKeyboardDelegate({ current: null }));

      expect(result.current.getFirstKey?.()).toBeNull();
      expect(result.current.getKeyRightOf?.('a')).toBeNull();
      expect(result.current.getKeyForSearch?.('a')).toBeNull();
    });
  });

  describe('searching by text', () => {
    it('finds the first item whose text starts with the search', () => {
      const { delegate } = setup(ITEMS);

      expect(delegate.getKeyForSearch?.('ba')).toBe('b');
      expect(delegate.getKeyForSearch?.('c')).toBe('c');
    });

    it('ignores case and surrounding space', () => {
      const { delegate } = setup(ITEMS);

      expect(delegate.getKeyForSearch?.('  CHER ')).toBe('c');
    });

    it('starts after the given key and wraps around', () => {
      const { delegate } = setup(
        <>
          <button data-key="a1">Apple</button>
          <button data-key="b">Banana</button>
          <button data-key="a2">Apricot</button>
        </>
      );

      expect(delegate.getKeyForSearch?.('a')).toBe('a1');
      expect(delegate.getKeyForSearch?.('a', 'a1')).toBe('a2');
      expect(delegate.getKeyForSearch?.('a', 'a2')).toBe('a1');
    });

    it('returns null for no match or an empty search', () => {
      const { delegate } = setup(ITEMS);

      expect(delegate.getKeyForSearch?.('zzz')).toBeNull();
      expect(delegate.getKeyForSearch?.('   ')).toBeNull();
    });

    it('does not match disabled items', () => {
      const { delegate } = setup(
        <>
          <button data-key="a" aria-disabled="true">
            Apple
          </button>
          <button data-key="b">Avocado</button>
        </>
      );

      expect(delegate.getKeyForSearch?.('a')).toBe('b');
    });
  });

  describe('identity', () => {
    it('is the same object between renders, even with an inline disabled test', () => {
      let delegate!: KeyboardDelegate;

      function List(): ReactElement {
        const ref = useRef<HTMLDivElement>(null);

        delegate = useDOMKeyboardDelegate(ref, { isItemDisabled: () => false });

        return <div ref={ref} />;
      }

      const { rerender } = render(<List />);
      const first = delegate;

      rerender(<List />);

      expect(delegate).toBe(first);
    });
  });

  describe('with useSingleSelection and useCollectionNavigation', () => {
    function Segmented({
      disabledKeys,
      mustSelect,
      navigationMustSelect
    }: {
      disabledKeys?: string[];
      mustSelect?: boolean;
      navigationMustSelect?: boolean;
    }): ReactElement {
      const ref = useRef<HTMLDivElement>(null);
      const selectionManager = useSingleSelection({
        defaultSelectedKey: 'day',
        disabledKeys,
        disallowEmptySelection: mustSelect
      });
      const keyboardDelegate = useDOMKeyboardDelegate(ref);

      const { collectionProps } = useCollectionNavigation({
        ref,
        selectionManager,
        keyboardDelegate,
        selectOnFocus: true,
        shouldFocusWrap: true,
        disallowTypeAhead: true,
        orientation: 'horizontal',
        disallowEmptySelection: navigationMustSelect
      });

      return (
        <div ref={ref} role="radiogroup" {...collectionProps} data-testid="group">
          {['day', 'week', 'month'].map((key) => (
            <button
              key={key}
              data-key={key}
              role="radio"
              aria-checked={selectionManager.isSelected(key)}
              aria-disabled={disabledKeys?.includes(key) || undefined}
            >
              {key}
            </button>
          ))}
        </div>
      );
    }

    const checked = (): string[] =>
      screen
        .getAllByRole('radio')
        .filter((item) => item.getAttribute('aria-checked') === 'true')
        .map((item) => item.textContent ?? '');

    const press = (key: string): boolean =>
      fireEvent.keyDown(document.activeElement ?? screen.getByTestId('group'), { key });

    it('arrow keys move the selection through the items', () => {
      render(<Segmented />);
      screen.getByText('day').focus();

      press('ArrowRight');
      expect(checked()).toEqual(['week']);

      press('ArrowRight');
      expect(checked()).toEqual(['month']);

      press('ArrowLeft');
      expect(checked()).toEqual(['week']);
    });

    it('wraps from the last item to the first, and back', () => {
      render(<Segmented />);
      screen.getByText('day').focus();

      press('ArrowLeft');
      expect(checked()).toEqual(['month']);

      press('ArrowRight');
      expect(checked()).toEqual(['day']);
    });

    it('Home and End go to the first and last item', () => {
      render(<Segmented />);
      screen.getByText('day').focus();

      press('End');
      expect(checked()).toEqual(['month']);

      press('Home');
      expect(checked()).toEqual(['day']);
    });

    it('Escape clears the selection when an empty selection is allowed', () => {
      render(<Segmented />);
      screen.getByText('day').focus();

      const wasNotCancelled = press('Escape');

      expect(checked()).toEqual([]);
      expect(wasNotCancelled).toBe(false);
    });

    it('Escape is left alone when the selection manager disallows an empty selection', () => {
      render(<Segmented mustSelect />);
      screen.getByText('day').focus();

      const wasNotCancelled = press('Escape');

      expect(checked()).toEqual(['day']);
      expect(wasNotCancelled).toBe(true);
    });

    it('the option on useCollectionNavigation overrides the selection manager', () => {
      render(<Segmented navigationMustSelect />);
      screen.getByText('day').focus();

      const wasNotCancelled = press('Escape');

      expect(checked()).toEqual(['day']);
      expect(wasNotCancelled).toBe(true);
    });

    it('skips a disabled item', () => {
      render(<Segmented disabledKeys={['week']} />);
      screen.getByText('day').focus();

      press('ArrowRight');

      expect(checked()).toEqual(['month']);
    });
  });
});
