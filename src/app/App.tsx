export function App() {
  return (
    <main className="invitation-shell">
      <div className="promo-ribbon" aria-hidden="true">
        HOJE • UMA NOITE • UMA ROLETA
      </div>

      <section className="invitation-card" aria-labelledby="invitation-title">
        <span className="sticker sticker--left" aria-hidden="true">
          ★
        </span>
        <span className="sticker sticker--right" aria-hidden="true">
          ✦
        </span>

        <img
          className="event-logo"
          src={`${import.meta.env.BASE_URL}cacurapalooza-logo-runtime.png`}
          alt="Cacurapalooza"
          width="1200"
          height="900"
          decoding="async"
        />

        <p className="eyebrow">A festa começa na roleta</p>
        <h1 id="invitation-title">VEM GIRAR</h1>
        <p className="invitation-copy">
          Coragem, sorte e histórias pra contar. A próxima rodada pode ser sua.
        </p>

        <button className="start-button" type="button">
          Começar
          <span aria-hidden="true"> →</span>
        </button>
      </section>
    </main>
  );
}
