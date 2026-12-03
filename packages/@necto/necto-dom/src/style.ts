/*
 * Copyright (c) Corinvo, LLC. and affiliates.
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 */

import { id, Alphabet } from '@necto/id';

import { getOwnerDocument } from './owner';

import type { InjectStyleOptions, StyleEntry, StyleMap } from './types/style';

const WINDOW_STYLES_MAP: WeakMap<Window, StyleMap> = new WeakMap();

export function injectStyle(css: string, options: InjectStyleOptions = {}): () => void {
  const {
    id: styleId,
    insertionPoint,
    window: targetWindow = typeof window !== 'undefined' ? window : null
  } = options;

  if (!targetWindow || !css) {
    return (): void => {};
  }

  let styleMap: StyleMap | undefined = WINDOW_STYLES_MAP.get(targetWindow);

  if (!styleMap) {
    styleMap = new Map();
    WINDOW_STYLES_MAP.set(targetWindow, styleMap);
  }

  const key = `${styleId ?? 'necto'}:${css}`;
  let entry: StyleEntry | undefined = styleMap.get(key);

  if (!entry) {
    const doc: Document | null = insertionPoint
      ? getOwnerDocument(insertionPoint)
      : typeof document !== 'undefined'
        ? document
        : null;

    if (!doc) {
      return (): void => {};
    }

    const style: HTMLStyleElement = doc.createElement('style');

    style.setAttribute('type', 'text/css');
    style.setAttribute('data-style-id', `_necto:style-${id(7, Alphabet.LowercaseAlphanumeric)}`);

    if (styleId) {
      style.id = styleId;
    }

    style.textContent = css;

    if (insertionPoint) {
      doc.head.insertBefore(style, insertionPoint);
    } else {
      doc.head.appendChild(style);
    }

    entry = { element: style, count: 1 };
    styleMap.set(key, entry);
  } else if (entry.element) {
    entry.element.textContent = css;
    entry.count++;
  }

  return (): void => {
    const currentEntry: StyleEntry | undefined = styleMap.get(key);

    if (currentEntry?.element) {
      currentEntry.count--;

      if (currentEntry.count < 1) {
        currentEntry.element.remove();
        currentEntry.element = null;
        styleMap.delete(key);
      }
    }
  };
}
