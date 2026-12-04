/**
 * Copyright (c) Corinvo, LLC. and affiliates.
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 */

import { Fragment } from 'react';
import { describe, it, expect, vi } from 'vitest';
import { render, renderHook } from '@testing-library/react';
import { flattenChildren, useFlattenedChildren } from '@necto-react/hooks';

import type { ReactNode, ReactElement } from 'react';

const keysOf = (nodes: readonly ReactNode[]): Array<string | null> =>
  nodes.map((node) => (node as ReactElement).key);

const textOf = (nodes: readonly ReactNode[]): string[] =>
  nodes.map((node) =>
    typeof node === 'object' && node !== null
      ? String((node as ReactElement<{ children?: ReactNode }>).props.children)
      : String(node)
  );

describe('flattenChildren', () => {
  it('returns an empty list for no children', () => {
    expect(flattenChildren(undefined)).toEqual([]);
    expect(flattenChildren(null)).toEqual([]);
    expect(flattenChildren([])).toEqual([]);
  });

  it('wraps a single child in a list', () => {
    const result = flattenChildren(<li>one</li>);

    expect(textOf(result)).toEqual(['one']);
  });

  it('leaves out null, undefined and booleans', () => {
    const result = flattenChildren([<li key="a">one</li>, null, undefined, false, true]);

    expect(textOf(result)).toEqual(['one']);
  });

  it('keeps text and numbers', () => {
    const result = flattenChildren(['text', 7, <li key="a">one</li>]);

    expect(result[0]).toBe('text');
    expect(result[1]).toBe(7);
    expect(result).toHaveLength(3);
  });

  it('opens up nested arrays', () => {
    const result = flattenChildren([
      <li key="a">one</li>,
      [<li key="b">two</li>, [<li key="c">three</li>]]
    ]);

    expect(textOf(result)).toEqual(['one', 'two', 'three']);
  });

  it('opens up a fragment', () => {
    const result = flattenChildren(
      <>
        <li>one</li>
        <li>two</li>
      </>
    );

    expect(textOf(result)).toEqual(['one', 'two']);
  });

  it('opens up fragments nested inside fragments and arrays, in order', () => {
    const result = flattenChildren([
      <li key="a">one</li>,
      <Fragment key="group">
        <li>two</li>
        <>
          <li>three</li>
          {[<li key="d">four</li>]}
        </>
      </Fragment>,
      <li key="e">five</li>
    ]);

    expect(textOf(result)).toEqual(['one', 'two', 'three', 'four', 'five']);
  });

  it('drops an empty fragment', () => {
    const result = flattenChildren([<li key="a">one</li>, <Fragment key="empty" />]);

    expect(textOf(result)).toEqual(['one']);
  });

  it('does not open up a component that renders several elements', () => {
    const Pair = (): ReactElement => (
      <>
        <li>one</li>
        <li>two</li>
      </>
    );

    expect(flattenChildren(<Pair />)).toHaveLength(1);
  });

  it('gives every element a unique key', () => {
    const result = flattenChildren([
      <li key="a">one</li>,
      <Fragment key="x">
        <li key="a">two</li>
        <li key="b">three</li>
      </Fragment>,
      <Fragment key="y">
        <li key="a">four</li>
        <li key="b">five</li>
      </Fragment>,
      <>
        <li>six</li>
      </>
    ]);

    const keys = keysOf(result);

    expect(keys).toHaveLength(6);
    expect(keys.every((key) => typeof key === 'string' && key.length > 0)).toBe(true);
    expect(new Set(keys).size).toBe(6);
  });

  it('gives the same keys on every call, so elements keep their state', () => {
    const build = (): ReactNode => [
      <li key="a">one</li>,
      <Fragment key="x">
        <li key="b">two</li>
      </Fragment>
    ];

    expect(keysOf(flattenChildren(build()))).toEqual(keysOf(flattenChildren(build())));
  });

  it('keeps the key of an element when another is added before it in a fragment', () => {
    const before = flattenChildren(
      <Fragment key="x">
        <li key="b">two</li>
      </Fragment>
    );

    const after = flattenChildren(
      <Fragment key="x">
        <li key="a">one</li>
        <li key="b">two</li>
      </Fragment>
    );

    expect(keysOf(after)[1]).toBe(keysOf(before)[0]);
  });

  it('keeps the props of elements found inside a fragment', () => {
    const result = flattenChildren(
      <>
        <li id="first" className="item">
          one
        </li>
      </>
    );

    expect((result[0] as ReactElement<{ id: string; className: string }>).props.id).toBe('first');
    expect((result[0] as ReactElement<{ id: string; className: string }>).props.className).toBe(
      'item'
    );
  });

  it('renders without key warnings', () => {
    const onError = vi.spyOn(console, 'error').mockImplementation(() => {});

    const { container } = render(
      <ul>
        {flattenChildren([
          <li key="a">one</li>,
          <>
            <li>two</li>
            <li>three</li>
          </>
        ])}
      </ul>
    );

    expect(container.querySelectorAll('li')).toHaveLength(3);
    expect(onError).not.toHaveBeenCalled();

    onError.mockRestore();
  });
});

describe('useFlattenedChildren', () => {
  it('returns no items for no children', () => {
    const { result } = renderHook(() => useFlattenedChildren(undefined));

    expect(result.current.items).toEqual([]);
    expect(result.current.children).toEqual([]);
    expect(result.current.count).toBe(0);
  });

  it('gives each element its position, and marks the first and last', () => {
    const { result } = renderHook(() =>
      useFlattenedChildren([
        <li key="a">one</li>,
        <>
          <li>two</li>
        </>,
        <li key="c">three</li>
      ])
    );

    expect(result.current.count).toBe(3);
    expect(result.current.items.map((item) => item.index)).toEqual([0, 1, 2]);
    expect(result.current.items.map((item) => item.isFirst)).toEqual([true, false, false]);
    expect(result.current.items.map((item) => item.isLast)).toEqual([false, false, true]);
    expect(textOf(result.current.items.map((item) => item.element))).toEqual([
      'one',
      'two',
      'three'
    ]);
  });

  it('marks a single element as both first and last', () => {
    const { result } = renderHook(() => useFlattenedChildren(<li>one</li>));

    expect(result.current.items[0].isFirst).toBe(true);
    expect(result.current.items[0].isLast).toBe(true);
  });

  it('leaves text out of the items but keeps it in the children', () => {
    const { result } = renderHook(() =>
      useFlattenedChildren(['before', <li key="a">one</li>, 3, <li key="b">two</li>])
    );

    expect(result.current.count).toBe(2);
    expect(result.current.items.map((item) => item.index)).toEqual([0, 1]);
    expect(result.current.children).toHaveLength(4);
    expect(result.current.children[0]).toBe('before');
  });

  it('gives each item the key of its element', () => {
    const { result } = renderHook(() =>
      useFlattenedChildren([<li key="a">one</li>, <li key="b">two</li>])
    );

    expect(result.current.items.map((item) => item.key)).toEqual(
      result.current.items.map((item) => item.element.key)
    );
    expect(new Set(result.current.items.map((item) => item.key)).size).toBe(2);
  });

  it('returns the same result while the children are the same value', () => {
    const children = [<li key="a">one</li>];
    const { result, rerender } = renderHook(({ value }) => useFlattenedChildren(value), {
      initialProps: { value: children }
    });

    const first = result.current;

    rerender({ value: children });

    expect(result.current).toBe(first);
  });

  it('renumbers when the children change', () => {
    const { result, rerender } = renderHook(({ value }) => useFlattenedChildren(value), {
      initialProps: { value: [<li key="a">one</li>, <li key="c">three</li>] }
    });

    expect(result.current.items[1].element.key).toContain('c');

    rerender({ value: [<li key="a">one</li>, <li key="b">two</li>, <li key="c">three</li>] });

    expect(result.current.count).toBe(3);
    expect(result.current.items[2].element.key).toContain('c');
    expect(result.current.items[2].index).toBe(2);
    expect(result.current.items[2].isLast).toBe(true);
  });

  it('numbers the children of a component in the order they render', () => {
    function List({ children }: { children: ReactNode }): ReactElement {
      const { items } = useFlattenedChildren(children);

      return (
        <ol>
          {items.map(({ element, key, index }) => (
            <li key={key} data-index={index}>
              {element}
            </li>
          ))}
        </ol>
      );
    }

    const { container } = render(
      <List>
        <span>one</span>
        <>
          <span>two</span>
          {[<span key="x">three</span>]}
        </>
        {null}
        <span>four</span>
      </List>
    );

    const rows = Array.from(container.querySelectorAll('li'));

    expect(rows.map((row) => row.getAttribute('data-index'))).toEqual(['0', '1', '2', '3']);
    expect(rows.map((row) => row.textContent)).toEqual(['one', 'two', 'three', 'four']);
  });
});
