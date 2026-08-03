export function InvitationScreen({ onStart, onFacilitator }: {
  onStart: () => void;
  onFacilitator?: () => void;
}) {
  return (
    <main className="invitation-shell">
      <div className="promo-ribbon" aria-hidden="true">HOJE • UMA NOITE • UMA ROLETA</div>
      <section className="invitation-card" aria-labelledby="invitation-title">
        <span className="sticker sticker--left" aria-hidden="true">★</span>
        <span className="sticker sticker--right" aria-hidden="true">✦</span>
        <p className="eyebrow">A festa começa na roleta</p>
        <h1 id="invitation-title">VEM GIRAR</h1>
        <p className="invitation-copy">Coragem, sorte e histórias pra contar. A próxima rodada pode ser sua.</p>
        <button className="start-button" type="button" onClick={onStart}>Começar <span aria-hidden="true">→</span></button>
        {onFacilitator && <button className="facilitator-entry" type="button" onClick={onFacilitator}
          aria-label="Abrir painel do facilitador">Facilitador</button>}
      </section>
    </main>
  );
}
