/**
 * Copyright (c) Corinvo, LLC. and affiliates.
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 */

import { StrictMode } from 'react';
import { useMount } from '@necto-react/hooks';
import { describe, it, expect, vi } from 'vitest';
import { render, renderHook } from '@testing-library/react';

import type { ReactElement } from 'react';

describe('useMount', () => {
  it('runs the function once, after mounting', () => {
    const fn = vi.fn();

    renderHook(() => useMount(fn));

    expect(fn).toHaveBeenCalledTimes(1);
  });

  it('does not run during render', () => {
    const order: string[] = [];

    renderHook(() => {
      useMount(() => void order.push('mount'));
      order.push('render');
    });

    expect(order).toEqual(['render', 'mount']);
  });

  it('does not run again on later renders', () => {
    const fn = vi.fn();
    const { rerender } = renderHook(() => useMount(fn));

    rerender();
    rerender();

    expect(fn).toHaveBeenCalledTimes(1);
  });

  it('calls the function from the first render, even when a new one is passed later', () => {
    const first = vi.fn();
    const second = vi.fn();
    const { rerender } = renderHook(({ fn }) => useMount(fn), { initialProps: { fn: first } });

    rerender({ fn: second });

    expect(first).toHaveBeenCalledTimes(1);
    expect(second).not.toHaveBeenCalled();
  });

  it('does not run on unmount', () => {
    const fn = vi.fn();
    const { unmount } = renderHook(() => useMount(fn));

    unmount();

    expect(fn).toHaveBeenCalledTimes(1);
  });

  it('runs once for each component that uses it', () => {
    const fn = vi.fn();

    function Item(): ReactElement {
      useMount(fn);

      return <span />;
    }

    render(
      <>
        <Item />
        <Item />
        <Item />
      </>
    );

    expect(fn).toHaveBeenCalledTimes(3);
  });

  it('runs twice in strict mode, which mounts every component twice in development', () => {
    const fn = vi.fn();

    function Item(): ReactElement {
      useMount(fn);

      return <span />;
    }

    render(
      <StrictMode>
        <Item />
      </StrictMode>
    );

    expect(fn).toHaveBeenCalledTimes(2);
  });
});
