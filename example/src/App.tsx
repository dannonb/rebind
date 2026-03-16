import { useState, useEffect } from 'react';
import { KeymapProvider } from './context/KeymapContext';
import { useKeymap } from './hooks/useKeymap';
import { GameCanvas } from './components/GameCanvas';
import { SettingsModal } from './components/SettingsModal';
import { HelpOverlay } from './components/HelpOverlay';
import { CANVAS_WIDTH, CANVAS_HEIGHT } from './constants';

/**
 * Inner component that uses the keymap context.
 * Must be rendered inside KeymapProvider.
 */
function GameApp() {
  const [settingsOpen, setSettingsOpen] = useState(false);
  const { keymap, bindings } = useKeymap();

  // Subscribe to toggle_settings action to toggle modal
  useEffect(() => {
    const unsubscribe = keymap.on('toggle_settings', () => {
      setSettingsOpen((prev) => !prev);
    });

    return unsubscribe;
  }, [keymap]);

  return (
    <div className="game-container">
      <GameCanvas
        width={CANVAS_WIDTH}
        height={CANVAS_HEIGHT}
        paused={settingsOpen}
      />
      <SettingsModal
        isOpen={settingsOpen}
        onClose={() => setSettingsOpen(false)}
      />
      <HelpOverlay bindings={bindings} />
    </div>
  );
}

/**
 * Root App component that wraps GameApp in KeymapProvider.
 */
export default function App() {
  return (
    <KeymapProvider>
      <GameApp />
    </KeymapProvider>
  );
}
