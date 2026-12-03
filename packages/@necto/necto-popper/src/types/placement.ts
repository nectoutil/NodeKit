/**
 * Copyright (c) Corinvo, LLC. and affiliates.
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 *
 */

export type Side = 'top' | 'right' | 'bottom' | 'left';

export type Alignment = 'start' | 'end';

export type Placement = Side | `${Side}-${Alignment}`;

export type Strategy = 'absolute' | 'fixed';
