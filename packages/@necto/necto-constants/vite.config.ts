/*
 * Copyright (c) Corinvo, LLC. and affiliates.
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 */

import { defineConfig } from 'vite-plus';

export default defineConfig({
  pack: {
    entry: ['src/index.ts'],
    deps: {
      // Third-party data that is deliberately bundled into this package. These
      // are dev dependencies, so consumers never install them. Anything else
      // that ends up in the bundle fails the build.
      onlyBundle: [
        /^@stdlib\/constants-float64-/,
        'html-tags',
        'locale-enum',
        'svg-tag-names',
        'css-color-names',
        'aria-attributes',
        'image-extensions',
        'video-extensions',
        'http-status-codes',
        'html-void-elements',
        'html-element-attributes',
        'svg-element-attributes'
      ]
    }
  },
  test: {
    coverage: {
      provider: 'istanbul',
      reporter: ['lcov', 'text'],
      include: ['src/**/*.{ts,tsx}'],
      exclude: ['node_modules', 'dist']
    }
  }
});
