/*
 * Copyright (c) Corinvo, LLC. and affiliates.
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 */

import { describe, it, expect, vi } from 'vitest';
import { id, Alphabet } from '../src/index';

describe('id', () => {
  it('should return a string of the default length (21)', () => {
    expect(id()).toHaveLength(21);
  });

  it('should return a string of the requested length', () => {
    expect(id(8)).toHaveLength(8);
    expect(id(64)).toHaveLength(64);
  });

  it('should only contain characters from the default charset (a-z A-Z)', () => {
    expect(id(100)).toMatch(/^[a-zA-Z]+$/);
  });

  it('should only contain characters from a custom charset', () => {
    const result = id(50, ['0', '1']);
    expect(result).toMatch(/^[01]+$/);
  });

  it('should generate IDs using an Alphabet preset', () => {
    const random = vi
      .spyOn(globalThis.crypto, 'getRandomValues')
      .mockImplementationOnce((array) => {
        if (!(array instanceof Uint8Array)) {
          throw new TypeError('Expected a Uint8Array');
        }
        array.set([0, 25, 26, 35]);
        return array;
      });

    try {
      expect(id(4, Alphabet.LowercaseAlphanumeric)).toBe('az09');
    } finally {
      random.mockRestore();
    }
  });

  it('should produce unique values across calls', () => {
    const results = new Set(Array.from({ length: 100 }, () => id()));
    expect(results.size).toBe(100);
  });

  it('NT0601: should throw when length is 0', () => {
    expect(() => id(0)).toThrow(
      '[necto.id] NT0601: id requires a positive integer length, received 0.'
    );
  });

  it('NT0601: should throw when length is negative', () => {
    expect(() => id(-1)).toThrow(
      '[necto.id] NT0601: id requires a positive integer length, received -1.'
    );
  });

  it('should accept a custom alphabet as a string', () => {
    expect(id(50, 'xyz')).toMatch(/^[xyz]+$/);
  });

  it.each([
    ['Lowercase', /^[a-z]+$/],
    ['Uppercase', /^[A-Z]+$/],
    ['Letters', /^[a-zA-Z]+$/],
    ['Numeric', /^[0-9]+$/],
    ['Alphanumeric', /^[a-zA-Z0-9]+$/],
    ['LowercaseAlphanumeric', /^[a-z0-9]+$/],
    ['UrlSafe', /^[a-zA-Z0-9_-]+$/],
    ['Hex', /^[0-9a-f]+$/]
  ] as const)('Alphabet.%s only produces its own characters', (name, pattern) => {
    expect(id(200, Alphabet[name])).toMatch(pattern);
  });

  it('should have no duplicate characters in any preset', () => {
    for (const alphabet of Object.values(Alphabet)) {
      expect(new Set(alphabet).size).toBe(alphabet.length);
    }
  });

  it('should discard out-of-range bytes instead of wrapping them around', () => {
    const random = vi
      .spyOn(globalThis.crypto, 'getRandomValues')
      .mockImplementationOnce((array) => {
        if (!(array instanceof Uint8Array)) {
          throw new TypeError('Expected a Uint8Array');
        }
        // 36 and 63 are outside a 36-character alphabet. With `% 36` they would
        // have become 'a' and '1'; they must be skipped.
        array.set([36, 63, 1, 2]);
        return array;
      });

    try {
      expect(id(2, Alphabet.LowercaseAlphanumeric)).toBe('bc');
    } finally {
      random.mockRestore();
    }
  });

  it('should use every character of the alphabet', () => {
    const seen = new Set(id(4000, Alphabet.LowercaseAlphanumeric));

    expect(seen.size).toBe(Alphabet.LowercaseAlphanumeric.length);
  });

  it('should repeat the character of a single-character alphabet', () => {
    expect(id(5, 'x')).toBe('xxxxx');
  });

  it('NT0601: should throw when length is not an integer', () => {
    expect(() => id(2.5)).toThrow(
      '[necto.id] NT0601: id requires a positive integer length, received 2.5.'
    );
  });

  it('NT0602: should throw for an empty alphabet', () => {
    expect(() => id(5, '')).toThrow(
      '[necto.id] NT0602: id requires an alphabet of 1 to 256 characters, received 0.'
    );
  });
});
