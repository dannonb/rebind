// Canvas dimensions
export const CANVAS_WIDTH = 600;
export const CANVAS_HEIGHT = 400;

// Player settings
export const PLAYER_SIZE = 32;
export const PLAYER_SPEED = 5; // pixels per frame

// Colors
export const PLAYER_COLOR = '#4a90d9';
export const PLAYER_ACTIVE_COLOR = '#6ab04c';
export const BACKGROUND_COLOR = '#1a1a2e';

// Action types
export type ActionId = 'move_up' | 'move_down' | 'move_left' | 'move_right' | 'toggle_settings';

export interface ActionDef {
  id: ActionId;
  label: string;
  defaultBinding: string;
}

// Action registry
export const ACTIONS: ActionDef[] = [
  { id: 'move_up', label: 'Move Up', defaultBinding: 'w' },
  { id: 'move_down', label: 'Move Down', defaultBinding: 's' },
  { id: 'move_left', label: 'Move Left', defaultBinding: 'a' },
  { id: 'move_right', label: 'Move Right', defaultBinding: 'd' },
  { id: 'toggle_settings', label: 'Settings', defaultBinding: 'escape' },
];

/**
 * Converts a snake_case action ID to Title Case.
 * e.g., "move_up" → "Move Up"
 */
export function formatActionLabel(actionId: string): string {
  return actionId
    .split('_')
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(' ');
}
