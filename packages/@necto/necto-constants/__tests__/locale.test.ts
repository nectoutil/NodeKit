/*
 * Copyright (c) Corinvo, LLC. and affiliates.
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 */

import { describe, expect, it } from 'vitest';

import { LOCALE } from '../src/index';

describe('LOCALE', () => {
  it('maps underscore names to BCP 47 tags', () => {
    expect(LOCALE.CODES.en_US).toBe('en-US');
    expect(LOCALE.CODES.de_DE).toBe('de-DE');
    expect(LOCALE.CODES.zh_Hant_TW).toBe('zh-Hant-TW');
  });

  // Tags the platform would reject are of no use to Intl.
  it('holds only tags that Intl accepts', () => {
    for (const code of Object.values(LOCALE.CODES)) {
      expect(() => Intl.getCanonicalLocales(code), code).not.toThrow();
    }
  });

  // The tags are also usable as plain strings, through a type derived from CODES.
  it('derives a string type of the tags', () => {
    type Tag = `${(typeof LOCALE.CODES)[keyof typeof LOCALE.CODES]}`;

    const tag: Tag = 'en-US';

    // @ts-expect-error underscores are names, not tags
    const wrong: Tag = 'en_US';

    expect([tag, wrong]).toEqual(['en-US', 'en_US']);
  });
});
