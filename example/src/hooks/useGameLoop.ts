import { RefObject, useRef, useEffect, useState } from 'react';
import {
  CANVAS_WIDTH,
  CANVAS_HEIGHT,
  PLAYER_SIZE,
  PLAYER_SPEED,
  PLAYER_COLOR,
  PLAYER_ACTIVE_COLOR,
  BACKGROUND_COLOR,
} from '../constants';

export interface PlayerState {
  x: number;
  y: number;
}

/**
 * Custom hook that manages the game loop using requestAnimationFrame.
 * Handles player movement, boundary clamping, and canvas rendering at 60fps.
 *
 * @param canvasRef - Reference to the HTML canvas element
 * @param activeKeysRef - Reference to a Set of currently active action keys
 * @param paused - Whether the game loop should skip movement updates
 * @returns Current player state (position)
 */
export function useGameLoop(
  canvasRef: RefObject<HTMLCanvasElement | null>,
  activeKeysRef: RefObject<Set<string>>,
  paused: boolean
): PlayerState {
  // Use ref for player position to avoid re-renders during gameplay
  const playerRef = useRef<PlayerState>({
    x: (CANVAS_WIDTH - PLAYER_SIZE) / 2,
    y: (CANVAS_HEIGHT - PLAYER_SIZE) / 2,
  });

  // State for external consumption (updated less frequently)
  const [playerState, setPlayerState] = useState<PlayerState>({
    x: (CANVAS_WIDTH - PLAYER_SIZE) / 2,
    y: (CANVAS_HEIGHT - PLAYER_SIZE) / 2,
  });

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) {
      console.log('[DEBUG useGameLoop] No canvas ref!');
      return;
    }

    const ctx = canvas.getContext('2d');
    if (!ctx) {
      console.log('[DEBUG useGameLoop] No canvas context!');
      return;
    }

    console.log('[DEBUG useGameLoop] Starting game loop, paused:', paused);
    let animationFrameId: number;

    let frameCount = 0;
    const gameLoop = () => {
      const activeKeys = activeKeysRef.current;

      // DEBUG: Log every 60 frames (~1 second) if there are active keys
      frameCount++;
      if (activeKeys.size > 0 && frameCount % 60 === 0) {
        console.log('[DEBUG gameLoop] activeKeys:', [...activeKeys], 'paused:', paused);
      }

      // Calculate movement direction from active keys (additive for diagonal)
      const dx =
        (activeKeys.has('move_right') ? 1 : 0) -
        (activeKeys.has('move_left') ? 1 : 0);
      const dy =
        (activeKeys.has('move_down') ? 1 : 0) -
        (activeKeys.has('move_up') ? 1 : 0);

      const isMoving = dx !== 0 || dy !== 0;

      // Update position only when not paused
      if (!paused && isMoving) {
        // Apply movement with speed
        playerRef.current.x += dx * PLAYER_SPEED;
        playerRef.current.y += dy * PLAYER_SPEED;

        // Clamp to canvas boundaries
        playerRef.current.x = Math.max(
          0,
          Math.min(CANVAS_WIDTH - PLAYER_SIZE, playerRef.current.x)
        );
        playerRef.current.y = Math.max(
          0,
          Math.min(CANVAS_HEIGHT - PLAYER_SIZE, playerRef.current.y)
        );

        // Update state for external consumers
        setPlayerState({ ...playerRef.current });
      }

      // Draw background
      ctx.fillStyle = BACKGROUND_COLOR;
      ctx.fillRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);

      // Draw player with color based on movement state
      ctx.fillStyle = isMoving && !paused ? PLAYER_ACTIVE_COLOR : PLAYER_COLOR;
      ctx.fillRect(
        playerRef.current.x,
        playerRef.current.y,
        PLAYER_SIZE,
        PLAYER_SIZE
      );

      // Request next frame
      animationFrameId = requestAnimationFrame(gameLoop);
    };

    // Start the game loop
    animationFrameId = requestAnimationFrame(gameLoop);

    // Cleanup on unmount
    return () => {
      cancelAnimationFrame(animationFrameId);
    };
  }, [canvasRef, activeKeysRef, paused]);

  return playerState;
}
