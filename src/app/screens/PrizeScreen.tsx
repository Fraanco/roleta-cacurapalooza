import type { PartyFlowScreen } from '../usePartyFlow';

export function PrizeScreen({ screen, onDelivered, busy }: {
  screen: Extract<PartyFlowScreen, { type: 'prize' }>;
  onDelivered: () => void; busy: boolean;
}) {
  return <main className="flow-shell prize-shell"><section className="flow-card"><p className="eyebrow">Vitória gigante</p>
    <h2>SHOT!</h2><p className="question-copy">{screen.prize.text}</p>
    <p>A pessoa facilitadora vai entregar seu shot agora.</p>
    <button className="action-button" disabled={busy} onClick={onDelivered}>Shot entregue!</button></section></main>;
}
