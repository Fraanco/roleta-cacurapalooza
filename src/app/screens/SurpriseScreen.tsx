import type { PartyFlowScreen } from '../usePartyFlow';

export function SurpriseScreen({ screen, onVote, onResume, busy }: {
  screen: Extract<PartyFlowScreen, { type: 'surprise' }>;
  onVote: (id: string) => void; onResume: () => void; busy: boolean;
}) {
  return <main className="flow-shell surprise-shell"><section className="flow-card"><p className="eyebrow">Interrupção especial</p>
    <h2>Teste Surpresa</h2><p className="question-copy">{screen.question.prompt}</p>
    {screen.phase === 'question' ? <div className="choice-grid">{screen.question.options.map((option) =>
      <button data-testid="answer-card" className="choice-card" disabled={busy} key={option.id} onClick={() => onVote(option.id)}>{option.text}</button>)}</div>
      : <><p className="result-copy">{screen.resultCopy}</p><ul className="percentage-list">{screen.percentages.map((item) => {
        const label = screen.question.options.find(({ id }) => id === item.optionId)?.text;
        return <li key={item.optionId}>{label}: {item.percentage}%</li>;
      })}</ul><button className="action-button" onClick={onResume}>Continuar revelação</button></>}
  </section></main>;
}
