import { normalizeCombo, eventToCombo, normalizeKey } from '../utils';

describe('normalizeKey', () => {
  it('should normalize common key aliases', () => {
    expect(normalizeKey('ctrl')).toBe('control');
    expect(normalizeKey('cmd')).toBe('meta');
    expect(normalizeKey('esc')).toBe('escape');
    expect(normalizeKey('space')).toBe(' ');
  });

  it('should handle case insensitive input', () => {
    expect(normalizeKey('CTRL')).toBe('control');
    expect(normalizeKey('Shift')).toBe('shift');
  });
});

describe('normalizeCombo', () => {
  it('should normalize simple key combinations', () => {
    expect(normalizeCombo('Ctrl+S')).toBe('control+s');
    expect(normalizeCombo('cmd+shift+p')).toBe('shift+meta+p');
  });

  it('should sort modifiers in consistent order', () => {
    expect(normalizeCombo('shift+ctrl+alt+a')).toBe('control+alt+shift+a');
    expect(normalizeCombo('meta+shift+ctrl+z')).toBe('control+shift+meta+z');
  });

  it('should handle spaces and trim input', () => {
    expect(normalizeCombo(' Ctrl + S ')).toBe('control+s');
    expect(normalizeCombo('Alt+ Space')).toBe('alt+ ');
  });

  it('should deduplicate modifiers', () => {
    expect(normalizeCombo('ctrl+ctrl+s')).toBe('control+s');
  });

  it('should handle empty or invalid input', () => {
    expect(normalizeCombo('')).toBe('');
    expect(normalizeCombo('+')).toBe('');
  });
});

describe('eventToCombo', () => {
  const createKeyboardEvent = (options: {
    key: string;
    ctrlKey?: boolean;
    altKey?: boolean;
    shiftKey?: boolean;
    metaKey?: boolean;
  }): KeyboardEvent => {
    return new KeyboardEvent('keydown', {
      key: options.key,
      ctrlKey: options.ctrlKey || false,
      altKey: options.altKey || false,
      shiftKey: options.shiftKey || false,
      metaKey: options.metaKey || false
    });
  };

  it('should convert keyboard events to normalized combos', () => {
    const event1 = createKeyboardEvent({ key: 's', ctrlKey: true });
    expect(eventToCombo(event1)).toBe('control+s');

    const event2 = createKeyboardEvent({ 
      key: 'P', 
      ctrlKey: true, 
      shiftKey: true 
    });
    expect(eventToCombo(event2)).toBe('control+shift+p');
  });

  it('should handle special keys', () => {
    const spaceEvent = createKeyboardEvent({ key: ' ' });
    expect(eventToCombo(spaceEvent)).toBe('space');

    const arrowEvent = createKeyboardEvent({ key: 'ArrowUp' });
    expect(eventToCombo(arrowEvent)).toBe('up');
  });
});