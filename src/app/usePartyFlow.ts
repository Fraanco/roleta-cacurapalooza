import { useCallback, useMemo, useRef, useState } from 'react';

import {
  eventContent,
  type BothQuestion,
  type Mission,
  type ObjectiveQuestion,
  type Prize,
} from '../content/eventContent';
import { selectBothQuestion, terminateBothQuiz, voteBothQuestion, type BothPercentage } from '../game/bothQuiz';
import { completeChallenge } from '../game/challenge';
import { drawCategory, drawMissionChoices, shouldShowSurprise } from '../game/draw';
import { normalizeAndKeyNickname, withNicknamePoints } from '../game/nickname';
import { answerObjectiveQuestion, selectObjectiveQuestion, terminateObjectiveQuiz } from '../game/objectiveQuiz';
import { selectQuizRecord, shuffleObjectiveQuestion, type QuizRecord } from '../game/quizPresentation';
import { partyStateSchema, type PartyCategory, type PartyState } from '../model/partyState';

export type PartyFlowRepository = { save(next: PartyState): Promise<void> };

type ParticipantContext = {
  nickname: string;
  startingPoints: number;
  currentPoints: number;
  seenObjectiveIds: string[];
  seenBothIds: string[];
  mainFirstVoteCount: number;
  surpriseQuestionId: string | null;
  enabledCategories: PartyCategory[];
  historicalQuizRecord: QuizRecord | null;
};

type ObjectiveContinuation =
  | { kind: 'question'; subject: 'franco' | 'lustri'; question: ObjectiveQuestion }
  | { kind: 'celebration'; resultCopy: string };

export type QuizChoice = {
  id: 'franco' | 'lustri' | 'ambos';
  label: 'Franco' | 'Lustri' | 'Ambos';
  kind: 'quiz-subject';
};
export type MissionCard =
  | { id: string; label: string; kind: 'mission'; mission: Mission }
  | { id: 'challenge-sentinel'; label: 'Desafio da Última Pessoa'; kind: 'challenge' };
export type PartyFlowScreen =
  | { type: 'invitation' }
  | { type: 'nickname' }
  | ({ type: 'wheel'; phase: 'ready' } & ParticipantContext)
  | ({
      type: 'wheel'; phase: 'spinning'; category: PartyCategory;
      surpriseQuestion: BothQuestion | null;
    } & ParticipantContext)
  | ({ type: 'wheel'; phase: 'revealed'; category: PartyCategory } & ParticipantContext)
  | ({ type: 'surprise'; phase: 'question'; category: PartyCategory; question: BothQuestion } & ParticipantContext)
  | ({
      type: 'surprise'; phase: 'result'; category: PartyCategory; question: BothQuestion;
      percentages: BothPercentage[]; resultCopy: string;
    } & ParticipantContext)
  | ({ type: 'category-choice'; category: 'quiz'; choices: QuizChoice[] } & ParticipantContext)
  | ({ type: 'category-choice'; category: 'mission'; choices: MissionCard[] } & ParticipantContext)
  | ({ type: 'objective-quiz'; phase: 'question'; subject: 'franco' | 'lustri'; question: ObjectiveQuestion } & ParticipantContext)
  | ({
      type: 'objective-quiz'; phase: 'correct-feedback'; subject: 'franco' | 'lustri';
      question: ObjectiveQuestion; continuation: ObjectiveContinuation;
    } & ParticipantContext)
  | ({
      type: 'both-quiz'; phase: 'question'; question: BothQuestion;
    } & ParticipantContext)
  | ({
      type: 'both-quiz'; phase: 'result'; question: BothQuestion; percentages: BothPercentage[];
      resultCopy: string; terminal: boolean;
    } & ParticipantContext)
  | ({ type: 'mission'; mission: Mission } & ParticipantContext)
  | ({ type: 'prize'; prize: Prize } & ParticipantContext)
  | ({ type: 'challenge'; phase: 'attempt' | 'successor' } & ParticipantContext)
  | ({ type: 'celebration'; resultCopy: string } & ParticipantContext);

type PendingSave = { snapshot: PartyState; nextScreen: PartyFlowScreen };

export type UsePartyFlowInput = {
  initialState: PartyState;
  repository: PartyFlowRepository;
  random?: () => number;
  now?: () => string;
  createId?: () => string;
};

const quizChoices: QuizChoice[] = [
  { id: 'franco', label: 'Franco', kind: 'quiz-subject' },
  { id: 'lustri', label: 'Lustri', kind: 'quiz-subject' },
  { id: 'ambos', label: 'Ambos', kind: 'quiz-subject' },
];

function createBrowserId(): string {
  return globalThis.crypto?.randomUUID?.() ?? `record-${Date.now()}-${Math.random()}`;
}

function participant(screen: PartyFlowScreen): ParticipantContext | null {
  return 'nickname' in screen ? {
    nickname: screen.nickname,
    startingPoints: screen.startingPoints,
    currentPoints: screen.currentPoints,
    seenObjectiveIds: screen.seenObjectiveIds,
    seenBothIds: screen.seenBothIds,
    mainFirstVoteCount: screen.mainFirstVoteCount,
    surpriseQuestionId: screen.surpriseQuestionId,
    enabledCategories: [...screen.enabledCategories],
    historicalQuizRecord: screen.historicalQuizRecord,
  } : null;
}

export function usePartyFlow({
  initialState,
  repository,
  random = Math.random,
  now = () => new Date().toISOString(),
  createId = createBrowserId,
}: UsePartyFlowInput) {
  const [durableState, setDurableState] = useState(() => partyStateSchema.parse(initialState));
  const [screen, setScreen] = useState<PartyFlowScreen>({ type: 'invitation' });
  const [pendingSave, setPendingSave] = useState<PendingSave | null>(null);
  const [saveError, setSaveError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const busyRef = useRef(false);
  const saveErrorRef = useRef(false);
  const interactionBlocked = () => busyRef.current || saveErrorRef.current;

  const persist = useCallback(async (pending: PendingSave) => {
    if (busyRef.current) return;
    busyRef.current = true;
    setBusy(true);
    setPendingSave(pending);
    setSaveError(null);
    try {
      await repository.save(pending.snapshot);
      setDurableState(pending.snapshot);
      setPendingSave(null);
      setScreen(pending.nextScreen);
    } catch {
      saveErrorRef.current = true;
      setSaveError('Não consegui salvar');
    } finally {
      busyRef.current = false;
      setBusy(false);
    }
  }, [repository]);

  const terminalCelebration = useCallback((context: ParticipantContext, resultCopy: string): PartyFlowScreen => ({
    type: 'celebration',
    ...context,
    resultCopy,
  }), []);

  const actions = useMemo(() => ({
    start(): void {
      if (!interactionBlocked()) setScreen({ type: 'nickname' });
    },
    async updateSettings(settings: PartyState['settings']): Promise<void> {
      if (interactionBlocked() || screen.type !== 'invitation') return;
      const snapshot = partyStateSchema.parse({ ...durableState, settings });
      await persist({ snapshot, nextScreen: screen });
    },
    acceptReplacement(next: PartyState): void {
      const validated = partyStateSchema.parse(next);
      saveErrorRef.current = false;
      setPendingSave(null);
      setSaveError(null);
      setDurableState(validated);
      setScreen({ type: 'invitation' });
    },
    submitNickname(value: string): void {
      if (interactionBlocked()) return;
      const { displayNickname, normalizedNickname } = normalizeAndKeyNickname(value, durableState.scores);
      const startingPoints = durableState.scores[normalizedNickname]?.points ?? 0;
      setScreen({
        type: 'wheel', phase: 'ready', nickname: displayNickname,
        startingPoints, currentPoints: startingPoints,
        enabledCategories: [...durableState.settings.enabledCategories],
        historicalQuizRecord: selectQuizRecord(durableState.participations),
        seenObjectiveIds: [], seenBothIds: [], mainFirstVoteCount: 0, surpriseQuestionId: null,
      });
    },
    spin(): void {
      if (interactionBlocked() || screen.type !== 'wheel' || screen.phase !== 'ready') return;
      const category = drawCategory(screen.enabledCategories, random());
      const surprise = shouldShowSurprise(
        durableState.settings.surpriseEnabled,
        screen.enabledCategories.includes('quiz'),
        random(),
      );
      const context = participant(screen)!;
      let surpriseQuestion: BothQuestion | null = null;
      if (surprise) {
        const selection = selectBothQuestion(eventContent.bothQuestions, context.seenBothIds, random());
        if (selection.status === 'selected') {
          surpriseQuestion = selection.value;
        }
      }
      setScreen({ type: 'wheel', phase: 'spinning', category, surpriseQuestion, ...context });
    },
    finishSpin(): void {
      if (interactionBlocked() || screen.type !== 'wheel' || screen.phase !== 'spinning') return;
      const context = participant(screen)!;
      if (screen.surpriseQuestion) {
        setScreen({
          type: 'surprise', phase: 'question', category: screen.category,
          question: screen.surpriseQuestion, ...context,
        });
        return;
      }
      setScreen({ type: 'wheel', phase: 'revealed', category: screen.category, ...context });
    },
    async voteSurprise(optionId: string): Promise<void> {
      if (interactionBlocked() || screen.type !== 'surprise' || screen.phase !== 'question') return;
      const context = participant(screen)!;
      const result = voteBothQuestion({
        state: durableState, nickname: screen.nickname, question: screen.question,
        chosenOptionId: optionId, source: 'surprise', voteRecordId: createId(), createdAt: now(),
        firstVoteSuccessCount: screen.mainFirstVoteCount, startingPoints: screen.startingPoints,
        currentPoints: screen.currentPoints,
      });
      const nextContext = {
        ...context,
        currentPoints: context.currentPoints + result.outcome.awardedPoints,
        seenBothIds: [...context.seenBothIds, screen.question.id],
        surpriseQuestionId: screen.question.id,
      };
      await persist({
        snapshot: result.state,
        nextScreen: {
          type: 'surprise', phase: 'result', category: screen.category, question: screen.question,
          percentages: result.outcome.percentages, resultCopy: result.outcome.resultCopy, ...nextContext,
        },
      });
    },
    resumeReveal(): void {
      if (interactionBlocked() || screen.type !== 'surprise' || screen.phase !== 'result') return;
      setScreen({ type: 'wheel', phase: 'revealed', category: screen.category, ...participant(screen)! });
    },
    openCategory(): void {
      if (interactionBlocked() || screen.type !== 'wheel' || screen.phase !== 'revealed') return;
      const context = participant(screen)!;
      if (screen.category === 'quiz') {
        setScreen({ type: 'category-choice', category: 'quiz', choices: quizChoices, ...context });
      } else if (screen.category === 'mission') {
        const drawn = drawMissionChoices(eventContent.missions, [random(), random()]);
        const choices: MissionCard[] = drawn.status === 'selected'
          ? drawn.choices.map((choice) => choice.kind === 'mission'
            ? { id: choice.id, label: choice.mission.text, kind: 'mission', mission: choice.mission }
            : { id: choice.id, label: 'Desafio da Última Pessoa', kind: 'challenge' })
          : [];
        setScreen({ type: 'category-choice', category: 'mission', choices, ...context });
      } else {
        setScreen({ type: 'prize', prize: eventContent.prizes[0], ...context });
      }
    },
    selectCategoryChoice(choiceId: string): void {
      if (interactionBlocked() || screen.type !== 'category-choice') return;
      const context = participant(screen)!;
      if (screen.category === 'quiz') {
        if (choiceId === 'ambos') {
          const selected = selectBothQuestion(eventContent.bothQuestions, context.seenBothIds, random());
          if (selected.status === 'selected') {
            setScreen({ type: 'both-quiz', phase: 'question', question: selected.value, ...context });
          }
        } else if (choiceId === 'franco' || choiceId === 'lustri') {
          const pool = eventContent.objectiveQuestions.filter(({ subject }) => subject === choiceId);
          const selected = selectObjectiveQuestion(pool, context.seenObjectiveIds, random());
          if (selected.status === 'selected') {
            setScreen({
              type: 'objective-quiz', phase: 'question', subject: choiceId,
              question: shuffleObjectiveQuestion(selected.value, random), ...context,
            });
          }
        }
      } else if (screen.category === 'mission') {
        const choice = screen.choices.find(({ id }) => id === choiceId);
        if (choice?.kind === 'mission') setScreen({ type: 'mission', mission: choice.mission, ...context });
        if (choice?.kind === 'challenge') setScreen({ type: 'challenge', phase: 'attempt', ...context });
      }
    },
    async answerObjective(optionId: string): Promise<void> {
      if (interactionBlocked() || screen.type !== 'objective-quiz' || screen.phase !== 'question') return;
      const context = participant(screen)!;
      const result = answerObjectiveQuestion({
        state: durableState, nickname: screen.nickname, question: screen.question,
        chosenOptionId: optionId, answerRecordId: createId(), terminalRecordId: createId(), createdAt: now(),
        startingPoints: screen.startingPoints, currentPoints: screen.currentPoints,
      });
      const nextContext = {
        ...context,
        currentPoints: context.currentPoints + (result.outcome.kind === 'correct' ? 1 : 0),
        seenObjectiveIds: [...context.seenObjectiveIds, screen.question.id],
      };
      if (result.outcome.terminal) {
        await persist({ snapshot: result.state, nextScreen: terminalCelebration(nextContext, result.outcome.resultCopy) });
        return;
      }
      const pool = eventContent.objectiveQuestions.filter(({ subject }) => subject === screen.subject);
      const next = selectObjectiveQuestion(pool, nextContext.seenObjectiveIds, random());
      if (next.status === 'selected') {
        await persist({
          snapshot: result.state,
          nextScreen: {
            type: 'objective-quiz', phase: 'correct-feedback', subject: screen.subject,
            question: screen.question,
            continuation: {
              kind: 'question', subject: screen.subject,
              question: shuffleObjectiveQuestion(next.value, random),
            },
            ...nextContext,
          },
        });
      } else {
        const terminal = terminateObjectiveQuiz({
          state: result.state, nickname: screen.nickname, reason: 'exhausted',
          contentId: 'objective-pool-exhausted', contentText: 'Todas as perguntas foram respondidas.',
          terminalRecordId: createId(), createdAt: now(), startingPoints: screen.startingPoints,
          currentPoints: nextContext.currentPoints,
        });
        await persist({
          snapshot: terminal.state,
          nextScreen: {
            type: 'objective-quiz', phase: 'correct-feedback', subject: screen.subject,
            question: screen.question,
            continuation: { kind: 'celebration', resultCopy: terminal.outcome.resultCopy },
            ...nextContext,
          },
        });
      }
    },
    finishObjectiveFeedback(): void {
      if (interactionBlocked() || screen.type !== 'objective-quiz' || screen.phase !== 'correct-feedback') return;
      const context = participant(screen)!;
      if (screen.continuation.kind === 'question') {
        setScreen({
          type: 'objective-quiz', phase: 'question',
          subject: screen.continuation.subject, question: screen.continuation.question, ...context,
        });
      } else {
        setScreen(terminalCelebration(context, screen.continuation.resultCopy));
      }
    },
    async desistObjective(): Promise<void> {
      if (interactionBlocked() || screen.type !== 'objective-quiz' || screen.phase !== 'question') return;
      const context = participant(screen)!;
      const result = terminateObjectiveQuiz({
        state: durableState, nickname: screen.nickname, reason: 'desist', contentId: screen.question.id,
        contentText: screen.question.prompt, terminalRecordId: createId(), createdAt: now(),
        startingPoints: screen.startingPoints, currentPoints: screen.currentPoints,
      });
      await persist({ snapshot: result.state, nextScreen: terminalCelebration(context, result.outcome.resultCopy) });
    },
    async voteBoth(optionId: string): Promise<void> {
      if (interactionBlocked() || screen.type !== 'both-quiz' || screen.phase !== 'question') return;
      const context = participant(screen)!;
      const result = voteBothQuestion({
        state: durableState, nickname: screen.nickname, question: screen.question, chosenOptionId: optionId,
        source: 'main', voteRecordId: createId(), terminalRecordId: createId(), createdAt: now(),
        firstVoteSuccessCount: screen.mainFirstVoteCount, startingPoints: screen.startingPoints,
        currentPoints: screen.currentPoints,
      });
      const nextContext = {
        ...context,
        currentPoints: context.currentPoints + result.outcome.awardedPoints,
        seenBothIds: [...context.seenBothIds, screen.question.id],
        mainFirstVoteCount: result.outcome.firstVoteSuccessCount,
      };
      await persist({
        snapshot: result.state,
        nextScreen: {
          type: 'both-quiz', phase: 'result', question: screen.question,
          percentages: result.outcome.percentages, resultCopy: result.outcome.resultCopy,
          terminal: result.outcome.terminal, ...nextContext,
        },
      });
    },
    async continueBoth(): Promise<void> {
      if (interactionBlocked() || screen.type !== 'both-quiz' || screen.phase !== 'result') return;
      const context = participant(screen)!;
      if (screen.terminal) {
        setScreen(terminalCelebration(context, screen.resultCopy));
        return;
      }
      const next = selectBothQuestion(eventContent.bothQuestions, context.seenBothIds, random());
      if (next.status === 'selected') {
        setScreen({ type: 'both-quiz', phase: 'question', question: next.value, ...context });
      } else {
        const result = terminateBothQuiz({
          state: durableState, nickname: screen.nickname, reason: 'exhausted',
          contentId: 'both-pool-exhausted', contentText: 'Todas as perguntas de Ambos foram respondidas.',
          terminalRecordId: createId(), createdAt: now(), startingPoints: screen.startingPoints,
          currentPoints: screen.currentPoints,
        });
        await persist({ snapshot: result.state, nextScreen: terminalCelebration(context, result.outcome.resultCopy) });
      }
    },
    async desistBoth(): Promise<void> {
      if (interactionBlocked() || screen.type !== 'both-quiz' || screen.phase !== 'question') return;
      const context = participant(screen)!;
      const result = terminateBothQuiz({
        state: durableState, nickname: screen.nickname, reason: 'desist', contentId: screen.question.id,
        contentText: screen.question.prompt, terminalRecordId: createId(), createdAt: now(),
        startingPoints: screen.startingPoints, currentPoints: screen.currentPoints,
      });
      await persist({ snapshot: result.state, nextScreen: terminalCelebration(context, result.outcome.resultCopy) });
    },
    async confirmMission(result: 'success' | 'failure'): Promise<void> {
      if (interactionBlocked() || screen.type !== 'mission') return;
      const createdAt = now();
      const nickname = normalizeAndKeyNickname(screen.nickname, durableState.scores);
      const resultCopy = result === 'success'
        ? 'Missão cumprida! A festa inteira comemora com você.'
        : 'Você entrou na brincadeira e isso já merece aplausos!';
      const missionResult = {
        id: createId(), createdAt, recordType: 'mission-result' as const, ...nickname,
        contentId: screen.mission.id, contentText: screen.mission.text, result,
      };
      const terminal = {
        id: createId(), createdAt, recordType: 'terminal-participation' as const, ...nickname,
        contentId: screen.mission.id, contentText: screen.mission.text, mainCategory: 'mission' as const,
        terminalReason: result === 'success' ? 'mission-success' as const : 'mission-failure' as const,
        resultCopy, pointsEarned: screen.currentPoints - screen.startingPoints,
      };
      const snapshot = partyStateSchema.parse({
        ...durableState, scores: withNicknamePoints(durableState.scores, screen.nickname, 0),
        missionResults: [...durableState.missionResults, missionResult],
        participations: [...durableState.participations, terminal],
        completedParticipationCount: durableState.completedParticipationCount + 1,
      });
      await persist({ snapshot, nextScreen: terminalCelebration(participant(screen)!, resultCopy) });
    },
    async confirmPrizeDelivered(): Promise<void> {
      if (interactionBlocked() || screen.type !== 'prize') return;
      const createdAt = now();
      const nickname = normalizeAndKeyNickname(screen.nickname, durableState.scores);
      const resultCopy = 'Shot entregue! Você venceu grande nesta rodada.';
      const prizeResult = {
        id: createId(), createdAt, recordType: 'prize-result' as const, ...nickname,
        contentId: screen.prize.id, contentText: screen.prize.text, result: 'delivered' as const,
      };
      const terminal = {
        id: createId(), createdAt, recordType: 'terminal-participation' as const, ...nickname,
        contentId: screen.prize.id, contentText: screen.prize.text, mainCategory: 'prize' as const,
        terminalReason: 'prize-delivered' as const, resultCopy,
        pointsEarned: screen.currentPoints - screen.startingPoints,
      };
      const snapshot = partyStateSchema.parse({
        ...durableState, scores: withNicknamePoints(durableState.scores, screen.nickname, 0),
        prizeResults: [...durableState.prizeResults, prizeResult],
        participations: [...durableState.participations, terminal],
        completedParticipationCount: durableState.completedParticipationCount + 1,
      });
      await persist({ snapshot, nextScreen: terminalCelebration(participant(screen)!, resultCopy) });
    },
    markChallengeSuccess(): void {
      if (!interactionBlocked() && screen.type === 'challenge' && screen.phase === 'attempt') {
        setScreen({ ...screen, phase: 'successor' });
      }
    },
    async confirmChallengeFailure(): Promise<void> {
      if (interactionBlocked() || screen.type !== 'challenge') return;
      const result = completeChallenge({
        state: durableState, nickname: screen.nickname, result: 'failure', attemptRecordId: createId(),
        terminalRecordId: createId(), createdAt: now(), startingPoints: screen.startingPoints,
        currentPoints: screen.currentPoints,
      });
      await persist({ snapshot: result.state, nextScreen: terminalCelebration(participant(screen)!, result.outcome.resultCopy) });
    },
    async confirmChallengeSuccess(next: { id: string; text: string; source: 'suggested' | 'custom' }): Promise<void> {
      if (interactionBlocked() || screen.type !== 'challenge' || screen.phase !== 'successor') return;
      const result = completeChallenge({
        state: durableState, nickname: screen.nickname, result: 'success', nextChallenge: next,
        attemptRecordId: createId(), terminalRecordId: createId(), createdAt: now(),
        startingPoints: screen.startingPoints, currentPoints: screen.currentPoints,
      });
      await persist({ snapshot: result.state, nextScreen: terminalCelebration(participant(screen)!, result.outcome.resultCopy) });
    },
    async retrySave(): Promise<void> {
      if (pendingSave) {
        saveErrorRef.current = false;
        await persist(pendingSave);
      }
    },
    cancelSave(): void {
      if (busyRef.current) return;
      saveErrorRef.current = false;
      setPendingSave(null);
      setSaveError(null);
      setScreen({ type: 'invitation' });
    },
    nextParticipant(): void {
      if (!interactionBlocked() && screen.type === 'celebration') setScreen({ type: 'invitation' });
    },
  }), [createId, durableState, now, pendingSave, persist, random, screen, terminalCelebration]);

  return { screen, durableState, saveError, busy, pendingSnapshot: pendingSave?.snapshot ?? null, actions };
}
