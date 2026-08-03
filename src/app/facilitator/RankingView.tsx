import type { PartyCategory, PartyState } from '../../model/partyState';

const categoryLabels: Record<PartyCategory, string> = {
  quiz: 'Quiz',
  mission: 'Missão',
  prize: 'Prêmio',
};

export function RankingView({ state }: { state: PartyState }) {
  const orderedRecords = [
    state.participations,
    state.objectiveAnswers,
    state.bothVotes,
    state.missionResults,
    state.prizeResults,
    state.challenge.attempts,
  ].flatMap((records, collectionIndex) => records.map((record, recordIndex) => ({
    record,
    collectionIndex,
    recordIndex,
  }))).sort((left, right) => left.record.createdAt.localeCompare(right.record.createdAt)
    || left.collectionIndex - right.collectionIndex
    || left.recordIndex - right.recordIndex);
  const firstAppearance = new Map<string, number>();
  for (const { record } of orderedRecords) {
    if (!firstAppearance.has(record.normalizedNickname)) {
      firstAppearance.set(record.normalizedNickname, firstAppearance.size);
    }
  }
  const ranking = Object.entries(state.scores)
    .map(([normalizedNickname, score]) => ({
      ...score,
      normalizedNickname,
      firstAppearance: firstAppearance.get(normalizedNickname),
    }))
    .sort((left, right) => right.points - left.points
      || (left.firstAppearance ?? Number.MAX_SAFE_INTEGER) - (right.firstAppearance ?? Number.MAX_SAFE_INTEGER)
      || left.normalizedNickname.localeCompare(right.normalizedNickname, 'pt-BR'));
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
