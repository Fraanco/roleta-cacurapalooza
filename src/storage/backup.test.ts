import { afterEach, describe, expect, it, vi } from 'vitest';

import { createDefaultPartyState, partyStateSchema } from '../model/partyState';
import {
  BACKUP_URL_REVOKE_DELAY_MS,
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
    scores: { 'joão': { displayNickname: 'João', points: 2 } },
  };
}

function terminalParticipation(id: string) {
  return {
    id,
    createdAt: '2026-08-02T18:00:00.000Z',
    recordType: 'terminal-participation' as const,
    normalizedNickname: 'joão',
    displayNickname: 'João',
    contentId: 'quiz-franco-1',
    contentText: 'Qual é a cor favorita do Franco?',
    mainCategory: 'quiz' as const,
    terminalReason: 'objective-wrong' as const,
    resultCopy: 'Boa tentativa — sua próxima rodada te espera!',
    pointsEarned: 0,
  };
}

afterEach(() => {
  vi.useRealTimers();
  vi.unstubAllGlobals();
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
    [
      'a restore candidate with a noncanonical score key',
      {
        backupVersion: 1,
        exportedAt,
        state: {
          ...stateWithAccents(),
          scores: { JOÃO: { displayNickname: 'João', points: 2 } },
        },
      },
    ],
    [
      'a restore candidate with a mismatched completed count',
      {
        backupVersion: 1,
        exportedAt,
        state: { ...stateWithAccents(), completedParticipationCount: 1 },
      },
    ],
    [
      'a restore candidate with an incoherent terminal reason',
      {
        backupVersion: 1,
        exportedAt,
        state: {
          ...stateWithAccents(),
          completedParticipationCount: 1,
          participations: [
            {
              ...terminalParticipation('participation-invalid'),
              mainCategory: 'prize',
              terminalReason: 'objective-wrong',
            },
          ],
        },
      },
    ],
    [
      'a successful challenge restore candidate without its successor',
      {
        backupVersion: 1,
        exportedAt,
        state: {
          ...stateWithAccents(),
          challenge: {
            ...stateWithAccents().challenge,
            attempts: [
              {
                id: 'attempt-invalid',
                createdAt: exportedAt,
                recordType: 'challenge-attempt',
                normalizedNickname: 'joão',
                displayNickname: 'João',
                contentId: challengeSeed.id,
                contentText: challengeSeed.text,
                result: 'success',
                awardedPoints: 0,
              },
            ],
          },
        },
      },
    ],
    [
      'an objective answer with points inconsistent with its result',
      {
        backupVersion: 1,
        exportedAt,
        state: {
          ...stateWithAccents(),
          objectiveAnswers: [
            {
              id: 'answer-invalid',
              createdAt: exportedAt,
              recordType: 'objective-answer',
              normalizedNickname: 'joão',
              displayNickname: 'João',
              contentId: 'quiz-franco-1',
              contentText: 'Qual é a cor favorita do Franco?',
              chosenValue: 'azul',
              result: 'correct',
              awardedPoints: 0,
            },
          ],
        },
      },
    ],
    [
      'an Ambos vote with points inconsistent with its result',
      {
        backupVersion: 1,
        exportedAt,
        state: {
          ...stateWithAccents(),
          bothVotes: [
            {
              id: 'vote-invalid',
              createdAt: exportedAt,
              recordType: 'both-vote',
              normalizedNickname: 'joão',
              displayNickname: 'João',
              contentId: 'both-1',
              contentText: 'Quem dança mais?',
              chosenValue: 'Franco',
              result: 'minority',
              source: 'surprise',
              awardedPoints: 1,
            },
          ],
        },
      },
    ],
    [
      'a current challenge inconsistent with its latest successful attempt',
      {
        backupVersion: 1,
        exportedAt,
        state: {
          ...stateWithAccents(),
          challenge: {
            current: challengeSeed,
            attempts: [
              {
                id: 'attempt-success',
                createdAt: exportedAt,
                recordType: 'challenge-attempt',
                normalizedNickname: 'joão',
                displayNickname: 'João',
                contentId: challengeSeed.id,
                contentText: challengeSeed.text,
                result: 'success',
                awardedPoints: 0,
                nextChallenge: {
                  id: 'challenge-next',
                  text: 'Faça um brinde para a festa.',
                  author: 'João',
                },
              },
            ],
          },
        },
      },
    ],
    [
      'an unconfirmed export status with a positive completed count',
      {
        backupVersion: 1,
        exportedAt,
        state: {
          ...stateWithAccents(),
          completedParticipationCount: 1,
          participations: [terminalParticipation('participation-export')],
          exportStatus: { confirmedAt: null, completedCount: 1 },
        },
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
      participations: [
        terminalParticipation('participation-1'),
        terminalParticipation('participation-2'),
        terminalParticipation('participation-3'),
      ],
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
  it('uses a Safari-safe hidden anchor lifecycle and deferred Blob URL revoke', async () => {
    vi.useFakeTimers();
    const NativeBlob = Blob;
    const blobConstructor = vi.fn(
      (parts: BlobPart[], options?: BlobPropertyBag) =>
        new NativeBlob(parts, options),
    );
    vi.stubGlobal('Blob', blobConstructor);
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
    let clickedAnchor: HTMLAnchorElement | undefined;
    let wasAttachedAtClick = false;
    const click = vi
      .spyOn(HTMLAnchorElement.prototype, 'click')
      .mockImplementation(() => {
        clickedAnchor =
          document.body.querySelector<HTMLAnchorElement>('a[download]') ??
          undefined;
        wasAttachedAtClick = clickedAnchor !== undefined;
      });

    downloadBackupFile(stateWithAccents(), exportedAt);

    expect(createObjectURL).toHaveBeenCalledWith(expect.any(NativeBlob));
    const [blobParts, blobOptions] = blobConstructor.mock.calls[0];
    expect(blobOptions?.type).toBe('application/json;charset=utf-8');
    expect(JSON.parse(String(blobParts[0]))).toEqual({
      backupVersion: 1,
      exportedAt,
      state: stateWithAccents(),
    });
    expect(wasAttachedAtClick).toBe(true);
    expect(clickedAnchor?.hidden).toBe(true);
    expect(clickedAnchor?.download).toBe(
      'cacurapalooza-backup-2026-08-02.json',
    );
    expect(click).toHaveBeenCalledOnce();
    expect(clickedAnchor && document.body.contains(clickedAnchor)).toBe(false);
    expect(revokeObjectURL).not.toHaveBeenCalled();

    await vi.advanceTimersByTimeAsync(BACKUP_URL_REVOKE_DELAY_MS - 1);
    expect(revokeObjectURL).not.toHaveBeenCalled();
    await vi.advanceTimersByTimeAsync(1);
    expect(revokeObjectURL).toHaveBeenCalledWith('blob:cacurapalooza-backup');
  });
});
