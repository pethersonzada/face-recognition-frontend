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
  values.international_consent = form.elements.international_consent.checked;
  values.privacy_version = "2026-11-v2";
  button.disabled = true;
  status.textContent = 'Enviando solicitação…';
  try {
    const api = new URL(window.FACE_RECOGNITION_API);
    if (location.protocol === 'https:' && api.protocol !== 'https:') throw new Error('API não configurada');
    const response = await fetch(new URL('/v1/demo-requests', api), {method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(values),signal:AbortSignal.timeout(60000)});
    if (!response.ok) throw new Error(response.status === 429 ? 'Limite temporário de solicitações. Tente novamente mais tarde.' : 'Não foi possível enviar agora. Tente novamente mais tarde.');
    form.reset();
    status.textContent = 'Solicitação recebida. Obrigado pelo interesse.';
  } catch (error) { status.textContent = error.message.startsWith('Limite temporário') ? error.message : 'Não foi possível enviar agora. Tente novamente mais tarde.'; }
  finally { button.disabled = false; }
});
