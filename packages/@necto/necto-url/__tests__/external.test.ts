/**
 * Copyright (c) Corinvo, LLC. and affiliates.
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 */

import { describe, expect, it } from 'vitest';

import { isExternalUrl } from '../src';

describe('isExternalUrl', () => {
  const options = { hosts: ['example.com', 'https://docs.example.com'] };

  it('compares against all internal hostnames', () => {
    expect(isExternalUrl('https://example.com/path', options)).toBe(false);
    expect(isExternalUrl('https://docs.example.com', options)).toBe(false);
    expect(isExternalUrl('https://other.com', options)).toBe(true);
    expect(isExternalUrl('https://sub.example.com', options)).toBe(true);
    expect(isExternalUrl('https://example.com.other.com', options)).toBe(true);
  });

  it('resolves relative and protocol-relative URLs', () => {
    expect(isExternalUrl('/about', options)).toBe(false);
    expect(isExternalUrl('../about', options)).toBe(false);
    expect(isExternalUrl('?page=1', options)).toBe(false);
    expect(isExternalUrl('//example.com/path', options)).toBe(false);
    expect(isExternalUrl('//other.com/path', options)).toBe(true);
  });

  it('normalizes hostnames and ignores protocol and port', () => {
    expect(isExternalUrl('http://EXAMPLE.com:8080', { hosts: ['https://example.com:443'] })).toBe(
      false
    );
    expect(isExternalUrl('https://xn--bcher-kva.example', { hosts: ['bücher.example:8080'] })).toBe(
      false
    );
    expect(isExternalUrl('/path', { hosts: ['[::1]:8080'] })).toBe(false);
  });

  it('throws for invalid URLs, unsupported schemes, and invalid hosts', () => {
    for (const url of ['', 'https://[invalid', 'mailto:test@example.com']) {
      expect(() => isExternalUrl(url, options)).toThrow(TypeError);
      expect(() => isExternalUrl(url, options)).toThrow('[necto.url] NT0801:');
    }

    expect(() => isExternalUrl('/path', { hosts: [] })).toThrow(TypeError);
    expect(() => isExternalUrl('/path', { hosts: [] })).toThrow(
      '[necto.url] NT0802: isExternalUrl requires a non-empty array of internal hosts.'
    );
    // @ts-expect-error runtime guard
    expect(() => isExternalUrl('/path', {})).toThrow('[necto.url] NT0802:');

    for (const host of [
      '',
      'https://[invalid',
      'ftp://example.com',
      'example.com/path',
      'https://user@example.com'
    ]) {
      expect(() => isExternalUrl('/path', { hosts: [host] })).toThrow(TypeError);
      expect(() => isExternalUrl('/path', { hosts: [host] })).toThrow('[necto.url] NT0803:');
    }

    // @ts-expect-error runtime guard
    expect(() => isExternalUrl('/path', { hosts: [undefined] })).toThrow('[necto.url] NT0803:');
    // @ts-expect-error runtime guard
    expect(() => isExternalUrl(undefined, options)).toThrow('[necto.url] NT0801:');
  });

  it('provides descriptive development errors for invalid URLs and hosts', () => {
    expect(() => isExternalUrl('https://[invalid', options)).toThrow(
      '[necto.url] NT0801: isExternalUrl requires a non-empty, valid HTTP(S) URL.'
    );
    expect(() => isExternalUrl('/path', { hosts: ['https://[invalid'] })).toThrow(
      '[necto.url] NT0803: isExternalUrl requires valid HTTP(S) internal hosts without credentials.'
    );
  });
});
