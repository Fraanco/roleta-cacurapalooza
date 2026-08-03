import { createStore, del, get, set, type UseStore } from 'idb-keyval';

import {
  partyStateSchema,
  type PartyState,
} from '../model/partyState';

const PARTY_KEY = 'party';
const partyStore = createStore('cacurapalooza', 'state');

type KeyValueAdapter = {
  get(key: IDBValidKey, store: unknown): Promise<unknown>;
  set(key: IDBValidKey, value: unknown, store: unknown): Promise<void>;
  del(key: IDBValidKey, store: unknown): Promise<void>;
};

const idbKeyValueAdapter: KeyValueAdapter = {
  get: (key, storeHandle) => get(key, storeHandle as UseStore),
  set: (key, value, storeHandle) =>
    set(key, value, storeHandle as UseStore),
  del: (key, storeHandle) => del(key, storeHandle as UseStore),
};

export class PartyRepository {
  constructor(
    private readonly adapter: KeyValueAdapter = idbKeyValueAdapter,
    private readonly storeHandle: unknown = partyStore,
  ) {}

  async load(): Promise<PartyState | null> {
    const stored = await this.adapter.get(PARTY_KEY, this.storeHandle);
    return stored === undefined ? null : partyStateSchema.parse(stored);
  }

  async save(next: PartyState): Promise<void> {
    const validated = partyStateSchema.parse(next);
    await this.adapter.set(PARTY_KEY, validated, this.storeHandle);
  }

  async replace(next: PartyState): Promise<void> {
    const validated = partyStateSchema.parse(next);
    await this.adapter.set(PARTY_KEY, validated, this.storeHandle);
  }

  async clear(): Promise<void> {
    await this.adapter.del(PARTY_KEY, this.storeHandle);
  }
}
