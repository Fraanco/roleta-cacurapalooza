import { describe, expect, it } from 'vitest';

import type { BothQuestion, Mission, Prize } from '../content/eventContent';
import {
  drawCategory,
  drawMissionChoices,
  drawPrizeChoices,
  drawUnseen,
  shouldShowSurprise,
} from './draw';

const items = [{ id: 'a' }, { id: 'b' }, { id: 'c' }];

describe('drawCategory', () => {
  it.each(['quiz', 'mission', 'prize'] as const)('always draws the only enabled %s category', (category) => {
    expect(drawCategory([category], 0.999)).toBe(category);
  });

  it('keeps Prize at five percent and shares the remainder between common categories', () => {
    expect(drawCategory(['quiz', 'mission', 'prize'], 0)).toBe('prize');
    expect(drawCategory(['quiz', 'mission', 'prize'], 0.049999)).toBe('prize');
    expect(drawCategory(['quiz', 'mission', 'prize'], 0.05)).toBe('quiz');
    expect(drawCategory(['quiz', 'mission', 'prize'], 0.524999)).toBe('quiz');
    expect(drawCategory(['quiz', 'mission', 'prize'], 0.525)).toBe('mission');
    expect(drawCategory(['quiz', 'mission', 'prize'], 0.999999)).toBe('mission');
    expect(drawCategory(['mission', 'prize'], 0.049999)).toBe('prize');
    expect(drawCategory(['mission', 'prize'], 0.05)).toBe('mission');
    expect(drawCategory(['quiz', 'mission'], 0.499999)).toBe('quiz');
    expect(drawCategory(['quiz', 'mission'], 0.5)).toBe('mission');
  });
});

describe('shouldShowSurprise', () => {
  it('is true below exactly 25% only when Surprise and Quiz are enabled', () => {
    expect(shouldShowSurprise(true, true, 0.249999)).toBe(true);
    expect(shouldShowSurprise(true, true, 0.25)).toBe(false);
    expect(shouldShowSurprise(false, true, 0)).toBe(false);
    expect(shouldShowSurprise(true, false, 0)).toBe(false);
  });
});

describe('drawUnseen', () => {
  it('filters seen IDs, including an ID seen by Surprise, without repeating', () => {
    const result = drawUnseen(items, ['a', 'b'], 0);
    expect(result).toEqual({ status: 'selected', value: items[2] });
  });

  it('returns explicit exhaustion when every eligible ID was seen', () => {
    expect(drawUnseen(items, ['a', 'b', 'c'], 0.5)).toEqual({ status: 'exhausted' });
  });
});

describe('choice draws', () => {
  const prizes: Prize[] = items.map(({ id }) => ({ id: `prize-${id}`, text: id }));
  const missions: Mission[] = items.map(({ id }) => ({ id: `mission-${id}`, text: id, kind: 'social' }));

  it('draws exactly two distinct Prize choices', () => {
    const result = drawPrizeChoices(prizes, [0, 0.999]);
    expect(result.status).toBe('selected');
    if (result.status === 'selected') {
      expect(result.choices).toHaveLength(2);
      expect(new Set(result.choices.map(({ id }) => id)).size).toBe(2);
    }
  });

  it('draws exactly two distinct common missions and one challenge sentinel', () => {
    const result = drawMissionChoices(missions, [0.5, 0]);
    expect(result.status).toBe('selected');
    if (result.status === 'selected') {
      expect(result.choices).toHaveLength(3);
      expect(result.choices.slice(0, 2).every((choice) => choice.kind === 'mission')).toBe(true);
      expect(result.choices[2]).toEqual({ id: 'challenge-sentinel', kind: 'challenge' });
      expect(result.choices[0].id).not.toBe(result.choices[1].id);
    }
  });

  it('returns exhaustion when fewer than two choices remain', () => {
    expect(drawPrizeChoices(prizes.slice(0, 1), [0, 0])).toEqual({ status: 'exhausted' });
    expect(drawMissionChoices(missions.slice(0, 1), [0, 0])).toEqual({ status: 'exhausted' });
  });
});

describe('random input validation', () => {
  it.each([-0.01, 1, Number.NaN, Number.POSITIVE_INFINITY])('rejects %s', (number) => {
    expect(() => drawCategory(['quiz'], number)).toThrow(RangeError);
    expect(() => shouldShowSurprise(true, true, number)).toThrow(RangeError);
    expect(() => drawUnseen(items, [], number)).toThrow(RangeError);
  });

  it('can exclude a Surprise question from a later main question draw', () => {
    const questions: BothQuestion[] = [
      { id: 'both-a', prompt: 'A?', options: [{ id: 'a1', text: 'A1' }, { id: 'a2', text: 'A2' }] },
      { id: 'both-b', prompt: 'B?', options: [{ id: 'b1', text: 'B1' }, { id: 'b2', text: 'B2' }] },
    ];
    expect(drawUnseen(questions, ['both-a'], 0)).toEqual({ status: 'selected', value: questions[1] });
  });
});
