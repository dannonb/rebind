import {
  ActionDefinition,
  ActionId,
  ActionListener,
  CaptureCallback,
  ConflictInfo,
  KeyCombo,
  KeymapInstance,
  KeymapOptions,
  StorageAdapter
} from './types';
import { normalizeCombo, eventToCombo, defaultIgnoreWhen } from './utils';

export class Keymap implements KeymapInstance {
  private actions = new Map<ActionId, ActionDefinition>();
  private bindings = new Map<ActionId, Set<KeyCombo>>();
  private listeners = new Map<ActionId, Set<ActionListener>>();
  private comboToActions = new Map<KeyCombo, Set<ActionId>>();
  
  private context = 'default';
  private contextBindings = new Map<string, Map<ActionId, Set<KeyCombo>>>();
  
  private storage?: StorageAdapter;
  private namespace: string;
  private ignoreWhen: (event: KeyboardEvent) => boolean;
  
  private captureCallback?: CaptureCallback;
  private isCapturing = false;
  private captureKeys = new Set<string>();
  private heldKeys = new Set<string>();
  
  private boundHandleKeyDown = this.handleKeyDown.bind(this);
  private boundHandleKeyUp = this.handleKeyUp.bind(this);

  constructor(options: KeymapOptions = {}) {
    this.storage = options.storage;
    this.namespace = options.namespace || 'rebind';
    this.ignoreWhen = options.ignoreWhen || defaultIgnoreWhen;
    
    this.setupEventListeners();
    this.loadFromStorage();
  }

  private setupEventListeners(): void {
    if (typeof window !== 'undefined') {
      window.addEventListener('keydown', this.boundHandleKeyDown, true);
      window.addEventListener('keyup', this.boundHandleKeyUp, true);
    }
  }

  private static MODIFIER_KEYS = new Set(['Control', 'Alt', 'Shift', 'Meta']);

  private handleKeyDown(event: KeyboardEvent): void {
    // Handle capture mode — accumulate all pressed keys
    if (this.isCapturing) {
      event.preventDefault();
      event.stopPropagation();
      
      const key = event.key.toLowerCase();
      this.captureKeys.add(key);
      return;
    }

    // Check if we should ignore this event
    if (this.ignoreWhen(event)) {
      return;
    }

    // Track the held key
    const key = event.key.toLowerCase();
    this.heldKeys.add(key);

    // Build combo from all currently held keys
    const combo = normalizeCombo(Array.from(this.heldKeys).join('+'));
    const actions = this.getActionsForCombo(combo);
    
    if (actions.size > 0) {
      event.preventDefault();
      event.stopPropagation();
      
      for (const actionId of actions) {
        this.triggerAction(actionId);
      }
    } else {
      // Also try single-key combo from just this event (for modifier-aware combos)
      const singleCombo = eventToCombo(event);
      const singleActions = this.getActionsForCombo(singleCombo);
      
      if (singleActions.size > 0) {
        event.preventDefault();
        event.stopPropagation();
        
        for (const actionId of singleActions) {
          this.triggerAction(actionId);
        }
      }
    }
  }

  private handleKeyUp(event: KeyboardEvent): void {
    // Finalize capture on first keyup
    if (this.isCapturing && this.captureCallback && this.captureKeys.size > 0) {
      event.preventDefault();
      event.stopPropagation();
      
      const combo = normalizeCombo(Array.from(this.captureKeys).join('+'));
      this.captureKeys.clear();
      this.captureCallback(combo);
      this.captureCallback = undefined;
      this.isCapturing = false;
      return;
    }

    // Remove released key from held keys
    const key = event.key.toLowerCase();
    this.heldKeys.delete(key);
  }

  private getActionsForCombo(combo: KeyCombo): Set<ActionId> {
    const contextBindings = this.getContextBindings();
    const actions = new Set<ActionId>();
    
    for (const [actionId, combos] of contextBindings) {
      if (combos.has(combo)) {
        actions.add(actionId);
      }
    }
    
    return actions;
  }

  private getContextBindings(): Map<ActionId, Set<KeyCombo>> {
    if (!this.contextBindings.has(this.context)) {
      this.contextBindings.set(this.context, new Map());
    }
    return this.contextBindings.get(this.context)!;
  }

  private triggerAction(actionId: ActionId): void {
    const actionListeners = this.listeners.get(actionId);
    if (actionListeners) {
      for (const listener of actionListeners) {
        try {
          listener();
        } catch (error) {
          console.error(`Error in action listener for ${actionId}:`, error);
        }
      }
    }
  }

  registerAction(actionId: ActionId, definition: ActionDefinition = {}): void {
    this.actions.set(actionId, definition);
    
    // Set default bindings if provided and no existing bindings
    if (definition.defaultBindings && !this.bindings.has(actionId)) {
      const normalizedBindings = definition.defaultBindings.map(combo => normalizeCombo(combo));
      this.setBindings(actionId, normalizedBindings);
    }
  }

  setBindings(actionId: ActionId, combos: KeyCombo[]): void {
    // Remove existing bindings for this action
    this.removeAllBindings(actionId);
    
    // Add new bindings
    const normalizedCombos = combos.map(combo => normalizeCombo(combo)).filter(Boolean);
    const bindingSet = new Set(normalizedCombos);
    
    const contextBindings = this.getContextBindings();
    contextBindings.set(actionId, bindingSet);
    
    this.saveToStorage();
  }

  addBinding(actionId: ActionId, combo: KeyCombo): void {
    const normalizedCombo = normalizeCombo(combo);
    if (!normalizedCombo) return;
    
    const contextBindings = this.getContextBindings();
    if (!contextBindings.has(actionId)) {
      contextBindings.set(actionId, new Set());
    }
    
    contextBindings.get(actionId)!.add(normalizedCombo);
    this.saveToStorage();
  }

  removeBinding(actionId: ActionId, combo: KeyCombo): void {
    const normalizedCombo = normalizeCombo(combo);
    const contextBindings = this.getContextBindings();
    const bindings = contextBindings.get(actionId);
    
    if (bindings) {
      bindings.delete(normalizedCombo);
      if (bindings.size === 0) {
        contextBindings.delete(actionId);
      }
      this.saveToStorage();
    }
  }

  private removeAllBindings(actionId: ActionId): void {
    const contextBindings = this.getContextBindings();
    contextBindings.delete(actionId);
  }

  getBindings(actionId: ActionId): KeyCombo[] {
    const contextBindings = this.getContextBindings();
    const bindings = contextBindings.get(actionId);
    return bindings ? Array.from(bindings) : [];
  }

  on(actionId: ActionId, listener: ActionListener): () => void {
    if (!this.listeners.has(actionId)) {
      this.listeners.set(actionId, new Set());
    }
    
    this.listeners.get(actionId)!.add(listener);
    
    // Return unsubscribe function
    return () => this.off(actionId, listener);
  }

  off(actionId: ActionId, listener: ActionListener): void {
    const actionListeners = this.listeners.get(actionId);
    if (actionListeners) {
      actionListeners.delete(listener);
      if (actionListeners.size === 0) {
        this.listeners.delete(actionId);
      }
    }
  }

  setContext(context: string): void {
    this.context = context;
  }

  getContext(): string {
    return this.context;
  }

  captureNextCombo(callback: CaptureCallback): void {
    this.captureCallback = callback;
    this.captureKeys.clear();
    this.isCapturing = true;
  }

  checkConflicts(combo: KeyCombo): ConflictInfo[] {
    const normalizedCombo = normalizeCombo(combo);
    const conflicts: ConflictInfo[] = [];
    const contextBindings = this.getContextBindings();
    
    for (const [actionId, combos] of contextBindings) {
      if (combos.has(normalizedCombo)) {
        conflicts.push({ actionId, combo: normalizedCombo });
      }
    }
    
    return conflicts;
  }

  normalizeCombo(combo: KeyCombo): KeyCombo {
    return normalizeCombo(combo);
  }

  private saveToStorage(): void {
    if (!this.storage) return;
    
    try {
      const data = {
        contextBindings: Object.fromEntries(
          Array.from(this.contextBindings.entries()).map(([context, bindings]) => [
            context,
            Object.fromEntries(
              Array.from(bindings.entries()).map(([actionId, combos]) => [
                actionId,
                Array.from(combos)
              ])
            )
          ])
        )
      };
      
      this.storage.setItem(`${this.namespace}:bindings`, JSON.stringify(data));
    } catch (error) {
      console.error('Failed to save bindings to storage:', error);
    }
  }

  private loadFromStorage(): void {
    if (!this.storage) return;
    
    try {
      const stored = this.storage.getItem(`${this.namespace}:bindings`);
      if (!stored) return;
      
      const data = JSON.parse(stored);
      if (data.contextBindings) {
        this.contextBindings.clear();
        
        for (const [context, bindings] of Object.entries(data.contextBindings)) {
          const contextMap = new Map<ActionId, Set<KeyCombo>>();
          
          for (const [actionId, combos] of Object.entries(bindings as Record<string, string[]>)) {
            contextMap.set(actionId, new Set(combos));
          }
          
          this.contextBindings.set(context, contextMap);
        }
      }
    } catch (error) {
      console.error('Failed to load bindings from storage:', error);
    }
  }

  destroy(): void {
    if (typeof window !== 'undefined') {
      window.removeEventListener('keydown', this.boundHandleKeyDown, true);
      window.removeEventListener('keyup', this.boundHandleKeyUp, true);
    }
    
    this.actions.clear();
    this.bindings.clear();
    this.listeners.clear();
    this.comboToActions.clear();
    this.contextBindings.clear();
    this.captureKeys.clear();
    this.heldKeys.clear();
  }
}