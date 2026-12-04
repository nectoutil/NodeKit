/*
 * Copyright (c) Corinvo, LLC. and affiliates.
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 */

import type { ReactNode, ReactElement } from 'react';

/**
 * One element from a flattened list of children.
 */
export interface FlattenedChild {
  /** The element itself. */
  element: ReactElement;

  /** A key that is unique in the list and stable between renders. */
  key: string;

  /** The position of the element in the list, counted from 0. */
  index: number;

  /** Whether the element is the first in the list. */
  isFirst: boolean;

  /** Whether the element is the last in the list. */
  isLast: boolean;
}

export type UseFlattenedChildrenReturn = Readonly<{
  /** The elements among the children, each with its position. Text is left out. */
  items: readonly FlattenedChild[];

  /** The number of elements among the children. */
  count: number;

  /** Every child in one flat list, text included. */
  children: readonly ReactNode[];
}>;
