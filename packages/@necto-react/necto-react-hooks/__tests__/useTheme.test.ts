/**
 * Copyright (c) Corinvo, LLC. and affiliates.
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 */

import { act, renderHook } from '@testing-library/react';
import { initTheme, withThemeDefaults } from '@necto/dom';
import { afterEach, describe, expect, it } from 'vitest';

import { useTheme } from '../src/useTheme/useTheme';

import type { ThemeConfig } from '@necto/dom';

const STORAGE_KEY = 'theme';

/** Installs the browser runtime with system resolution off for deterministic tests. */
function installRuntime(overrides: Partial<ThemeConfig> = {}): void {
  initTheme(
    withThemeDefaults({
      attribute: 'data-theme',
      enableSystem: false,
      defaultTheme: 'light',
      storageKey: STORAGE_KEY,
      ...overrides
    })
  );
}

afterEach(() => {
  document.documentElement.removeAttribute('data-theme');
  document.documentElement.className = '';
  document.documentElement.style.colorScheme = '';
  window.localStorage.clear();
  delete (window as unknown as { _necto?: unknown })._necto;
});

describe('useTheme', () => {
  it('returns empty defaults before a runtime is installed', () => {
    const { result } = renderHook(() => useTheme());

    expect(result.current.theme).toBeUndefined();
    expect(result.current.resolvedTheme).toBeUndefined();
    expect(result.current.systemTheme).toBeUndefined();
    expect(result.current.forcedTheme).toBeUndefined();
    expect(result.current.themes).toEqual([]);
    expect(() => result.current.setTheme('dark')).not.toThrow();
  });

  it('reflects the installed runtime snapshot and config', () => {
    installRuntime();

    const { result } = renderHook(() => useTheme());

    expect(result.current.theme).toBe('light');
    expect(result.current.resolvedTheme).toBe('light');
    expect(result.current.themes).toEqual(['light', 'dark']);
  });

  it('reads an already stored theme on first render', () => {
    window.localStorage.setItem(STORAGE_KEY, 'dark');
    installRuntime();

    const { result } = renderHook(() => useTheme());

    expect(result.current.theme).toBe('dark');
    expect(result.current.resolvedTheme).toBe('dark');
  });

  it('setTheme persists, applies to the document, and re-renders', () => {
    installRuntime();

    const { result } = renderHook(() => useTheme());

    act(() => {
      result.current.setTheme('dark');
    });

    expect(result.current.theme).toBe('dark');
    expect(result.current.resolvedTheme).toBe('dark');
    expect(window.localStorage.getItem(STORAGE_KEY)).toBe('dark');
    expect(document.documentElement.getAttribute('data-theme')).toBe('dark');
  });

  it('setTheme accepts a functional updater with the previous theme', () => {
    installRuntime();

    const { result } = renderHook(() => useTheme());

    act(() => {
      result.current.setTheme((previous) => (previous === 'light' ? 'dark' : 'light'));
    });

    expect(result.current.theme).toBe('dark');
  });

  it('exposes forcedTheme and resolves to it', () => {
    installRuntime({ forcedTheme: 'dark' });

    const { result } = renderHook(() => useTheme());

    expect(result.current.forcedTheme).toBe('dark');
    expect(result.current.resolvedTheme).toBe('dark');
  });

  it('supports custom theme names', () => {
    installRuntime({ themes: ['light', 'dark', 'sepia'] });

    const { result } = renderHook(() => useTheme());

    expect(result.current.themes).toEqual(['light', 'dark', 'sepia']);

    act(() => {
      result.current.setTheme('sepia');
    });

    expect(result.current.theme).toBe('sepia');
    expect(result.current.resolvedTheme).toBe('sepia');
  });

  it('re-renders when the theme changes outside the hook', () => {
    installRuntime();

    const { result } = renderHook(() => useTheme());

    act(() => {
      window._necto?.theme?.setTheme('dark');
    });

    expect(result.current.theme).toBe('dark');
    expect(result.current.resolvedTheme).toBe('dark');
  });
});
