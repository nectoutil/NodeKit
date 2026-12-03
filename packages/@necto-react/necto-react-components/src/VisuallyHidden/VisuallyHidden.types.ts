/**
 * Copyright (c) Corinvo, LLC. and affiliates.
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 *
 */

import type { ElementType } from 'react';
import type { PrimitiveProps } from '../Primitive';
import type { StyleInjection } from '@necto-react/types';

export type VisuallyHiddenProps = Omit<PrimitiveProps<ElementType>, 'css'> & {
  /** Shows the content while something inside it has focus, as a skip link needs. */
  isFocusable?: boolean;

  /**
   * How the hiding styles are applied.
   * - 'global': one shared rule is added to the document and the element is
   *   marked with an attribute. Nothing is written to the element's style.
   * - 'inline': the styles are written to the element itself. They are present
   *   in server-rendered HTML, before any script has run.
   * @default 'global'
   */
  styleInjection?: StyleInjection;
};
