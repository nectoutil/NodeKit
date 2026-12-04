/**
 * Copyright (c) Corinvo, LLC. and affiliates.
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 *
 */

import { forwardRef, useMemo } from 'react';
import { useLocalState } from '@necto-react/state';
import { useFocusWithin, useStyleInjection } from '@necto-react/hooks';

import {
  VISUALLY_HIDDEN_CSS,
  VISUALLY_HIDDEN_NAME,
  VISUALLY_HIDDEN_STYLES,
  VISUALLY_HIDDEN_STYLE_ID,
  VISUALLY_HIDDEN_ATTRIBUTE,
  VISUALLY_HIDDEN_FOCUSABLE_ATTRIBUTE
} from './constants';
import { Primitive } from '../Primitive';

import type {
  Ref,
  ReactElement,
  CSSProperties,
  RefAttributes,
  ForwardRefExoticComponent
} from 'react';
import type { LocalStateResult } from '@necto-react/state';
import type { VisuallyHiddenProps } from './VisuallyHidden.types';

const VisuallyHiddenFn = (props: VisuallyHiddenProps, ref: Ref<HTMLElement>): ReactElement => {
  const { style, isFocusable, styleInjection = 'global', ...others } = props;

  const isGlobal: boolean = styleInjection === 'global';

  useStyleInjection({
    enabled: isGlobal,
    css: VISUALLY_HIDDEN_CSS,
    id: VISUALLY_HIDDEN_STYLE_ID
  });

  const focusedState: LocalStateResult<boolean> = useLocalState(false);

  const { focusWithinProps } = useFocusWithin({
    isDisabled: isGlobal || !isFocusable,
    onFocusWithinChange: focusedState.set
  });

  const combinedStyle: CSSProperties | undefined = useMemo<CSSProperties | undefined>(() => {
    if (isGlobal || focusedState.value) {
      return style;
    }

    return style ? { ...VISUALLY_HIDDEN_STYLES, ...style } : VISUALLY_HIDDEN_STYLES;
  }, [isGlobal, focusedState.value, style]);

  return (
    <Primitive
      ref={ref}
      style={combinedStyle}
      {...others}
      {...focusWithinProps}
      {...(isGlobal && {
        [VISUALLY_HIDDEN_ATTRIBUTE]: '',
        [VISUALLY_HIDDEN_FOCUSABLE_ATTRIBUTE]: isFocusable ? '' : undefined
      })}
    />
  );
};

export const VisuallyHidden: ((
  props: VisuallyHiddenProps & { ref?: Ref<HTMLElement> }
) => ReactElement) & {
  Root: ForwardRefExoticComponent<VisuallyHiddenProps & RefAttributes<HTMLElement>>;
  displayName?: string;
} = Object.assign(forwardRef(VisuallyHiddenFn), {
  Root: forwardRef(VisuallyHiddenFn)
}) as unknown as ((props: VisuallyHiddenProps & { ref?: Ref<HTMLElement> }) => ReactElement) & {
  Root: ForwardRefExoticComponent<VisuallyHiddenProps & RefAttributes<HTMLElement>>;
  displayName?: string;
};

VisuallyHidden.displayName = VISUALLY_HIDDEN_NAME;
