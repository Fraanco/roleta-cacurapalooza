import { useEffect, useState } from 'react';

import { eventContent } from '../content/eventContent';
import { createDefaultPartyState, type PartyState } from '../model/partyState';
import { parseBackup } from '../storage/backup';
import { PartyRepository } from '../storage/PartyRepository';
import { SaveErrorOverlay } from './components/SaveErrorOverlay';
import { BothQuizScreen } from './screens/BothQuizScreen';
import { CategoryChoiceScreen } from './screens/CategoryChoiceScreen';
import { CelebrationScreen } from './screens/CelebrationScreen';
import { ChallengeScreen } from './screens/ChallengeScreen';
import { InvitationScreen } from './screens/InvitationScreen';
import { MissionScreen } from './screens/MissionScreen';
import { NicknameScreen } from './screens/NicknameScreen';
import { ObjectiveQuizScreen } from './screens/ObjectiveQuizScreen';
import { PrizeScreen } from './screens/PrizeScreen';
import { RecoveryScreen } from './screens/RecoveryScreen';
import { SurpriseScreen } from './screens/SurpriseScreen';
import { WheelScreen } from './screens/WheelScreen';
import { usePartyFlow } from './usePartyFlow';

export type AppRepository = {
  load(): Promise<PartyState | null>;
  save(next: PartyState): Promise<void>;
  replace(next: PartyState): Promise<void>;
  clear(): Promise<void>;
};

type AppProps = {
  repository?: AppRepository;
  initialState?: PartyState;
  random?: () => number;
  now?: () => string;
  createId?: () => string;
};

type LoadState =
  | { kind: 'loading' }
  | { kind: 'ready'; state: PartyState }
  | { kind: 'recovery'; error: string };

const browserRepository = new PartyRepository();

function ParticipantApp({ initialState, repository, random, now, createId, autoStart, consumeAutoStart }: {
  initialState: PartyState; repository: AppRepository; random?: () => number;
  now?: () => string; createId?: () => string; autoStart: boolean; consumeAutoStart: () => void;
}) {
  const flow = usePartyFlow({ initialState, repository, random, now, createId });
  const { screen, actions, busy } = flow;

  useEffect(() => {
    if (autoStart && screen.type === 'invitation') {
      consumeAutoStart();
      actions.start();
    }
  }, [actions, autoStart, consumeAutoStart, screen.type]);

  let content;
  switch (screen.type) {
    case 'invitation': content = <InvitationScreen onStart={actions.start} />; break;
    case 'nickname': content = <NicknameScreen onSubmit={actions.submitNickname} />; break;
    case 'wheel': content = <WheelScreen screen={screen} onSpin={actions.spin} onOpen={actions.openCategory} busy={busy} />; break;
    case 'surprise': content = <SurpriseScreen screen={screen} onVote={actions.voteSurprise} onResume={actions.resumeReveal} busy={busy} />; break;
    case 'category-choice': content = <CategoryChoiceScreen screen={screen} onSelect={actions.selectCategoryChoice} />; break;
    case 'objective-quiz': content = <ObjectiveQuizScreen screen={screen} onAnswer={actions.answerObjective} onDesist={actions.desistObjective} busy={busy} />; break;
    case 'both-quiz': content = <BothQuizScreen screen={screen} onVote={actions.voteBoth} onContinue={actions.continueBoth} onDesist={actions.desistBoth} busy={busy} />; break;
    case 'mission': content = <MissionScreen screen={screen} onConfirm={actions.confirmMission} busy={busy} />; break;
    case 'prize': content = <PrizeScreen screen={screen} onDelivered={actions.confirmPrizeDelivered} busy={busy} />; break;
    case 'challenge': content = <ChallengeScreen screen={screen} challenge={flow.durableState.challenge.current}
      onFailure={actions.confirmChallengeFailure} onSuccess={actions.markChallengeSuccess}
      onSuccessor={actions.confirmChallengeSuccess} busy={busy} />; break;
    case 'celebration': content = <CelebrationScreen screen={screen} onNext={actions.nextParticipant} />; break;
  }

  return <>
    <div data-testid="participant-content" inert={flow.saveError ? true : undefined}
      aria-hidden={flow.saveError ? true : undefined}>{content}</div>
    {flow.saveError && <SaveErrorOverlay busy={busy} onRetry={actions.retrySave} onCancel={actions.cancelSave} />}
  </>;
}

export function App({ repository: repositoryProp, initialState, random, now, createId }: AppProps = {}) {
  const [repository] = useState<AppRepository>(() => repositoryProp ?? browserRepository);
  const [loadState, setLoadState] = useState<LoadState>(() => initialState
    ? { kind: 'ready', state: initialState }
    : { kind: 'loading' });
  const [startRequested, setStartRequested] = useState(false);
  const [recoveryError, setRecoveryError] = useState('');

  useEffect(() => {
    if (initialState) return;
    let cancelled = false;
    repository.load().then((stored) => {
      if (!cancelled) setLoadState({
        kind: 'ready',
        state: stored ?? createDefaultPartyState(eventContent.initialChallenge),
      });
    }).catch(() => {
      if (!cancelled) setLoadState({ kind: 'recovery', error: 'O snapshot local não pôde ser validado.' });
    });
    return () => { cancelled = true; };
  }, [initialState, repository]);

  if (loadState.kind === 'loading') {
    return <InvitationScreen onStart={() => setStartRequested(true)} />;
  }
  if (loadState.kind === 'recovery') {
    return <RecoveryScreen error={recoveryError || loadState.error} onRestore={async (serialized) => {
      try {
        const restored = parseBackup(serialized).state;
        if (!globalThis.confirm('Substituir os dados locais por este backup?')) return;
        await repository.replace(restored);
        setLoadState({ kind: 'ready', state: restored });
      } catch {
        setRecoveryError('Backup inválido ou não foi possível restaurar.');
      }
    }} onClear={async () => {
      if (!globalThis.confirm('Limpar os dados corrompidos e recomeçar?')) return;
      try {
        await repository.clear();
        setRecoveryError('');
        setLoadState({ kind: 'ready', state: createDefaultPartyState(eventContent.initialChallenge) });
      } catch {
        setRecoveryError('Não foi possível limpar os dados. Tente novamente.');
      }
    }} />;
  }
  return <ParticipantApp initialState={loadState.state} repository={repository} random={random}
    now={now} createId={createId} autoStart={startRequested}
    consumeAutoStart={() => setStartRequested(false)} />;
}
