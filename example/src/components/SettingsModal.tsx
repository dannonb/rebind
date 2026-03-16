import { useEffect } from 'react';
import { useKeymap } from '../hooks/useKeymap';
import { ACTIONS } from '../constants';
import { BindingRow } from './BindingRow';

export interface SettingsModalProps {
  isOpen: boolean;
  onClose: () => void;
}

/**
 * Modal overlay for viewing and remapping keybindings.
 * Renders a BindingRow for each registered action and provides
 * reset-to-defaults and close functionality.
 */
export function SettingsModal({ isOpen, onClose }: SettingsModalProps) {
  const { bindings, resetToDefaults } = useKeymap();

  // Close modal on Escape key press
  useEffect(() => {
    if (!isOpen) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  return (
    <div className="settings-overlay">
      <div className="settings-modal">
        <h2 className="settings-title">Settings</h2>
        <div className="settings-actions">
          {ACTIONS.map((action) => (
            <BindingRow
              key={action.id}
              actionId={action.id}
              label={action.label}
              currentBinding={bindings[action.id]?.[0] || action.defaultBinding}
            />
          ))}
        </div>
        <div className="settings-buttons">
          <button onClick={resetToDefaults}>Reset to Defaults</button>
          <button onClick={onClose}>Close</button>
        </div>
      </div>
    </div>
  );
}
