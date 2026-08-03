import type { PartyCategory, PartyState } from '../../model/partyState';

const categoryLabels: Record<PartyCategory, string> = {
  quiz: 'Quiz',
  mission: 'Missão',
  prize: 'Prêmio',
};

export function RankingView({ state }: { state: PartyState }) {
  const ranking = Object.values(state.scores)
    .map((score, firstAppearance) => ({ ...score, firstAppearance }))
    .sort((left, right) => right.points - left.points || left.firstAppearance - right.firstAppearance);
  const totals = state.participations.reduce<Record<PartyCategory, number>>(
    (result, participation) => ({
      ...result,
      [participation.mainCategory]: result[participation.mainCategory] + 1,
    }),
    { quiz: 0, mission: 0, prize: 0 },
  );

  return <section className="facilitator-results" aria-labelledby="ranking-title">
    <div>
      <h3 id="ranking-title">Ranking</h3>
      {ranking.length === 0
        ? <p>Ninguém pontuou ainda.</p>
        : <ol className="ranking-list">{ranking.map((score) => <li key={score.displayNickname}>
          <span data-testid="ranking-name">{score.displayNickname}</span>
          <strong>{score.points} pts</strong>
        </li>)}</ol>}
    </div>
    <div>
      <h3>Resumo por categoria</h3>
      <ul className="category-totals">{(Object.keys(categoryLabels) as PartyCategory[]).map((category) =>
        <li key={category}>{categoryLabels[category]}: {totals[category]}</li>)}</ul>
    </div>
  </section>;
}
