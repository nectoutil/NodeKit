/*
 * Copyright (c) Corinvo, LLC. and affiliates.
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 */

module.exports = {
  hooks: {
    beforePacking: ({ devDependencies, scripts, ...pkg }) => pkg
  }
};
