# @necto/dom

## 1.15.1

### Patch Changes

- @necto/id@1.7.2

## 1.15.0

### Minor Changes

- dc4be1d: Added `matchElementRect`, which moves and sizes an absolutely or fixed positioned element so that it covers a target exactly. The target is another element or any box in viewport coordinates. It works whatever the element is positioned against, and leaves the element alone when the target has no size.

## 1.14.1

### Patch Changes

- Updated dependencies [64d90e6]
- Updated dependencies [64d90e6]
  - @necto/constants@2.3.0
  - @necto/id@1.7.1
  - @necto/strings@1.10.2

## 1.14.0

### Minor Changes

- 3247be7: Add three layout helpers, moved out of `@necto/popper` so other packages can use them:

  - `getOffsetParent(element)`: the element an absolutely positioned element is placed relative to.
  - `isContainingBlock(element)`: whether an element's CSS (`transform`, `filter`, `contain: paint` and so on) creates a containing block.
  - `getScrollAncestors(element)`: the ancestors that can scroll or clip an element, followed by its window.

### Patch Changes

- 3247be7: `@necto/id`:

  - Add the `Alphabet` presets (`Lowercase`, `Uppercase`, `Letters`, `Numeric`, `Alphanumeric`, `LowercaseAlphanumeric`, `UrlSafe`, `Hex`), built from the character sets in `@necto/constants`.
  - `id()` takes its alphabet as a string as well as an array of characters.
  - Generation is now unbiased: every character of the alphabet is equally likely.
  - `id()` uses `floor` from `@necto/math`.
  - Add coded errors: `NT0601` (length is not a positive integer) and `NT0602` (alphabet is empty or longer than 256 characters), with full messages in development and a link in production.
  - Ship a development build under `dist/dev`, selected through the `development` export condition.

  `@necto/dom`: style markers are generated with `id(7, Alphabet.LowercaseAlphanumeric)`.

- 3247be7: Standardize internal identifiers on the `_necto:<package>-<thing>` format. Data attributes keep the `data-necto-*` form.

  - `@necto-react/popper`: portal ids are now `_necto:popper-portal-<id>`, the shared root carries `data-necto-popper-portal-root`, and role ids use the `_necto:popper` prefix.
  - `@necto-react/components`: the default portal root id is now `_necto:portal-root`.
  - `@necto-react/hooks`: the press style tag id is now `_necto:pressable`.
  - `@necto/dom`: the theme transition style id is now `_necto:theme-transition`, and injected style markers are `_necto:style-<id>`.
  - `@necto/state`: state keys are now `_necto:state-<n>`.
  - `@necto/cookie`, `@necto/idb`: broadcast channels are now `_necto:cookie` and `_necto:idb`. Tabs running an older version will not receive cross-tab updates from tabs on this version.

- Updated dependencies [3247be7]
- Updated dependencies [3247be7]
  - @necto/constants@2.2.0
  - @necto/id@1.7.0
  - @necto/strings@1.10.1

## 1.13.0

### Minor Changes

- 3e16777: Fixed theme flashing error on SPA pages.

## 1.12.0

### Minor Changes

- b0227ba: Added new features, including bug fixes

## 1.11.4

### Patch Changes

- Updated dependencies [0849e9a]
  - @necto/constants@2.1.0

## 1.11.3

### Patch Changes

- 04aba51: Migrate the build toolchain from tsdown to Vite+ (`vp pack`). The ESM build now emits `.mjs` (previously `.js`) and its types `.d.mts`; the CommonJS build (`.cjs`/`.d.cts`) is unchanged. Each package's `exports`, `main`, `module`, and `types` fields are updated to match, so normal package imports resolve exactly as before — only direct-to-`dist/index.js` deep imports are affected.

  This also migrates lint/format from Biome to oxlint/oxfmt (`vp lint` / `vp fmt`), the task runner from Turbo to pnpm, and bumps Vitest 3 → 4. Node 24+ is now required.

- Updated dependencies [04aba51]
  - @necto/constants@2.0.2
  - @necto/platform@1.5.3
  - @necto/types@1.4.1

## 1.11.2

### Patch Changes

- Updated dependencies [d435091]
  - @necto/types@1.4.0

## 1.11.1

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

- Updated dependencies [ad6a4aa]
  - @necto/constants@2.0.1
  - @necto/platform@1.5.2
  - @necto/types@1.3.2

## 1.11.0

### Minor Changes

- 8dd30b3: Add a shared `ResizeObserver` primitive plus the `Overflow` component and `useOverflow` hook for laying out items that don't fit their container.

  **Added to `@necto/dom`:**

  - `createResizeObserver()` — framework-agnostic factory that wraps a single platform `ResizeObserver` and fans out batched, RAF-deduped entries to multiple subscribers per target. Exposes `subscribe` / `unsubscribe` / `disconnect`.
  - `ResizeObserverHandler` and `ResizeObserverController` types.

  **Added to `@necto-react/hooks`:**

  - `useResizeObserver(target, callback, options?)` — React adapter over `@necto/dom`'s factory. Maintains a single shared observer at the module level, subscribes on mount, and unsubscribes on unmount. Supports a `polyfill` option for SSR environments without a native `ResizeObserver`.
  - `useOverflow({ items, collapseFrom?, minVisible? })` — partitions items into visible/hidden based on whether they fit the container. Returns `containerRef`, `spacerRef`, `visibleItems`, `hiddenItems`, `hiddenCount`, and `isReady` (false until the first measurement completes, used to suppress FOUC).

  **Added to `@necto-react/components`:**

  - `Overflow` — polymorphic component that uses `useOverflow` to render items that fit and a "+N more" indicator (consumer-rendered) for items that don't. Forwards Primitive props (`as`, `className`, `style`, plus arbitrary HTML attributes) and exposes `renderItem` / `renderMore` props.

  **Resize observer fixes** during the move from a previous inline implementation in `@necto-react/hooks`:

  - Unsubscribing a handler that was never registered is now a no-op (previously unobserved the target whenever the handler list had length 1, regardless of membership).
  - When multiple resize entries for the same target arrive in a single frame, the latest entry now wins (previously the first entry won, causing stale dimensions for fast resizes).
  - Added a `disconnect()` method to the controller for full teardown.
  - The factory now only calls `observer.observe(target)` once per unique target instead of on every subscription.

## 1.10.1

### Patch Changes

- Updated dependencies [023e73e]
  - @necto/constants@2.0.0

## 1.10.0

### Minor Changes

- 70f03f1: Dissolve the `@necto-react/helpers` package and distribute its utilities to more appropriate homes.

  **Moved to `@necto/dom`:**

  - `filterDOMProps`
  - `isVirtualClick`
  - `isKeyboardFocusEvent`

  **Moved to `@necto-react/hooks` (under a new `utils/` subfolder):**

  - `createSyntheticEvent`
  - `createEventHandler`

  Consumers using the `@necto/react` umbrella package are unaffected — all utilities remain exported via that re-export barrel. Consumers who imported directly from `@necto-react/helpers` must update their imports to the new package homes.

  Also removes the unused `terser` devDependency from `@necto/file`.

## 1.9.2

### Patch Changes

- f9ea3f5: feat: PopperArrow renders default SVG triangle with placement-based rotation

  - **@necto-react/popper**: `PopperArrow` now renders a default SVG triangle that rotates based on placement (top/bottom/left/right). Accepts `width` and `height` props. Custom `children` override the default SVG. Inlined all arrow rendering logic into the component.
  - **@necto/dom**: Cleaned up `injectStyle` — merged helper functions inline, added JSDoc, renamed constants to uppercase convention.

## 1.9.1

### Patch Changes

- 18140db: fix: rename internal style tracking attribute to data-style-id, fix usePress CSS formatting

  - **@necto/dom**: Renamed internal style tracking attribute from `necto-style-id` to `data-style-id`. The `id` option on `injectStyle` now sets the user-facing HTML `id` attribute. Internal tracking ID auto-generated as `necto-<:hash:>`.
  - **@necto-react/hooks**: Fixed `usePress` CSS template to output clean indentation in the injected `<style>` tag.

## 1.9.0

### Minor Changes

- 595c9b6: feat: refactor style injection ID system and add global press styles

  - **@necto/dom**: `injectStyle` now uses `id` as the user-facing HTML `id` attribute on the `<style>` element. Internal tracking uses auto-generated `necto-style-id` with `ncto-<:hash:>` format. Removed `elementId` option.
  - **@necto-react/hooks**: `useStyleInjection` updated to match new `injectStyle` API. `usePress` defaults to `styleInjection: 'global'` which injects a shared `<style id="necto-pressable">` tag for `touch-action`. Added `useIsomorphicLayoutEffect` hook.
  - **@necto-react/popper**: Refactored hooks to use consistent `{hookName}.types.ts` naming. Replaced local utilities with shared necto packages. Fixed `PopperArrow` centering and transform merging. Fixed `useTransitionStyles` to derive `transitionProperty` from style keys. Moved `PopperPortal` to components directory. Added `useTransitionStyles` tests.

## 1.8.0

### Minor Changes

- b3ee3bc: feat: improve popper hooks, add global style injection to usePress, fix arrow positioning

  - **@necto-react/popper**: Refactored all hooks to use consistent file naming (`{hookName}.types.ts`), replaced local utilities with shared necto packages (`useLatestRef`, `useMounted`, `useLocalState`, `useIsomorphicLayoutEffect`, `mergeProps`, `mergeRefs`), moved `PopperPortal` component to components directory, fixed `useTransitionStyles` to derive `transitionProperty` from style keys instead of hardcoding `"opacity, transform"`, fixed `PopperArrow` centering with `left: 50%`/`top: 50%` and transform merging, added `useTransitionStyles` tests
  - **@necto-react/hooks**: Added `useIsomorphicLayoutEffect` hook for SSR-safe layout effects, added `styleInjection` option to `usePress` (defaults to `'global'`) for injecting `touch-action` via a shared `<style>` tag instead of inline styles, added `elementId` option to `useStyleInjection`
  - **@necto/dom**: Added `elementId` option to `injectStyle` for setting a user-facing HTML `id` attribute separate from the internal `necto-style-id` tracking attribute

## 1.7.3

### Patch Changes

- 40c54dc: Fix SSR compatibility: guard all `document` and `window` references with `typeof` checks to prevent `ReferenceError: document is not defined` during server-side rendering.

  - `getOwnerDocument` returns `null` instead of crashing when `document` is undefined
  - `getOwnerWindow` returns `null` instead of crashing when `window` is undefined
  - `getActiveElement` returns `null` in SSR environments
  - `supportsPreventScroll` returns `false` in SSR without accessing `document`
  - `focusWithoutScrolling` guards `document.scrollingElement` access
  - `getContainmentRect` returns zero rect in SSR
  - `createStyleElement` returns early in SSR
  - Merged `focusWithoutScrolling` and `getScrollableElements` into a single function
  - Changed barrel exports to use `export *` for all modules

## 1.5.0

### Minor Changes

- d6ea5b7: Added new changes

## 1.4.5

### Patch Changes

- Updated dependencies [e5ea15f]
  - @necto/constants@1.4.3

## 1.4.4

### Patch Changes

- 73fdf60: Fixed GitLab button color and added minor fixes to dom package

## 1.4.3

### Patch Changes

- 232695d: Attempted to resolve commonjs errors

## 1.4.2

### Patch Changes

- f39c992: Added minor fixes
- Updated dependencies [f39c992]
  - @necto/constants@1.4.2

## 1.4.1

### Patch Changes

- faedceb: Added minor fixes
- Updated dependencies [faedceb]
  - @necto/constants@1.4.1

## 1.4.0

### Minor Changes

- 3bd0ef2: Update backlog

### Patch Changes

- Updated dependencies [3bd0ef2]
  - @necto/platform@1.4.0
  - @necto/types@1.3.0

## 1.3.0

### Minor Changes

- 3f3a40e: Update backlog

### Patch Changes

- Updated dependencies [3f3a40e]
  - @necto/platform@1.3.0
  - @necto/types@1.2.0

## 1.2.0

### Minor Changes

- 343fcae: Added new release as default

### Patch Changes

- Updated dependencies [343fcae]
  - @necto/platform@1.2.0
  - @necto/types@1.1.0

## 1.1.0

### Minor Changes

- Added new packages
