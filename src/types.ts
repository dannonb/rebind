export type KeyCombo = string;
export type ActionId = string;

export interface ActionDefinition {
  description?: string;
  defaultBindings?: KeyCombo[];
}

export interface StorageAdapter {
  getItem(key: string): string | null;
  setItem(key: string, value: string): void;
  removeItem(key: string): void;
}

export interface KeymapOptions {
  storage?: StorageAdapter;
  namespace?: string;
  ignoreWhen?: (event: KeyboardEvent) => boolean;
}

export interface ConflictInfo {
  actionId: ActionId;
  combo: KeyCombo;
}

export type ActionListener = () => void;
export type CaptureCallback = (combo: KeyCombo) => void;

export interface KeymapInstance {
  registerAction(actionId: ActionId, definition?: ActionDefinition): void;
  setBindings(actionId: ActionId, combos: KeyCombo[]): void;
  addBinding(actionId: ActionId, combo: KeyCombo): void;
  removeBinding(actionId: ActionId, combo: KeyCombo): void;
  getBindings(actionId: ActionId): KeyCombo[];
  on(actionId: ActionId, listener: ActionListener): () => void;
  off(actionId: ActionId, listener: ActionListener): void;
  setContext(context: string): void;
  getContext(): string;
  captureNextCombo(callback: CaptureCallback): void;
  checkConflicts(combo: KeyCombo): ConflictInfo[];
  normalizeCombo(combo: KeyCombo): KeyCombo;
  destroy(): void;
}