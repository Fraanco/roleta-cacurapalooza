import type { ObjectiveQuestion } from '../content/eventContent';
import type { PartyCategory } from '../model/partyState';

export type QuizRecord = { points: number; displayNickname: string };

export function shuffleOptions<T>(options: readonly T[], random: () => number): T[] {
  const shuffled = [...options];
  for (let index = shuffled.length - 1; index > 0; index -= 1) {
    const target = Math.floor(random() * (index + 1));
    [shuffled[index], shuffled[target]] = [shuffled[target], shuffled[index]];
  }
  return shuffled;
}

export function shuffleObjectiveQuestion(
  question: ObjectiveQuestion,
  random: () => number,
): ObjectiveQuestion {
  return { ...question, options: shuffleOptions(question.options, random) };
}

export function selectQuizRecord(participations: readonly {
  mainCategory: PartyCategory;
  pointsEarned: number;
  displayNickname: string;
}[]): QuizRecord | null {
  let record: QuizRecord | null = null;
  for (const participation of participations) {
    if (participation.mainCategory !== 'quiz') continue;
    if (record === null || participation.pointsEarned > record.points) {
      record = {
        points: participation.pointsEarned,
        displayNickname: participation.displayNickname,
      };
    }
  }
  return record;
}
