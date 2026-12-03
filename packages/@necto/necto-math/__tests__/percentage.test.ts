/*
 * Copyright (c) Corinvo, LLC. and affiliates.
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 */

import { describe, expect, it } from 'vitest';

import {
  percentage,
  clampToPercentage,
  formatPercentage,
  percentageToWhole,
  percentageFromWhole
} from '../src/percentage';

describe('percentage', () => {
  it('accepts values from 0 to 1', () => {
    expect(percentage(0)).toBe(0);
    expect(percentage(0.25)).toBe(0.25);
    expect(percentage(1)).toBe(1);
  });

  it.each([-0.01, 1.01, 150, Number.NaN, Number.POSITIVE_INFINITY])(
    'NT0701: throws a RangeError for %s',
    (value) => {
      expect(() => percentage(value)).toThrow(RangeError);
      expect(() => percentage(value)).toThrow(
        `[necto.math] NT0701: percentage requires a value between 0 and 1, received ${String(value)}.`
      );
    }
  );

  it('converts to and from whole numbers', () => {
    expect(percentageFromWhole(25)).toBe(0.25);
    expect(percentageToWhole(percentage(0.25))).toBe(25);
  });

  it('NT0701: throws when a whole number is out of range', () => {
    expect(() => percentageFromWhole(150)).toThrow('[necto.math] NT0701');
  });

  it('clamps instead of throwing', () => {
    expect(clampToPercentage(1.5)).toBe(1);
    expect(clampToPercentage(-0.5)).toBe(0);
    expect(clampToPercentage(0.4)).toBe(0.4);
  });

  it('formats as a percent string', () => {
    expect(formatPercentage(percentage(0.25), 'en-US')).toBe('25%');
  });
});
