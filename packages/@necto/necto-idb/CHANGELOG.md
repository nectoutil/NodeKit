# @necto/idb

## 0.3.3

### Patch Changes

- 3247be7: Standardize internal identifiers on the `_necto:<package>-<thing>` format. Data attributes keep the `data-necto-*` form.

  - `@necto-react/popper`: portal ids are now `_necto:popper-portal-<id>`, the shared root carries `data-necto-popper-portal-root`, and role ids use the `_necto:popper` prefix.
  - `@necto-react/components`: the default portal root id is now `_necto:portal-root`.
  - `@necto-react/hooks`: the press style tag id is now `_necto:pressable`.
  - `@necto/dom`: the theme transition style id is now `_necto:theme-transition`, and injected style markers are `_necto:style-<id>`.
  - `@necto/state`: state keys are now `_necto:state-<n>`.
  - `@necto/cookie`, `@necto/idb`: broadcast channels are now `_necto:cookie` and `_necto:idb`. Tabs running an older version will not receive cross-tab updates from tabs on this version.

## 0.3.2

### Patch Changes

- d60640b: Removed type in idb prefix

## 0.3.0

### Minor Changes

- 1135421: Renamed default idb prefix

## 0.2.0

### Minor Changes

- 3c0e17f: Release `@necto/idb`, an IndexedDB key-value library for the browser.

  - `KVStore` wraps a single object store with `get`, `getMany`, `has`, `keys`, `values`, `entries`, `set`, `setMany`, `update`, `delete`, `clear`, `subscribe`, `subscribeAll` and `scope`. An optional schema type parameter checks keys and values, and `getMany` infers a tuple from the keys it is given.
  - A shared `kv` instance, also exported as `keyvalue`, over the default database.
  - `KVStoreOptions` takes `database`, `store`, `prefix`, `scope` and `onError`. Without `onError` a failed operation rejects; with it, the error is reported and the operation resolves to an empty result instead.
  - `scope(name)` returns a store confined to a key prefix. Keys are prefixed and stripped transparently, and `keys`, `values`, `entries` and `clear` stay inside the scope.
  - `subscribe` and `subscribeAll` report changes in the current tab and across tabs over `BroadcastChannel`.
  - Connections are shared per database, upgraded when a store is missing, and dropped when another tab needs a version change or the connection closes.
  - Every operation falls back to an empty result where `indexedDB` is undefined, so the package is safe to import during server rendering.
  - `getIndexedDB`, `openDatabase`, `deleteDatabase` and `promisifyRequest` for working against IndexedDB directly.
  - `KVOperations` constant, plus `KVKey`, `KVValue`, `KVListener`, `KVOperation`, `KVStoreOptions` and `OpenDatabaseOptions` types.
  - Separate development and production builds. The development build carries full error messages and is picked automatically through the `development` export condition; the production build reports a code and a link.
