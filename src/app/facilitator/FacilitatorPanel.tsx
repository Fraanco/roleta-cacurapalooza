import { useState } from 'react';

import type { PartyCategory, PartyState } from '../../model/partyState';
import { RankingView } from './RankingView';

const categoryLabels: Record<PartyCategory, string> = {
  quiz: 'Quiz',
  mission: 'Missão',
  prize: 'Prêmio',
};

type FacilitatorPanelProps = {
  state: PartyState;
  onSaveSettings: (settings: PartyState['settings']) => Promise<void>;
  onClose: () => void;
  children?: React.ReactNode;
};

export function FacilitatorPanel({ state, onSaveSettings, onClose, children }: FacilitatorPanelProps) {
  const [error, setError] = useState('');
  const [pending, setPending] = useState<PartyState['settings'] | null>(null);
  const [busy, setBusy] = useState(false);
  const needsBackup = state.completedParticipationCount - state.exportStatus.completedCount >= 10;

  async function persist(settings: PartyState['settings']) {
    setBusy(true);
    setError('');
    setPending(settings);
    try {
      await onSaveSettings(settings);
      setPending(null);
    } catch {
      setError('Não consegui salvar as configurações.');
    } finally {
      setBusy(false);
    }
  }

  function toggleCategory(category: PartyCategory) {
    const enabled = state.settings.enabledCategories.includes(category);
    const enabledCategories = enabled
      ? state.settings.enabledCategories.filter((item) => item !== category)
      : [...state.settings.enabledCategories, category];
    if (enabledCategories.length === 0) {
      setError('Mantenha pelo menos uma categoria ativa.');
      return;
    }
    void persist({
      ...state.settings,
      enabledCategories,
      surpriseEnabled: category === 'quiz' && enabled ? false : state.settings.surpriseEnabled,
    });
  }

  return <main className="facilitator-shell">
    <section className="facilitator-panel" aria-labelledby="facilitator-title">
      <header className="facilitator-header">
        <div><p className="eyebrow">Controle local</p><h1 id="facilitator-title">Facilitador</h1></div>
        <button type="button" className="secondary-button facilitator-close" onClick={onClose}>Fechar painel</button>
      </header>

      <p className="facilitator-count">{state.completedParticipationCount} participações concluídas</p>
      <p>{state.exportStatus.confirmedAt
        ? `Último backup confirmado: ${new Date(state.exportStatus.confirmedAt).toLocaleString('pt-BR')}`
        : 'Nenhum backup confirmado'}</p>
      {needsBackup && <p role="alert" className="backup-reminder">Hora de fazer um novo backup.</p>}
      {error && <div role="alert" className="inline-error"><p>{error}</p>
        {pending && <button type="button" className="secondary-button" disabled={busy}
          onClick={() => void persist(pending)}>Tentar novamente</button>}
      </div>}

      <fieldset disabled={busy} className="facilitator-settings">
        <legend>Categorias ativas</legend>
        {(Object.keys(categoryLabels) as PartyCategory[]).map((category) => <label key={category}>
          <input type="checkbox" checked={state.settings.enabledCategories.includes(category)}
            onChange={() => toggleCategory(category)} /> {categoryLabels[category]}
        </label>)}
      </fieldset>

      <fieldset disabled={busy} className="facilitator-settings">
        <legend>Espetáculo</legend>
        <label><input type="checkbox" checked={state.settings.surpriseEnabled}
          disabled={!state.settings.enabledCategories.includes('quiz')}
          onChange={() => void persist({ ...state.settings, surpriseEnabled: !state.settings.surpriseEnabled })} /> Teste Surpresa</label>
        <label><input type="checkbox" checked={state.settings.reducedMotion}
          onChange={() => void persist({ ...state.settings, reducedMotion: !state.settings.reducedMotion })} /> Reduzir movimento</label>
      </fieldset>

      <RankingView state={state} />
      {children}
    </section>
  </main>;
}
