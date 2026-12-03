/**
 * Copyright (c) Corinvo, LLC. and affiliates.
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 *
 */

import { HTMLElements } from '@necto/dom';

export const PORTAL_NAME = 'Portal' as const;
export const DEFAULT_PORTAL_ROOT_ID = '_necto:portal-root' as const;
export const DEFAULT_PORTAL_ELEMENT_TYPE: keyof HTMLElementTagNameMap = HTMLElements.Div;
