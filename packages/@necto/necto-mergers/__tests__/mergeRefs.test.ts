/**
 * Copyright (c) Corinvo, LLC. and affiliates.
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 */

import { describe, expect, it, vi } from 'vitest';

import { mergeRefs } from '../src/mergeRefs';

// Stand-ins for the two kinds of ref object. A Vue ref keeps `value` on its
// prototype as an accessor, so one test uses a class to match that.
const currentRef = <T>(): { current: T | null } => ({ current: null });
const valueRef = <T>(): { value: T | null } => ({ value: null });

class AccessorRef<T> {
  private inner: T | null = null;

  get value(): T | null {
    return this.inner;
  }

  set value(next: T | null) {
    this.inner = next;
  }
}

const element = { tagName: 'DIV' };

describe('mergeRefs', () => {
  describe('what it writes to', () => {
    it('calls function refs with the value', () => {
      const first = vi.fn();
      const second = vi.fn();

      mergeRefs(first, second)(element);

      expect(first).toHaveBeenCalledWith(element);
      expect(second).toHaveBeenCalledWith(element);
    });

    it('sets `current` on React-style ref objects', () => {
      const first = currentRef();
      const second = currentRef();

      mergeRefs(first, second)(element);

      expect(first.current).toBe(element);
      expect(second.current).toBe(element);
    });

    it('sets `value` on Vue-style ref objects', () => {
      const first = valueRef();
      const second = valueRef();

      mergeRefs(first, second)(element);

      expect(first.value).toBe(element);
      expect(second.value).toBe(element);
    });

    it('sets `value` when it is an accessor on the prototype', () => {
      const ref = new AccessorRef<typeof element>();

      mergeRefs(ref, vi.fn())(element);

      expect(ref.value).toBe(element);
    });

    it('writes to a mix of all three kinds', () => {
      const callback = vi.fn();
      const react = currentRef();
      const vue = valueRef();

      mergeRefs(callback, react, vue)(element);

      expect(callback).toHaveBeenCalledWith(element);
      expect(react.current).toBe(element);
      expect(vue.value).toBe(element);
    });

    it('skips null and undefined', () => {
      const ref = currentRef();

      expect(() => mergeRefs(null, ref, undefined)(element)).not.toThrow();
      expect(ref.current).toBe(element);
    });

    it('prefers `current` on an object that has both', () => {
      const ref = { current: null as unknown, value: 'untouched' as unknown };

      mergeRefs(ref, vi.fn())(element);

      expect(ref.current).toBe(element);
      expect(ref.value).toBe('untouched');
    });

    it('leaves an object with neither key alone', () => {
      const other = { something: 1 };

      expect(() => mergeRefs(other as never, vi.fn())(element)).not.toThrow();
      expect(other).toEqual({ something: 1 });
    });

    it('calls the refs in the order they were given', () => {
      const order: string[] = [];

      mergeRefs(
        () => void order.push('first'),
        () => void order.push('second'),
        () => void order.push('third')
      )(element);

      expect(order).toEqual(['first', 'second', 'third']);
    });
  });

  describe('what it returns', () => {
    it('always returns a function, which both frameworks accept as a ref', () => {
      expect(typeof mergeRefs()).toBe('function');
      expect(typeof mergeRefs(currentRef())).toBe('function');
      expect(typeof mergeRefs(valueRef())).toBe('function');
      expect(typeof mergeRefs(currentRef(), valueRef())).toBe('function');
    });

    it('returns a single function ref as it is', () => {
      const callback = vi.fn();

      expect(mergeRefs(callback)).toBe(callback);
    });

    it('wraps a single ref object, so the result can still be called', () => {
      const react = currentRef();
      const vue = valueRef();

      mergeRefs(react)(element);
      mergeRefs(vue)(element);

      expect(react.current).toBe(element);
      expect(vue.value).toBe(element);
    });

    it('does nothing when given no refs', () => {
      expect(mergeRefs()(element)).toBeUndefined();
    });
  });

  describe('unmounting', () => {
    it('passes null on, which clears ref objects', () => {
      const callback = vi.fn();
      const react = currentRef();
      const vue = valueRef();
      const merged = mergeRefs(callback, react, vue);

      merged(element);
      merged(null);

      expect(callback).toHaveBeenLastCalledWith(null);
      expect(react.current).toBeNull();
      expect(vue.value).toBeNull();
    });

    it('returns nothing when no ref returns a cleanup function', () => {
      expect(mergeRefs(vi.fn(), currentRef(), valueRef())(element)).toBeUndefined();
    });

    it('returns a cleanup function when a ref does, and runs that cleanup', () => {
      const cleanup = vi.fn();
      const withCleanup = vi.fn(() => cleanup);

      const result = mergeRefs(withCleanup, currentRef())(element);

      expect(typeof result).toBe('function');

      (result as () => void)();

      expect(cleanup).toHaveBeenCalledTimes(1);
      expect(withCleanup).toHaveBeenCalledTimes(1);
    });

    it('the merged cleanup clears the refs that have no cleanup of their own', () => {
      const plain = vi.fn();
      const react = currentRef();
      const vue = valueRef();

      const result = mergeRefs(() => vi.fn(), plain, react, vue)(element);

      (result as () => void)();

      expect(plain).toHaveBeenLastCalledWith(null);
      expect(react.current).toBeNull();
      expect(vue.value).toBeNull();
    });

    it('runs every cleanup when several refs return one', () => {
      const first = vi.fn();
      const second = vi.fn();

      const result = mergeRefs(
        () => first,
        () => second
      )(element);

      (result as () => void)();

      expect(first).toHaveBeenCalledTimes(1);
      expect(second).toHaveBeenCalledTimes(1);
    });

    it('does not call a ref with null as well as running its cleanup', () => {
      const withCleanup = vi.fn(() => vi.fn());

      const result = mergeRefs(withCleanup, currentRef())(element);

      (result as () => void)();

      expect(withCleanup).toHaveBeenCalledTimes(1);
      expect(withCleanup).not.toHaveBeenCalledWith(null);
    });
  });
});
