/**
 * Copyright (c) Corinvo, LLC. and affiliates.
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 *
 */

export interface AutoUpdateOptions {
  /**
   * Whether to update on ancestor scroll events.
   * @default true
   */
  ancestorScroll?: boolean;

  /**
   * Whether to update on ancestor resize events.
   * @default true
   */
  ancestorResize?: boolean;

  /**
   * Whether to update when the reference element resizes.
   * @default true
   */
  elementResize?: boolean;

  /**
   * Whether to update on layout shifts.
   * @default true
   */
  layoutShift?: boolean;

  /**
   * Whether to update using requestAnimationFrame polling.
   * @default false
   */
  animationFrame?: boolean;
}
