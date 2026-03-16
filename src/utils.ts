import { KeyCombo } from './types';

const KEY_ALIASES: Record<string, string> = {
  // Modifiers
  'ctrl': 'control',
  'cmd': 'meta',
  'win': 'meta',
  'opt': 'alt',
  'option': 'alt',
  
  // Special keys
  'esc': 'escape',
  'del': 'delete',
  'ins': 'insert',
  'pgup': 'pageup',
  'pgdn': 'pagedown',
  'pgdown': 'pagedown',
  
  // Arrow keys
  'up': 'arrowup',
  'down': 'arrowdown',
  'left': 'arrowleft',
  'right': 'arrowright',
  
  // Space and enter
  'space': ' ',
  'return': 'enter'
};

const MODIFIER_ORDER = ['control', 'alt', 'shift', 'meta'];

export function normalizeKey(key: string): string {
  const normalized = key.toLowerCase().trim();
  return KEY_ALIASES[normalized] || normalized;
}

export function normalizeCombo(combo: KeyCombo): KeyCombo {
  if (!combo) return '';
  
  const parts = combo.split('+').map(part => part.trim());
  const modifiers: string[] = [];
  const keys: string[] = [];
  
  for (const part of parts) {
    const normalized = normalizeKey(part);
    
    if (MODIFIER_ORDER.includes(normalized)) {
      if (!modifiers.includes(normalized)) {
        modifiers.push(normalized);
      }
    } else {
      if (!keys.includes(normalized)) {
        keys.push(normalized);
      }
    }
  }
  
  // Sort modifiers in consistent order, sort regular keys alphabetically
  modifiers.sort((a, b) => MODIFIER_ORDER.indexOf(a) - MODIFIER_ORDER.indexOf(b));
  keys.sort();
  
  // Combine modifiers first, then keys
  const result = [...modifiers, ...keys].filter(Boolean).join('+');
  return result;
}

export function eventToCombo(event: KeyboardEvent): KeyCombo {
  const modifiers: string[] = [];
  
  if (event.ctrlKey) modifiers.push('control');
  if (event.altKey) modifiers.push('alt');
  if (event.shiftKey) modifiers.push('shift');
  if (event.metaKey) modifiers.push('meta');
  
  let key = event.key.toLowerCase();
  
  // Handle special cases
  if (key === ' ') {
    key = 'space';
  } else if (key.startsWith('arrow')) {
    key = key.substring(5); // Remove 'arrow' prefix
  }
  
  const combo = [...modifiers, key].join('+');
  return normalizeCombo(combo);
}

export function isInputElement(element: Element): boolean {
  const tagName = element.tagName.toLowerCase();
  
  if (tagName === 'input' || tagName === 'textarea' || tagName === 'select') {
    return true;
  }
  
  // Check for contenteditable
  if (element.getAttribute('contenteditable') === 'true') {
    return true;
  }
  
  return false;
}

export function defaultIgnoreWhen(event: KeyboardEvent): boolean {
  const target = event.target as Element;
  return target ? isInputElement(target) : false;
}