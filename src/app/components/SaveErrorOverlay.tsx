export function SaveErrorOverlay({ onRetry, onCancel, busy }: {
  onRetry: () => void; onCancel: () => void; busy: boolean;
}) {
  return <div className="save-overlay" role="alertdialog" aria-modal="true" aria-labelledby="save-error-title">
    <section className="save-dialog" role="alert"><h2 id="save-error-title">Não consegui salvar</h2>
      <p>A tela foi mantida. Tente gravar exatamente a mesma ação novamente.</p>
      <button className="action-button" disabled={busy} onClick={onRetry}>Tentar novamente</button>
      <button className="secondary-button" disabled={busy} onClick={onCancel}>Voltar ao início</button></section>
  </div>;
}
