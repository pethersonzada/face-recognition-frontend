'use strict';
const form = document.querySelector('#contact');
const status = document.querySelector('#status');
const fields = document.querySelector('#fields');
const enabled = window.FACE_RECOGNITION_CONTACT_ENABLED === true && Boolean(window.FACE_RECOGNITION_API);
fields.disabled = !enabled;
if (enabled) status.textContent = '';
form.addEventListener('submit', async (event) => {
  event.preventDefault();
  if (!enabled) return;
  const button = form.querySelector('button');
  const values = Object.fromEntries(new FormData(form));
  values.consent = form.elements.consent.checked;
  button.disabled = true;
  status.textContent = 'Enviando solicitação…';
  try {
    const api = new URL(window.FACE_RECOGNITION_API);
    if (location.protocol === 'https:' && api.protocol !== 'https:') throw new Error('API não configurada');
    const response = await fetch(new URL('/v1/demo-requests', api), {method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(values),signal:AbortSignal.timeout(60000)});
    if (!response.ok) throw new Error('Falha no envio');
    form.reset();
    status.textContent = 'Solicitação recebida. Obrigado pelo interesse.';
  } catch { status.textContent = 'Não foi possível enviar agora. Tente novamente mais tarde.'; }
  finally { button.disabled = false; }
});
