/**
 * Copyright (c) Corinvo, LLC. and affiliates.
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 *
 */

import { assert } from '@necto/assert';
import { randomBytes } from '@necto/crypto';
import { floor, log2, ceil } from '@necto/math';

import { Alphabet } from './constants';

/**
 * Generates a random ID of the specified length from the given alphabet.
 *
 * Every character of the alphabet is equally likely: random bytes that fall
 * outside the alphabet are discarded instead of being wrapped around, which
 * would favour the first characters.
 *
 * @param length - The length of the ID to generate.
 * @param alphabet - The characters to draw from: an `Alphabet` preset, any
 * string, or an array of characters. Defaults to `Alphabet.Letters`.
 * @returns A randomly generated ID string.
 *
 * @example
 * id();                                  // 21 letters
 * id(7, Alphabet.LowercaseAlphanumeric); // 'k3x9a0q'
 * id(12, 'abc123');                      // custom alphabet
 */
export function id(
  length: number = 21,
  alphabet: string | readonly string[] = Alphabet.Letters
): string {
  assert(
    Number.isInteger(length) && length > 0,
    __DEV__
      ? `[necto.id] NT0601: id requires a positive integer length, received ${String(length)}.`
      : '[necto.id] NT0601: https://necto.dev/errors/NT0601'
  );

  const characters: readonly string[] =
    typeof alphabet === 'string' ? Array.from(alphabet) : alphabet;

  assert(
    characters.length > 0 && characters.length <= 256,
    __DEV__
      ? `[necto.id] NT0602: id requires an alphabet of 1 to 256 characters, received ${characters.length}.`
      : '[necto.id] NT0602: https://necto.dev/errors/NT0602'
  );

  if (characters.length === 1) {
    return characters[0].repeat(length);
  }

  const mask: number = (2 << floor(log2(characters.length - 1))) - 1;
  const batchSize: number = ceil((1.6 * mask * length) / characters.length);

  const result: string[] = [];

  while (result.length < length) {
    const bytes: Uint8Array = randomBytes(batchSize);

    for (let index: number = 0; index < bytes.length && result.length < length; index++) {
      const position: number = bytes[index] & mask;

      if (position < characters.length) {
        result.push(characters[position]);
      }
    }
  }

  return result.join('');
}
