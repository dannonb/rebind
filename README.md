# Rebind

A lightweight, framework-agnostic JavaScript/TypeScript library for managing keyboard input through actions instead of raw key events.

## Features

- **Action-first API** — Apps listen to actions, not keys
- **User-customizable bindings** — End users control their shortcuts  
- **Framework-agnostic** — Works with React, Vue, Svelte, vanilla JS, games
- **Context-aware** — Different bindings for different app states
- **TypeScript-first** — Strong typing and autocomplete out of the box
- **Lightweight** — No external dependencies, tree-shakeable

## Installation

```bash
npm install rebind
```

## Quick Start

```typescript
import { createKeymap } from 'rebind';

// Create a keymap instance
const keymap = createKeymap();

// Register actions with default bindings
keymap.registerAction('editor.save', {
  description: 'Save the current file',
  defaultBindings: ['Ctrl+S']
});

keymap.registerAction('editor.undo', {
  description: 'Undo last action', 
  defaultBindings: ['Ctrl+Z']
});

// Listen to actions
keymap.on('editor.save', () => {
  console.log('Saving file...');
});

keymap.on('editor.undo', () => {
  console.log('Undoing...');
});
```

## Core Concepts

### Actions vs Keys

Instead of binding keys directly to functions, rebind uses a two-step process:

1. **Register actions** - Define what your app can do
2. **Bind keys to actions** - Let users customize their shortcuts

```typescript
// ❌ Traditional approach - tightly coupled
document.addEventListener('keydown', (e) => {
  if (e.ctrlKey && e.key === 's') {
    saveFile(); // Hard to customize
  }
});

// ✅ Rebind approach - flexible and user-customizable  
keymap.registerAction('file.save');
keymap.on('file.save', saveFile);
// Users can rebind Ctrl+S to anything they want
```

### User Customization

```typescript
// Users can change their bindings
keymap.setBindings('editor.save', ['Ctrl+Alt+S']);

// Or add additional shortcuts
keymap.addBinding('editor.save', 'Cmd+S');

// Check for conflicts before applying
const conflicts = keymap.checkConflicts('Ctrl+S');
if (conflicts.length > 0) {
  console.log('Shortcut already used by:', conflicts[0].actionId);
}
```

### Key Capture for Settings UI

```typescript
// Safely capture the next key combination
keymap.captureNextCombo((combo) => {
  console.log('User pressed:', combo);
  // Update UI with the captured shortcut
});
```

### Context-Aware Bindings

```typescript
// Different shortcuts for different contexts
keymap.setContext('editor');
keymap.setBindings('action.primary', ['Ctrl+S']);

keymap.setContext('game');  
keymap.setBindings('action.primary', ['Space']);

// Actions remain the same, shortcuts change based on context
keymap.on('action.primary', handlePrimaryAction);
```

### Persistence

```typescript
// Auto-save user preferences
const keymap = createKeymap({
  storage: localStorage,
  namespace: 'my-app'
});

// Bindings are automatically saved and restored
```

## API Reference

### createKeymap(options?)

Creates a new keymap instance.

**Options:**
- `storage?: StorageAdapter` - Storage for persisting user bindings
- `namespace?: string` - Storage namespace (default: 'rebind')  
- `ignoreWhen?: (event: KeyboardEvent) => boolean` - When to ignore key events

### keymap.registerAction(actionId, definition?)

Register a new action.

```typescript
keymap.registerAction('editor.save', {
  description: 'Save the current file',
  defaultBindings: ['Ctrl+S', 'Cmd+S']
});
```

### keymap.on(actionId, listener)

Listen for action triggers. Returns an unsubscribe function.

```typescript
const unsubscribe = keymap.on('editor.save', () => {
  console.log('Save triggered');
});

// Later...
unsubscribe();
```

### keymap.setBindings(actionId, combos)

Set key combinations for an action (replaces existing).

```typescript
keymap.setBindings('editor.save', ['Ctrl+Alt+S']);
```

### keymap.addBinding(actionId, combo)

Add an additional key combination to an action.

```typescript
keymap.addBinding('editor.save', 'F2');
```

### keymap.captureNextCombo(callback)

Capture the next key combination pressed by the user.

```typescript
keymap.captureNextCombo((combo) => {
  console.log('Captured:', combo);
});
```

### keymap.checkConflicts(combo)

Check if a key combination conflicts with existing bindings.

```typescript
const conflicts = keymap.checkConflicts('Ctrl+S');
// Returns: [{ actionId: 'editor.save', combo: 'ctrl+s' }]
```

### keymap.setContext(context)

Change the current context for context-aware bindings.

```typescript
keymap.setContext('modal');
```

## Examples

### React Integration

```typescript
import { createKeymap } from 'rebind';
import { useEffect, useRef } from 'react';

function useKeymap() {
  const keymapRef = useRef(createKeymap());
  
  useEffect(() => {
    return () => keymapRef.current.destroy();
  }, []);
  
  return keymapRef.current;
}

function Editor() {
  const keymap = useKeymap();
  
  useEffect(() => {
    keymap.registerAction('editor.save');
    keymap.registerAction('editor.undo');
    
    const unsubscribeSave = keymap.on('editor.save', handleSave);
    const unsubscribeUndo = keymap.on('editor.undo', handleUndo);
    
    return () => {
      unsubscribeSave();
      unsubscribeUndo();
    };
  }, []);
  
  // Component JSX...
}
```

### Game Controls

```typescript
const keymap = createKeymap();

// Register game actions
keymap.registerAction('player.jump', { defaultBindings: ['Space'] });
keymap.registerAction('player.shoot', { defaultBindings: ['Mouse0'] });
keymap.registerAction('game.pause', { defaultBindings: ['Escape'] });

// Different contexts for different game states
keymap.setContext('playing');
keymap.on('player.jump', () => player.jump());
keymap.on('game.pause', () => showPauseMenu());

keymap.setContext('paused');
keymap.on('game.pause', () => resumeGame());
```

## License

MIT