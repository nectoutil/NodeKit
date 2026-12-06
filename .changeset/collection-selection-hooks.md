---
'@necto-react/hooks': major
---

`useCollectionNavigation` was rewritten so that it works on its own. It now owns the selection and the focus: pass `selectedKey` or `defaultSelectedKey`, `onSelectionChange`, `disabledKeys`, `isDisabled`, `selectionMode` and `disallowEmptySelection`, spread `collectionProps` on the element and `getItemProps(key)` on each item. It also returns `selectedKey`, `focusedKey`, `isSelected`, `isDisabled`, `select`, `clearSelection`, `focus`, and the `selectionManager` and `keyboardDelegate` in use.

Breaking changes:

- `selectionManager` and `keyboardDelegate` are now optional. Without them the hook keeps single-selection state itself and reads the items from the DOM in order.
- `shouldFocusWrap` is now `loop`, and `disallowTypeAhead` is now `typeAhead` (on by default).
- `disallowSelectAll`, `isVirtualized`, `disabledKeys` as a navigation-only option, and `onNavigate` were removed. Select-all only applies when a custom selection manager with `selectionMode: 'multiple'` is passed.
- Items are selected on click by default (`selectOnPress`).
- A disabled item is never navigated to, from the keyboard or from `focus(key)`.

Added `useDOMKeyboardDelegate`, which builds a keyboard delegate from the items found inside an element, in DOM order, skipping disabled items and supporting search by text. It takes a `direction` option that swaps left and right for right-to-left layouts. `useCollectionNavigation` uses it by default.
