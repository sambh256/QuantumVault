import { test, describe } from 'node:test';
import assert from 'node:assert';
import {
  createCRDTState,
  crdtUpsert,
  crdtMerge,
  crdtGetLiveItems,
  crdtDelete
} from '../dist/crdt.js';
import { VaultEntry } from '../dist/vault-types.js';

describe('CRDT (Conflict-Free Replicated Data Type) Multi-Device Engine', () => {
  const item1: VaultEntry = {
    id: 'entry-1',
    title: 'Google Login',
    category: 'login',
    username: 'user@gmail.com',
    password: 'password1',
    createdAt: Date.now(),
    updatedAt: Date.now()
  };

  const item2: VaultEntry = {
    id: 'entry-2',
    title: 'ProtonMail Login',
    category: 'login',
    username: 'user@pm.me',
    password: 'password2',
    createdAt: Date.now(),
    updatedAt: Date.now()
  };

  test('upserts items and tracks logical clocks', () => {
    let state = createCRDTState();
    state = crdtUpsert(state, 'device-laptop', item1);

    const live = crdtGetLiveItems(state);
    assert.strictEqual(live.length, 1);
    assert.strictEqual(live[0].title, 'Google Login');
    assert.strictEqual(state.items['entry-1'].lamportClock, 1);
  });

  test('merges edits from two offline devices seamlessly without loss', () => {
    // Both devices start with empty state
    let stateA = createCRDTState();
    let stateB = createCRDTState();

    // Device A adds item1 while offline
    stateA = crdtUpsert(stateA, 'laptop', item1);

    // Device B adds item2 while offline
    stateB = crdtUpsert(stateB, 'phone', item2);

    // Devices sync and merge
    const mergedA = crdtMerge(stateA, stateB);
    const mergedB = crdtMerge(stateB, stateA);

    // Commutativity guarantee
    const liveA = crdtGetLiveItems(mergedA);
    const liveB = crdtGetLiveItems(mergedB);

    assert.strictEqual(liveA.length, 2);
    assert.strictEqual(liveB.length, 2);
    assert.deepStrictEqual(liveA.map((i) => i.id).sort(), ['entry-1', 'entry-2']);
  });

  test('concurrent update to same item is resolved deterministically', () => {
    let stateA = createCRDTState();
    stateA = crdtUpsert(stateA, 'laptop', item1);

    // Device A changes password to "laptop-pass"
    const item1ModifiedA: VaultEntry = { ...item1, password: 'laptop-pass' };
    stateA = crdtUpsert(stateA, 'laptop', item1ModifiedA);

    // Device B had original item1, then changes password to "phone-pass" with an extra edit
    let stateB = createCRDTState();
    stateB = crdtUpsert(stateB, 'phone', item1);
    const item1ModifiedB1: VaultEntry = { ...item1, password: 'phone-intermediate' };
    stateB = crdtUpsert(stateB, 'phone', item1ModifiedB1);
    const item1ModifiedB2: VaultEntry = { ...item1, password: 'phone-pass-final' };
    stateB = crdtUpsert(stateB, 'phone', item1ModifiedB2);

    const merged = crdtMerge(stateA, stateB);
    const live = crdtGetLiveItems(merged);

    assert.strictEqual(live.length, 1);
    // Device B had 3 operations (clock=3) vs Device A (clock=2), so Device B's edit wins
    assert.strictEqual(live[0].password, 'phone-pass-final');
  });

  test('tombstone delete propagates properly across replicas', () => {
    let stateA = createCRDTState();
    stateA = crdtUpsert(stateA, 'laptop', item1);
    stateA = crdtUpsert(stateA, 'laptop', item2);

    // Device B receives current state
    let stateB = crdtMerge(createCRDTState(), stateA);

    // Device A deletes item1
    stateA = crdtDelete(stateA, 'laptop', 'entry-1');

    // Merge onto Device B
    stateB = crdtMerge(stateB, stateA);
    const liveB = crdtGetLiveItems(stateB);

    assert.strictEqual(liveB.length, 1);
    assert.strictEqual(liveB[0].id, 'entry-2');
  });
});
