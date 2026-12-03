/**
 * Copyright (c) Corinvo, LLC. and affiliates.
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 */

import exponentBias from '@stdlib/constants-float64-exponent-bias';
import smallestNormal from '@stdlib/constants-float64-smallest-normal';
import highWordExponentMask from '@stdlib/constants-float64-high-word-exponent-mask';

// The layout of a double-precision (64-bit) floating point number: one sign
// bit, eleven exponent bits and fifty-two significand bits.
// Sourced from stdlib (`@stdlib/constants-float64-*`) and bundled at build
// time, except where a value is derived from another.

/** The offset the stored exponent is encoded with: 1023. */
export const EXPONENT_BIAS: number = exponentBias;

/** The bits of the upper 32-bit word that hold the exponent: 0x7ff00000. */
export const EXPONENT_MASK: number = highWordExponentMask;

/** The exponent bits, in the upper 32-bit word, of a value from 1 up to 2: 0x3ff00000. */
export const UNIT_EXPONENT_BITS: number = exponentBias << 20;

/** The smallest positive number with a normal exponent: 2^-1022. */
export const SMALLEST_NORMAL: number = smallestNormal;

/** The number of bits in the significand's fraction. */
export const SIGNIFICAND_BITS: number = 52;

/** 2^52: scales a subnormal number into the normal range exactly. */
export const TWO_TO_THE_52: number = 2 ** SIGNIFICAND_BITS;
