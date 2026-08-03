import type { PartyFlowScreen } from '../usePartyFlow';

const labels = { quiz: 'Quiz', mission: 'Missão', prize: 'Prêmio' } as const;

export function WheelScreen({ screen, onSpin, onOpen, busy }: {
  screen: Extract<PartyFlowScreen, { type: 'wheel' }>;
  onSpin: () => void; onOpen: () => void; busy: boolean;
}) {
  return <main className="flow-shell"><section className="flow-card"><p className="eyebrow">Roleta da sorte</p>
    <h2>{screen.phase === 'ready' ? `Vai, ${screen.nickname}!` : labels[screen.category]}</h2>
    {screen.phase === 'ready' ? <><ul className="wheel-categories" aria-label="Categorias ativas">
      {screen.enabledCategories.map((category) => <li key={category}>{labels[category]}</li>)}</ul>
      <button className="action-button" disabled={busy} onClick={onSpin}>Girar roleta</button></>
      : <button className="action-button" disabled={busy} onClick={onOpen}>Ver {labels[screen.category]}</button>}
  </section></main>;
}
