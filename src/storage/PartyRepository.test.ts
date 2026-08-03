import { ZodError } from 'zod';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { createDefaultPartyState, type PartyState } from '../model/partyState';
import { PartyRepository } from './PartyRepository';

const challengeSeed = {
  id: 'challenge-initial',
  text: 'Conte uma história que ninguém conhece.',
  author: 'Cacurapalooza',
};

function validState(): PartyState {
  return createDefaultPartyState(challengeSeed);
}

function inspectDatabase(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open('cacurapalooza');
    request.onerror = () => reject(request.error);
    request.onsuccess = () => resolve(request.result);
  });
}

function readPartyKey(database: IDBDatabase): Promise<unknown> {
  return new Promise((resolve, reject) => {
    const request = database.transaction('state').objectStore('state').get('party');
    request.onerror = () => reject(request.error);
    request.onsuccess = () => resolve(request.result);
  });
}

describe('PartyRepository', () => {
  const repository = new PartyRepository();

  beforeEach(async () => {
    await repository.clear();
  });

  it('returns null when the party key is absent', async () => {
    await expect(repository.load()).resolves.toBeNull();
  });

  it('saves and loads one complete validated snapshot through idb-keyval', async () => {
    const state = validState();

    await repository.save(state);

    await expect(repository.load()).resolves.toEqual(state);
  });

  it('replaces the whole prior snapshot without retaining old fields', async () => {
    const first = {
      ...validState(),
      scores: { 'joão': { displayNickname: 'João', points: 3 } },
    };
    const replacement = {
      ...validState(),
      settings: { ...validState().settings, surpriseEnabled: false },
    };
    await repository.save(first);

    await repository.replace(replacement);

    await expect(repository.load()).resolves.toEqual(replacement);
  });

  it('rejects invalid input before writing and preserves the prior snapshot', async () => {
    const prior = validState();
    await repository.save(prior);
    const invalid = {
      ...prior,
      completedParticipationCount: -1,
    } as PartyState;

    await expect(repository.save(invalid)).rejects.toBeInstanceOf(ZodError);
    await expect(repository.load()).resolves.toEqual(prior);
  });

  it('validates data read from storage', async () => {
    const database = await inspectDatabase();
    await new Promise<void>((resolve, reject) => {
      const request = database
        .transaction('state', 'readwrite')
        .objectStore('state')
        .put({ schemaVersion: 2 }, 'party');
      request.onerror = () => reject(request.error);
      request.onsuccess = () => resolve();
    });
    database.close();

    await expect(repository.load()).rejects.toBeInstanceOf(ZodError);
  });

  it('preserves the adapter snapshot when set fails', async () => {
    const prior = validState();
    let stored: unknown = prior;
    const adapter = {
      get: vi.fn(async () => stored),
      set: vi.fn(async () => {
        throw new Error('IndexedDB write failed');
      }),
      del: vi.fn(async () => {
        stored = undefined;
      }),
    };
    const failingRepository = new PartyRepository(adapter, {});
    const replacement = {
      ...validState(),
      settings: { ...validState().settings, reducedMotion: true },
    };

    await expect(failingRepository.save(replacement)).rejects.toThrow(
      'IndexedDB write failed',
    );
    expect(stored).toEqual(prior);
    await expect(failingRepository.load()).resolves.toEqual(prior);
  });

  it('uses exactly database cacurapalooza, store state, and key party', async () => {
    const state = validState();
    await repository.save(state);

    const database = await inspectDatabase();
    expect([...database.objectStoreNames]).toEqual(['state']);
    await expect(readPartyKey(database)).resolves.toEqual(state);
    database.close();
  });

  it('exposes only the four repository operations', () => {
    expect(
      Object.getOwnPropertyNames(PartyRepository.prototype).filter(
        (name) => name !== 'constructor',
      ),
    ).toEqual(['load', 'save', 'replace', 'clear']);
  });
});
