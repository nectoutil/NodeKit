/**
 * Copyright (c) Corinvo, LLC. and affiliates.
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 *
 */

export type RefCallback<T> = (value: T | null) => void | (() => void);

export interface CurrentRef<T> {
  current: T | null;
}

/**
 * A ref that holds its value in `value`, as Vue's refs do.
 */
export interface ValueRef<T> {
  value: T | null;
}

export type MergeableRef<T> = RefCallback<T> | CurrentRef<T> | ValueRef<T> | null | undefined;
