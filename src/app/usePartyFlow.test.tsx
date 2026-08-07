import { act, renderHook } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';

import { eventContent } from '../content/eventContent';
import { createDefaultPartyState, partyStateSchema, type PartyState } from '../model/partyState';
import { usePartyFlow, type PartyFlowRepository } from './usePartyFlow';

class MemoryRepository implements PartyFlowRepository {
  attempts: PartyState[] = [];
  saved: PartyState[] = [];
  failNext = false;

  async save(next: PartyState): Promise<void> {
    this.attempts.push(next);
    if (this.failNext) {
      this.failNext = false;
      throw new Error('disk full');
    }
    this.saved.push(next);
  }
}

function sequence(...values: number[]): () => number {
  let index = 0;
  return () => values[index++] ?? 0;
}

function ids(): () => string {
  let value = 0;
  return () => `record-${++value}`;
}

describe('usePartyFlow', () => {
  it('starts every ephemeral participation at invitation, then asks for nickname', () => {
    const repository = new MemoryRepository();
    const initialState = createDefaultPartyState(eventContent.initialChallenge);
    const { result } = renderHook(() => usePartyFlow({ initialState, repository }));

    expect(result.current.screen.type).toBe('invitation');

    act(() => result.current.actions.start());
    expect(result.current.screen.type).toBe('nickname');

    act(() => result.current.actions.submitNickname('  Bia  '));
    expect(result.current.screen).toMatchObject({ type: 'wheel', nickname: 'Bia', phase: 'ready' });
  });

  it('keeps the category hidden while spinning, then reveals the same Quiz result', () => {
    const repository = new MemoryRepository();
    const initialState = createDefaultPartyState(eventContent.initialChallenge);
    const { result } = renderHook(() => usePartyFlow({
      initialState,
      repository,
      random: sequence(0.1, 0.9),
    }));

    act(() => result.current.actions.start());
    act(() => result.current.actions.submitNickname('Bia'));
    act(() => result.current.actions.spin());
    expect(result.current.screen).toMatchObject({
      type: 'wheel', phase: 'spinning', category: 'quiz',
      enabledCategories: ['quiz', 'mission', 'prize'],
    });
    act(() => result.current.actions.finishSpin());
    expect(result.current.screen).toMatchObject({
      type: 'wheel', phase: 'revealed', category: 'quiz',
      enabledCategories: ['quiz', 'mission', 'prize'],
    });

    act(() => result.current.actions.openCategory());
    expect(result.current.screen).toMatchObject({
      type: 'category-choice',
      category: 'quiz',
      choices: [
        { id: 'franco', label: 'Franco' },
        { id: 'lustri', label: 'Lustri' },
        { id: 'ambos', label: 'Ambos' },
      ],
    });
  });

  it('opens the rare Shot directly without prize cards', () => {
    const repository = new MemoryRepository();
    const initialState = createDefaultPartyState(eventContent.initialChallenge);
    const { result } = renderHook(() => usePartyFlow({
      initialState,
      repository,
      random: sequence(0.01, 0.9),
    }));

    act(() => result.current.actions.start());
    act(() => result.current.actions.submitNickname('Bia'));
    act(() => result.current.actions.spin());
    expect(result.current.screen).toMatchObject({ type: 'wheel', phase: 'spinning', category: 'prize' });
    act(() => result.current.actions.finishSpin());
    act(() => result.current.actions.openCategory());
    expect(result.current.screen).toMatchObject({
      type: 'prize',
      prize: { text: 'Você ganhou um shot!' },
    });
  });

  it('keeps the Mission screen and exact pending snapshot on failure, then retries without duplication', async () => {
    const repository = new MemoryRepository();
    repository.failNext = true;
    const initialState = createDefaultPartyState(eventContent.initialChallenge);
    const { result } = renderHook(() => usePartyFlow({
      initialState,
      repository,
      random: sequence(0.8, 0.9, 0, 0),
      now: () => '2026-08-03T12:00:00.000Z',
      createId: ids(),
    }));

    act(() => result.current.actions.start());
    act(() => result.current.actions.submitNickname('Bia'));
    act(() => result.current.actions.spin());
    act(() => result.current.actions.finishSpin());
    act(() => result.current.actions.openCategory());
    const choice = result.current.screen.type === 'category-choice'
      ? result.current.screen.choices.find(({ kind }) => kind === 'mission')
      : undefined;
    expect(choice).toBeDefined();
    act(() => result.current.actions.selectCategoryChoice(choice!.id));
    expect(result.current.screen.type).toBe('mission');

    await act(() => result.current.actions.confirmMission('success'));
    expect(result.current.screen.type).toBe('mission');
    expect(result.current.saveError).toBe('Não consegui salvar');
    expect(repository.attempts).toHaveLength(1);
    const pending = result.current.pendingSnapshot;

    await act(() => result.current.actions.confirmMission('failure'));
    expect(repository.attempts).toHaveLength(1);
    expect(result.current.pendingSnapshot).toBe(pending);
    expect(result.current.screen.type).toBe('mission');

    await act(() => result.current.actions.retrySave());
    expect(result.current.screen.type).toBe('celebration');
    expect(repository.attempts).toHaveLength(2);
    expect(repository.attempts[1]).toBe(repository.attempts[0]);
    expect(repository.saved[0].missionResults).toHaveLength(1);
    expect(repository.saved[0].participations).toHaveLength(1);
    expect(repository.saved[0].completedParticipationCount).toBe(1);
  });

  it('persists a Surprise vote without a terminal record and resumes the fixed reveal', async () => {
    const repository = new MemoryRepository();
    const initialState = createDefaultPartyState(eventContent.initialChallenge);
    const { result } = renderHook(() => usePartyFlow({
      initialState,
      repository,
      random: sequence(0.01, 0, 0),
      now: () => '2026-08-03T12:00:00.000Z',
      createId: ids(),
    }));

    act(() => result.current.actions.start());
    act(() => result.current.actions.submitNickname('Bia'));
    act(() => result.current.actions.spin());
    act(() => result.current.actions.finishSpin());
    expect(result.current.screen).toMatchObject({ type: 'surprise', category: 'prize' });
    const question = result.current.screen.type === 'surprise' ? result.current.screen.question : null;

    await act(() => result.current.actions.voteSurprise(question!.options[0].id));
    expect(repository.saved[0].bothVotes).toHaveLength(1);
    expect(repository.saved[0].participations).toEqual([]);
    expect(repository.saved[0].completedParticipationCount).toBe(0);
    expect(result.current.screen).toMatchObject({ type: 'surprise', phase: 'result' });

    act(() => result.current.actions.resumeReveal());
    expect(result.current.screen).toMatchObject({ type: 'wheel', phase: 'revealed', category: 'prize' });
  });

  it('saves a correct objective answer, shows feedback, then a wrong answer atomically terminates', async () => {
    const repository = new MemoryRepository();
    const initialState = createDefaultPartyState(eventContent.initialChallenge);
    const { result } = renderHook(() => usePartyFlow({
      initialState,
      repository,
      random: sequence(0.1, 0.9, 0, 0),
      now: () => '2026-08-03T12:00:00.000Z',
      createId: ids(),
    }));

    act(() => result.current.actions.start());
    act(() => result.current.actions.submitNickname('Bia'));
    act(() => result.current.actions.spin());
    act(() => result.current.actions.finishSpin());
    act(() => result.current.actions.openCategory());
    act(() => result.current.actions.selectCategoryChoice('franco'));
    expect(result.current.screen.type).toBe('objective-quiz');
    const first = result.current.screen.type === 'objective-quiz' ? result.current.screen.question : null;

    await act(() => result.current.actions.answerObjective(first!.correctOptionId));
    expect(repository.saved[0].objectiveAnswers).toHaveLength(1);
    expect(repository.saved[0].participations).toEqual([]);
    expect(result.current.screen).toMatchObject({
      type: 'objective-quiz', phase: 'correct-feedback', currentPoints: 1,
    });

    act(() => result.current.actions.finishObjectiveFeedback());
    expect(result.current.screen).toMatchObject({ type: 'objective-quiz', phase: 'question' });

    const second = result.current.screen.type === 'objective-quiz' ? result.current.screen.question : null;
    const wrong = second!.options.find(({ id }) => id !== second!.correctOptionId)!;
    await act(() => result.current.actions.answerObjective(wrong.id));
    expect(repository.saved[1].objectiveAnswers).toHaveLength(2);
    expect(repository.saved[1].participations).toHaveLength(1);
    expect(repository.saved[1].completedParticipationCount).toBe(1);
    expect(result.current.screen.type).toBe('celebration');
  });

  it('freezes the historical single-game quiz record when the nickname is submitted', () => {
    const repository = new MemoryRepository();
    const initialState = partyStateSchema.parse({
      ...createDefaultPartyState(eventContent.initialChallenge),
      completedParticipationCount: 2,
      participations: [
        {
          id: 'quiz-record', createdAt: '2026-08-03T10:00:00.000Z', recordType: 'terminal-participation',
          normalizedNickname: 'ana', displayNickname: 'Ana', contentId: 'q', contentText: 'Quiz',
          mainCategory: 'quiz', terminalReason: 'objective-wrong', resultCopy: 'Fim', pointsEarned: 4,
        },
        {
          id: 'mission-record', createdAt: '2026-08-03T11:00:00.000Z', recordType: 'terminal-participation',
          normalizedNickname: 'bia', displayNickname: 'Bia', contentId: 'm', contentText: 'Missão',
          mainCategory: 'mission', terminalReason: 'mission-success', resultCopy: 'Fim', pointsEarned: 9,
        },
      ],
    });
    const { result } = renderHook(() => usePartyFlow({ initialState, repository }));

    act(() => result.current.actions.start());
    act(() => result.current.actions.submitNickname('Lia'));

    expect(result.current.screen).toMatchObject({
      type: 'wheel', historicalQuizRecord: { points: 4, displayNickname: 'Ana' },
    });
  });

  it('keeps objective option order and its prepared successor stable across save retry', async () => {
    const repository = new MemoryRepository();
    repository.failNext = true;
    const initialState = createDefaultPartyState(eventContent.initialChallenge);
    const random = vi.fn(sequence(0.1, 0.9, 0, 0, 0.9, 0.9, 0, 0, 0.9, 0.9));
    const { result } = renderHook(() => usePartyFlow({
      initialState, repository, random,
      now: () => '2026-08-03T12:00:00.000Z', createId: ids(),
    }));

    act(() => result.current.actions.start());
    act(() => result.current.actions.submitNickname('Bia'));
    act(() => result.current.actions.spin());
    act(() => result.current.actions.finishSpin());
    act(() => result.current.actions.openCategory());
    act(() => result.current.actions.selectCategoryChoice('franco'));
    const answered = result.current.screen.type === 'objective-quiz' ? result.current.screen.question : null;
    const source = eventContent.objectiveQuestions.find(({ id }) => id === answered!.id)!;
    expect(answered!.options.map(({ id }) => id)).not.toEqual(source.options.map(({ id }) => id));

    await act(() => result.current.actions.answerObjective(answered!.correctOptionId));
    expect(result.current.saveError).toBe('Não consegui salvar');
    expect(result.current.screen).toMatchObject({ type: 'objective-quiz', phase: 'question' });
    expect(result.current.screen.type === 'objective-quiz'
      ? result.current.screen.question.options : []).toEqual(answered!.options);

    await act(() => result.current.actions.retrySave());
    expect(result.current.screen).toMatchObject({ type: 'objective-quiz', phase: 'correct-feedback' });
    if (result.current.screen.type !== 'objective-quiz' || result.current.screen.phase !== 'correct-feedback') return;
    const prepared = result.current.screen.continuation;
    expect(result.current.screen.question.options).toEqual(answered!.options);
    const callsBeforeFinish = random.mock.calls.length;

    act(() => result.current.actions.finishObjectiveFeedback());
    if (prepared.kind === 'question') {
      expect(result.current.screen).toMatchObject({ type: 'objective-quiz', phase: 'question' });
      expect(result.current.screen.type === 'objective-quiz'
        ? result.current.screen.question.options : []).toEqual(prepared.question.options);
    }
    expect(repository.attempts[1]).toBe(repository.attempts[0]);
    expect(random).toHaveBeenCalledTimes(callsBeforeFinish);
  });

  it('keeps objective desist as a direct single terminal save', async () => {
    const repository = new MemoryRepository();
    const initialState = createDefaultPartyState(eventContent.initialChallenge);
    const { result } = renderHook(() => usePartyFlow({
      initialState, repository, random: sequence(0.1, 0.9, 0),
      now: () => '2026-08-03T12:00:00.000Z', createId: ids(),
    }));
    act(() => result.current.actions.start());
    act(() => result.current.actions.submitNickname('Bia'));
    act(() => result.current.actions.spin());
    act(() => result.current.actions.finishSpin());
    act(() => result.current.actions.openCategory());
    act(() => result.current.actions.selectCategoryChoice('lustri'));

    await act(() => result.current.actions.desistObjective());

    expect(repository.saved).toHaveLength(1);
    expect(repository.saved[0].participations[0].terminalReason).toBe('objective-desist');
    expect(result.current.screen.type).toBe('celebration');
  });

  it('persists an Ambos vote before showing percentages', async () => {
    const repository = new MemoryRepository();
    const initialState = createDefaultPartyState(eventContent.initialChallenge);
    const { result } = renderHook(() => usePartyFlow({
      initialState,
      repository,
      random: sequence(0.1, 0.9, 0),
      now: () => '2026-08-03T12:00:00.000Z',
      createId: ids(),
    }));

    act(() => result.current.actions.start());
    act(() => result.current.actions.submitNickname('Bia'));
    act(() => result.current.actions.spin());
    act(() => result.current.actions.finishSpin());
    act(() => result.current.actions.openCategory());
    act(() => result.current.actions.selectCategoryChoice('ambos'));
    const question = result.current.screen.type === 'both-quiz' ? result.current.screen.question : null;
    await act(() => result.current.actions.voteBoth(question!.options[0].id));

    expect(repository.saved[0].bothVotes).toHaveLength(1);
    expect(result.current.screen).toMatchObject({ type: 'both-quiz', phase: 'result' });
    if (result.current.screen.type === 'both-quiz' && result.current.screen.phase === 'result') {
      expect(result.current.screen.percentages.reduce((sum, item) => sum + item.percentage, 0)).toBe(100);
    }
  });

  it('does not finish Prize until delivery is explicitly confirmed', async () => {
    const repository = new MemoryRepository();
    const initialState = createDefaultPartyState(eventContent.initialChallenge);
    const { result } = renderHook(() => usePartyFlow({
      initialState,
      repository,
      random: sequence(0.01, 0.9),
      now: () => '2026-08-03T12:00:00.000Z',
      createId: ids(),
    }));

    act(() => result.current.actions.start());
    act(() => result.current.actions.submitNickname('Bia'));
    act(() => result.current.actions.spin());
    act(() => result.current.actions.finishSpin());
    act(() => result.current.actions.openCategory());
    expect(result.current.screen.type).toBe('prize');
    expect(repository.saved).toHaveLength(0);

    await act(() => result.current.actions.confirmPrizeDelivered());
    expect(repository.saved[0].prizeResults).toHaveLength(1);
    expect(repository.saved[0].participations).toHaveLength(1);
    expect(result.current.screen.type).toBe('celebration');
  });

  it('cannot append a second terminal by desisting after a terminal Ambos vote', async () => {
    const repository = new MemoryRepository();
    const question = eventContent.bothQuestions[0];
    const initialState = partyStateSchema.parse({
      ...createDefaultPartyState(eventContent.initialChallenge),
      bothVotes: eventContent.bothQuestions.flatMap((item, questionIndex) => [1, 2].map((number) => ({
        id: `prior-${questionIndex}-${number}`, createdAt: '2026-08-03T11:00:00.000Z', recordType: 'both-vote',
        normalizedNickname: 'ana', displayNickname: 'Ana', contentId: item.id,
        contentText: item.prompt, chosenValue: item.options[0].id,
        result: 'majority', source: 'main', awardedPoints: 1,
      }))),
    });
    const { result } = renderHook(() => usePartyFlow({
      initialState, repository, random: sequence(0.1, 0.9, 0),
      now: () => '2026-08-03T12:00:00.000Z', createId: ids(),
    }));
    act(() => result.current.actions.start());
    act(() => result.current.actions.submitNickname('Bia'));
    act(() => result.current.actions.spin());
    act(() => result.current.actions.finishSpin());
    act(() => result.current.actions.openCategory());
    act(() => result.current.actions.selectCategoryChoice('ambos'));
    const displayed = result.current.screen.type === 'both-quiz' ? result.current.screen.question : question;
    await act(() => result.current.actions.voteBoth(displayed.options[1].id));
    expect(result.current.screen).toMatchObject({ type: 'both-quiz', phase: 'result', terminal: true });

    await act(() => result.current.actions.desistBoth());
    expect(repository.attempts).toHaveLength(1);
    expect(repository.saved[0].participations).toHaveLength(1);
    expect(repository.saved[0].completedParticipationCount).toBe(1);
  });

  it('uses the first accepted nickname spelling in new Mission records', async () => {
    const repository = new MemoryRepository();
    const initialState = partyStateSchema.parse({
      ...createDefaultPartyState(eventContent.initialChallenge),
      scores: { bia: { displayNickname: 'Bia', points: 2 } },
    });
    const { result } = renderHook(() => usePartyFlow({
      initialState, repository, random: sequence(0.8, 0.9, 0, 0),
      now: () => '2026-08-03T12:00:00.000Z', createId: ids(),
    }));
    act(() => result.current.actions.start());
    act(() => result.current.actions.submitNickname('BIA'));
    act(() => result.current.actions.spin());
    act(() => result.current.actions.finishSpin());
    act(() => result.current.actions.openCategory());
    const choice = result.current.screen.type === 'category-choice' ? result.current.screen.choices[0] : null;
    act(() => result.current.actions.selectCategoryChoice(choice!.id));
    await act(() => result.current.actions.confirmMission('success'));

    expect(repository.saved[0].missionResults[0].displayNickname).toBe('Bia');
    expect(repository.saved[0].participations[0].displayNickname).toBe('Bia');
  });
});
