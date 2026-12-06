/**
 * Copyright (c) Corinvo, LLC. and affiliates.
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 *
 */

import { useEffect, useRef } from 'react';

import type { RefObject } from 'react';

/**
 * React hook that runs a function once, after the component has mounted.
 *
 * @param {() => void} fn - The function to run on mount.
 */
export function useMount(fn: () => void): void {
  const funcRef: RefObject<() => void> = useRef(fn);

  useEffect((): void => {
    funcRef.current();
  }, []);
}
