import { useState } from 'react';

import { eventContent } from '../../content/eventContent';
import type { ChallengeSnapshot } from '../../model/records';
import type { PartyFlowScreen } from '../usePartyFlow';

export function ChallengeScreen({ screen, challenge, onFailure, onSuccess, onSuccessor, busy }: {
  screen: Extract<PartyFlowScreen, { type: 'challenge' }>; challenge: ChallengeSnapshot;
  onFailure: () => void; onSuccess: () => void;
  onSuccessor: (next: { id: string; text: string; source: 'suggested' | 'custom' }) => void; busy: boolean;
}) {
  const [custom, setCustom] = useState('');
  return <main className="flow-shell"><section className="flow-card"><p className="eyebrow">Legado da festa</p><h2>Desafio da Última Pessoa</h2>
    {screen.phase === 'attempt' ? <><p className="question-copy">{challenge.text}</p><p>Deixado por {challenge.author}</p>
      <div className="button-row"><button className="action-button" disabled={busy} onClick={onSuccess}>Cumpriu</button>
        <button className="secondary-button" disabled={busy} onClick={onFailure}>Não cumpriu</button></div></>
      : <><h3>Escolha o desafio da próxima pessoa</h3><div className="choice-grid">{eventContent.challengeSuggestions.map((suggestion) =>
        <button className="choice-card" key={suggestion.id} disabled={busy}
          onClick={() => onSuccessor({ ...suggestion, source: 'suggested' })}>{suggestion.text}</button>)}</div>
        <label>Ou escreva um desafio<textarea value={custom} maxLength={160} onChange={(event) => setCustom(event.target.value)} /></label>
        <button className="action-button" disabled={busy || custom.trim().length === 0}
          onClick={() => onSuccessor({ id: `challenge-custom-${Date.now()}`, text: custom, source: 'custom' })}>Salvar próximo desafio</button></>}
  </section></main>;
}
