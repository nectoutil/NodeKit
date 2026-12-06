/*
 * Copyright (c) Corinvo, LLC. and affiliates.
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 */

export interface UseDOMKeyboardDelegateOptions {
  /**
   * A CSS selector for the items inside the container.
   * @default "[data-key]"
   */
  itemSelector?: string;

  /**
   * The attribute on each item that holds its key.
   *
   * `useCollectionNavigation` finds the item to focus by `data-key`, so keep
   * the default when the delegate is used with it.
   * @default "data-key"
   */
  keyAttribute?: string;

  /**
   * The direction the items run in. In a right-to-left layout the next item
   * is on the left, so "right of" and "left of" swap.
   * @default "ltr"
   */
  direction?: 'ltr' | 'rtl';

  /**
   * Whether an item is skipped. By default an item is skipped when it has
   * `aria-disabled="true"` or the `disabled` attribute.
   */
  isItemDisabled?: (item: HTMLElement) => boolean;
}
