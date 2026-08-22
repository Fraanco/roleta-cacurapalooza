import { useState } from 'react';

import type { PartyFlowScreen } from '../usePartyFlow';

const ANSWER_FEEDBACK_DELAY_MS = 900;

export function ObjectiveQuizScreen({ screen, onAnswer, onDesist, busy }: {
  screen: Extract<PartyFlowScreen, { type: 'objective-quiz' }>;
  onAnswer: (id: string) => void; onDesist: () => void; busy: boolean;
}) {
  const [selectedAnswer, setSelectedAnswer] = useState<{ questionId: string; optionId: string } | null>(null);
  const [answering, setAnswering] = useState(false);
  const selectedOptionId = selectedAnswer?.questionId === screen.question.id ? selectedAnswer.optionId : null;

  return <main className="flow-shell"><section className="flow-card quiz-flow-card">
    <p className="eyebrow">Quiz {screen.subject === 'franco' ? 'Franco' : 'Lustri'}</p>
    <h2>{screen.question.prompt}</h2><div className="choice-grid">{screen.question.options.map((option) =>
      <button data-testid="answer-card"
        data-feedback={selectedOptionId === option.id ? (option.id === screen.question.correctOptionId ? 'correct' : 'wrong') : undefined}
        className="choice-card" disabled={busy || answering} key={option.id} onClick={async () => {
          setSelectedAnswer({ questionId: screen.question.id, optionId: option.id });
          setAnswering(true);
          await new Promise((resolve) => globalThis.setTimeout(resolve, ANSWER_FEEDBACK_DELAY_MS));
          setAnswering(false);
          await onAnswer(option.id);
        }}>{option.text}</button>)}</div>
    <button className="secondary-button" disabled={busy || answering} onClick={onDesist}>Desistir</button>
  </section></main>;
}
