/**
 * Copyright (c) Corinvo, LLC. and affiliates.
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 *
 */

import type { MergeableRef, RefCallback } from './types';

/**
 * Combines React and Vue refs into one function ref.
 *
 * React refs use `current`, while Vue refs use `value`. Cleanup functions
 * returned by function refs are preserved and chained.
 *
 * @template T The type of the referenced value.
 * @param refs - Refs to merge. `null` and `undefined` are skipped.
 * @returns A function ref that updates every provided ref.
 */
export function mergeRefs<T>(...refs: Array<MergeableRef<T>>): RefCallback<T> {
  if (refs.length === 1 && typeof refs[0] === 'function') {
    return refs[0];
  }

  return (value: T | null) => {
    let hasCleanup: boolean = false;

    const cleanups = refs.map((ref) => {
      const cleanup = setRef(ref, value);
      hasCleanup ||= typeof cleanup === 'function';

      return cleanup;
    });

    if (hasCleanup) {
      return (): void => {
        cleanups.forEach((cleanup, index) => {
          if (typeof cleanup === 'function') {
            cleanup();
          } else {
            setRef(refs[index], null);
          }
        });
      };
    }
  };
}

function setRef<T>(ref: MergeableRef<T>, value: T | null): void | (() => void) {
  if (typeof ref === 'function') {
    return ref(value);
  }

  if (ref == null) {
    return;
  }

  if ('current' in ref) {
    ref.current = value;
  } else if ('value' in ref) {
    ref.value = value;
  }
}
