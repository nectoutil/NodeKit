/**
 * Copyright (c) Corinvo, LLC. and affiliates.
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 *
 */

export const VISUALLY_HIDDEN_NAME: string = 'VisuallyHidden' as const;

// The id of the style element that holds the hiding rule, shared by every instance.
export const VISUALLY_HIDDEN_STYLE_ID = '_necto:visually-hidden' as const;

// The attribute the hiding rule targets, set on every instance.
export const VISUALLY_HIDDEN_ATTRIBUTE = 'data-necto-visually-hidden' as const;

// Marks an instance that is shown while something inside it has focus.
export const VISUALLY_HIDDEN_FOCUSABLE_ATTRIBUTE = 'data-necto-focusable' as const;

export const VISUALLY_HIDDEN_STYLES = {
  border: 0,
  clipPath: 'inset(50%)',
  height: '1px',
  margin: '-1px',
  overflow: 'hidden',
  padding: 0,
  position: 'absolute',
  width: '1px',
  whiteSpace: 'nowrap'
} as const;

export const VISUALLY_HIDDEN_CSS: string = [
  `[${VISUALLY_HIDDEN_ATTRIBUTE}]:not([${VISUALLY_HIDDEN_FOCUSABLE_ATTRIBUTE}]:focus-within) {`,
  '  border: 0;',
  '  clip-path: inset(50%);',
  '  height: 1px;',
  '  margin: -1px;',
  '  overflow: hidden;',
  '  padding: 0;',
  '  position: absolute;',
  '  width: 1px;',
  '  white-space: nowrap;',
  '}'
].join('\n');
