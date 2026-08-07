import { useEffect, useState } from 'react';

import { eventContent } from '../content/eventContent';
import { createDefaultPartyState, type PartyState } from '../model/partyState';
import { parseBackup } from '../storage/backup';
import { PartyRepository } from '../storage/PartyRepository';
import { SaveErrorOverlay } from './components/SaveErrorOverlay';
import { SpectacleFrame, type SpectacleVariant } from './components/SpectacleFrame';
import { BackupControls } from './facilitator/BackupControls';
import { FacilitatorPanel } from './facilitator/FacilitatorPanel';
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
import type { PartyFlowScreen } from './usePartyFlow';

export type AppRepository = {
  load(): Promise<PartyState | null>;
  save(next: PartyState): Promise<void>;
  replace(next: PartyState): Promise<void>;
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

function useSystemReducedMotion(): boolean {
  const mediaQuery = '(prefers-reduced-motion: reduce)';
  const [reduced, setReduced] = useState(() => globalThis.matchMedia?.(mediaQuery).matches ?? false);

  useEffect(() => {
    if (!globalThis.matchMedia) return;
    const media = globalThis.matchMedia(mediaQuery);
    const update = (event: MediaQueryListEvent) => setReduced(event.matches);
    setReduced(media.matches);
    media.addEventListener('change', update);
    return () => media.removeEventListener('change', update);
  }, []);

  return reduced;
}

function spectacleFor(screen: PartyFlowScreen): { key: string; variant: SpectacleVariant } {
  switch (screen.type) {
    case 'wheel':
      if (screen.phase === 'ready') return { key: 'wheel-ready', variant: 'wheel' };
      if (screen.phase === 'spinning') return { key: `wheel-spinning-${screen.category}`, variant: 'wheel' };
      return { key: `wheel-reveal-${screen.category}`, variant: 'reveal' };
    case 'surprise':
      return { key: `surprise-${screen.phase}-${screen.question.id}`, variant: 'surprise' };
    case 'category-choice':
      return { key: `cards-${screen.category}`, variant: 'cards' };
    case 'objective-quiz':
      return screen.phase === 'correct-feedback'
        ? { key: `objective-correct-${screen.question.id}`, variant: 'correct' }
        : { key: `objective-${screen.question.id}`, variant: 'standard' };
    case 'both-quiz':
      return { key: `both-${screen.phase}-${screen.question.id}`, variant: screen.phase === 'result' ? 'reveal' : 'standard' };
    case 'mission':
      return { key: `mission-${screen.mission.id}`, variant: 'cards' };
    case 'prize':
      return { key: `prize-${screen.prize.id}`, variant: 'reveal' };
    case 'challenge':
      return { key: `challenge-${screen.phase}`, variant: 'cards' };
    case 'celebration':
      return { key: `celebration-${screen.resultCopy}`, variant: 'celebration' };
    default:
      return { key: screen.type, variant: 'standard' };
  }
}

function ParticipantApp({ initialState, repository, random, now, createId, autoStart, consumeAutoStart }: {
  initialState: PartyState; repository: AppRepository; random?: () => number;
  now?: () => string; createId?: () => string; autoStart: boolean; consumeAutoStart: () => void;
}) {
  const flow = usePartyFlow({ initialState, repository, random, now, createId });
  const { screen, actions, busy } = flow;
  const [facilitatorOpen, setFacilitatorOpen] = useState(false);
  const systemReducedMotion = useSystemReducedMotion();
  const reducedMotion = flow.durableState.settings.reducedMotion || systemReducedMotion;

  useEffect(() => {
    if (autoStart && screen.type === 'invitation') {
      consumeAutoStart();
      actions.start();
    }
  }, [actions, autoStart, consumeAutoStart, screen.type]);

  let content;
  switch (screen.type) {
    case 'invitation': content = <InvitationScreen onStart={actions.start}
      onFacilitator={() => setFacilitatorOpen(true)} />; break;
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

  if (facilitatorOpen && screen.type === 'invitation') {
    return <>
      <div inert={flow.saveError ? true : undefined} aria-hidden={flow.saveError ? true : undefined}>
        <FacilitatorPanel state={flow.durableState} onSaveSettings={actions.updateSettings}
          onClose={() => setFacilitatorOpen(false)}>
          <BackupControls state={flow.durableState} repository={repository}
            onStateChange={actions.acceptReplacement} now={now} />
        </FacilitatorPanel>
      </div>
      {flow.saveError && <SaveErrorOverlay busy={busy}
        onRetry={actions.retrySave} onCancel={actions.cancelSave} />}
    </>;
  }

  const spectacle = spectacleFor(screen);

  return <>
    <SpectacleFrame sequenceKey={spectacle.key} variant={spectacle.variant}
      reducedMotion={reducedMotion}
      durationMs={screen.type === 'wheel' && screen.phase === 'spinning'
        ? 2_500
        : screen.type === 'objective-quiz' && screen.phase === 'correct-feedback'
          ? 800
          : undefined}
      reducedDurationMs={screen.type === 'objective-quiz' && screen.phase === 'correct-feedback'
        ? 800 : undefined}
      skippable={!(screen.type === 'objective-quiz' && screen.phase === 'correct-feedback')}
      onSequenceComplete={screen.type === 'wheel' && screen.phase === 'spinning'
        ? actions.finishSpin
        : screen.type === 'objective-quiz' && screen.phase === 'correct-feedback'
          ? actions.finishObjectiveFeedback
          : undefined}>
      <div data-testid="participant-content" data-screen={screen.type}
        inert={flow.saveError ? true : undefined}
        aria-hidden={flow.saveError ? true : undefined}>{content}</div>
    </SpectacleFrame>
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
    return <SpectacleFrame sequenceKey="loading-invitation">
      <InvitationScreen onStart={() => setStartRequested(true)} />
    </SpectacleFrame>;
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
    }} />;
  }
  return <ParticipantApp initialState={loadState.state} repository={repository} random={random}
    now={now} createId={createId} autoStart={startRequested}
    consumeAutoStart={() => setStartRequested(false)} />;
}
