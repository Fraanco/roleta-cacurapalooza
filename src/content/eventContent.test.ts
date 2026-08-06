import { describe, expect, it } from 'vitest';

import { bothQuestionSchema, eventContent, eventContentSchema } from './eventContent';

describe('event content', () => {
  it('is explicitly development content with every minimum editable collection', () => {
    expect(eventContent.contentStatus).toBe('development');
    expect(eventContent.objectiveQuestions.filter(({ subject }) => subject === 'franco')).toHaveLength(136);
    const lustriQuestions = eventContent.objectiveQuestions.filter(({ subject }) => subject === 'lustri');
    expect(lustriQuestions).toHaveLength(25);
    expect(lustriQuestions[0].prompt).toBe('Onde nasceu?');
    expect(lustriQuestions[24].prompt).toBe('Qual é seu filme favorito?');
    expect(eventContent.bothQuestions).toHaveLength(20);
    expect(eventContent.bothQuestions[0].options.map(({ text }) => text)).toEqual(['Lustri', 'Franco']);
    expect(eventContent.missions.length).toBeGreaterThanOrEqual(6);
    expect(eventContent.prizes).toEqual([{ id: 'prize-shot', text: 'Você ganhou um shot!' }]);
    expect(eventContent.challengeSuggestions.length).toBeGreaterThanOrEqual(6);
    expect(eventContentSchema.parse(eventContent)).toEqual(eventContent);
  });

  it('rejects duplicate IDs globally, including option IDs', () => {
    const duplicateId = eventContent.objectiveQuestions[0].options[0].id;
    expect(
      eventContentSchema.safeParse({
        ...eventContent,
        prizes: [{ ...eventContent.prizes[0], id: duplicateId }, ...eventContent.prizes.slice(1)],
      }).success,
    ).toBe(false);
  });

  it('requires objective questions to have distinct options, a valid correct answer, and an explanation', () => {
    const question = eventContent.objectiveQuestions[0];
    expect(
      eventContentSchema.safeParse({
        ...eventContent,
        objectiveQuestions: [
          { ...question, correctOptionId: 'missing-option' },
          ...eventContent.objectiveQuestions.slice(1),
        ],
      }).success,
    ).toBe(false);
    expect(
      eventContentSchema.safeParse({
        ...eventContent,
        objectiveQuestions: [
          { ...question, explanation: '   ' },
          ...eventContent.objectiveQuestions.slice(1),
        ],
      }).success,
    ).toBe(false);
  });

  it('requires Ambos questions to have two options and no authored correct answer', () => {
    const question = eventContent.bothQuestions[0];
    expect(
      eventContentSchema.safeParse({
        ...eventContent,
        bothQuestions: [{ ...question, options: question.options.slice(0, 1) }, ...eventContent.bothQuestions.slice(1)],
      }).success,
    ).toBe(false);
    expect(
      eventContentSchema.safeParse({
        ...eventContent,
        bothQuestions: [{ ...question, correctOptionId: question.options[0].id }, ...eventContent.bothQuestions.slice(1)],
      }).success,
    ).toBe(false);
  });

  it('rejects duplicate option IDs within an Ambos question', () => {
    const question = eventContent.bothQuestions[0];
    expect(
      bothQuestionSchema.safeParse({
        ...question,
        options: [question.options[0], { ...question.options[1], id: question.options[0].id }],
      }).success,
    ).toBe(false);
  });

  it('rejects invalid mission kinds, empty copy/reminder, and invalid challenge text', () => {
    expect(
      eventContentSchema.safeParse({
        ...eventContent,
        missions: [{ ...eventContent.missions[0], kind: 'audio' }, ...eventContent.missions.slice(1)],
      }).success,
    ).toBe(false);
    expect(eventContentSchema.safeParse({ ...eventContent, whatsappReminder: '  ' }).success).toBe(false);
    expect(
      eventContentSchema.safeParse({
        ...eventContent,
        prizes: [{ ...eventContent.prizes[0], text: '' }, ...eventContent.prizes.slice(1)],
      }).success,
    ).toBe(false);
    expect(
      eventContentSchema.safeParse({
        ...eventContent,
        initialChallenge: { ...eventContent.initialChallenge, text: 'x'.repeat(161) },
      }).success,
    ).toBe(false);
    expect(
      eventContentSchema.safeParse({
        ...eventContent,
        challengeSuggestions: [
          { ...eventContent.challengeSuggestions[0], text: ' ' },
          ...eventContent.challengeSuggestions.slice(1),
        ],
      }).success,
    ).toBe(false);
  });
});
