import type { Mission, Prize } from '../content/eventContent';
import type { PartyCategory } from '../model/partyState';

export type DrawResult<T> = { status: 'selected'; value: T } | { status: 'exhausted' };

function validateRandomNumber(number: number): void {
  if (!Number.isFinite(number) || number < 0 || number >= 1) {
    throw new RangeError('Injected random number must be in [0, 1)');
  }
}

function indexForLength(number: number, length: number): number {
  validateRandomNumber(number);
  return Math.floor(number * length);
}

export function drawCategory(enabledCategories: readonly PartyCategory[], number: number): PartyCategory {
  if (enabledCategories.length === 0) {
    throw new RangeError('At least one category must be enabled');
  }
  validateRandomNumber(number);
  if (enabledCategories.length === 1) return enabledCategories[0];

  const commonCategories = enabledCategories.filter((category) => category !== 'prize');
  if (!enabledCategories.includes('prize')) {
    return commonCategories[indexForLength(number, commonCategories.length)];
  }
  if (number < 0.05) return 'prize';

  const commonNumber = (number - 0.05) / 0.95;
  return commonCategories[indexForLength(commonNumber, commonCategories.length)];
}

export function shouldShowSurprise(
  surpriseEnabled: boolean,
  quizEnabled: boolean,
  number: number,
): boolean {
  validateRandomNumber(number);
  return surpriseEnabled && quizEnabled && number < 0.25;
}

export function drawUnseen<T extends { id: string }>(
  pool: readonly T[],
  seenIds: readonly string[],
  number: number,
): DrawResult<T> {
  validateRandomNumber(number);
  const eligible = pool.filter(({ id }) => !seenIds.includes(id));
  if (eligible.length === 0) {
    return { status: 'exhausted' };
  }
  return { status: 'selected', value: eligible[indexForLength(number, eligible.length)] };
}

type ChoiceDrawResult<T> = { status: 'selected'; choices: T[] } | { status: 'exhausted' };

function drawTwoDistinct<T extends { id: string }>(
  pool: readonly T[],
  numbers: readonly [number, number],
): ChoiceDrawResult<T> {
  numbers.forEach(validateRandomNumber);
  if (pool.length < 2) {
    return { status: 'exhausted' };
  }
  const firstIndex = indexForLength(numbers[0], pool.length);
  const first = pool[firstIndex];
  const remainder = pool.filter((_, index) => index !== firstIndex);
  const second = remainder[indexForLength(numbers[1], remainder.length)];
  return { status: 'selected', choices: [first, second] };
}

export function drawPrizeChoices(
  prizes: readonly Prize[],
  numbers: readonly [number, number],
): ChoiceDrawResult<Prize> {
  return drawTwoDistinct(prizes, numbers);
}

export type MissionChoice = { id: string; kind: 'mission'; mission: Mission };
export type ChallengeChoice = { id: 'challenge-sentinel'; kind: 'challenge' };

export function drawMissionChoices(
  missions: readonly Mission[],
  numbers: readonly [number, number],
): ChoiceDrawResult<MissionChoice | ChallengeChoice> {
  const selected = drawTwoDistinct(missions, numbers);
  if (selected.status === 'exhausted') {
    return selected;
  }
  return {
    status: 'selected',
    choices: [
      ...selected.choices.map((mission) => ({ id: mission.id, kind: 'mission' as const, mission })),
      { id: 'challenge-sentinel', kind: 'challenge' },
    ],
  };
}
