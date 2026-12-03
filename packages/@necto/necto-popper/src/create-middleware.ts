/*
 * Copyright (c) Corinvo, LLC. and affiliates.
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 */

import { assert } from '@necto/assert';

import type { Middleware, MiddlewareFn } from './types';

/**
 * Creates a middleware for `computePosition`.
 *
 * @param name - Unique name; the middleware's returned `data` is stored under it.
 * @param fn - Receives the current positioning state and returns the changes to apply.
 * @returns The middleware.
 */
export function createMiddleware(name: string, fn: MiddlewareFn): Middleware {
  assert(
    typeof name === 'string' && name.length > 0,
    __DEV__
      ? `[necto.popper] NT0504: createMiddleware requires a non-empty string name, received ${typeof name === 'string' ? 'an empty string' : typeof name}.`
      : '[necto.popper] NT0504: https://necto.dev/errors/NT0504'
  );

  assert(
    typeof fn === 'function',
    __DEV__
      ? `[necto.popper] NT0505: createMiddleware requires a function for "${name}", received ${typeof fn}.`
      : '[necto.popper] NT0505: https://necto.dev/errors/NT0505'
  );

  return {
    fn,
    name
  };
}
