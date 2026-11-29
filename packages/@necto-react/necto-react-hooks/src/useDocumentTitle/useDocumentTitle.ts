/*
 * Copyright (c) Corinvo, LLC. and affiliates.
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 */

import { useRef } from 'react';

import { useUnmount } from '../useUnmount';
import { useIsomorphicLayoutEffect } from '../useIsomorphicLayoutEffect';

import type { RefObject } from 'react';
import type { UseDocumentTitleOptions } from './useDocumentTitle.types';

export function useDocumentTitle(title: string, options: UseDocumentTitleOptions = {}): void {
  const { preserveTitleOnUnmount = true } = options;

  const defaultTitle: RefObject<string | null> = useRef<string | null>(null);

  useIsomorphicLayoutEffect((): void => {
    defaultTitle.current = window.document.title;
  }, []);

  useIsomorphicLayoutEffect((): void => {
    window.document.title = title;
  }, [title]);

  useUnmount((): void => {
    if (!preserveTitleOnUnmount && defaultTitle.current) {
      window.document.title = defaultTitle.current;
    }
  });
}
