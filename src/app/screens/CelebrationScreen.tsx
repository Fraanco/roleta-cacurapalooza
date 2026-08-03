import type { PartyFlowScreen } from '../usePartyFlow';

export function CelebrationScreen({ screen, onNext }: {
  screen: Extract<PartyFlowScreen, { type: 'celebration' }>; onNext: () => void;
}) {
  return <main className="flow-shell celebration-shell"><section className="flow-card"><p className="eyebrow">Resultado salvo</p>
    <h2>Rodada completa!</h2><p className="result-copy">{screen.resultCopy}</p><p>Pontos nesta rodada: {screen.currentPoints - screen.startingPoints}</p>
    <button className="action-button" onClick={onNext}>Próxima pessoa</button></section></main>;
}
