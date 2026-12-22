'use client';
import { useEffect, useRef, useState } from 'react';
import styles from './studio.module.css';
import BrandMark from '../BrandMark';

export default function Studio({ transport }) {
  const [people, setPeople] = useState([]);
  const [cooldown, setCooldown] = useState(60);
  const [search, setSearch] = useState('');
  const [history, setHistory] = useState([]);
  const [message, setMessage] = useState('');
  const [busy, setBusy] = useState(false);
  const [connected, setConnected] = useState(false);
  const [cameraActive, setCameraActive] = useState(false);
  const [cameraSamples, setCameraSamples] = useState([]);
  const [cameraPersonId, setCameraPersonId] = useState('');
  const videoRef = useRef(null);
  const streamRef = useRef(null);
  const cameraRequestRef = useRef(0);
  function stopCamera() {
    cameraRequestRef.current += 1;
    streamRef.current?.getTracks().forEach(track => track.stop());
    streamRef.current = null;
    if (videoRef.current) videoRef.current.srcObject = null;
    setCameraActive(false);
    setCameraSamples([]);
  }
  useEffect(() => () => {
    cameraRequestRef.current += 1;
    streamRef.current?.getTracks().forEach(track => track.stop());
  }, []);
  async function startCamera() {
    if (!navigator.mediaDevices?.getUserMedia) {
      setMessage('A câmera não está disponível neste ambiente.');
      return;
    }
    stopCamera();
    const requestId = cameraRequestRef.current;
    try {
      const stream = await navigator.mediaDevices.getUserMedia({video:{facingMode:'user'},audio:false});
      if (requestId !== cameraRequestRef.current) { stream.getTracks().forEach(track=>track.stop()); return; }
      if (!videoRef.current) { stream.getTracks().forEach(track=>track.stop()); throw new Error('Visualização indisponível.'); }
      streamRef.current = stream;
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        await videoRef.current.play();
      }
      setCameraActive(true);
      setMessage('Câmera ativada. O reconhecimento só ocorre ao solicitar uma captura.');
    } catch (error) {
      if (requestId !== cameraRequestRef.current) return;
      stopCamera();
      setMessage('Não foi possível acessar a câmera: '+(error.message || 'permissão negada.'));
    }
  }
  function captureCameraImage() {
    const video = videoRef.current;
    if (!video || !streamRef.current || !video.videoWidth || !video.videoHeight) throw new Error('Aguarde a câmera iniciar.');
    const canvas = document.createElement('canvas');
    const scale = Math.min(1, 1280 / Math.max(video.videoWidth, video.videoHeight));
    canvas.width = Math.round(video.videoWidth * scale);
    canvas.height = Math.round(video.videoHeight * scale);
    const ctx = canvas.getContext('2d');
    if (!ctx) throw new Error('Captura indisponível.');
    ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
    const image = canvas.toDataURL('image/jpeg', 0.85).split(',')[1];
    if (image.length > 16 * 1024 * 1024) throw new Error('Captura acima do limite de 12 MB.');
    return image;
  }
  async function recognizeCameraFrame() {
    if (!window.confirm('A pessoa está presente e ciente do reconhecimento?')) return;
    const image = captureCameraImage();
    const result = await transport('biometrics.recognize', {image});
    await refresh();
    setMessage(!result.recognized ? 'Rosto não reconhecido.' : result.recorded ? 'Presença registrada: '+result.name : 'Pessoa reconhecida, dentro do intervalo de registros: '+result.name);
  }
  async function run(work) {
    setBusy(true);
    setMessage('');
    try { await work(); } catch (error) { setMessage(error.message || 'Falha na operação.'); }
    finally { setBusy(false); }
  }
  async function refresh() {
    const notice = await transport('privacy.notice');
    if (!notice.accepted) {
      if (!window.confirm(notice.text)) throw new Error('Aceite do aviso de privacidade necessário.');
      await transport('privacy.accept', {confirmed:true, version:notice.version});
    }
    const [p, h, settings] = await Promise.all([transport('people.list'), transport('attendance.history'), transport('settings.get')]);
    setCooldown(settings.cooldown);
    setPeople(p); setHistory(h); setConnected(true);
  }
  async function submit(event, action) {
    event.preventDefault();
    const form = event.currentTarget;
    const args = Object.fromEntries(new FormData(form));
    await run(async () => {
      if (action === 'attendance.manual') {
        const person = await transport('attendance.lookup', {code:args.code});
        if (!window.confirm('Confirmar presença de ' + person.name + ' (' + person.code + ')?')) return;
        args.person_id = person.id;
        args.confirmed = true;
      }
      const result = await transport(action, args);
      await refresh();
      form.reset();
      setMessage(action === 'attendance.manual' && !result.recorded ? 'Registro recente; aguarde o intervalo.' : 'Operação concluída.');
    });
  }
  async function downloadReport(event) {
    event.preventDefault();
    const fields = Object.fromEntries(new FormData(event.currentTarget));
    await run(async () => {
      const args = {format: fields.format};
      if (fields.person_id) args.person_id = Number(fields.person_id);
      if (fields.start) args.start = new Date(fields.start + 'T00:00:00').getTime() / 1000;
      if (fields.end) {
        const end = new Date(fields.end + 'T00:00:00');
        end.setDate(end.getDate() + 1);
        args.end = end.getTime() / 1000;
      }
      if (args.start !== undefined && args.end !== undefined && args.start >= args.end) throw new Error('Período inválido.');
      const result = await transport('reports.export', args);
      const bytes = Uint8Array.from(atob(result.base64), c => c.charCodeAt(0));
      const url = URL.createObjectURL(new Blob([bytes], {type: fields.format === 'csv' ? 'text/csv' : 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'}));
      const link = document.createElement('a');
      link.href = url; link.download = result.filename;
      document.body.append(link); link.click(); link.remove();
      setTimeout(() => URL.revokeObjectURL(url), 1000);
      setMessage('Relatório gerado.');
    });
  }
  return <main className={styles.studio}>
    <header className={styles.brandHeader}><BrandMark size={64}/><div><h1>Face Recognition Studio</h1><p>Central de presença supervisionada</p></div></header>
    <button disabled={busy} onClick={() => run(refresh)}>Conectar ao motor local / atualizar</button>
    <p role="status">{message || (connected ? 'Motor conectado.' : 'Motor local ainda não conectado.')}</p>
    <section><h2>Pessoas</h2>
      <form onSubmit={e => submit(e, 'people.add')}>
        <label>Matrícula<input name="code" required maxLength={64}/></label>
        <label>Nome<input name="name" required maxLength={120}/></label>
        <label>Função ou turma<input name="role" required maxLength={120}/></label>
        <button disabled={!connected || busy}>Cadastrar</button>
      </form>
      <label>Buscar pessoa<input value={search} onChange={e => setSearch(e.target.value)}/></label>
      <ul>{people.filter(p => [p.name,p.code,p.role].some(v => v.toLocaleLowerCase('pt-BR').includes(search.toLocaleLowerCase('pt-BR')))).map(p => <li key={p.id}>{p.name} ({p.code}) · {p.active ? 'Ativo' : 'Inativo'}
        <button disabled={busy} onClick={() => run(async () => { await transport('people.active', {id:p.id, active:!p.active}); await refresh(); })}>{p.active ? 'Desativar' : 'Ativar'}</button>
        <span> · {p.sample_count} amostras faciais</span>
        <button disabled={busy || !p.sample_count} onClick={() => { if (window.confirm('Revogar autorização e excluir amostras faciais?')) run(async () => { await transport('people.revoke', {id:p.id}); await refresh(); }); }}>Revogar biometria</button>
        <button disabled={busy} onClick={() => { if (window.confirm('Excluir pessoa, amostras e todo o histórico de presença? Esta ação é irreversível.')) run(async () => { await transport('people.delete', {id:p.id, confirmed:true}); await refresh(); }); }}>Excluir</button>
      </li>)}</ul>
    </section>
    <section><h2>Cadastro facial por imagens</h2>
      <p>Uso local supervisionado. Cada pessoa deve autorizar o próprio cadastro. As fotos são processadas em memória e não são armazenadas.</p>
      <form onSubmit={e => { e.preventDefault(); const form=e.currentTarget; run(async () => {
        const person_id=Number(form.elements.person_id.value);
        const files=Array.from(form.elements.images.files);
        if (files.length<3 || files.length>8 || files.some(f=>f.size>12*1024*1024 || !['image/jpeg','image/png'].includes(f.type))) throw new Error('Selecione de 3 a 8 arquivos JPEG/PNG de até 12 MB.');
        if (files.reduce((total,file)=>total+file.size,0)>18*1024*1024) throw new Error('O conjunto de imagens deve ter até 18 MB.');
        if (!form.elements.consent.checked || !window.confirm('A pessoa autorizou individualmente o cadastro facial?')) return;
        const images=await Promise.all(files.map(f=>new Promise((resolve,reject)=>{ const reader=new FileReader(); reader.onerror=()=>reject(new Error('Falha ao ler imagem.')); reader.onload=()=>resolve(String(reader.result).split(',')[1]); reader.readAsDataURL(f); })));
        const result=await transport('biometrics.enroll',{person_id,images,consent:true});
        form.reset(); await refresh(); setMessage(result.samples+' amostras faciais cadastradas.');
      }); }}>
        <label>Pessoa<select name="person_id" required>{people.filter(p=>p.active).map(p=><option key={p.id} value={p.id}>{p.name} ({p.code})</option>)}</select></label>
        <label>Fotos JPEG/PNG (3 a 8)<input name="images" type="file" accept="image/jpeg,image/png" multiple required/></label>
        <label><input type="checkbox" name="consent" required/> Confirmo autorização individual da pessoa</label>
        <button disabled={!connected || busy || !people.some(p=>p.active)}>Cadastrar amostras</button>
      </form>
    </section>
    <section><h2>Reconhecimento supervisionado por imagem</h2>
      <p>Use apenas com a pessoa presente e ciente do teste. Uma correspondência válida registra presença, respeitando o intervalo configurado.</p>
      <form onSubmit={e => {e.preventDefault(); const form=e.currentTarget; run(async()=>{
        const file=form.elements.image.files[0];
        if (!file || file.size>12*1024*1024 || !['image/jpeg','image/png'].includes(file.type)) throw new Error('Selecione JPEG/PNG de até 12 MB.');
        if (!window.confirm('A pessoa está presente e ciente do reconhecimento?')) return;
        const image=await new Promise((resolve,reject)=>{const reader=new FileReader();reader.onerror=()=>reject(new Error('Falha ao ler imagem.'));reader.onload=()=>resolve(String(reader.result).split(',')[1]);reader.readAsDataURL(file);});
        const result=await transport('biometrics.recognize',{image});
        await refresh();
        setMessage(!result.recognized?'Rosto não reconhecido.':result.recorded?'Presença registrada: '+result.name:'Pessoa reconhecida, mas dentro do intervalo de registros: '+result.name);
        form.reset();
      });}}>
        <label>Imagem JPEG/PNG<input name="image" type="file" accept="image/jpeg,image/png" required/></label>
        <button disabled={!connected || busy}>Reconhecer e registrar</button>
      </form>
    </section>
    <section><h2>Câmera supervisionada</h2>
      <p>Ative a câmera somente durante a sessão. Cada captura exige confirmação e é processada localmente. Nenhuma captura automática é realizada.</p>
      <video ref={videoRef} muted playsInline autoPlay style={{width:'100%',maxWidth:480,background:'#111',borderRadius:8}}/>
      <div>
        <button type="button" disabled={!connected || busy || cameraActive} onClick={startCamera}>Ativar câmera</button>
        <button type="button" disabled={!cameraActive || busy} onClick={() => run(recognizeCameraFrame)}>Capturar e reconhecer</button>
        <button type="button" disabled={!cameraActive} onClick={stopCamera}>Desligar câmera</button>
      </div>
      <h3>Cadastro facial pela câmera</h3>
      <p>Capture entre 3 e 8 imagens da pessoa voluntária, variando ligeiramente a posição. As capturas permanecem apenas na memória até o envio local.</p>
      <label>Pessoa<select value={cameraPersonId} onChange={e=>{setCameraPersonId(e.target.value);setCameraSamples([]);}}>
        <option value="">Selecione uma pessoa</option>
        {people.filter(p=>p.active).map(p=><option key={p.id} value={p.id}>{p.name} ({p.code})</option>)}
      </select></label>
      <p>{cameraSamples.length} de 8 capturas</p>
      <button type="button" disabled={!cameraActive || busy || !cameraPersonId || cameraSamples.length>=8} onClick={()=>run(async()=>{const image=captureCameraImage();setCameraSamples(samples=>[...samples,image]);setMessage('Captura adicionada.');})}>Adicionar captura</button>
      <button type="button" disabled={!cameraSamples.length || busy} onClick={()=>setCameraSamples([])}>Descartar capturas</button>
      <button type="button" disabled={!connected || busy || !cameraPersonId || cameraSamples.length<3} onClick={()=>run(async()=>{
        if (!people.some(p=>p.active && String(p.id)===cameraPersonId)) throw new Error('Selecione uma pessoa ativa.');
        if (cameraSamples.reduce((total,image)=>total+image.length,0)>24*1024*1024) throw new Error('Capturas acima do limite total de 18 MB.');
        if (!window.confirm('A pessoa autorizou individualmente o cadastro biométrico destas capturas?')) return;
        const result=await transport('biometrics.enroll',{person_id:Number(cameraPersonId),images:cameraSamples,consent:true});
        setCameraSamples([]);await refresh();setMessage(result.samples+' amostras faciais cadastradas.');
      })}>Salvar cadastro facial</button>
    </section>
    <section><h2>Intervalo entre registros</h2>
      <form onSubmit={e => { e.preventDefault(); run(async () => { await transport('settings.cooldown', {value:Number(cooldown)}); await refresh(); setMessage('Intervalo salvo.'); }); }}>
        <label>Segundos<input type="number" min="1" max="86400" step="1" required value={cooldown} onChange={e => setCooldown(e.target.value)}/></label>
        <button disabled={!connected || busy}>Salvar intervalo</button>
      </form></section>
    <section><h2>Presença manual</h2><form onSubmit={e => submit(e, 'attendance.manual')}>
      <label>Matrícula<input name="code" required maxLength={64}/></label><button disabled={!connected || busy}>Registrar</button>
    </form></section>
    <section><h2>Histórico recente</h2><ul>{history.map(h => <li key={h.id}>{new Date(h.occurred_at * 1000).toLocaleString('pt-BR')} · {h.name} · {h.source === 'manual' ? 'Manual' : 'Biométrica'}</li>)}</ul></section>
    <section><h2>Exportar relatório</h2><form onSubmit={downloadReport}>
      <label>Data inicial<input type="date" name="start"/></label>
      <label>Data final<input type="date" name="end"/></label>
      <label>Pessoa<select name="person_id"><option value="">Todas</option>{people.map(p => <option key={p.id} value={p.id}>{p.name} ({p.code})</option>)}</select></label>
      <label>Formato<select name="format"><option value="csv">CSV</option><option value="xlsx">Excel</option></select></label>
      <button disabled={!connected || busy}>Exportar</button>
    </form></section>

  </main>;
}
