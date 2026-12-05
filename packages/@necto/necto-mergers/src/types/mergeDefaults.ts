/**
 * Copyright (c) Corinvo, LLC. and affiliates.
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 *
 */

export type DefaultsFor<T, D> = { [K in keyof D]: K extends keyof T ? T[K] : never };

export type WithDefaults<T, D> = Omit<T, keyof D> & {
  [K in keyof D]-?: K extends keyof T
    ? undefined extends D[K]
      ? T[K]
      : Exclude<T[K], undefined>
    : D[K];
};
