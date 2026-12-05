/**
 * Copyright (c) Corinvo, LLC. and affiliates.
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 */

import { useHoverGroup } from '@necto-react/hooks';
import { afterEach, beforeEach, describe, it, expect, vi } from 'vitest';
import { act, cleanup, fireEvent, render, renderHook, screen } from '@testing-library/react';

import type { ReactElement } from 'react';
import type { UseHoverGroupOptions } from '@necto-react/hooks';

// One member of a group: a button that shows a panel while it is open.
function Member({ name, ...options }: UseHoverGroupOptions & { name: string }): ReactElement {
  const { isOpen, hoverProps } = useHoverGroup(options);

  return (
    <div>
      <button {...hoverProps} data-testid={name}>
        {name}
      </button>
      {isOpen && <span data-testid={`${name}-panel`}>{name} panel</span>}
    </div>
  );
}

const enter = (name: string): boolean =>
  fireEvent.pointerEnter(screen.getByTestId(name), { pointerType: 'mouse' });

const panel = (name: string): HTMLElement | null => screen.queryByTestId(`${name}-panel`);
const wait = (ms: number): void => act(() => void vi.advanceTimersByTime(ms));

// The hover hook reports the end of a hover on the next tick, so this lets it run.
const leave = (name: string): void => {
  fireEvent.pointerLeave(screen.getByTestId(name), { pointerType: 'mouse' });
  wait(0);
};

describe('useHoverGroup', () => {
  beforeEach(() => {
    vi.useFakeTimers();
  });

  afterEach(() => {
    cleanup();

    // Lets every group cool down, so one test cannot warm up the next.
    vi.advanceTimersByTime(60_000);
    vi.useRealTimers();
  });

  describe('opening and closing', () => {
    it('starts closed, with props for the element and functions to open and close', () => {
      const { result } = renderHook(() => useHoverGroup());

      expect(result.current.isOpen).toBe(false);
      expect(typeof result.current.open).toBe('function');
      expect(typeof result.current.close).toBe('function');
      expect(typeof result.current.hoverProps).toBe('object');
    });

    it('opens at once when there is no delay', () => {
      const { result } = renderHook(() => useHoverGroup());

      act(() => result.current.open());

      expect(result.current.isOpen).toBe(true);
    });

    it('waits for the delay before opening', () => {
      const { result } = renderHook(() => useHoverGroup({ delay: 300 }));

      act(() => result.current.open());
      wait(299);
      expect(result.current.isOpen).toBe(false);

      wait(1);
      expect(result.current.isOpen).toBe(true);
    });

    it('open(true) skips the delay', () => {
      const { result } = renderHook(() => useHoverGroup({ delay: 300 }));

      act(() => result.current.open(true));

      expect(result.current.isOpen).toBe(true);
    });

    it('closes at once when there is no close delay', () => {
      const { result } = renderHook(() => useHoverGroup({ defaultOpen: true }));

      act(() => result.current.close());

      expect(result.current.isOpen).toBe(false);
    });

    it('waits for the close delay before closing', () => {
      const { result } = renderHook(() => useHoverGroup({ closeDelay: 200 }));

      act(() => result.current.open());
      act(() => result.current.close());
      wait(199);
      expect(result.current.isOpen).toBe(true);

      wait(1);
      expect(result.current.isOpen).toBe(false);
    });

    it('close(true) skips the close delay', () => {
      const { result } = renderHook(() => useHoverGroup({ closeDelay: 200 }));

      act(() => result.current.open());
      act(() => result.current.close(true));

      expect(result.current.isOpen).toBe(false);
    });

    it('stays open when it is opened again during the close delay', () => {
      const { result } = renderHook(() => useHoverGroup({ delay: 300, closeDelay: 200 }));

      act(() => result.current.open(true));
      act(() => result.current.close());
      wait(100);
      act(() => result.current.open());
      wait(500);

      expect(result.current.isOpen).toBe(true);
    });

    it('never opens when it is closed before the delay runs out', () => {
      const { result } = renderHook(() => useHoverGroup({ delay: 300 }));

      act(() => result.current.open());
      wait(100);
      act(() => result.current.close());
      wait(1000);

      expect(result.current.isOpen).toBe(false);
    });

    it('starts open with defaultOpen', () => {
      const { result } = renderHook(() => useHoverGroup({ defaultOpen: true }));

      expect(result.current.isOpen).toBe(true);
    });
  });

  describe('hovering', () => {
    it('opens on pointer enter and closes on pointer leave', () => {
      render(<Member name="a" />);

      enter('a');
      expect(panel('a')).not.toBeNull();

      leave('a');
      expect(panel('a')).toBeNull();
    });

    it('respects the delay and the close delay', () => {
      render(<Member name="a" delay={300} closeDelay={200} />);

      enter('a');
      wait(299);
      expect(panel('a')).toBeNull();

      wait(1);
      expect(panel('a')).not.toBeNull();

      leave('a');
      wait(199);
      expect(panel('a')).not.toBeNull();

      wait(1);
      expect(panel('a')).toBeNull();
    });

    it('ignores hovering while disabled, but open and close still work', () => {
      const { result } = renderHook(() => useHoverGroup({ isDisabled: true }));

      render(<Member name="a" isDisabled />);

      enter('a');
      expect(panel('a')).toBeNull();

      act(() => result.current.open());
      expect(result.current.isOpen).toBe(true);
    });

    it('marks the element with the name of its group', () => {
      render(
        <>
          <Member name="a" />
          <Member name="b" group="nav" />
          <Member name="c" group="nav" />
        </>
      );

      expect(screen.getByTestId('a').getAttribute('data-necto-hover-group')).toBe('default');
      expect(screen.getByTestId('b').getAttribute('data-necto-hover-group')).toBe('nav');
      expect(document.querySelectorAll('[data-necto-hover-group="nav"]')).toHaveLength(2);
    });

    it('keeps the group attribute while disabled and when the group changes', () => {
      const { rerender } = render(<Member name="a" group="nav" isDisabled />);

      expect(screen.getByTestId('a').getAttribute('data-necto-hover-group')).toBe('nav');

      rerender(<Member name="a" group="toolbar" isDisabled />);

      expect(screen.getByTestId('a').getAttribute('data-necto-hover-group')).toBe('toolbar');
    });

    it('ignores touch, which has no hover', () => {
      render(<Member name="a" />);

      fireEvent.pointerEnter(screen.getByTestId('a'), { pointerType: 'touch' });

      expect(panel('a')).toBeNull();
    });
  });

  describe('one open at a time', () => {
    it('closes the open member when another one opens', () => {
      render(
        <>
          <Member name="a" />
          <Member name="b" />
        </>
      );

      enter('a');
      expect(panel('a')).not.toBeNull();

      enter('b');
      expect(panel('a')).toBeNull();
      expect(panel('b')).not.toBeNull();
    });

    it('closes the other at once, without waiting for its close delay', () => {
      render(
        <>
          <Member name="a" closeDelay={500} />
          <Member name="b" closeDelay={500} />
        </>
      );

      enter('a');
      leave('a');
      enter('b');

      expect(panel('a')).toBeNull();
      expect(panel('b')).not.toBeNull();
    });

    it('cancels a member that was still waiting to open', () => {
      render(
        <>
          <Member name="a" delay={300} />
          <Member name="b" delay={300} />
        </>
      );

      enter('a');
      wait(100);
      leave('a');
      enter('b');
      wait(300);

      expect(panel('a')).toBeNull();
      expect(panel('b')).not.toBeNull();
    });

    it('a late close from one member does not cancel another that is waiting to open', () => {
      const first = renderHook(() => useHoverGroup({ group: 'late', delay: 300 }));
      const second = renderHook(() => useHoverGroup({ group: 'late', delay: 300 }));

      act(() => first.result.current.open());
      act(() => second.result.current.open());
      act(() => first.result.current.close());
      wait(300);

      expect(first.result.current.isOpen).toBe(false);
      expect(second.result.current.isOpen).toBe(true);
    });

    it('a late close from a replaced member does not cool the group down', () => {
      const first = renderHook(() => useHoverGroup({ group: 'replaced', delay: 300 }));
      const second = renderHook(() => useHoverGroup({ group: 'replaced', delay: 300 }));
      const third = renderHook(() => useHoverGroup({ group: 'replaced', delay: 300 }));

      act(() => first.result.current.open(true));
      act(() => second.result.current.open());
      act(() => first.result.current.close());
      wait(1000);

      expect(second.result.current.isOpen).toBe(true);

      act(() => third.result.current.open());

      expect(third.result.current.isOpen).toBe(true);
      expect(second.result.current.isOpen).toBe(false);
    });

    it('a member that starts out open is closed when another opens', () => {
      const first = renderHook(() => useHoverGroup({ group: 'initial', defaultOpen: true }));
      const second = renderHook(() => useHoverGroup({ group: 'initial' }));

      act(() => second.result.current.open());

      expect(first.result.current.isOpen).toBe(false);
      expect(second.result.current.isOpen).toBe(true);
    });

    it('a member that starts out open warms the group', () => {
      renderHook(() => useHoverGroup({ group: 'warm-start', defaultOpen: true }));
      const second = renderHook(() => useHoverGroup({ group: 'warm-start', delay: 300 }));

      act(() => second.result.current.open());

      expect(second.result.current.isOpen).toBe(true);
    });

    it('a member opened through its controlled prop is asked to close when another opens', () => {
      const onOpenChange = vi.fn();
      const first = renderHook(
        ({ isOpen }) => useHoverGroup({ group: 'controlled-open', isOpen, onOpenChange }),
        { initialProps: { isOpen: false } }
      );
      const second = renderHook(() => useHoverGroup({ group: 'controlled-open' }));

      first.rerender({ isOpen: true });
      act(() => second.result.current.open());

      expect(onOpenChange).toHaveBeenCalledWith(false);
      expect(second.result.current.isOpen).toBe(true);
    });

    it('opening a member through its controlled prop closes the one that was open', () => {
      const first = renderHook(() => useHoverGroup({ group: 'controlled-take' }));
      const second = renderHook(
        ({ isOpen }) => useHoverGroup({ group: 'controlled-take', isOpen }),
        {
          initialProps: { isOpen: false }
        }
      );

      act(() => first.result.current.open());
      second.rerender({ isOpen: true });

      expect(first.result.current.isOpen).toBe(false);
    });

    it('never has more than one open across many members', () => {
      const names = ['a', 'b', 'c', 'd', 'e'];

      render(
        <>
          {names.map((name) => (
            <Member key={name} name={name} />
          ))}
        </>
      );

      for (const name of names) {
        enter(name);

        expect(names.filter((other) => panel(other) !== null)).toEqual([name]);
      }
    });

    it('members of different groups do not close each other', () => {
      render(
        <>
          <Member name="a" group="nav" />
          <Member name="b" group="toolbar" />
        </>
      );

      enter('a');
      enter('b');

      expect(panel('a')).not.toBeNull();
      expect(panel('b')).not.toBeNull();
    });

    it('members with no group share the default one', () => {
      render(
        <>
          <Member name="a" />
          <Member name="b" group="default" />
        </>
      );

      enter('a');
      enter('b');

      expect(panel('a')).toBeNull();
      expect(panel('b')).not.toBeNull();
    });

    it('open() from code also closes the others', () => {
      const first = renderHook(() => useHoverGroup({ group: 'code' }));
      const second = renderHook(() => useHoverGroup({ group: 'code' }));

      act(() => first.result.current.open());
      act(() => second.result.current.open());

      expect(first.result.current.isOpen).toBe(false);
      expect(second.result.current.isOpen).toBe(true);
    });
  });

  describe('warm-up', () => {
    it('opens the next member without its delay once one has been shown', () => {
      render(
        <>
          <Member name="a" delay={300} />
          <Member name="b" delay={300} />
        </>
      );

      enter('a');
      wait(300);
      leave('a');
      enter('b');

      expect(panel('b')).not.toBeNull();
    });

    it('applies the delay again after the cooldown has passed', () => {
      render(
        <>
          <Member name="a" delay={300} cooldown={150} />
          <Member name="b" delay={300} cooldown={150} />
        </>
      );

      enter('a');
      wait(300);
      leave('a');
      wait(150);
      enter('b');

      expect(panel('b')).toBeNull();

      wait(300);
      expect(panel('b')).not.toBeNull();
    });

    it('stays warm just until the cooldown ends', () => {
      render(
        <>
          <Member name="a" delay={300} cooldown={400} />
          <Member name="b" delay={300} cooldown={400} />
        </>
      );

      enter('a');
      wait(300);
      leave('a');
      wait(399);
      enter('b');

      expect(panel('b')).not.toBeNull();
    });

    it('uses the close delay as the cooldown when it is longer', () => {
      render(
        <>
          <Member name="a" delay={300} closeDelay={500} cooldown={150} />
          <Member name="b" delay={300} closeDelay={500} cooldown={150} />
        </>
      );

      enter('a');
      wait(300);
      leave('a');
      wait(400);
      enter('b');

      expect(panel('b')).not.toBeNull();
    });

    it('one group being warm does not warm another', () => {
      render(
        <>
          <Member name="a" group="nav" delay={300} />
          <Member name="b" group="toolbar" delay={300} />
        </>
      );

      enter('a');
      wait(300);
      enter('b');

      expect(panel('b')).toBeNull();

      wait(300);
      expect(panel('b')).not.toBeNull();
    });

    it('open(true) warms the group for the next member', () => {
      const first = renderHook(() => useHoverGroup({ group: 'focus', delay: 300 }));
      const second = renderHook(() => useHoverGroup({ group: 'focus', delay: 300 }));

      act(() => first.result.current.open(true));
      act(() => second.result.current.open());

      expect(second.result.current.isOpen).toBe(true);
    });
  });

  describe('controlled', () => {
    it('follows the isOpen option and reports what it wants', () => {
      const onOpenChange = vi.fn();
      const { result, rerender } = renderHook(
        ({ isOpen }) => useHoverGroup({ isOpen, onOpenChange }),
        { initialProps: { isOpen: false } }
      );

      act(() => result.current.open());

      expect(onOpenChange).toHaveBeenLastCalledWith(true);
      expect(result.current.isOpen).toBe(false);

      rerender({ isOpen: true });
      expect(result.current.isOpen).toBe(true);

      act(() => result.current.close());
      expect(onOpenChange).toHaveBeenLastCalledWith(false);
      expect(result.current.isOpen).toBe(true);
    });

    it('calls onOpenChange when uncontrolled too', () => {
      const onOpenChange = vi.fn();
      const { result } = renderHook(() => useHoverGroup({ onOpenChange }));

      act(() => result.current.open());
      act(() => result.current.close());

      expect(onOpenChange.mock.calls).toEqual([[true], [false]]);
    });

    it('asks a controlled member to close when another opens', () => {
      const onOpenChange = vi.fn();

      render(
        <>
          <Member name="a" isOpen onOpenChange={onOpenChange} />
          <Member name="b" />
        </>
      );

      enter('a');
      onOpenChange.mockClear();
      enter('b');

      expect(onOpenChange).toHaveBeenCalledWith(false);
    });
  });

  describe('stability and cleanup', () => {
    it('keeps the same open and close functions between renders', () => {
      const { result, rerender } = renderHook(({ delay }) => useHoverGroup({ delay }), {
        initialProps: { delay: 100 }
      });

      const { open, close } = result.current;

      rerender({ delay: 500 });

      expect(result.current.open).toBe(open);
      expect(result.current.close).toBe(close);
    });

    it('uses the latest options without needing new functions', () => {
      const { result, rerender } = renderHook(({ delay }) => useHoverGroup({ delay }), {
        initialProps: { delay: 1000 }
      });

      rerender({ delay: 0 });
      act(() => result.current.open());

      expect(result.current.isOpen).toBe(true);
    });

    it('stays a member of its group when its timing options change', () => {
      const first = renderHook(
        ({ cooldown }) => useHoverGroup({ group: 'retimed', cooldown, closeDelay: 200 }),
        { initialProps: { cooldown: 150 } }
      );
      const second = renderHook(() => useHoverGroup({ group: 'retimed' }));

      act(() => first.result.current.open());
      first.rerender({ cooldown: 400 });
      act(() => second.result.current.open());

      expect(first.result.current.isOpen).toBe(false);
      expect(second.result.current.isOpen).toBe(true);
    });

    it('keeps a pending close when its timing options change', () => {
      const { result, rerender } = renderHook(
        ({ cooldown }) => useHoverGroup({ group: 'retimed-close', cooldown, closeDelay: 200 }),
        { initialProps: { cooldown: 150 } }
      );

      act(() => result.current.open());
      act(() => result.current.close());
      rerender({ cooldown: 400 });
      wait(200);

      expect(result.current.isOpen).toBe(false);
    });

    it('moves to the new group when its group changes while open', () => {
      const first = renderHook(({ group }) => useHoverGroup({ group }), {
        initialProps: { group: 'old-group' }
      });
      const inOld = renderHook(() => useHoverGroup({ group: 'old-group' }));
      const inNew = renderHook(() => useHoverGroup({ group: 'new-group' }));

      act(() => first.result.current.open());
      first.rerender({ group: 'new-group' });

      act(() => inOld.result.current.open());
      expect(first.result.current.isOpen).toBe(true);

      act(() => inNew.result.current.open());
      expect(first.result.current.isOpen).toBe(false);
    });

    it('does not open or call back after it has unmounted', () => {
      const onOpenChange = vi.fn();
      const { result, unmount } = renderHook(() =>
        useHoverGroup({ group: 'gone', delay: 300, closeDelay: 200, onOpenChange })
      );

      act(() => result.current.open());
      unmount();
      wait(1000);

      expect(onOpenChange).not.toHaveBeenCalled();
    });

    it('does not close after unmounting during the close delay', () => {
      const onOpenChange = vi.fn();
      const { result, unmount } = renderHook(() =>
        useHoverGroup({ group: 'gone', closeDelay: 200, onOpenChange })
      );

      act(() => result.current.open());
      act(() => result.current.close());
      onOpenChange.mockClear();
      unmount();
      wait(1000);

      expect(onOpenChange).not.toHaveBeenCalled();
    });

    it('a member that unmounts while open does not leave the group warm for good', () => {
      const first = renderHook(() => useHoverGroup({ group: 'leaving', delay: 300 }));
      const second = renderHook(() => useHoverGroup({ group: 'leaving', delay: 300 }));

      act(() => first.result.current.open(true));
      first.unmount();
      wait(150);
      act(() => second.result.current.open());

      expect(second.result.current.isOpen).toBe(false);

      wait(300);
      expect(second.result.current.isOpen).toBe(true);
    });

    it('the remaining members keep working after one unmounts', () => {
      const { rerender } = render(
        <>
          <Member name="a" />
          <Member name="b" />
        </>
      );

      enter('a');
      rerender(<Member name="b" />);
      enter('b');

      expect(panel('b')).not.toBeNull();

      leave('b');
      expect(panel('b')).toBeNull();
    });
  });
});
