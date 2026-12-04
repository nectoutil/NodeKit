/*
 * Copyright (c) Corinvo, LLC. and affiliates.
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 */

import { useMemo, isValidElement } from 'react';

import { flattenChildren } from '../utils';

import type { ReactNode, ReactElement } from 'react';
import type { FlattenedChild, UseFlattenedChildrenReturn } from './useFlattenedChildren.types';

/**
 * React hook that flattens children, opening up arrays and fragments, and
 * gives each element its position in the list. Use it in a component that
 * needs to number or count the elements it is given.
 *
 * @param {ReactNode} children - The children to flatten.
 * @returns {UseFlattenedChildrenReturn} The elements with their positions, how many there are, and every child in one flat list.
 */
export function useFlattenedChildren(children: ReactNode): UseFlattenedChildrenReturn {
  return useMemo((): UseFlattenedChildrenReturn => {
    const flat: ReactNode[] = flattenChildren(children);

    const elements: ReactElement[] = flat.filter((child: ReactNode): child is ReactElement =>
      isValidElement(child)
    );

    const items: FlattenedChild[] = elements.map(
      (element: ReactElement, index: number): FlattenedChild => ({
        element,
        index,
        isFirst: index === 0,
        isLast: index === elements.length - 1,
        key: element.key ?? String(index)
      })
    );

    return {
      items,
      children: flat,
      count: items.length
    };
  }, [children]);
}
