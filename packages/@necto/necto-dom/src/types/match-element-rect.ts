/*
 * Copyright (c) Corinvo, LLC. and affiliates.
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 */

/**
 * A box in viewport coordinates, as `getBoundingClientRect` returns them.
 */
export interface ElementRect {
  top: number;
  left: number;
  width: number;
  height: number;
}
