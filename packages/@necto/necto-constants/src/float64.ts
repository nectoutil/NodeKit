/**
 * Copyright (c) Corinvo, LLC. and affiliates.
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 */

import exponentBias from '@stdlib/constants-float64-exponent-bias';

/** The offset the stored exponent is encoded with: 1023. */
export const EXPONENT_BIAS: number = exponentBias;

/** The exponent bits, in the upper 32-bit word, of a value from 1 up to 2: 0x3ff00000. */
export const UNIT_EXPONENT_BITS: number = exponentBias << 20;

/** The number of bits in the significand's fraction. */
export const SIGNIFICAND_BITS: number = 52;

/** 2^52: scales a subnormal number into the normal range exactly. */
export const TWO_TO_THE_52: number = 2 ** SIGNIFICAND_BITS;

export { default as SMALLEST_NORMAL } from '@stdlib/constants-float64-smallest-normal';
export { default as EXPONENT_MASK } from '@stdlib/constants-float64-high-word-exponent-mask';
