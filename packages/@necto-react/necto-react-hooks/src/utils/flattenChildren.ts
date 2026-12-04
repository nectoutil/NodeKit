/*
 * Copyright (c) Corinvo, LLC. and affiliates.
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 */

import { Children, Fragment, cloneElement, isValidElement } from 'react';

import type { ReactNode } from 'react';

/**
 * Flattens nested arrays and fragments, omitting empty children and giving
 * each element a unique key.
 *
 * @param {ReactNode} children - The children to flatten.
 * @param {string} [prefix] - Key prefix used when recursing into fragments.
 * @returns {ReactNode[]} The flattened children.
 */
export function flattenChildren(children: ReactNode, prefix: string = ''): ReactNode[] {
  return Children.toArray(children).flatMap((child: ReactNode): ReactNode[] => {
    if (!isValidElement<{ children?: ReactNode }>(child)) {
      return [child];
    }

    const key: string = `${prefix}${child.key ?? ''}`;

    if (child.type === Fragment) {
      return flattenChildren(child.props.children, `${key}/`);
    }

    return [prefix ? cloneElement(child, { key }) : child];
  });
}
