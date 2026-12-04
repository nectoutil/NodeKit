/**
 * Copyright (c) Corinvo, LLC. and affiliates.
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 *
 */

import type { CSSProperties, ReactNode } from 'react';

export interface StyleRenderProps<T> {
  /** The CSS [className](https://developer.mozilla.org/en-US/docs/Web/API/Element/className) for the element. A function may be provided to compute the class based on component state. */
  className?: string | ((values: T & { defaultClassName: string | undefined }) => string);

  /** The inline [style](https://developer.mozilla.org/en-US/docs/Web/API/HTMLElement/style) for the element. A function may be provided to compute the style based on component state. */
  style?:
    | CSSProperties
    | ((values: T & { defaultStyle: CSSProperties }) => CSSProperties | undefined);
}

export interface RenderProps<T> extends StyleRenderProps<T> {
  /** The children of the component. A function may be provided to alter the children based on component state. */
  children?: ReactNode | ((values: T | { defaultChildren: ReactNode | undefined }) => ReactNode);
}

/**
 * How a component applies its built-in styles.
 * - 'inline': the styles are written to the element itself.
 * - 'global': one shared rule is added to the document and the element is
 *   marked with an attribute.
 */
export type StyleInjection = 'inline' | 'global';
