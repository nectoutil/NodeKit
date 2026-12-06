/*
 * Copyright (c) Corinvo, LLC. and affiliates.
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 */

/**
 * Options for the useSafeArea hook.
 */
export interface UseSafeAreaOptions {
  /**
   * Returns the elements the area spans, read each time the pointer is
   * checked. Elements that are missing are skipped.
   */
  getElements: () => Array<Element | null | undefined>;

  /**
   * Whether the pointer is not tracked. While disabled, `watch()` reports the
   * pointer as having left straight away.
   * @default false
   */
  isDisabled?: boolean;

  /** Called when the pointer comes back onto one of the elements. */
  onEnter?: () => void;

  /** Called when the pointer leaves the area, or leaves the window. */
  onLeave: () => void;
}

/**
 * Return type for the useSafeArea hook.
 */
export type UseSafeAreaReturn = Readonly<{
  /**
   * Starts watching the pointer, from where it is now. Call it when the
   * pointer leaves one of the elements. Watching ends by itself, with
   * `onEnter` or `onLeave`.
   */
  watch: () => void;

  /** Stops watching, without calling `onEnter` or `onLeave`. */
  stop: () => void;
}>;
