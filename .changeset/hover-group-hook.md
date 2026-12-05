---
'@necto-react/hooks': minor
---

Added `useHoverGroup`, for a group of elements that reveal something when hovered, such as the items of a navigation menu or the buttons of a toolbar. Only one member of a group is open at a time, and once one has been shown the next opens without waiting for its delay. It returns `isOpen`, `hoverProps`, `open` and `close`, and supports named groups, open and close delays, and controlled or uncontrolled open state. The returned `hoverProps` also carry `data-necto-hover-group` with the group's name, so members can be found in the DOM.
