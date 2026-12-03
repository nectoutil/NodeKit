/**
 * Copyright (c) Corinvo, LLC. and affiliates.
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 *
 */

export interface Coordinates {
  x: number;
  y: number;
}

export interface Dimensions {
  width: number;
  height: number;
}

export interface Rect extends Coordinates, Dimensions {}

export interface ElementRects {
  readonly reference: Rect;
  readonly floating: Rect;
}

export interface Elements {
  readonly reference: Element;
  readonly floating: HTMLElement;
}

export type Padding =
  | number
  | Partial<{
      top: number;
      right: number;
      bottom: number;
      left: number;
    }>;

export interface OverflowData {
  readonly top: number;
  readonly right: number;
  readonly bottom: number;
  readonly left: number;
}

export type RootBoundary = 'viewport' | 'document' | Element;

export interface BoundaryOptions {
  /**
   * The boundary element to check overflow against.
   */
  boundary?: Element;

  /**
   * Padding around the boundary.
   * @default 0
   */
  padding?: Padding;

  /**
   * The root boundary to use.
   * @default 'viewport'
   */
  rootBoundary?: RootBoundary;
}
