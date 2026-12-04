/**
 * CRDT (Conflict-Free Replicated Data Type) Vault Store
 *
 * When two devices edit the vault simultaneously while offline,
 * a naive "last-write-wins whole-blob" approach drops one edit.
 * CRDTs solve this by tracking edits at the individual item level
 * using Lamport logical clocks and vector clocks.
 *
 * Strategy: Last-Write-Wins Element-Set (LWW-Element-Set) per item.
 *   - Each item carries a Lamport clock and device ID.
 *   - On merge: the item with the higher clock wins.
 *   - Deletes use tombstones so they propagate correctly.
 */

import { VaultEntry } from './vault-types.js';

export interface CRDTItem {
  id: string;
  lamportClock: number;
  deviceId: string;
  payload: VaultEntry;
  vectorClock: Record<string, number>;
  tombstone?: boolean;
}

export interface CRDTState {
  items: Record<string, CRDTItem>;
  deviceClocks: Record<string, number>;
}

export function createCRDTState(): CRDTState {
  return { items: {}, deviceClocks: {} };
}

/**
 * Apply a local mutation (add/update/delete) to a CRDT state.
 * Returns a new state — does not mutate in place.
 */
export function crdtUpsert(
  state: CRDTState,
  deviceId: string,
  item: VaultEntry,
  tombstone = false
): CRDTState {
  const deviceClock = (state.deviceClocks[deviceId] ?? 0) + 1;
  const lamportClock = Math.max(
    deviceClock,
    (state.items[item.id]?.lamportClock ?? 0) + 1
  );

  const existingVC = state.items[item.id]?.vectorClock ?? {};
  const vectorClock = { ...existingVC, [deviceId]: deviceClock };

  const newItem: CRDTItem = {
    id: item.id,
    lamportClock,
    deviceId,
    payload: { ...item, updatedAt: Date.now() },
    vectorClock,
    tombstone
  };

  return {
    items: { ...state.items, [item.id]: newItem },
    deviceClocks: { ...state.deviceClocks, [deviceId]: deviceClock }
  };
}

/**
 * Merge two CRDT states from different devices.
 * Conflict resolution: higher Lamport clock wins; on tie, lexicographically larger deviceId wins.
 */
export function crdtMerge(stateA: CRDTState, stateB: CRDTState): CRDTState {
  const allIds = new Set([...Object.keys(stateA.items), ...Object.keys(stateB.items)]);
  const mergedItems: Record<string, CRDTItem> = {};

  for (const id of allIds) {
    const a = stateA.items[id];
    const b = stateB.items[id];

    if (!a) { mergedItems[id] = b; continue; }
    if (!b) { mergedItems[id] = a; continue; }

    // Higher Lamport clock wins; on tie, higher deviceId string (deterministic tiebreak)
    if (a.lamportClock > b.lamportClock) {
      mergedItems[id] = a;
    } else if (b.lamportClock > a.lamportClock) {
      mergedItems[id] = b;
    } else {
      mergedItems[id] = a.deviceId >= b.deviceId ? a : b;
    }
  }

  // Merge device clocks: take max of each
  const mergedClocks: Record<string, number> = {};
  for (const [dev, clk] of Object.entries(stateA.deviceClocks)) {
    mergedClocks[dev] = Math.max(clk, stateB.deviceClocks[dev] ?? 0);
  }
  for (const [dev, clk] of Object.entries(stateB.deviceClocks)) {
    if (!(dev in mergedClocks)) mergedClocks[dev] = clk;
  }

  return { items: mergedItems, deviceClocks: mergedClocks };
}

/**
 * Extract live (non-tombstoned) VaultEntry items from CRDT state, sorted by updatedAt desc.
 */
export function crdtGetLiveItems(state: CRDTState): VaultEntry[] {
  return Object.values(state.items)
    .filter((i) => !i.tombstone)
    .sort((a, b) => b.payload.updatedAt - a.payload.updatedAt)
    .map((i) => i.payload);
}

/**
 * Mark an item as deleted (tombstone) in the CRDT state.
 */
export function crdtDelete(state: CRDTState, deviceId: string, itemId: string): CRDTState {
  const existing = state.items[itemId];
  if (!existing) return state;
  return crdtUpsert(state, deviceId, existing.payload, true);
}
