/**
 * Copyright (c) Corinvo, LLC. and affiliates.
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 *
 */

export type DefaultsFor<T, D> = { [K in keyof D]: K extends keyof T ? T[K] : never };

/**
 * The keys of `D` that are always present, as opposed to optional.
 */
type RequiredKeys<D> = { [K in keyof D]-?: object extends Pick<D, K> ? never : K }[keyof D];

/**
 * An object of type `T` after the defaults `D` have been filled in.
 *
 * A key with a default that is always given can no longer be `undefined`. A
 * key whose default is optional, or may itself be `undefined`, keeps the type
 * it has in `T`. Symbol keys are left out, because they are not copied.
 */
export type WithDefaults<T, D> = Omit<T, keyof D | symbol> & {
  [K in RequiredKeys<D>]: K extends keyof T
    ? undefined extends D[K]
      ? T[K]
      : Exclude<T[K], undefined>
    : D[K];
} & {
  [K in Exclude<keyof D, RequiredKeys<D>>]?: K extends keyof T ? T[K] : D[K];
};
