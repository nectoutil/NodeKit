/*
 * Copyright (c) Corinvo, LLC. and affiliates.
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 */

// oxlint-disable typescript/no-explicit-any -- This file intentionally uses 'any' for generic prop merging.

/**
 * Merges objects, chaining event handlers and letting later values override earlier ones.
 * The final `children` value is used.
 *
 * A property whose name starts with `on` and whose value is a function is
 * chained, and the chained handler takes precedence over any non-function
 * value for the same property, such as a later `onClick: undefined`.
 *
 * @param listOfObjects - The objects to merge.
 * @returns The merged object.
 */
export function mergeProps(...listOfObjects: Record<string, any>[]): Record<string, any> {
  if (listOfObjects.length === 0) {
    return {};
  }

  if (listOfObjects.length === 1) {
    return typeof listOfObjects[0] === 'object' && listOfObjects[0] !== null
      ? listOfObjects[0]
      : {};
  }

  const target: Record<string, any> = {};
  const eventHandlers: Record<string, ((...args: any[]) => void)[]> = {};

  for (const obj of listOfObjects) {
    if (typeof obj !== 'object' || obj === null) {
      continue;
    }

    for (const prop in obj) {
      if (Object.hasOwn(obj, prop)) {
        if (prop === 'children') {
          continue;
        }

        const value = obj[prop];

        if (prop.startsWith('on') && typeof value === 'function') {
          eventHandlers[prop] ??= [];
          eventHandlers[prop].push(value);
        } else {
          target[prop] = value;
        }
      }
    }
  }

  for (const eventName in eventHandlers) {
    if (Object.hasOwn(eventHandlers, eventName) && eventHandlers[eventName].length > 0) {
      target[eventName] = (...args: any[]) => {
        for (const handler of eventHandlers[eventName]) {
          handler?.(...args);
        }
      };
    }
  }

  for (let i: number = listOfObjects.length - 1; i >= 0; i--) {
    const lastObj = listOfObjects[i];
    if (typeof lastObj === 'object' && lastObj !== null && 'children' in lastObj) {
      target.children = lastObj.children;
      break;
    }
  }

  return target;
}
