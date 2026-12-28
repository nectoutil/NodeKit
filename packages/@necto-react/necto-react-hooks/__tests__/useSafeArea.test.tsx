/**
 * Copyright (c) Corinvo, LLC. and affiliates.
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 */

import { useRef } from 'react';
import { useSafeArea } from '@necto-react/hooks';
import { afterEach, describe, it, expect, vi } from 'vitest';
import { act, cleanup, fireEvent, render, screen } from '@testing-library/react';

import type { ReactElement } from 'react';
import type { UseSafeAreaReturn } from '@necto-react/hooks';

interface FixtureProps {
  onEnter?: () => void;
  onLeave?: () => void;
  isDisabled?: boolean;
  withPanel?: boolean;
  onRender?: (area: UseSafeAreaReturn) => void;
}

// A 40px wide button at the top, and a 200px wide panel 60px below it. The
// button's own box styles are reset, so it is the same size in every browser.
function Fixture({
  onEnter,
  onLeave = () => {},
  isDisabled,
  withPanel = true,
  onRender
}: FixtureProps): ReactElement {
  const buttonRef = useRef<HTMLButtonElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);

  const area = useSafeArea({
    onEnter,
    onLeave,
    isDisabled,
    getElements: () => [buttonRef.current, panelRef.current]
  });

  onRender?.(area);

  return (
    <>
      <button
        ref={buttonRef}
        data-testid="button"
        style={{
          position: 'fixed',
          left: 180,
          top: 100,
          width: 40,
          height: 20,
          margin: 0,
          border: 0,
          padding: 0,
          minHeight: 0,
          appearance: 'none',
          boxSizing: 'border-box'
        }}
      >
        <span data-testid="label">B</span>
      </button>
      {withPanel && (
        <div
          ref={panelRef}
          data-testid="panel"
          style={{ position: 'fixed', left: 100, top: 180, width: 200, height: 100 }}
        />
      )}
    </>
  );
}

// Moves the pointer to a place on the page, over whatever is there.
const moveTo = (x: number, y: number): void => {
  fireEvent.pointerMove(document.elementFromPoint(x, y) ?? document.body, {
    clientX: x,
    clientY: y
  });
};

const setup = (props: FixtureProps = {}) => {
  let area!: UseSafeAreaReturn;
  const onEnter = vi.fn();
  const onLeave = vi.fn();

  const view = render(
    <Fixture onEnter={onEnter} onLeave={onLeave} {...props} onRender={(value) => (area = value)} />
  );

  return { onEnter, onLeave, view, watch: () => act(() => area.watch()), stop: () => area.stop() };
};

// An iframe with its own window and document, like an embedded preview. Elements inside it come
// from that window, so a plain `instanceof Node` against the test page's window is false for them.
async function createFrame(): Promise<{
  win: Window & typeof globalThis;
  doc: Document;
  remove: () => void;
}> {
  const iframe = document.createElement('iframe');
  iframe.srcdoc = '<!DOCTYPE html><html><body></body></html>';
  iframe.style.cssText =
    'position: fixed; left: 0; top: 0; width: 400px; height: 400px; border: 0;';

  await new Promise<void>((resolve) => {
    iframe.addEventListener('load', () => resolve(), { once: true });
    document.body.appendChild(iframe);
  });

  return {
    win: iframe.contentWindow as Window & typeof globalThis,
    doc: iframe.contentDocument as Document,
    remove: () => iframe.remove()
  };
}

describe('useSafeArea', () => {
  afterEach(() => {
    cleanup();
  });

  it('does nothing until it is asked to watch', () => {
    const { onEnter, onLeave } = setup();

    moveTo(5, 5);
    moveTo(200, 110);

    expect(onEnter).not.toHaveBeenCalled();
    expect(onLeave).not.toHaveBeenCalled();
  });

  it('stays quiet while the pointer crosses the gap between the elements', () => {
    const { onEnter, onLeave, watch } = setup();

    // Just below the button, as when the pointer has only now left it.
    moveTo(200, 130);
    watch();

    // Straight down from the button to the panel.
    for (let y = 130; y < 180; y += 6) {
      moveTo(200, y);
    }

    expect(onLeave).not.toHaveBeenCalled();
    expect(onEnter).not.toHaveBeenCalled();
  });

  it('reports arriving on another element, once', () => {
    const { onEnter, onLeave, watch } = setup();

    moveTo(200, 130);
    watch();
    moveTo(200, 150);
    moveTo(200, 200);
    moveTo(210, 210);

    expect(onEnter).toHaveBeenCalledTimes(1);
    expect(onLeave).not.toHaveBeenCalled();
  });

  it('counts the inside of an element, not only the element itself', () => {
    const { onEnter, watch } = setup();

    moveTo(200, 150);
    watch();

    fireEvent.pointerMove(screen.getByTestId('label'), { clientX: 200, clientY: 110 });

    expect(onEnter).toHaveBeenCalledTimes(1);
  });

  it('reports leaving when the pointer moves out to the side, once', () => {
    const { onEnter, onLeave, watch } = setup();

    moveTo(200, 130);
    watch();
    moveTo(120, 110);
    moveTo(60, 110);

    expect(onLeave).toHaveBeenCalledTimes(1);
    expect(onEnter).not.toHaveBeenCalled();
  });

  it('allows a diagonal path towards the far corner of the wider element', () => {
    const { onLeave, watch } = setup();

    moveTo(200, 130);
    watch();

    // From the button towards the left end of the panel.
    moveTo(175, 135);
    moveTo(150, 160);

    expect(onLeave).not.toHaveBeenCalled();

    // Level with the button but well to its left is outside the shape.
    moveTo(120, 125);

    expect(onLeave).toHaveBeenCalledTimes(1);
  });

  it('reports arriving at once when the pointer is already on an element', () => {
    const { onEnter, onLeave, watch } = setup();

    moveTo(200, 110);
    watch();

    expect(onEnter).toHaveBeenCalledTimes(1);
    expect(onLeave).not.toHaveBeenCalled();
  });

  it('judges from where the pointer already is when watching starts', () => {
    const { onLeave, watch } = setup();

    moveTo(20, 20);
    watch();

    expect(onLeave).toHaveBeenCalledTimes(1);
  });

  it('waits for the pointer to move when it has not moved yet', () => {
    const { onEnter, onLeave, watch } = setup();

    watch();

    expect(onLeave).not.toHaveBeenCalled();
    expect(onEnter).not.toHaveBeenCalled();

    moveTo(20, 20);

    expect(onLeave).toHaveBeenCalledTimes(1);
  });

  it('reports leaving when the pointer goes out of the window', () => {
    const { onLeave, watch } = setup();

    moveTo(200, 150);
    watch();
    fireEvent.pointerOut(document.documentElement, { relatedTarget: null });

    expect(onLeave).toHaveBeenCalledTimes(1);
  });

  it('ignores the pointer moving between elements inside the window', () => {
    const { onLeave, watch } = setup();

    moveTo(200, 150);
    watch();
    fireEvent.pointerOut(screen.getByTestId('button'), { relatedTarget: document.body });

    expect(onLeave).not.toHaveBeenCalled();
  });

  it('stop ends the watch without reporting anything', () => {
    const { onEnter, onLeave, watch, stop } = setup();

    moveTo(200, 150);
    watch();
    stop();
    moveTo(20, 20);
    moveTo(200, 200);

    expect(onLeave).not.toHaveBeenCalled();
    expect(onEnter).not.toHaveBeenCalled();
  });

  it('can watch again after a watch has ended', () => {
    const { onEnter, onLeave, watch } = setup();

    moveTo(200, 150);
    watch();
    moveTo(20, 20);
    watch();
    moveTo(200, 200);

    expect(onLeave).toHaveBeenCalledTimes(2);
    expect(onEnter).not.toHaveBeenCalled();

    moveTo(200, 150);
    watch();
    moveTo(200, 200);

    expect(onEnter).toHaveBeenCalledTimes(1);
  });

  it('skips elements that are missing, and uses the ones that are there', () => {
    const { onLeave, onEnter, watch } = setup({ withPanel: false });

    moveTo(200, 110);
    watch();

    expect(onEnter).toHaveBeenCalledTimes(1);

    // With no panel, the area is the button alone, so below it is outside.
    moveTo(200, 150);
    watch();

    expect(onLeave).toHaveBeenCalledTimes(1);
  });

  it('reports leaving straight away while disabled', () => {
    const { onLeave, watch } = setup({ isDisabled: true });

    moveTo(200, 150);
    watch();

    expect(onLeave).toHaveBeenCalledTimes(1);
  });

  it('forgets where the pointer was once it is disabled', () => {
    const onLeave = vi.fn();
    let area!: UseSafeAreaReturn;
    const { rerender } = render(<Fixture onLeave={onLeave} onRender={(value) => (area = value)} />);

    moveTo(20, 20);
    rerender(<Fixture onLeave={onLeave} isDisabled onRender={(value) => (area = value)} />);
    rerender(<Fixture onLeave={onLeave} onRender={(value) => (area = value)} />);

    act(() => area.watch());

    // The old position, outside the area, is not used.
    expect(onLeave).not.toHaveBeenCalled();
  });

  it('keeps the same functions between renders', () => {
    let area!: UseSafeAreaReturn;
    const { rerender } = render(<Fixture onRender={(value) => (area = value)} />);
    const first = area;

    rerender(<Fixture onRender={(value) => (area = value)} />);

    expect(area.watch).toBe(first.watch);
    expect(area.stop).toBe(first.stop);
  });

  it('tracks the pointer in the window of the elements it watches, such as an iframe', async () => {
    const frame = await createFrame();
    const container = frame.doc.body.appendChild(frame.doc.createElement('div'));
    let area!: UseSafeAreaReturn;
    const onLeave = vi.fn();

    render(<Fixture onLeave={onLeave} onRender={(value) => (area = value)} />, { container });

    // Moves the pointer to a place inside the iframe, over whatever is there.
    const moveInFrame = (x: number, y: number): void => {
      fireEvent.pointerMove(frame.doc.elementFromPoint(x, y) ?? frame.doc.body, {
        clientX: x,
        clientY: y
      });
    };

    moveInFrame(200, 130);
    act(() => area.watch());

    // Far to the side, well outside the button, the panel and the space between them.
    moveInFrame(10, 300);

    expect(onLeave).toHaveBeenCalledTimes(1);
    frame.remove();
  });
});
