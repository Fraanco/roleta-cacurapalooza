import type { PartyFlowScreen } from '../usePartyFlow';

export function CategoryChoiceScreen({ screen, onSelect }: {
  screen: Extract<PartyFlowScreen, { type: 'category-choice' }>;
  onSelect: (id: string) => void;
}) {
  const title = screen.category === 'quiz' ? 'Quem você conhece?' : screen.category === 'mission' ? 'Escolha uma missão' : 'Escolha seu prêmio';
  return <main className="flow-shell"><section className="flow-card"><h2>{title}</h2><div className="choice-grid">
    {screen.choices.map((choice) => <button data-testid="category-card" className="choice-card" key={choice.id}
      onClick={() => onSelect(choice.id)}>{choice.label}</button>)}</div></section></main>;
}
