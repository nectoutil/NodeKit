/**
 * Copyright (c) Corinvo, LLC. and affiliates.
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 *
 */

/** A bag of props to spread onto an element. */
export type ElementProps = Record<string, unknown>;

export interface InteractionReturn {
  reference: ElementProps;
  floating: ElementProps;
  item?: ElementProps;
}

export interface UseInteractionsReturn {
  getReferenceProps: (userProps?: ElementProps) => ElementProps;
  getFloatingProps: (userProps?: ElementProps) => ElementProps;
  getItemProps: (userProps?: ElementProps) => ElementProps;
}
