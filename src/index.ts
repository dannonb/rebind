export { Keymap } from './keymap';
export * from './types';
export { normalizeCombo, eventToCombo, defaultIgnoreWhen } from './utils';

import { Keymap } from './keymap';
import { KeymapOptions } from './types';

/**
 * Create a new keymap instance
 */
export function createKeymap(options?: KeymapOptions): Keymap {
  return new Keymap(options);
}

// Default export for convenience
export default createKeymap;