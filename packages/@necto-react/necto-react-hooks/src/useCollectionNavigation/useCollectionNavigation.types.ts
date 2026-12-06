/*
 * Copyright (c) Corinvo, LLC. and affiliates.
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 */

import type { RefObject } from 'react';
import type { Key, KeyboardDelegate } from '@necto/types';
import type { DOMAttributes, FocusStrategy, SelectionManager } from '@necto-react/types';

/** Direction for text/layout. */
export type Direction = 'ltr' | 'rtl';

/** Orientation of the collection. */
export type Orientation = 'horizontal' | 'vertical' | 'both';

/** Behavior when Escape key is pressed. */
export type EscapeBehavior = 'clearSelection' | 'none';

/** Whether the items of the collection can be selected. */
export type CollectionSelectionMode = 'none' | 'single';

/**
 * Options for the useCollectionNavigation hook.
 */
export interface UseCollectionNavigationOptions {
  /** Ref to the element that contains the items. */
  ref: RefObject<HTMLElement | null>;

  /**
   * Whether an item can be selected. With `"none"` the collection only moves
   * focus.
   * @default "single"
   */
  selectionMode?: CollectionSelectionMode;

  /** The key of the selected item (controlled). `null` means nothing is selected. */
  selectedKey?: Key | null;

  /** The key of the item that starts out selected (uncontrolled). */
  defaultSelectedKey?: Key | null;

  /**
   * Called with the key of an item when it becomes the selected one, or with
   * `null` when the selection is cleared.
   */
  onSelectionChange?: (key: Key | null) => void;

  /**
   * Whether one item must always stay selected. When true, Escape does not
   * clear the selection.
   * @default false
   */
  disallowEmptySelection?: boolean;

  /** Whether no item can be selected or focused. @default false */
  isDisabled?: boolean;

  /** The keys of the items that cannot be selected or focused. */
  disabledKeys?: Iterable<Key>;

  /**
   * Which arrow keys move between items: left and right, up and down, or all
   * four.
   * @default "vertical"
   */
  orientation?: Orientation;

  /**
   * The direction the items run in. In `"rtl"` the left arrow moves to the
   * next item.
   * @default "ltr"
   */
  direction?: Direction;

  /** Whether moving past the last item goes to the first, and back. @default false */
  loop?: boolean;

  /** Whether typing moves focus to the item whose text starts with what was typed. @default true */
  typeAhead?: boolean;

  /** Whether an item is selected as soon as the arrow keys move focus to it. @default false */
  selectOnFocus?: boolean;

  /** Whether clicking an item selects it. @default true */
  selectOnPress?: boolean;

  /**
   * Whether to move focus into the collection when it mounts: to the selected
   * item, or to the first or last one.
   * @default false
   */
  autoFocus?: boolean | FocusStrategy;

  /** What the Escape key does. @default "clearSelection" */
  escapeBehavior?: EscapeBehavior;

  /**
   * Whether Tab moves between the items. By default the collection is a single
   * tab stop and the arrow keys move inside it.
   * @default false
   */
  allowsTabNavigation?: boolean;

  /**
   * Whether focus stays on the collection element, with the focused item
   * tracked in state only, as `aria-activedescendant` patterns need.
   * @default false
   */
  shouldUseVirtualFocus?: boolean;

  /** Ref to the element that scrolls, when it is not the collection itself. */
  scrollRef?: RefObject<HTMLElement | null>;

  /** Called with the key of the focused item when it changes. */
  onFocusChange?: (key: Key | null) => void;

  /** Called in place of focusing the item's element, to focus it another way. */
  onFocusItem?: (key: Key) => void;

  /**
   * Replaces how the next, previous, first and last item are found. By default
   * the items are read from the DOM, in order, through `useDOMKeyboardDelegate`.
   */
  keyboardDelegate?: KeyboardDelegate;

  /**
   * Replaces the built-in selection and focus state. When this is given, the
   * selection options above are ignored.
   */
  selectionManager?: SelectionManager;
}

/**
 * The props for one item of a collection.
 */
export type CollectionItemProps = DOMAttributes & {
  'data-key': string;
};

/**
 * Return type for the useCollectionNavigation hook.
 */
export type UseCollectionNavigationReturn = Readonly<{
  /** Props to spread on the element that contains the items. */
  collectionProps: DOMAttributes;

  /** Returns the props to spread on the item with this key. */
  getItemProps: (key: Key) => CollectionItemProps;

  /** The key of the selected item, or `null`. */
  selectedKey: Key | null;

  /** The key of the focused item, or `null`. */
  focusedKey: Key | null;

  /** Whether the item with this key is selected. */
  isSelected: (key: Key) => boolean;

  /** Whether the item with this key is disabled. */
  isDisabled: (key: Key) => boolean;

  /** Selects the item with this key. */
  select: (key: Key) => void;

  /** Clears the selection, unless an empty selection is disallowed. */
  clearSelection: () => void;

  /** Moves focus to the item with this key. */
  focus: (key: Key) => void;

  /** The selection manager in use: the built-in one, or the one passed in. */
  selectionManager: SelectionManager;

  /** The keyboard delegate in use: the built-in one, or the one passed in. */
  keyboardDelegate: KeyboardDelegate;
}>;
