import { eventContent } from '../../content/eventContent';
import type { PartyFlowScreen } from '../usePartyFlow';

export function MissionScreen({ screen, onConfirm, busy }: {
  screen: Extract<PartyFlowScreen, { type: 'mission' }>;
  onConfirm: (result: 'success' | 'failure') => void; busy: boolean;
}) {
  return <main className="flow-shell"><section className="flow-card"><p className="eyebrow">Valendo!</p><h2>Sua missão</h2>
    <p className="question-copy">{screen.mission.text}</p>{screen.mission.kind !== 'social' && <label className="whatsapp-reminder">
      Lembrete WhatsApp<textarea defaultValue={eventContent.whatsappReminder} aria-label="Lembrete WhatsApp" /></label>}
    <div className="button-row"><button className="action-button" disabled={busy} onClick={() => onConfirm('success')}>Cumpriu</button>
      <button className="secondary-button" disabled={busy} onClick={() => onConfirm('failure')}>Não cumpriu</button></div></section></main>;
}
