/**
 * Copyright (c) Corinvo, LLC. and affiliates.
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 */

import { describe, expect, expectTypeOf, it } from 'vitest';

import { mergeDefaults } from '../src/mergeDefaults';

interface Options {
  delay?: number;
  label?: string | null;
  trigger?: 'hover' | 'focus';
  isDisabled?: boolean;
  style?: { color?: string; size?: number };
  items?: string[];
  onChange?: (value: number) => void;
  id: string;
}

describe('mergeDefaults', () => {
  describe('filling in what is missing', () => {
    it('uses the default for a key that is absent', () => {
      const options: Options = { id: 'a' };

      expect(mergeDefaults(options, { delay: 300 })).toEqual({ id: 'a', delay: 300 });
    });

    it('uses the default for a key that is undefined', () => {
      const options: Options = { id: 'a', delay: undefined };

      expect(mergeDefaults(options, { delay: 300 }).delay).toBe(300);
    });

    it('keeps a value the object already has', () => {
      const options: Options = { id: 'a', delay: 50, trigger: 'focus' };

      expect(mergeDefaults(options, { delay: 300, trigger: 'hover' })).toEqual({
        id: 'a',
        delay: 50,
        trigger: 'focus'
      });
    });

    it('keeps keys that have no default', () => {
      const onChange = (): void => {};
      const options: Options = { id: 'a', onChange };

      expect(mergeDefaults(options, { delay: 300 }).onChange).toBe(onChange);
    });

    it('applies several defaults at once', () => {
      const options: Options = { id: 'a', isDisabled: true };

      expect(mergeDefaults(options, { delay: 300, trigger: 'hover', isDisabled: false })).toEqual({
        id: 'a',
        delay: 300,
        trigger: 'hover',
        isDisabled: true
      });
    });

    it('returns the defaults for a null or undefined object', () => {
      expect(mergeDefaults(null as Options | null, { delay: 300 })).toEqual({ delay: 300 });
      expect(mergeDefaults(undefined as Options | undefined, { delay: 300 })).toEqual({
        delay: 300
      });
    });

    it('returns a copy of the object when there are no defaults', () => {
      const options: Options = { id: 'a', delay: 50 };
      const result = mergeDefaults(options, {});

      expect(result).toEqual(options);
      expect(result).not.toBe(options);
    });
  });

  describe('values that are kept, not replaced', () => {
    it('keeps null, because it was passed on purpose', () => {
      const options: Options = { id: 'a', label: null };

      expect(mergeDefaults(options, { label: 'Untitled' }).label).toBeNull();
    });

    it('keeps 0, false and the empty string', () => {
      const options: Options = { id: '', delay: 0, isDisabled: false, label: '' };

      expect(mergeDefaults(options, { delay: 300, isDisabled: true, label: 'Untitled' })).toEqual({
        id: '',
        delay: 0,
        isDisabled: false,
        label: ''
      });
    });

    it('keeps NaN', () => {
      const options: Options = { id: 'a', delay: Number.NaN };

      expect(mergeDefaults(options, { delay: 300 }).delay).toBeNaN();
    });
  });

  describe('objects and arrays are not merged', () => {
    it('uses the object from the source whole', () => {
      const options: Options = { id: 'a', style: { color: 'red' } };
      const result = mergeDefaults(options, { style: { color: 'blue', size: 12 } });

      expect(result.style).toEqual({ color: 'red' });
      expect(result.style).toBe(options.style);
    });

    it('uses the array from the source whole', () => {
      const options: Options = { id: 'a', items: ['b'] };
      const result = mergeDefaults(options, { items: ['a'] });

      expect(result.items).toEqual(['b']);
      expect(result.items).toBe(options.items);
    });

    it('uses the default object when the source has none', () => {
      const style = { color: 'blue', size: 12 };

      expect(mergeDefaults({ id: 'a' } as Options, { style }).style).toBe(style);
    });

    it('keeps an empty array or object from the source', () => {
      const options: Options = { id: 'a', items: [], style: {} };
      const result = mergeDefaults(options, { items: ['a'], style: { size: 12 } });

      expect(result.items).toEqual([]);
      expect(result.style).toEqual({});
    });
  });

  describe('what it leaves alone', () => {
    it('does not change the object or the defaults', () => {
      const options: Options = { id: 'a', delay: undefined };
      const defaults = { delay: 300, trigger: 'hover' } as const;

      mergeDefaults(options, defaults);

      expect(options).toEqual({ id: 'a', delay: undefined });
      expect(defaults).toEqual({ delay: 300, trigger: 'hover' });
    });

    it('returns a new object every time', () => {
      const options: Options = { id: 'a' };
      const defaults = { delay: 300 };

      expect(mergeDefaults(options, defaults)).not.toBe(mergeDefaults(options, defaults));
      expect(mergeDefaults(options, defaults)).not.toBe(defaults);
    });

    it('ignores inherited and symbol keys on the object', () => {
      const tag = Symbol('tag');
      const options = Object.create({ delay: 50 }) as Options & { [tag]?: number };

      options.id = 'a';
      options[tag] = 1;

      const result = mergeDefaults(options, { delay: 300 });

      expect(result.delay).toBe(300);
      expect(tag in result).toBe(false);
    });

    it('does not let a "__proto__" key replace the prototype of the result', () => {
      const options = JSON.parse('{"id":"a","__proto__":{"polluted":true}}') as Options;
      const result = mergeDefaults(options, { delay: 300 });

      expect(Object.getPrototypeOf(result)).toBe(Object.prototype);
      expect((result as { polluted?: boolean }).polluted).toBeUndefined();
      expect(({} as { polluted?: boolean }).polluted).toBeUndefined();
    });

    it('reads a getter on the object once', () => {
      let reads = 0;

      const options = {
        id: 'a',
        get delay(): number {
          reads += 1;

          return 50;
        }
      };

      expect(mergeDefaults(options as Options, { delay: 300 }).delay).toBe(50);
      expect(reads).toBe(1);
    });
  });

  describe('types', () => {
    it('makes every key that has a default non-optional', () => {
      const result = mergeDefaults({ id: 'a' } as Options, { delay: 300, trigger: 'hover' });

      expectTypeOf(result.delay).toEqualTypeOf<number>();
      expectTypeOf(result.trigger).toEqualTypeOf<'hover' | 'focus'>();
    });

    it('leaves the other keys as they were', () => {
      const result = mergeDefaults({ id: 'a' } as Options, { delay: 300 });

      expectTypeOf(result.id).toEqualTypeOf<string>();
      expectTypeOf(result.isDisabled).toEqualTypeOf<boolean | undefined>();
      expectTypeOf(result.onChange).toEqualTypeOf<((value: number) => void) | undefined>();
    });

    it('keeps null in the type, since null is not replaced', () => {
      const result = mergeDefaults({ id: 'a' } as Options, { label: 'Untitled' });

      expectTypeOf(result.label).toEqualTypeOf<string | null>();
    });

    it('makes the rest optional when the source may be missing', () => {
      const result = mergeDefaults(null as Options | null, { delay: 300 });

      expectTypeOf(result.delay).toEqualTypeOf<number>();
      expectTypeOf(result.id).toEqualTypeOf<string | undefined>();
      expect(result.id).toBeUndefined();
    });

    it('keeps required keys required when the source is always there', () => {
      const result = mergeDefaults({ id: 'a' } as Options, { delay: 300 });

      expectTypeOf(result.id).toEqualTypeOf<string>();
    });

    it('keeps a key optional when its default is optional', () => {
      const defaults: { delay?: number } = {};
      const result = mergeDefaults({ id: 'a' } as Options, defaults);

      expectTypeOf(result.delay).toEqualTypeOf<number | undefined>();
      expect(result.delay).toBeUndefined();
    });

    it('leaves symbol keys out of the type, as they are not copied', () => {
      const tag: unique symbol = Symbol('tag');
      const source: { id: string; [tag]: () => number } = { id: 'a', [tag]: () => 1 };
      const result = mergeDefaults(source, {});

      expectTypeOf(result.id).toEqualTypeOf<string>();

      // @ts-expect-error -- the symbol key is not part of the result
      expect(result[tag]).toBeUndefined();
      expect(tag in result).toBe(false);
    });

    it('rejects a default for a key the object does not have', () => {
      // @ts-expect-error -- "dely" is not a key of Options
      mergeDefaults({ id: 'a' } as Options, { dely: 300 });
    });

    it('rejects a default of the wrong type', () => {
      // @ts-expect-error -- "trigger" must be "hover" or "focus"
      mergeDefaults({ id: 'a' } as Options, { trigger: 'hovr' });

      // @ts-expect-error -- "delay" must be a number
      mergeDefaults({ id: 'a' } as Options, { delay: '300' });
    });
  });
});
