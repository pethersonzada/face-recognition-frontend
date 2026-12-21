export async function localTransport(action, args = {}) {
  const invoke = globalThis.__TAURI__?.core?.invoke;
  if (typeof invoke !== 'function') throw new Error('Motor local indisponível. Abra a versão desktop compatível.');
  const response = await invoke('studio_command', { request: { action, args } });
  if (!response?.ok) throw new Error(response?.error || 'Falha no motor local.');
  return response.result;
}
