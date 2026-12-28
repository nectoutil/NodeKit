/**
 * Copyright (c) Corinvo, LLC. and affiliates.
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 */

import type { ExternalUrlOptions } from './types';

/**
 * Checks whether a URL's hostname differs from all configured internal hosts.
 *
 * Relative URLs are resolved against the first host. Hosts may be hostnames,
 * optionally with ports, or absolute HTTP(S) URLs.
 */
export function isExternalUrl(url: string, options: ExternalUrlOptions): boolean {
  if (typeof url !== 'string' || !url.trim()) {
    throw invalidUrl();
  }

  if (!options || !Array.isArray(options.hosts) || !options.hosts.length) {
    throw new TypeError(
      __DEV__
        ? '[necto.url] NT0802: isExternalUrl requires a non-empty array of internal hosts.'
        : '[necto.url] NT0802: https://necto.dev/errors/NT0802'
    );
  }

  const hosts = Array.from(options.hosts, (host) => {
    if (typeof host !== 'string' || !host.trim()) {
      throw invalidHost();
    }

    const input = host.trim();
    const isAbsolute = /^[a-z][a-z\d+.-]*:\/\//i.test(input);
    let parsed: URL;
    try {
      parsed = new URL(isAbsolute ? input : `https://${input}`);
    } catch (error) {
      if (!(error instanceof TypeError)) throw error;
      throw invalidHost();
    }

    if (
      (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') ||
      parsed.username ||
      parsed.password ||
      (!isAbsolute && (parsed.pathname !== '/' || parsed.search || parsed.hash))
    ) {
      throw invalidHost();
    }

    return parsed.hostname;
  });

  let parsed: URL;
  try {
    parsed = new URL(url, `https://${hosts[0]}/`);
  } catch (error) {
    if (!(error instanceof TypeError)) throw error;
    throw invalidUrl();
  }

  if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') {
    throw invalidUrl();
  }

  return !hosts.includes(parsed.hostname);
}

function invalidUrl(): TypeError {
  return new TypeError(
    __DEV__
      ? '[necto.url] NT0801: isExternalUrl requires a non-empty, valid HTTP(S) URL.'
      : '[necto.url] NT0801: https://necto.dev/errors/NT0801'
  );
}

function invalidHost(): TypeError {
  return new TypeError(
    __DEV__
      ? '[necto.url] NT0803: isExternalUrl requires valid HTTP(S) internal hosts without credentials.'
      : '[necto.url] NT0803: https://necto.dev/errors/NT0803'
  );
}
