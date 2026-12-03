/*
 * Copyright (c) Corinvo, LLC. and affiliates.
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 */

import type { Side, Alignment, ComputePositionOptions } from './types';

export const DEFAULT_OPTIONS: Required<Omit<ComputePositionOptions, 'middleware'>> = {
  placement: 'bottom',
  strategy: 'absolute'
};

export const ALL_SIDES: Side[] = ['top', 'right', 'bottom', 'left'];

export const ALL_ALIGNMENTS: Array<Alignment | undefined> = [undefined, 'start', 'end'];
