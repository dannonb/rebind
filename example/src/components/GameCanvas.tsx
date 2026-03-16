import { useRef, useEffect } from 'react';
import { eventToCombo } from 'rebind';
import { useKeymap } from '../hooks/useKeymap';
import { useGameLoop } from '../hooks/useGameLoop';
import { CANVAS_WIDTH, CANVAS_HEIGHT, ActionId } from '../constants';

export interface GameCanvasProps {
  width?: number;
  height?: number;
  paused: boolean;
}

// Movement action IDs for filtering
const MOVEMENT_ACTIONS: ActionId[] = ['move_up', 'move_down', 'move_left', 'move_right'];

/**
 * GameCanvas component that renders the game and handles keyboard input.
 * Uses the keymap to track active movement actions and renders via useGameLoop.
 */
export function GameCanvas({
  width = CANVAS_WIDTH,
  height = CANVAS_HEIGHT,
  paused,
}: GameCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const activeKeysRef = useRef<Set<string>>(new Set());
  const { keymap, bindings } = useKeymap();

  // Clear activeKeys when paused so movement stops
  useEffect(() => {
    if (paused) {
      activeKeysRef.current.clear();
    }
  }, [paused]);

  // DEBUG: Log raw keydown events to verify they're reaching the window
  useEffect(() => {
    const handleRawKeyDown = (event: KeyboardEvent) => {
      console.log('[DEBUG] Raw keydown:', event.key, '| combo:', eventToCombo(event));
    };
    window.addEventListener('keydown', handleRawKeyDown);
    return () => window.removeEventListener('keydown', handleRawKeyDown);
  }, []);

  // DEBUG: Log current bindings on mount
  useEffect(() => {
    console.log('[DEBUG] Current bindings:', bindings);
    for (const actionId of MOVEMENT_ACTIONS) {
      console.log(`[DEBUG] Bindings for ${actionId}:`, keymap.getBindings(actionId));
    }
  }, [bindings, keymap]);

  // Subscribe to keymap action events for movement
  useEffect(() => {
    if (paused) return;

    const unsubscribers: (() => void)[] = [];

    // Subscribe to each movement action
    for (const actionId of MOVEMENT_ACTIONS) {
      const unsubscribe = keymap.on(actionId, () => {
        console.log('[DEBUG] Action triggered:', actionId, '| activeKeys:', [...activeKeysRef.current]);
        activeKeysRef.current.add(actionId);
      });
      unsubscribers.push(unsubscribe);
    }

    return () => {
      unsubscribers.forEach((unsub) => unsub());
    };
  }, [keymap, paused]);

  // Handle keyup events to remove actions from activeKeys
  useEffect(() => {
    if (paused) return;

    const handleKeyUp = (event: KeyboardEvent) => {
      const releasedCombo = eventToCombo(event);

      // Check which movement actions have this combo bound and remove them
      for (const actionId of MOVEMENT_ACTIONS) {
        const actionBindings = bindings[actionId] || [];
        if (actionBindings.includes(releasedCombo)) {
          activeKeysRef.current.delete(actionId);
        }
      }
    };

    window.addEventListener('keyup', handleKeyUp);

    return () => {
      window.removeEventListener('keyup', handleKeyUp);
    };
  }, [bindings, paused]);

  // Use the game loop hook for rendering
  useGameLoop(canvasRef, activeKeysRef, paused);

  // Auto-focus canvas so key events work immediately
  useEffect(() => {
    canvasRef.current?.focus();
  }, []);

  return (
    <canvas
      ref={canvasRef}
      width={width}
      height={height}
      className="game-canvas"
      tabIndex={0}
    />
  );
}
