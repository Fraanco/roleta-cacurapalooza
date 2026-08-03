import { useState, type ChangeEvent } from 'react';

import { eventContent } from '../../content/eventContent';
import { createDefaultPartyState, type PartyState } from '../../model/partyState';
import { downloadBackupFile, markBackupConfirmed, parseBackup } from '../../storage/backup';

export const RESET_CONFIRMATION = 'ZERAR CACURAPALOOZA';

type BackupRepository = {
  save(next: PartyState): Promise<void>;
  replace(next: PartyState): Promise<void>;
};

type BackupControlsProps = {
  state: PartyState;
  repository: BackupRepository;
  onStateChange: (state: PartyState) => void;
  now?: () => string;
  download?: (state: PartyState, exportedAt?: string) => void;
};

function readFileText(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => typeof reader.result === 'string'
      ? resolve(reader.result)
      : reject(new Error('unexpected file result'));
    reader.onerror = () => reject(reader.error ?? new Error('file read failed'));
    reader.readAsText(file);
  });
}

export function BackupControls({ state, repository, onStateChange,
  now = () => new Date().toISOString(), download = downloadBackupFile }: BackupControlsProps) {
  const [awaitingDownloadConfirmation, setAwaitingDownloadConfirmation] = useState(false);
  const [restoreText, setRestoreText] = useState('');
  const [resetOpen, setResetOpen] = useState(false);
  const [resetText, setResetText] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  function startDownload() {
    setError('');
    try {
      download(state, now());
      setAwaitingDownloadConfirmation(true);
    } catch {
      setAwaitingDownloadConfirmation(false);
      setError('Não foi possível iniciar o download. Tente novamente.');
    }
  }

  async function confirmBackup() {
    setBusy(true);
    setError('');
    const next = markBackupConfirmed(state, now());
    try {
      await repository.save(next);
      onStateChange(next);
      setAwaitingDownloadConfirmation(false);
    } catch {
      setError('Não consegui confirmar o backup. O status anterior foi mantido.');
    } finally {
      setBusy(false);
    }
  }

  async function chooseRestore(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    if (!file) {
      setRestoreText('');
      return;
    }
    try {
      setRestoreText(await readFileText(file));
      setError('');
    } catch {
      setRestoreText('');
      setError('Não foi possível ler o arquivo. Escolha o backup novamente.');
    }
  }

  async function restore() {
    let restored: PartyState;
    try {
      restored = parseBackup(restoreText).state;
    } catch {
      setError('Backup inválido ou incompatível. Os dados atuais foram mantidos.');
      return;
    }
    if (!globalThis.confirm('Substituir todos os dados atuais por este backup?')) return;
    setBusy(true);
    setError('');
    try {
      await repository.replace(restored);
      onStateChange(restored);
      setRestoreText('');
    } catch {
      setError('Não foi possível substituir os dados. O estado atual foi mantido.');
    } finally {
      setBusy(false);
    }
  }

  async function reset() {
    if (resetText !== RESET_CONFIRMATION) return;
    const fresh = createDefaultPartyState(eventContent.initialChallenge);
    setBusy(true);
    setError('');
    try {
      await repository.replace(fresh);
      onStateChange(fresh);
      setResetOpen(false);
      setResetText('');
    } catch {
      setError('Não foi possível zerar a festa. Os dados atuais foram mantidos.');
    } finally {
      setBusy(false);
    }
  }

  return <section className="backup-controls" aria-labelledby="backup-title">
    <h3 id="backup-title">Backup e recuperação</h3>
    {error && <p role="alert" className="inline-error">{error}</p>}

    <button type="button" className="action-button" disabled={busy} onClick={startDownload}>Baixar backup</button>
    {awaitingDownloadConfirmation && <div className="backup-confirmation">
      <p>O arquivo foi salvo?</p>
      <div className="button-row">
        <button type="button" className="action-button" disabled={busy}
          onClick={() => void confirmBackup()}>Sim, foi salvo</button>
        <button type="button" className="secondary-button" disabled={busy}
          onClick={() => { setAwaitingDownloadConfirmation(false); setError(''); }}>Ainda não</button>
      </div>
      {error.includes('confirmar o backup') && <button type="button" className="secondary-button"
        disabled={busy} onClick={() => void confirmBackup()}>Tentar confirmar novamente</button>}
    </div>}

    <label>Arquivo para restaurar
      <input type="file" accept="application/json,.json" onChange={(event) => void chooseRestore(event)} />
    </label>
    <button type="button" className="secondary-button" disabled={busy || !restoreText}
      onClick={() => void restore()}>Restaurar backup</button>

    {!resetOpen
      ? <button type="button" className="danger-button" onClick={() => setResetOpen(true)}>Zerar festa</button>
      : <div className="reset-confirmation">
        <label>Digite {RESET_CONFIRMATION}
          <input value={resetText} autoComplete="off" onChange={(event) => setResetText(event.target.value)} />
        </label>
        <button type="button" className="danger-button" disabled={busy || resetText !== RESET_CONFIRMATION}
          onClick={() => void reset()}>Confirmar reset</button>
        <button type="button" className="secondary-button" disabled={busy}
          onClick={() => { setResetOpen(false); setResetText(''); }}>Cancelar reset</button>
      </div>}
  </section>;
}
