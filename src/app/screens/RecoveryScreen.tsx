import { useState, type ChangeEvent } from 'react';
import { RESET_CONFIRMATION } from '../facilitator/BackupControls';

export function RecoveryScreen({ onRestore, onClear, error }: {
  onRestore: (serialized: string) => Promise<void>; onClear: () => Promise<void>; error?: string;
}) {
  const [fileText, setFileText] = useState('');
  const [readError, setReadError] = useState('');
  const [clearOpen, setClearOpen] = useState(false);
  const [clearText, setClearText] = useState('');
  async function choose(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    if (!file) {
      setFileText('');
      return;
    }
    try {
      const text = await new Promise<string>((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => typeof reader.result === 'string'
          ? resolve(reader.result)
          : reject(new Error('unexpected file result'));
        reader.onerror = () => reject(reader.error ?? new Error('file read failed'));
        reader.readAsText(file);
      });
      setFileText(text);
      setReadError('');
    } catch {
      setFileText('');
      setReadError('Não foi possível ler o arquivo. Escolha o backup novamente.');
    }
  }
  return <main className="flow-shell"><section className="flow-card"><h1>Recuperar dados</h1>
    <p>O snapshot local está corrompido. Restaure um backup válido ou faça uma limpeza explícita.</p>
    <p>Nenhum dado foi apagado automaticamente. O diagnóstico permanece visível até você escolher uma ação.</p>
    {(readError || error) && <p role="alert" className="inline-error">{readError || error}</p>}
    <label>Arquivo de backup<input type="file" accept="application/json" onChange={choose} /></label>
    <button className="action-button" disabled={!fileText} onClick={() => onRestore(fileText)}>Restaurar backup</button>
    {!clearOpen
      ? <button className="danger-button" onClick={() => setClearOpen(true)}>Preparar limpeza</button>
      : <div className="reset-confirmation"><label>Digite {RESET_CONFIRMATION}
        <input value={clearText} autoComplete="off" onChange={(event) => setClearText(event.target.value)} />
      </label><button className="danger-button" disabled={clearText !== RESET_CONFIRMATION}
        onClick={onClear}>Limpar e recomeçar</button>
      <button className="secondary-button" onClick={() => { setClearOpen(false); setClearText(''); }}>Cancelar limpeza</button></div>}
  </section></main>;
}
