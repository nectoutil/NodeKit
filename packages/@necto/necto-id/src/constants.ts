/*
 * Copyright (c) Corinvo, LLC. and affiliates.
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 */

import { ALPHABET, NUMBERS } from '@necto/constants';

const NUMERIC: string = NUMBERS.DIGITS.join('');
const LOWERCASE: string = ALPHABET.LOWERCASE.join('');
const UPPERCASE: string = ALPHABET.CAPITALIZED.join('');

/**
 * Ready-made alphabets for `id()`.
 *
 * @example
 * id(7, Alphabet.LowercaseAlphanumeric); // 'k3x9a0q'
 */
export const Alphabet = {
  /** a-z */
  Lowercase: LOWERCASE,

  /** A-Z */
  Uppercase: UPPERCASE,

  /** a-z A-Z */
  Letters: `${LOWERCASE}${UPPERCASE}`,

  /** 0-9 */
  Numeric: NUMERIC,
  /** a-z A-Z 0-9 */

  Alphanumeric: `${LOWERCASE}${UPPERCASE}${NUMERIC}`,
  /** a-z 0-9 */
  LowercaseAlphanumeric: `${LOWERCASE}${NUMERIC}`,

  /** a-z A-Z 0-9 _ - (safe in URLs, file names and HTML ids) */
  UrlSafe: `${LOWERCASE}${UPPERCASE}${NUMERIC}_-`,

  /** 0-9 a-f */
  Hex: `${NUMERIC}abcdef`
} as const;

export type Alphabet = (typeof Alphabet)[keyof typeof Alphabet];
