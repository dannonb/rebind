import { useState } from 'react';
import type { ConflictInfo, KeyCombo } from 'rebind';
import { useKeymap } from '../hooks/useKeymap';
import type { ActionId } from '../constants';

export interface BindingRowProps {
  actionId: ActionId;
  label: string;
  currentBinding: KeyCombo;
}

/**
 * Displays a single action's keybinding and allows remapping via capture mode.
 * Clicking the binding button enters capture mode, where the next key press
 * is captured and assigned to the action. Conflicts are detected and shown.
 */
export function BindingRow({ actionId, label, currentBinding }: BindingRowProps) {
  const { keymap, refreshBindings } = useKeymap();
  const [isCapturing, setIsCapturing] = useState(false);
  const [conflict, setConflict] = useState<ConflictInfo[] | null>(null);

  const handleClick = () => {
    if (isCapturing) return;

    setIsCapturing(true);
    setConflict(null);

    keymap.captureNextCombo((combo) => {
      const conflicts = keymap.checkConflicts(combo);
      if (conflicts.length > 0) {
        setConflict(conflicts);
      }

      keymap.setBindings(actionId, [combo]);
      refreshBindings();
      setIsCapturing(false);
    });
  };

  return (
    <div className="binding-row">
      <span className="binding-label">{label}</span>
      <button
        className={`binding-button ${isCapturing ? 'capturing' : ''}`}
        onClick={handleClick}
      >
        {isCapturing ? 'Press a key...' : currentBinding}
      </button>
      {conflict && (
        <span className="binding-conflict">
          Conflicts with: {conflict.map((c) => c.actionId).join(', ')}
        </span>
      )}
    </div>
  );
}
