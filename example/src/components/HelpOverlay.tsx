import type { KeyCombo } from 'rebind';
import { ACTIONS, ActionId } from '../constants';

interface HelpOverlayProps {
  bindings: Record<ActionId, KeyCombo[]>;
}

export function HelpOverlay({ bindings }: HelpOverlayProps) {
  return (
    <div className="help-overlay">
      {ACTIONS.map((action) => {
        const binding = bindings[action.id]?.[0];
        return (
          <div key={action.id} className="help-overlay-row">
            {action.label}: {binding ? binding.toUpperCase() : '—'}
          </div>
        );
      })}
    </div>
  );
}
