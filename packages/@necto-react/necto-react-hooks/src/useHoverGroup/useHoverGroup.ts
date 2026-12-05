/*
 * Copyright (c) Corinvo, LLC. and affiliates.
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 */

import { max } from '@necto/math';
import { mergeDefaults } from '@necto/mergers';
import { useEffect, useRef, useState } from 'react';

import { useId } from '../useId';
import { useHover } from '../useHover';
import { useLatestRef } from '../useLatestRef';
import { useEventCallback } from '../useEventCallback';

import type { HoverGroup, UseHoverGroupReturn, UseHoverGroupOptions } from './useHoverGroup.types';
import type { RefObject } from 'react';
import type { EventCallback } from '../useEventCallback';

const groups: Map<string, HoverGroup> = new Map();

/**
 * React hook for one of a group of elements that reveal something when
 * hovered, such as the items of a navigation menu or the buttons of a toolbar.
 *
 * @param {UseHoverGroupOptions} [options] - The group, the delays, and optional control of the open state.
 * @returns {UseHoverGroupReturn} Whether this member is open, props for its element, and functions to open and close it.
 */
export function useHoverGroup(options: UseHoverGroupOptions = {}): UseHoverGroupReturn {
  const {
    group,
    delay,
    cooldown,
    closeDelay,
    isDisabled,
    defaultOpen,
    isOpen: controlledOpen,

    // Callbacks
    onOpenChange
  } = mergeDefaults(options, {
    delay: 0,
    cooldown: 150,
    closeDelay: 0,
    group: 'default',
    defaultOpen: false
  });

  const id: string = useId();
  const isControlled: boolean = controlledOpen !== undefined;

  const [uncontrolledOpen, setUncontrolledOpen] = useState(defaultOpen);
  const isOpen: boolean = isControlled ? (controlledOpen as boolean) : uncontrolledOpen;

  const latestOpen: RefObject<boolean> = useLatestRef<boolean>(isOpen);

  const latestCooldown: RefObject<number> = useLatestRef<number>(cooldown);
  const closeTimer: RefObject<ReturnType<typeof setTimeout> | null> = useRef(null);

  const setOpen: EventCallback<[value: boolean], void> = useEventCallback(
    (value: boolean): void => {
      if (!isControlled) {
        setUncontrolledOpen(value);
      }

      onOpenChange?.(value);
    }
  );

  const close: EventCallback<[immediate?: boolean | undefined], void> = useEventCallback(
    (immediate?: boolean): void => {
      const shared: HoverGroup = getGroup(group);

      if (immediate || closeDelay <= 0) {
        if (closeTimer.current) {
          clearTimeout(closeTimer.current);
        }

        closeTimer.current = null;
        setOpen(false);
      } else if (!closeTimer.current) {
        closeTimer.current = setTimeout((): void => {
          closeTimer.current = null;
          setOpen(false);
        }, closeDelay);
      }

      if (shared.warmUpMember === id) {
        cancelWarmUp(shared);
      }

      if (shared.isWarm && shared.members.has(id)) {
        cancelCooldown(shared);

        shared.cooldownTimer = setTimeout(
          (): void => {
            shared.members.delete(id);
            shared.cooldownTimer = null;
            shared.isWarm = false;
          },
          max(cooldown, closeDelay)
        );
      }
    }
  );

  const claim: EventCallback<[], void> = useEventCallback((): void => {
    const shared: HoverGroup = getGroup(group);

    for (const [member, closeMember] of shared.members) {
      if (member !== id) {
        closeMember(true);
        shared.members.delete(member);
      }
    }

    shared.members.set(id, close);
  });

  const show: EventCallback<[], void> = useEventCallback((): void => {
    const shared: HoverGroup = getGroup(group);

    if (closeTimer.current) {
      clearTimeout(closeTimer.current);
    }

    closeTimer.current = null;
    claim();
    shared.isWarm = true;
    setOpen(true);

    cancelWarmUp(shared);
    cancelCooldown(shared);
  });

  const open: EventCallback<[immediate?: boolean | undefined], void> = useEventCallback(
    (immediate?: boolean): void => {
      const shared: HoverGroup = getGroup(group);

      if (immediate || delay <= 0 || closeTimer.current) {
        show();

        return;
      }

      claim();

      if (latestOpen.current) {
        return;
      }

      if (shared.isWarm) {
        show();

        return;
      }

      cancelWarmUp(shared);

      shared.warmUpMember = id;
      shared.warmUpTimer = setTimeout((): void => {
        shared.warmUpTimer = null;
        shared.warmUpMember = null;
        shared.isWarm = true;
        show();
      }, delay);
    }
  );

  useEffect((): void => {
    if (!isOpen) {
      return;
    }

    const shared: HoverGroup = getGroup(group);

    if (shared.members.has(id)) {
      return;
    }

    claim();
    cancelCooldown(shared);

    shared.isWarm = true;
  }, [id, group, isOpen, claim]);

  useEffect(() => {
    return (): void => {
      const shared: HoverGroup = getGroup(group);

      if (closeTimer.current) {
        clearTimeout(closeTimer.current);
        closeTimer.current = null;
      }

      if (!shared.members.delete(id)) {
        return;
      }

      if (shared.warmUpMember === id) {
        cancelWarmUp(shared);
      }

      if (shared.isWarm && !shared.cooldownTimer) {
        shared.cooldownTimer = setTimeout((): void => {
          shared.cooldownTimer = null;
          shared.isWarm = false;
        }, latestCooldown.current);
      }
    };
  }, [id, group, latestCooldown]);

  const { hoverProps } = useHover({
    isDisabled,
    onHoverStart: (): void => open(),
    onHoverEnd: (): void => close()
  });

  return {
    open,
    close,
    isOpen,
    hoverProps: {
      ...hoverProps,
      ['data-necto-hover-group']: group
    }
  } satisfies UseHoverGroupReturn;
}

/**
 * @internal
 * Returns the group with this name, creating it the first time it is asked for.
 */
function getGroup(name: string): HoverGroup {
  let group: HoverGroup | undefined = groups.get(name);

  if (!group) {
    group = {
      members: new Map(),
      isWarm: false,
      warmUpTimer: null,
      warmUpMember: null,
      cooldownTimer: null
    };

    groups.set(name, group);
  }

  return group;
}

/**
 * @internal
 * Cancels a group's pending warm-up, if any.
 */
function cancelWarmUp(group: HoverGroup): void {
  if (group.warmUpTimer) {
    clearTimeout(group.warmUpTimer);
  }

  group.warmUpTimer = null;
  group.warmUpMember = null;
}

/**
 * @internal
 * Cancels a group's pending cooldown, if any.
 */
function cancelCooldown(group: HoverGroup): void {
  if (group.cooldownTimer) {
    clearTimeout(group.cooldownTimer);
  }

  group.cooldownTimer = null;
}
