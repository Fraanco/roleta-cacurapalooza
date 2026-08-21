import type { PartyFlowScreen } from '../usePartyFlow';

export function ObjectiveQuizScreen({ screen, onAnswer, onDesist, busy }: {
  screen: Extract<PartyFlowScreen, { type: 'objective-quiz' }>;
  onAnswer: (id: string) => void; onDesist: () => void; busy: boolean;
}) {
  return <main className="flow-shell"><section className="flow-card quiz-flow-card">
    <p className="eyebrow">Quiz {screen.subject === 'franco' ? 'Franco' : 'Lustri'}</p>
    <h2>{screen.question.prompt}</h2><div className="choice-grid">{screen.question.options.map((option) =>
      <button data-testid="answer-card" className="choice-card" disabled={busy}
        key={option.id} onClick={() => onAnswer(option.id)}>{option.text}</button>)}</div>
    <button className="secondary-button" disabled={busy} onClick={onDesist}>Desistir</button>
  </section></main>;
}
