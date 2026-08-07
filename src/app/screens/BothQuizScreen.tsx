import type { PartyFlowScreen } from '../usePartyFlow';
import { QuizScoreBar } from '../components/QuizScoreBar';

export function BothQuizScreen({ screen, onVote, onContinue, onDesist, busy }: {
  screen: Extract<PartyFlowScreen, { type: 'both-quiz' }>;
  onVote: (id: string) => void; onContinue: () => void; onDesist: () => void; busy: boolean;
}) {
  return <main className="flow-shell"><section className="flow-card quiz-flow-card">
    <QuizScoreBar startingPoints={screen.startingPoints} currentPoints={screen.currentPoints}
      historicalRecord={screen.historicalQuizRecord} />
    <p className="eyebrow">Quiz Ambos</p><h2>{screen.question.prompt}</h2>
    {screen.phase === 'question' ? <div className="choice-grid">{screen.question.options.map((option) =>
      <button data-testid="answer-card" className="choice-card" disabled={busy} key={option.id} onClick={() => onVote(option.id)}>{option.text}</button>)}</div>
      : <><p className="result-copy">{screen.resultCopy}</p><ul className="percentage-list">{screen.percentages.map((item) =>
        <li key={item.optionId}>{screen.question.options.find(({ id }) => id === item.optionId)?.text}: {item.percentage}%</li>)}</ul>
        <button className="action-button" disabled={busy} onClick={onContinue}>{screen.terminal ? 'Celebrar' : 'Próxima pergunta'}</button></>}
    {screen.phase === 'question' && <button className="secondary-button" disabled={busy} onClick={onDesist}>Desistir</button>}</section></main>;
}
