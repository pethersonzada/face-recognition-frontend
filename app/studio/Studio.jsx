'use client';
import { useState } from 'react';
import styles from './studio.module.css';

export default function Studio({ transport }) {
  const [people, setPeople] = useState([]);
  const [history, setHistory] = useState([]);
  const [message, setMessage] = useState('');
  const [busy, setBusy] = useState(false);
  const [connected, setConnected] = useState(false);
  async function run(work) {
    setBusy(true);
    setMessage('');
    try { await work(); } catch (error) { setMessage(error.message || 'Falha na operação.'); }
    finally { setBusy(false); }
  }
  async function refresh() {
    const [p, h] = await Promise.all([transport('people.list'), transport('attendance.history')]);
    setPeople(p); setHistory(h); setConnected(true);
  }
  async function submit(event, action) {
    event.preventDefault();
    const form = event.currentTarget;
    const args = Object.fromEntries(new FormData(form));
    await run(async () => {
      const result = await transport(action, args);
      await refresh();
      form.reset();
      setMessage(action === 'attendance.manual' && !result.recorded ? 'Registro recente; aguarde o intervalo.' : 'Operação concluída.');
    });
  }
  return <main className={styles.studio}>
    <header><h1>Face Recognition Studio</h1><p>Central de presença supervisionada</p></header>
    <button disabled={busy} onClick={() => run(refresh)}>Conectar ao motor local / atualizar</button>
    <p role="status">{message || (connected ? 'Motor conectado.' : 'Motor local ainda não conectado.')}</p>
    <section><h2>Pessoas</h2>
      <form onSubmit={e => submit(e, 'people.add')}>
        <label>Matrícula<input name="code" required maxLength={64}/></label>
        <label>Nome<input name="name" required maxLength={120}/></label>
        <label>Função ou turma<input name="role" required maxLength={120}/></label>
        <button disabled={!connected || busy}>Cadastrar</button>
      </form>
      <ul>{people.map(p => <li key={p.id}>{p.name} ({p.code}) · {p.active ? 'Ativo' : 'Inativo'}
        <button disabled={busy} onClick={() => run(async () => { await transport('people.active', {id:p.id, active:!p.active}); await refresh(); })}>{p.active ? 'Desativar' : 'Ativar'}</button>
      </li>)}</ul>
    </section>
    <section><h2>Presença manual</h2><form onSubmit={e => submit(e, 'attendance.manual')}>
      <label>Matrícula<input name="code" required maxLength={64}/></label><button disabled={!connected || busy}>Registrar</button>
    </form></section>
    <section><h2>Histórico recente</h2><ul>{history.map(h => <li key={h.id}>{new Date(h.occurred_at * 1000).toLocaleString('pt-BR')} · {h.name} · {h.source === 'manual' ? 'Manual' : 'Biométrica'}</li>)}</ul></section>
    <p>Cadastro facial, câmera e exportação ainda estão disponíveis apenas na interface Python original.</p>
  </main>;
}
