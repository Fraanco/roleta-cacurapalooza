import type { PartyFlowScreen } from '../usePartyFlow';

export function PrizeScreen({ screen, onDelivered, busy }: {
  screen: Extract<PartyFlowScreen, { type: 'prize' }>;
  onDelivered: () => void; busy: boolean;
}) {
  return <main className="flow-shell prize-shell"><section className="flow-card"><p className="eyebrow">Vitória gigante</p>
    <h2>Seu prêmio</h2><p className="question-copy">{screen.prize.text}</p>
    <button className="action-button" disabled={busy} onClick={onDelivered}>Prêmio entregue!</button></section></main>;
}
