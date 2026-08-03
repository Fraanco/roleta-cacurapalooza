import type { PartyFlowScreen } from '../usePartyFlow';

const labels = { quiz: 'Quiz', mission: 'Missão', prize: 'Prêmio' } as const;

export function WheelScreen({ screen, onSpin, onOpen, busy }: {
  screen: Extract<PartyFlowScreen, { type: 'wheel' }>;
  onSpin: () => void; onOpen: () => void; busy: boolean;
}) {
  return <main className="flow-shell"><section className="flow-card"><p className="eyebrow">Roleta da sorte</p>
    <h2>{screen.phase === 'ready' ? `Vai, ${screen.nickname}!`
      : screen.phase === 'spinning' ? 'SEGURA!' : labels[screen.category]}</h2>
    <div data-testid="wheel-visual" data-phase={screen.phase}
      data-category={screen.phase === 'revealed' ? screen.category : undefined}
      className={`wheel-visual wheel-visual--${screen.phase}`} aria-hidden="true">
      <span className="wheel-pointer" />
      <span className="wheel-hub">C</span>
    </div>
    {screen.phase === 'ready' ? <><ul className="wheel-categories" aria-label="Categorias ativas">
      {screen.enabledCategories.map((category) => <li key={category}>{labels[category]}</li>)}</ul>
      <button className="action-button" disabled={busy} onClick={onSpin}>Girar roleta</button></>
      : screen.phase === 'spinning'
        ? <p className="question-copy" aria-live="polite">A roleta está girando...</p>
        : <button className="action-button" disabled={busy} onClick={onOpen}>Ver {labels[screen.category]}</button>}
  </section></main>;
}
