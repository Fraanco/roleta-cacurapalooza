import { afterEach, describe, expect, it, vi } from 'vitest';

import { createDefaultPartyState, partyStateSchema } from '../model/partyState';
import {
  downloadBackupFile,
  markBackupConfirmed,
  parseBackup,
  serializeBackup,
} from './backup';

const exportedAt = '2026-08-02T18:30:00.000Z';
const challengeSeed = {
  id: 'desafio-inicial',
  text: 'Conte a história mais engraçada da noite.',
  author: 'Cacurapalooza',
};

function stateWithAccents() {
  return {
    ...createDefaultPartyState(challengeSeed),
    scores: { joao: { displayNickname: 'João', points: 2 } },
  };
}

afterEach(() => {
  vi.restoreAllMocks();
});

describe('serializeBackup and parseBackup', () => {
  it('round-trips a strict versioned snapshot with accents intact', () => {
    const state = stateWithAccents();

    const serialized = serializeBackup(state, exportedAt);

    expect(JSON.parse(serialized)).toEqual({
      backupVersion: 1,
      exportedAt,
      state,
    });
    expect(parseBackup(serialized)).toEqual({
      backupVersion: 1,
      exportedAt,
      state,
    });
    expect(serialized).toContain('João');
    expect(serialized).toContain('história');
  });

  it.each([
    [
      'an incompatible backup version',
      { backupVersion: 2, exportedAt, state: stateWithAccents() },
    ],
    [
      'an unknown envelope key',
      {
        backupVersion: 1,
        exportedAt,
        state: stateWithAccents(),
        checksum: 'not-supported',
      },
    ],
    [
      'an invalid restore candidate',
      {
        backupVersion: 1,
        exportedAt,
        state: { ...stateWithAccents(), schemaVersion: 2 },
      },
    ],
  ])('rejects %s', (_label, envelope) => {
    expect(() => parseBackup(JSON.stringify(envelope))).toThrow();
  });
});

describe('markBackupConfirmed', () => {
  it('returns a new valid state and changes only export status when called', () => {
    const state = {
      ...stateWithAccents(),
      completedParticipationCount: 3,
    };

    const confirmed = markBackupConfirmed(state, exportedAt);

    expect(confirmed).not.toBe(state);
    expect(confirmed).toEqual({
      ...state,
      exportStatus: { confirmedAt: exportedAt, completedCount: 3 },
    });
    expect(state.exportStatus).toEqual({ confirmedAt: null, completedCount: 0 });
    expect(partyStateSchema.safeParse(confirmed).success).toBe(true);
  });
});

describe('downloadBackupFile', () => {
  it('downloads the serialized snapshot as a JSON file', () => {
    const createObjectURL = vi.fn(() => 'blob:cacurapalooza-backup');
    const revokeObjectURL = vi.fn();
    Object.defineProperty(URL, 'createObjectURL', {
      configurable: true,
      value: createObjectURL,
    });
    Object.defineProperty(URL, 'revokeObjectURL', {
      configurable: true,
      value: revokeObjectURL,
    });
    const click = vi
      .spyOn(HTMLAnchorElement.prototype, 'click')
      .mockImplementation(() => undefined);

    downloadBackupFile(stateWithAccents(), exportedAt);

    expect(createObjectURL).toHaveBeenCalledWith(expect.any(Blob));
    expect(click).toHaveBeenCalledOnce();
    expect(revokeObjectURL).toHaveBeenCalledWith('blob:cacurapalooza-backup');
  });
});
