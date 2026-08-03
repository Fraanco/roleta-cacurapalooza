import { useEffect, useRef, type KeyboardEvent } from 'react';

export function SaveErrorOverlay({ onRetry, onCancel, busy }: {
  onRetry: () => void; onCancel: () => void; busy: boolean;
}) {
  const dialogRef = useRef<HTMLElement>(null);
  const retryRef = useRef<HTMLButtonElement>(null);

  useEffect(() => retryRef.current?.focus(), []);

  function keepFocusInside(event: KeyboardEvent<HTMLElement>) {
    if (event.key !== 'Tab') return;
    const buttons = [...(dialogRef.current?.querySelectorAll<HTMLButtonElement>('button:not(:disabled)') ?? [])];
    if (buttons.length === 0) return;
    if (event.shiftKey && document.activeElement === buttons[0]) {
      event.preventDefault();
      buttons.at(-1)?.focus();
    } else if (!event.shiftKey && document.activeElement === buttons.at(-1)) {
      event.preventDefault();
      buttons[0].focus();
    }
  }

  return <div className="save-overlay" role="alertdialog" aria-modal="true"
    aria-labelledby="save-error-title" aria-describedby="save-error-description">
    <section className="save-dialog" role="alert" ref={dialogRef} onKeyDown={keepFocusInside}>
      <h2 id="save-error-title">Não consegui salvar</h2>
      <p id="save-error-description">A tela foi mantida. Tente gravar exatamente a mesma ação novamente.</p>
      <button ref={retryRef} className="action-button" disabled={busy} onClick={onRetry}>Tentar novamente</button>
      <button className="secondary-button" disabled={busy} onClick={onCancel}>Voltar ao início</button></section>
  </div>;
}
