/**
 * Copyright (c) Corinvo, LLC. and affiliates.
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 *
 */

import { NectoPortal } from '@necto-react/components';

import { PORTAL_NAME } from '../../constants';
import { usePopperPortal } from '../../hooks';

import type { ReactElement } from 'react';
import type { PortalProps } from './Portal.types';

/**
 * Renders children into a portal at the end of the document body.
 * Uses usePopperPortal internally to manage the portal container lifecycle
 * and delegates rendering to the necto Portal component.
 *
 * @param props - Configuration options.
 * @returns Portal component or null.
 */
export function Portal(props: PortalProps): ReactElement | null {
  const { id, root, children, preserveTabOrder = true } = props;

  const { portalNode } = usePopperPortal({
    id,
    root,
    preserveTabOrder
  });

  if (!portalNode) {
    return null;
  }

  return <NectoPortal container={portalNode}>{children}</NectoPortal>;
}

Portal.displayName = PORTAL_NAME;
