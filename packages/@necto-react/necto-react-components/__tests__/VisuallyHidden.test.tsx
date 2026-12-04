/**
 * Copyright (c) Corinvo, LLC. and affiliates.
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 */

import { createRef } from 'react';
import { act } from 'react';
import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';

import { VisuallyHidden } from '../src';

// Only the styles whose inline values stay stable across browsers.
// CSS shorthand longhand normalization (border/margin/padding) varies by engine,
// so we check the semantically critical visually-hidden contract instead.
const HIDDEN_STYLE = {
  position: 'absolute',
  width: '1px',
  height: '1px',
  overflow: 'hidden',
  clipPath: 'inset(50%)',
  whiteSpace: 'nowrap'
};

describe('VisuallyHidden', () => {
  describe('default rendering', () => {
    it('renders as a div by default', () => {
      const { container } = render(<VisuallyHidden>x</VisuallyHidden>);
      expect(container.firstChild?.nodeName).toBe('DIV');
    });

    it('renders children', () => {
      render(<VisuallyHidden>hidden text</VisuallyHidden>);
      expect(screen.getByText('hidden text')).toBeInTheDocument();
    });

    it('has the correct displayName', () => {
      expect(VisuallyHidden.displayName).toBe('VisuallyHidden');
    });
  });

  describe('hidden styles', () => {
    it('applies visually-hidden styles by default', () => {
      const { container } = render(<VisuallyHidden>x</VisuallyHidden>);
      expect(container.firstChild).toHaveStyle(HIDDEN_STYLE);
    });

    it('merges user styles on top of hidden styles', () => {
      const { container } = render(<VisuallyHidden style={{ color: 'red' }}>x</VisuallyHidden>);
      const el = container.firstChild as HTMLElement;
      expect(el.style.color).toBe('red');
      expect(el).toHaveStyle({ position: 'absolute' });
    });

    it('passes arbitrary props through', () => {
      render(<VisuallyHidden data-testid="vh">x</VisuallyHidden>);
      expect(screen.getByTestId('vh')).toBeInTheDocument();
    });
  });

  describe('isFocusable prop', () => {
    it('keeps hidden styles when isFocusable is false and element is focused', async () => {
      const { container } = render(
        <VisuallyHidden isFocusable={false} tabIndex={0}>
          x
        </VisuallyHidden>
      );
      const el = container.firstChild as HTMLElement;
      await act(async () => {
        el.focus();
      });
      expect(el).toHaveStyle({ position: 'absolute' });
    });

    it('removes hidden styles when isFocusable is true and element is focused', async () => {
      const { container } = render(
        <VisuallyHidden isFocusable tabIndex={0}>
          x
        </VisuallyHidden>
      );
      const el = container.firstChild as HTMLElement;
      await act(async () => {
        el.focus();
      });
      expect(el.style.position).toBe('');
      expect(getComputedStyle(el).position).not.toBe('absolute');
    });

    it('restores hidden styles when focus leaves', async () => {
      const { container } = render(
        <VisuallyHidden isFocusable tabIndex={0}>
          x
        </VisuallyHidden>
      );
      const el = container.firstChild as HTMLElement;
      await act(async () => {
        el.focus();
      });
      await act(async () => {
        el.blur();
      });
      expect(el).toHaveStyle({ position: 'absolute' });
    });

    it('preserves user styles when focused', async () => {
      const { container } = render(
        <VisuallyHidden isFocusable tabIndex={0} style={{ color: 'blue' }}>
          x
        </VisuallyHidden>
      );
      const el = container.firstChild as HTMLElement;
      await act(async () => {
        el.focus();
      });
      expect(el.style.color).toBe('blue');
      expect(el.style.position).toBe('');
    });
  });

  // In the default mode the reveal is done by the shared rule, through
  // `:focus-within`, and not by the component.
  describe('focus reveal in CSS', () => {
    it('marks a focusable instance, and only a focusable one', () => {
      const { container, rerender } = render(<VisuallyHidden isFocusable>x</VisuallyHidden>);
      const el = container.firstChild as HTMLElement;

      expect(el).toHaveAttribute('data-necto-focusable', '');

      rerender(<VisuallyHidden>x</VisuallyHidden>);

      expect(el).not.toHaveAttribute('data-necto-focusable');
    });

    it('keeps its attributes while focused, since the rule does the revealing', async () => {
      const { container } = render(
        <VisuallyHidden isFocusable tabIndex={0}>
          x
        </VisuallyHidden>
      );
      const el = container.firstChild as HTMLElement;

      await act(async () => {
        el.focus();
      });

      expect(el).toHaveAttribute('data-necto-visually-hidden', '');
      expect(el).toHaveAttribute('data-necto-focusable', '');
      expect(getComputedStyle(el).position).not.toBe('absolute');
      expect(getComputedStyle(el).overflow).not.toBe('hidden');
    });

    it('is revealed when something inside it takes focus, and hidden again after', async () => {
      const { container } = render(
        <VisuallyHidden isFocusable>
          <a href="#main">Skip to content</a>
        </VisuallyHidden>
      );
      const el = container.firstChild as HTMLElement;
      const link = screen.getByRole('link', { name: 'Skip to content' });

      expect(el).toHaveStyle(HIDDEN_STYLE);

      await act(async () => {
        link.focus();
      });

      expect(getComputedStyle(el).position).not.toBe('absolute');
      expect(el.getBoundingClientRect().width).toBeGreaterThan(1);

      await act(async () => {
        link.blur();
      });

      expect(el).toHaveStyle(HIDDEN_STYLE);
    });

    it('stays hidden with focus inside it when it is not focusable', async () => {
      const { container } = render(
        <VisuallyHidden>
          <input aria-label="hidden input" />
        </VisuallyHidden>
      );
      const el = container.firstChild as HTMLElement;

      await act(async () => {
        screen.getByLabelText('hidden input').focus();
      });

      expect(el).toHaveStyle(HIDDEN_STYLE);
    });

    it('does not render again when focus moves in or out', async () => {
      let renders = 0;

      function Counted() {
        renders++;

        return <a href="#main">Skip</a>;
      }

      render(
        <VisuallyHidden isFocusable>
          <Counted />
        </VisuallyHidden>
      );

      const before = renders;
      const link = screen.getByRole('link', { name: 'Skip' });

      await act(async () => {
        link.focus();
      });
      await act(async () => {
        link.blur();
      });

      expect(renders).toBe(before);
    });

    it('the rule carries the focus exception and no legacy clip', () => {
      render(<VisuallyHidden>x</VisuallyHidden>);

      const rule = document.getElementById('_necto:visually-hidden')?.textContent ?? '';

      expect(rule).toContain(
        '[data-necto-visually-hidden]:not([data-necto-focusable]:focus-within)'
      );
      expect(rule).toContain('clip-path: inset(50%)');
      expect(rule).not.toMatch(/\bclip:/);
    });
  });

  describe('style injection', () => {
    const styleElements = (): HTMLStyleElement[] =>
      Array.from(document.head.querySelectorAll('style')).filter(
        (element) => element.id === '_necto:visually-hidden'
      );

    it('marks the element with an attribute and writes nothing to its style', () => {
      const { container } = render(<VisuallyHidden>x</VisuallyHidden>);
      const el = container.firstChild as HTMLElement;

      expect(el).toHaveAttribute('data-necto-visually-hidden', '');
      expect(el.getAttribute('style')).toBeNull();
      expect(el).toHaveStyle(HIDDEN_STYLE);
    });

    it('adds one shared rule to the document head', () => {
      render(<VisuallyHidden>x</VisuallyHidden>);

      expect(styleElements()).toHaveLength(1);
      expect(styleElements()[0].textContent).toContain('[data-necto-visually-hidden]');
    });

    it('shares that one rule between every instance', () => {
      render(
        <>
          <VisuallyHidden>a</VisuallyHidden>
          <VisuallyHidden>b</VisuallyHidden>
          <VisuallyHidden>c</VisuallyHidden>
        </>
      );

      expect(styleElements()).toHaveLength(1);
    });

    it('keeps the rule while any instance remains, and removes it with the last', () => {
      const first = render(<VisuallyHidden>a</VisuallyHidden>);
      const second = render(<VisuallyHidden>b</VisuallyHidden>);

      first.unmount();
      expect(styleElements()).toHaveLength(1);
      expect(second.container.firstChild).toHaveStyle(HIDDEN_STYLE);

      second.unmount();
      expect(styleElements()).toHaveLength(0);
    });

    it('hides the element to a single clipped pixel', () => {
      const { container } = render(<VisuallyHidden>some hidden text</VisuallyHidden>);
      const box = (container.firstChild as HTMLElement).getBoundingClientRect();

      expect(box.width).toBeLessThanOrEqual(1);
      expect(box.height).toBeLessThanOrEqual(1);
    });

    it('lets a style prop override the rule', () => {
      const { container } = render(
        <VisuallyHidden style={{ position: 'static', width: '50px' }}>x</VisuallyHidden>
      );
      const el = container.firstChild as HTMLElement;

      expect(getComputedStyle(el).position).toBe('static');
      expect(getComputedStyle(el).width).toBe('50px');
      // Everything that was not overridden still comes from the rule.
      expect(getComputedStyle(el).overflow).toBe('hidden');
    });

    it('is not undone by a broad reset in the page', () => {
      const reset = document.createElement('style');
      reset.textContent = '* { margin: 0; padding: 0; border: 0; position: static; }';
      document.head.prepend(reset);

      const { container } = render(<VisuallyHidden>x</VisuallyHidden>);

      expect(container.firstChild).toHaveStyle(HIDDEN_STYLE);

      reset.remove();
    });

    it('styleInjection="inline" writes the styles to the element and adds no rule', () => {
      const { container } = render(<VisuallyHidden styleInjection="inline">x</VisuallyHidden>);
      const el = container.firstChild as HTMLElement;

      expect(el.style.position).toBe('absolute');
      expect(el.style.width).toBe('1px');
      expect(el).not.toHaveAttribute('data-necto-visually-hidden');
      expect(styleElements()).toHaveLength(0);
    });

    it('styleInjection="inline" merges a style prop over the hidden styles', () => {
      const { container } = render(
        <VisuallyHidden styleInjection="inline" style={{ color: 'red', width: '50px' }}>
          x
        </VisuallyHidden>
      );
      const el = container.firstChild as HTMLElement;

      expect(el.style.color).toBe('red');
      expect(el.style.width).toBe('50px');
      expect(el.style.position).toBe('absolute');
    });

    it('styleInjection="inline" sets neither attribute', () => {
      const { container } = render(
        <VisuallyHidden styleInjection="inline" isFocusable>
          x
        </VisuallyHidden>
      );

      expect(container.firstChild).not.toHaveAttribute('data-necto-visually-hidden');
      expect(container.firstChild).not.toHaveAttribute('data-necto-focusable');
    });

    it('styleInjection="inline" hides again when focus leaves', async () => {
      const { container } = render(
        <VisuallyHidden styleInjection="inline" isFocusable tabIndex={0}>
          x
        </VisuallyHidden>
      );
      const el = container.firstChild as HTMLElement;

      await act(async () => {
        el.focus();
      });
      await act(async () => {
        el.blur();
      });

      expect(el.style.position).toBe('absolute');
    });

    it('styleInjection="inline" still shows the content while focused when focusable', async () => {
      const { container } = render(
        <VisuallyHidden styleInjection="inline" isFocusable tabIndex={0}>
          x
        </VisuallyHidden>
      );
      const el = container.firstChild as HTMLElement;

      await act(async () => {
        el.focus();
      });

      expect(el.style.position).toBe('');
    });

    it('does not pass styleInjection through to the element', () => {
      const { container } = render(<VisuallyHidden styleInjection="inline">x</VisuallyHidden>);

      expect(container.firstChild).not.toHaveAttribute('styleinjection');
    });
  });

  describe('as prop', () => {
    it('renders as the specified element', () => {
      const { container } = render(<VisuallyHidden as="span">x</VisuallyHidden>);
      expect(container.firstChild?.nodeName).toBe('SPAN');
    });
  });

  describe('ref forwarding', () => {
    it('forwards ref to the root element', () => {
      const ref = createRef<HTMLElement>();
      render(<VisuallyHidden ref={ref}>x</VisuallyHidden>);
      expect(ref.current).toBeInstanceOf(HTMLElement);
    });
  });

  describe('VisuallyHidden.Root', () => {
    it('renders children', () => {
      render(<VisuallyHidden.Root>root content</VisuallyHidden.Root>);
      expect(screen.getByText('root content')).toBeInTheDocument();
    });

    it('applies the same hidden styles', () => {
      const { container } = render(<VisuallyHidden.Root>x</VisuallyHidden.Root>);
      expect(container.firstChild).toHaveStyle(HIDDEN_STYLE);
    });

    it('forwards ref', () => {
      const ref = createRef<HTMLElement>();
      render(<VisuallyHidden.Root ref={ref}>x</VisuallyHidden.Root>);
      expect(ref.current).toBeInstanceOf(HTMLElement);
    });
  });
});
