import type { QuizRecord } from '../../game/quizPresentation';

export function QuizScoreBar({ startingPoints, currentPoints, historicalRecord, highlight = false }: {
  startingPoints: number;
  currentPoints: number;
  historicalRecord: QuizRecord | null;
  highlight?: boolean;
}) {
  const roundPoints = currentPoints - startingPoints;
  const isNewRecord = roundPoints > 0 && (historicalRecord === null || roundPoints > historicalRecord.points);

  return <div className="quiz-score-bar" data-testid="quiz-score-bar" aria-label="Placar desta partida">
    <span className="quiz-score-current" data-testid="quiz-current-score"
      data-highlight={highlight ? 'true' : 'false'}>Você: {roundPoints}</span>
    <span className={`quiz-score-record ${isNewRecord ? 'quiz-score-record--new' : ''}`}>
      {isNewRecord
        ? 'Novo recorde!'
        : historicalRecord
          ? `Recorde: ${historicalRecord.points} · ${historicalRecord.displayNickname}`
          : 'Recorde: —'}
    </span>
  </div>;
}
