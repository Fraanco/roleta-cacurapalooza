import { useState, type FormEvent } from 'react';

import { nicknameSchema } from '../../model/records';

export function NicknameScreen({ onSubmit }: { onSubmit: (nickname: string) => void }) {
  const [nickname, setNickname] = useState('');
  const [error, setError] = useState('');
  function submit(event: FormEvent) {
    event.preventDefault();
    const parsed = nicknameSchema.safeParse(nickname);
    if (!parsed.success) {
      setError('Digite um apelido de 1 a 24 caracteres.');
      return;
    }
    onSubmit(parsed.data);
  }
  return <main className="flow-shell"><section className="flow-card"><p className="eyebrow">Quem vai girar?</p>
    <h2>Seu apelido</h2><form onSubmit={submit} className="flow-form">
      <label htmlFor="nickname">Apelido</label><input id="nickname" value={nickname} maxLength={40}
        onChange={(event) => setNickname(event.target.value)} autoComplete="off" autoFocus />
      {error && <p role="alert" className="inline-error">{error}</p>}
      <button className="action-button" type="submit">Continuar</button>
    </form></section></main>;
}
