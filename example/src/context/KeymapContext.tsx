import React, { createContext, useContext, useRef, useState, useEffect, useCallback, useMemo } from 'react';
import { createKeymap, Keymap, KeyCombo } from 'rebind';
import { ActionId, ACTIONS } from '../constants';

interface KeymapContextValue {
  keymap: Keymap;
  bindings: Record<ActionId, KeyCombo[]>;
  refreshBindings: () => void;
  resetToDefaults: () => void;
}

const KeymapContext = createContext<KeymapContextValue | null>(null);

export function KeymapProvider({ children }: { children: React.ReactNode }) {
  // Create keymap instance in a ref so it persists across renders
  const keymapRef = useRef<Keymap | null>(null);
  
  // Initialize keymap only once
  if (!keymapRef.current) {
    keymapRef.current = createKeymap({
      storage: localStorage,
      namespace: 'react-game',
    });
  }
  
  const keymap = keymapRef.current;

  // State to track current bindings for each action
  const [bindings, setBindings] = useState<Record<ActionId, KeyCombo[]>>(() => {
    const initial: Record<ActionId, KeyCombo[]> = {} as Record<ActionId, KeyCombo[]>;
    for (const action of ACTIONS) {
      initial[action.id] = [];
    }
    return initial;
  });

  // Function to read all bindings from keymap and update state
  const refreshBindings = useCallback(() => {
    const newBindings: Record<ActionId, KeyCombo[]> = {} as Record<ActionId, KeyCombo[]>;
    for (const action of ACTIONS) {
      newBindings[action.id] = keymap.getBindings(action.id);
    }
    setBindings(newBindings);
  }, [keymap]);

  // Function to reset all bindings to defaults
  const resetToDefaults = useCallback(() => {
    for (const action of ACTIONS) {
      keymap.setBindings(action.id, [action.defaultBinding]);
    }
    refreshBindings();
  }, [keymap, refreshBindings]);

  // Register all actions on mount
  useEffect(() => {
    for (const action of ACTIONS) {
      keymap.registerAction(action.id, {
        defaultBindings: [action.defaultBinding],
      });
    }
    
    refreshBindings();
    
    // Note: We don't call destroy() in cleanup because:
    // 1. React StrictMode double-mounts would clear listeners from child components
    // 2. The keymap ref persists for the app lifetime anyway
  }, [keymap, refreshBindings]);

  const value = useMemo<KeymapContextValue>(
    () => ({
      keymap,
      bindings,
      refreshBindings,
      resetToDefaults,
    }),
    [keymap, bindings, refreshBindings, resetToDefaults]
  );

  return (
    <KeymapContext.Provider value={value}>
      {children}
    </KeymapContext.Provider>
  );
}

export function useKeymap(): KeymapContextValue {
  const context = useContext(KeymapContext);
  if (!context) {
    throw new Error('useKeymap must be used within a KeymapProvider');
  }
  return context;
}

export { KeymapContext };
