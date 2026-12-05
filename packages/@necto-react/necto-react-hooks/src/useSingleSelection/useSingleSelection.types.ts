/*
 * Copyright (c) Corinvo, LLC. and affiliates.
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 */

import type { Key } from '@necto/types';

/**
 * Options for the useSingleSelection hook.
 */
export interface UseSingleSelectionOptions {
  /** The key of the selected item (controlled). `null` means nothing is selected. */
  selectedKey?: Key | null;

  /** The key of the item that starts out selected (uncontrolled). */
  defaultSelectedKey?: Key | null;

  /** Called with the key of an item when it is selected. */
  onSelectionChange?: (key: Key) => void;

  /** Whether no item can be selected or focused. @default false */
  isDisabled?: boolean;

  /** The keys of the items that cannot be selected or focused. */
  disabledKeys?: Iterable<Key>;

  /** Called with the key of the focused item when it changes. */
  onFocusChange?: (key: Key | null) => void;
}
