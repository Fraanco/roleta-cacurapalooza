import type { PartyFlowScreen } from '../usePartyFlow';
import { QuizScoreBar } from '../components/QuizScoreBar';

export function ObjectiveQuizScreen({ screen, onAnswer, onDesist, busy }: {
  screen: Extract<PartyFlowScreen, { type: 'objective-quiz' }>;
  onAnswer: (id: string) => void; onDesist: () => void; busy: boolean;
}) {
  const correctFeedback = screen.phase === 'correct-feedback';
  return <main className="flow-shell"><section className="flow-card quiz-flow-card">
    <QuizScoreBar startingPoints={screen.startingPoints} currentPoints={screen.currentPoints}
      historicalRecord={screen.historicalQuizRecord} highlight={correctFeedback} />
    <p className="eyebrow">Quiz {screen.subject === 'franco' ? 'Franco' : 'Lustri'}</p>
    <h2>{screen.question.prompt}</h2><div className="choice-grid">{screen.question.options.map((option) =>
      <button data-testid="answer-card" className="choice-card" disabled={busy || correctFeedback}
        key={option.id} onClick={() => onAnswer(option.id)}>{option.text}</button>)}</div>
    {correctFeedback
      ? <div className="quiz-correct-feedback" role="status" aria-live="polite">
        <strong>ACERTOU!</strong><span>+1 ponto</span>
      </div>
      : <button className="secondary-button" disabled={busy} onClick={onDesist}>Desistir</button>}
  </section></main>;
}
