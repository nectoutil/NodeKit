/**
 * Copyright (c) Corinvo, LLC. and affiliates.
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 */

import { Locale as CldrLocale } from 'locale-enum';

/**
 * The locales known to Unicode CLDR, keyed by name with underscores, such as
 * `CODES.en_US`. Each value is the BCP 47 language tag, such as "en-US".
 */
export const CODES: typeof CldrLocale = CldrLocale;
