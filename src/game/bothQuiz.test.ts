import { describe, expect, it } from 'vitest';

import { eventContent } from '../content/eventContent';
import { createDefaultPartyState, partyStateSchema, type PartyState } from '../model/partyState';
import { selectBothQuestion, terminateBothQuiz, voteBothQuestion } from './bothQuiz';

const question = eventContent.bothQuestions[0];
const [franco, lustri] = question.options;
const createdAt = '2026-08-02T21:00:00.000Z';

function emptyState(): PartyState {
  return createDefaultPartyState(eventContent.initialChallenge);
}

function priorVote(id: string, optionId: string) {
  return {
    id,
    createdAt,
    recordType: 'both-vote' as const,
    normalizedNickname: 'ana',
    displayNickname: 'Ana',
    contentId: question.id,
    contentText: question.prompt,
    chosenValue: optionId,
    result: 'majority' as const,
    source: 'main' as const,
    awardedPoints: 1 as const,
  };
}

function withVotes(optionIds: string[]): PartyState {
  return partyStateSchema.parse({
    ...emptyState(),
    bothVotes: optionIds.map((optionId, index) => priorVote(`prior-${index}`, optionId)),
  });
}

function vote(overrides: Partial<Parameters<typeof voteBothQuestion>[0]> = {}) {
  return voteBothQuestion({
    state: emptyState(),
    nickname: 'Bia',
    question,
    chosenOptionId: franco.id,
    source: 'main',
    voteRecordId: 'vote-current',
    terminalRecordId: 'terminal-current',
    createdAt,
    firstVoteSuccessCount: 0,
    startingPoints: 0,
    currentPoints: 0,
    ...overrides,
  });
}

describe('Ambos vote calculations', () => {
  it('treats the first vote as a 100% majority success', () => {
    const result = vote();
    expect(result.outcome).toMatchObject({
      kind: 'majority', terminal: false, awardedPoints: 1, firstVoteSuccessCount: 1,
      percentages: [
        { optionId: franco.id, count: 1, percentage: 100 },
        { optionId: lustri.id, count: 0, percentage: 0 },
      ],
    });
    expect(result.state.bothVotes).toHaveLength(1);
    expect(result.state.scores.bia.points).toBe(1);
    expect(result.state.completedParticipationCount).toBe(0);
  });

  it('uses existing votes plus the current vote, and tied leaders succeed', () => {
    const majority = vote({ state: withVotes([franco.id, franco.id, lustri.id]) });
    expect(majority.outcome.kind).toBe('majority');
    const tied = vote({ state: withVotes([lustri.id]), chosenOptionId: franco.id });
    expect(tied.outcome.kind).toBe('majority');
  });

  it('returns deterministic integer percentages summing 100 with option-order remainder', () => {
    const threeOptionQuestion = eventContent.bothQuestions[0];
    const expanded = {
      ...threeOptionQuestion,
      id: 'both-expanded-test',
      options: [
        ...threeOptionQuestion.options,
        { id: 'option-expanded-third', text: 'Os dois' },
      ],
    };
    const state = partyStateSchema.parse({
      ...emptyState(),
      bothVotes: [
        { ...priorVote('one', expanded.options[1].id), contentId: expanded.id, contentText: expanded.prompt },
        { ...priorVote('two', expanded.options[2].id), contentId: expanded.id, contentText: expanded.prompt },
      ],
    });
    const result = vote({ state, question: expanded, chosenOptionId: expanded.options[0].id });
    expect(result.outcome.percentages.map(({ percentage }) => percentage)).toEqual([34, 33, 33]);
    expect(result.outcome.percentages.reduce((sum, item) => sum + item.percentage, 0)).toBe(100);
  });

  it('rejects a historical vote whose value is absent from the supplied question options', () => {
    const state = withVotes(['option-removed-from-content']);
    expect(() => vote({ state })).toThrow(/historical vote/i);
  });

  it('makes a main minority terminal with the exact welcoming copy', () => {
    const initial = withVotes([franco.id, franco.id]);
    const result = vote({ state: initial, chosenOptionId: lustri.id, startingPoints: 3, currentPoints: 5 });
    expect(result.outcome).toMatchObject({
      kind: 'minority', terminal: true, awardedPoints: 0,
      resultCopy: 'Como você é criativa, meu amor. Escolheu diferente da maioria',
    });
    expect(result.state.bothVotes.at(-1)).toMatchObject({ result: 'minority', awardedPoints: 0 });
    expect(result.state.participations).toEqual([
      expect.objectContaining({ terminalReason: 'both-minority', pointsEarned: 2 }),
    ]);
    expect(result.state.completedParticipationCount).toBe(1);
    expect(initial.bothVotes).toHaveLength(2);
  });

  it('terminates a main majority when the fifth first-vote success is reached', () => {
    const result = vote({ firstVoteSuccessCount: 4, startingPoints: 10, currentPoints: 12 });
    expect(result.outcome).toMatchObject({
      kind: 'majority', terminal: true, firstVoteSuccessCount: 5, awardedPoints: 1,
    });
    expect(result.state.participations).toEqual([
      expect.objectContaining({ terminalReason: 'both-five-first-votes', pointsEarned: 3 }),
    ]);
    expect(result.state.completedParticipationCount).toBe(1);
  });
});

describe('Surprise Ambos', () => {
  it('persists a majority point, stays nonterminal, preserves the main cap, and resumes', () => {
    const result = vote({ source: 'surprise', firstVoteSuccessCount: 4 });
    expect(result.outcome).toMatchObject({
      kind: 'resume', voteResult: 'majority', terminal: false, awardedPoints: 1, firstVoteSuccessCount: 4,
    });
    expect(result.state.bothVotes.at(-1)).toMatchObject({ source: 'surprise', result: 'majority' });
    expect(result.state.participations).toEqual([]);
    expect(result.state.completedParticipationCount).toBe(0);
  });

  it('persists a minority with no point, stays nonterminal, and resumes', () => {
    const result = vote({
      state: withVotes([franco.id, franco.id]), source: 'surprise', chosenOptionId: lustri.id,
      firstVoteSuccessCount: 3,
    });
    expect(result.outcome).toMatchObject({
      kind: 'resume', voteResult: 'minority', terminal: false, awardedPoints: 0, firstVoteSuccessCount: 3,
    });
    expect(result.state.participations).toEqual([]);
  });

  it('lets the caller exclude a Surprise question from main selection', () => {
    const selection = selectBothQuestion(eventContent.bothQuestions, [question.id], 0);
    expect(selection.status).toBe('selected');
    if (selection.status === 'selected') {
      expect(selection.value).toEqual(eventContent.bothQuestions[1]);
    }
  });
});

describe('conditional terminal IDs', () => {
  const base = {
    state: emptyState(),
    nickname: 'Duda',
    question,
    chosenOptionId: franco.id,
    voteRecordId: 'vote-no-terminal',
    createdAt,
    firstVoteSuccessCount: 0,
    startingPoints: 0,
    currentPoints: 0,
  };

  it('does not require a terminal ID for a nonterminal main majority', () => {
    expect(() => voteBothQuestion({ ...base, source: 'main' })).not.toThrow();
  });

  it('does not validate an optional terminal ID for Surprise', () => {
    expect(() => voteBothQuestion({ ...base, source: 'surprise', terminalRecordId: '' })).not.toThrow();
  });

  it('requires a terminal ID when the fifth main first-vote success is reached', () => {
    expect(() => voteBothQuestion({ ...base, source: 'main', firstVoteSuccessCount: 4 })).toThrow();
  });
});

describe('terminal Ambos actions', () => {
  it.each([
    ['desist', 'both-desist'],
    ['exhausted', 'both-exhausted'],
  ] as const)('records %s without fabricating a vote', (reason, terminalReason) => {
    const initial = emptyState();
    const result = terminateBothQuiz({
      state: initial,
      nickname: 'Caio',
      reason,
      contentId: reason === 'desist' ? question.id : 'both-pool-exhausted',
      contentText: reason === 'desist' ? question.prompt : 'Todas as perguntas de Ambos foram respondidas.',
      terminalRecordId: `terminal-${reason}`,
      createdAt,
      startingPoints: 1,
      currentPoints: 2,
    });
    expect(Object.keys(result).sort()).toEqual(['outcome', 'state']);
    expect(result.outcome).toEqual({
      kind: 'terminal',
      terminal: true,
      reason: terminalReason,
      resultCopy: expect.any(String),
    });
    expect(result.outcome).not.toHaveProperty('voteResult');
    expect(result.outcome).not.toHaveProperty('percentages');
    expect(result.outcome).not.toHaveProperty('firstVoteSuccessCount');
    expect(result.state.bothVotes).toEqual([]);
    expect(result.state.participations).toEqual([expect.objectContaining({ terminalReason, pointsEarned: 1 })]);
    expect(result.state.completedParticipationCount).toBe(1);
    expect(initial.participations).toEqual([]);
  });
});
