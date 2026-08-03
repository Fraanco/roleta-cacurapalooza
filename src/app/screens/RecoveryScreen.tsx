import { useState, type ChangeEvent } from 'react';

export function RecoveryScreen({ onRestore, onClear, error }: {
  onRestore: (serialized: string) => Promise<void>; onClear: () => Promise<void>; error?: string;
}) {
  const [fileText, setFileText] = useState('');
  async function choose(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    setFileText(file ? await file.text() : '');
  }
  return <main className="flow-shell"><section className="flow-card"><h1>Recuperar dados</h1>
    <p>O snapshot local está corrompido. Restaure um backup válido ou limpe os dados para recomeçar.</p>
    {error && <p role="alert" className="inline-error">{error}</p>}
    <label>Arquivo de backup<input type="file" accept="application/json" onChange={choose} /></label>
    <button className="action-button" disabled={!fileText} onClick={() => onRestore(fileText)}>Restaurar backup</button>
    <button className="danger-button" onClick={onClear}>Limpar e recomeçar</button></section></main>;
}
