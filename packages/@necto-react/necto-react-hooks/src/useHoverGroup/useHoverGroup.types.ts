/*
 * Copyright (c) Corinvo, LLC. and affiliates.
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 */

import type { DOMAttributes } from '@necto-react/types';

export interface HoverGroup {
  /** The members that are open or about to open, with how to close each. */
  members: Map<string, (immediate?: boolean) => void>;

  /** Whether the next member opens without waiting for its delay. */
  isWarm: boolean;

  /** Waiting to open a member. */
  warmUpTimer: ReturnType<typeof setTimeout> | null;

  /** The member the warm-up timer will open. */
  warmUpMember: string | null;

  /** Waiting to stop being warm. */
  cooldownTimer: ReturnType<typeof setTimeout> | null;
}

export interface UseHoverGroupOptions {
  /**
   * The group this member belongs to. Members of the same group share one open
   * slot and one warm-up, wherever they are on the page.
   * @default "default"
   */
  group?: string;

  /**
   * Time in ms to wait before opening. It is skipped while the group is warm,
   * which is the case from when one member opens until `cooldown` after the
   * last one closes.
   * @default 0
   */
  delay?: number;

  /**
   * Time in ms to wait before closing, so the pointer can cross a gap.
   * @default 0
   */
  closeDelay?: number;

  /**
   * Time in ms the group stays warm after a member closes. When `closeDelay`
   * is longer, that is used.
   * @default 150
   */
  cooldown?: number;

  /** Whether hovering is ignored. `open` and `close` still work. */
  isDisabled?: boolean;

  /** Whether this member is open (controlled). */
  isOpen?: boolean;

  /** Whether this member starts out open (uncontrolled). @default false */
  defaultOpen?: boolean;

  /** Called when this member should open or close. */
  onOpenChange?: (isOpen: boolean) => void;
}

export type UseHoverGroupReturn = Readonly<{
  /** Whether this member is open. */
  isOpen: boolean;

  /**
   * Props to spread on the element that opens this member when hovered. They
   * include `data-necto-hover-group` with the name of the group.
   */
  hoverProps: DOMAttributes & { 'data-necto-hover-group': string };

  /** Opens this member and closes the others in its group. Pass true to skip the delay. */
  open: (immediate?: boolean) => void;

  /** Closes this member. Pass true to skip the close delay. */
  close: (immediate?: boolean) => void;
}>;
