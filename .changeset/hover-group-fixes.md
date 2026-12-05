---
'@necto-react/hooks': patch
---

Fixed three problems in `useHoverGroup`. A member that starts out open, or is opened through its controlled `isOpen` prop, now takes the group's open slot, so opening another member closes it. A member that has been replaced by another can no longer cool the group down with a late `close()`. Changing `cooldown` while a member is mounted no longer removes it from its group.
