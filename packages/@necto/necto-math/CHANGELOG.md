# @necto/math

## 1.2.0

### Minor Changes

- 91ab8eb: Added two geometry functions and a `Point` type. `convexHull` returns the smallest convex polygon around a set of points, as its corners in order. `isPointInPolygon` tells whether a point lies inside a polygon, convex or not.

## 1.1.1

### Patch Changes

- Updated dependencies [64d90e6]
- Updated dependencies [64d90e6]
  - @necto/constants@2.3.0

## 1.1.0

### Minor Changes

- 3247be7: - Add `floor(value, decimals?)` in a new `arithmetic` group. It rounds down toward negative infinity, optionally to a number of decimal places (negative values round to tens, hundreds and so on). It does its own rounding rather than delegating to `Math.floor`, and moves the decimal point through the number's decimal text so values such as `4.35` are not lost to binary floating point.
  - Add `ceil(value, decimals?)`, the counterpart of `floor`, with the coded error `NT0703` for non-integer decimals.
  - Add `max(...values)` to the `statistics` group, matching `Math.max`.
  - `min` now converts every argument even after a NaN, so a value that cannot be converted still throws, as with `Math.min`.
  - Add `log2(value)` in the same group, also written from scratch. Powers of two give exact integers, other values are within a few units in the last place of `Math.log2`, and special values (NaN, negatives, zero, Infinity) follow `Math.log2`.
  - Move `clamp` into the `arithmetic` group. It is still exported from the package root.
  - Add coded errors with full messages in development and a link in production: `NT0701` (percentage outside 0 to 1) and `NT0702` (`floor` decimals is not an integer). Both are still thrown as `RangeError`.
  - Ship a development build under `dist/dev`, selected through the `development` export condition.

### Patch Changes

- 3247be7: `@necto/constants`:

  - Add `MATH`, the standard mathematical constants (`E`, `PI`, `TAU`, `LN2`, `LN10`, `LOG2_E`, `LOG10_E`, `SQRT2`, `SQRT1_2`).
  - Add `FLOAT64`, the layout of a double-precision number (`EXPONENT_BIAS`, `EXPONENT_MASK`, `UNIT_EXPONENT_BITS`, `SMALLEST_NORMAL`, `SIGNIFICAND_BITS`, `TWO_TO_THE_52`).

  Both are sourced from stdlib (`@stdlib/constants-float64-*`, Apache-2.0) and bundled at build time, with the licence notices kept in the output.

  `@necto/math`: `log2` reads its constants from `@necto/constants` instead of defining them locally.

- Updated dependencies [3247be7]
- Updated dependencies [3247be7]
- Updated dependencies [3247be7]
  - @necto/assert@1.1.0
  - @necto/constants@2.2.0

## 1.0.2

### Patch Changes

- 04aba51: Migrate the build toolchain from tsdown to Vite+ (`vp pack`). The ESM build now emits `.mjs` (previously `.js`) and its types `.d.mts`; the CommonJS build (`.cjs`/`.d.cts`) is unchanged. Each package's `exports`, `main`, `module`, and `types` fields are updated to match, so normal package imports resolve exactly as before — only direct-to-`dist/index.js` deep imports are affected.

  This also migrates lint/format from Biome to oxlint/oxfmt (`vp lint` / `vp fmt`), the task runner from Turbo to pnpm, and bumps Vitest 3 → 4. Node 24+ is now required.

## 1.0.1

### Patch Changes

- ad6a4aa: Fix TypeScript imports broken in previous releases due to hashed `.d.ts` filenames.

  Previous releases shipped `dist/index-{hash}.d.ts` and `dist/index-{hash}.d.cts` while
  `package.json` `types` and `exports.types` pointed at `dist/index.d.ts` — causing
  `TS2306` / `TS2307` errors in any consumer importing types. Root cause was a bug in
  `rolldown-plugin-dts@0.13.x` (transitive of `tsdown@0.12.x`) where entry chunks fell
  through to the hashed-filename template instead of the flat one.

  Resolved by bumping `tsdown` to `^0.21.10` (which pulls `rolldown-plugin-dts@^0.23.x`
  containing the fix from sxzz/rolldown-plugin-dts#132). Build now produces flat
  `dist/index.d.ts` and `dist/index.d.cts`, restoring type resolution for all consumers.
