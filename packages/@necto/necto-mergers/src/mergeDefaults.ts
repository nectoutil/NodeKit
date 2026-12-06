/**
 * Copyright (c) Corinvo, LLC. and affiliates.
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 *
 */

import type { DefaultsFor, WithDefaults } from './types';

/**
 * Applies defaults to an object without mutating either input.
 *
 * A default is used only when the source value is missing or `undefined`.
 * Other values—including `null`, `0`, `false`, and `''`—are preserved.
 *
 * @template T The source object type.
 * @template D The defaults object type.
 * @param source - The object to fill.
 * @param defaults - The fallback values.
 * @returns A new object containing the merged values.
 */
export function mergeDefaults<T extends object, const D extends DefaultsFor<T, D>>(
  source: T,
  defaults: D
): WithDefaults<T, D>;

export function mergeDefaults<T extends object, const D extends DefaultsFor<T, D>>(
  source: T | null | undefined,
  defaults: D
): WithDefaults<Partial<T>, D>;

export function mergeDefaults<T extends object, const D extends DefaultsFor<T, D>>(
  source: T | null | undefined,
  defaults: D
): WithDefaults<Partial<T>, D> {
  const result: Record<string, unknown> = { ...defaults };

  if (source) {
    for (const key of Object.keys(source)) {
      const value: unknown = (source as Record<string, unknown>)[key];

      // Assigning to key would replace default prototype
      if (value !== undefined && key !== '__proto__') {
        result[key] = value;
      }
    }
  }

  return result as WithDefaults<Partial<T>, D>;
}
