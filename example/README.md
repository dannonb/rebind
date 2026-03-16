# React Game Example - rebind

A React-based game demonstrating the rebind key remapping library. Move a player character around a canvas using customizable keyboard controls.

## Getting Started

1. Build the parent rebind library:
   ```bash
   cd .. && npm run build
   ```

2. Install dependencies:
   ```bash
   npm install
   ```

3. Start the development server:
   ```bash
   npm run dev
   ```

## Default Keybindings

| Key    | Action          |
|--------|-----------------|
| W      | Move Up         |
| S      | Move Down       |
| A      | Move Left       |
| D      | Move Right      |
| Escape | Toggle Settings |

## How to Remap Keys

1. Press **Escape** to open the settings modal
2. Click on any binding to enter capture mode
3. Press the new key you want to assign
4. If the key conflicts with another binding, a warning will be shown
5. Click **Reset to Defaults** to restore original bindings

## Persistence

All keybindings are automatically saved to localStorage and restored when you reload the page.
