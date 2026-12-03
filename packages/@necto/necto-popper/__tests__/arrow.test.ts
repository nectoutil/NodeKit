/*
 * Copyright (c) Corinvo, LLC. and affiliates.
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 */

import { describe, it, expect } from 'vitest';
import { arrow } from '../src/middlewares/arrow';
import type { MiddlewareState } from '../src/types';

function makeState(overrides: Partial<MiddlewareState> = {}): MiddlewareState {
  return {
    x: 100,
    y: 200,
    placement: 'bottom',
    strategy: 'absolute',
    rects: {
      reference: { x: 100, y: 200, width: 80, height: 40 },
      floating: { x: 0, y: 0, width: 80, height: 30 }
    },
    elements: {
      reference: document.createElement('div'),
      floating: document.createElement('div')
    },
    ...overrides
  };
}

describe('arrow middleware', () => {
  // The arrow element is rotated a quarter turn for left and right placements.
  // offsetWidth is unaffected by the rotation, so it is the arrow's length
  // along the edge for every side; offsetHeight is its depth and is not used.
  it('uses the arrow width for horizontal placements too', async () => {
    const element = document.createElement('div');
    Object.defineProperties(element, {
      offsetWidth: { value: 12 },
      offsetHeight: { value: 4 }
    });

    const result = await arrow({ element }).fn(makeState({ placement: 'right' }));

    // Reference centre 220, floating top 200, half the arrow 6: 220 - 200 - 6.
    expect(result.data).toEqual({ x: undefined, y: 14 });
  });

  it('uses the arrow width for vertical placements', async () => {
    const element = document.createElement('div');
    Object.defineProperties(element, {
      offsetWidth: { value: 12 },
      offsetHeight: { value: 4 }
    });

    const result = await arrow({ element }).fn(makeState({ placement: 'top' }));

    // Reference centre 140, floating left 100, half the arrow 6: 140 - 100 - 6.
    expect(result.data).toEqual({ x: 34, y: undefined });
  });

  it('returns nothing when there is no arrow element', async () => {
    const result = await arrow({ element: null }).fn(makeState());

    expect(result).toEqual({});
  });

  it('clamps a horizontal arrow using its width and padding', async () => {
    const element = document.createElement('div');
    Object.defineProperties(element, {
      offsetWidth: { value: 12 },
      offsetHeight: { value: 4 }
    });
    const state = makeState({ placement: 'left' });
    state.rects.reference.y = 300;

    const result = await arrow({ element, padding: 5 }).fn(state);

    // Far past the end: held at floating height 30 - arrow 12 - padding 5.
    expect(result.data).toEqual({ x: undefined, y: 13 });
  });
});
