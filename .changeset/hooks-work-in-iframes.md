---
'@necto-react/hooks': patch
---

`usePress`, `useHover` and `useSafeArea` now work on elements inside an iframe, or any window other than the one the code runs in.

- `usePress` fires `onPress` when an element in an iframe is clicked. It checked the element with `instanceof Node` and `instanceof HTMLElement`, which are false for an element from another window, so mouse and touch presses were dropped and only the keyboard worked. Its release listeners are now added to the pressed element's own window.
- `useHover` ends the hover when the pointer leaves an element in an iframe. Its `instanceof Element` checks failed the same way, so hover never ended and tooltips stayed open.
- `useSafeArea` follows the pointer in the window of the elements it watches. It listened on the page's own `window`, which never sees pointer movement inside an iframe.
