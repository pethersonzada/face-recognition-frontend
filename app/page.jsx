import Image from 'next/image';

export default function Home() {
  return (<>

  <header className="nav wrap">
    <a className="brand" href="#inicio"><Image className="brand-mark" src="/brand.svg" width={42} height={42} alt="" priority /> Face Recognition</a>
    <nav aria-label="Principal">
      <a href="#produto">Produto</a><a href="#privacidade">Privacidade</a><a className="button small" href="#demo">Demonstração</a>
    </nav>
  </header>
  <main id="inicio">
    <section className="hero wrap">
      <div>
        <p className="eyebrow"><span className="dot"></span> TECNOLOGIA DE PRESENÇA LOCAL</p>
        <h1>Presença com <em>clareza.</em><br />Gestão com controle.</h1>
        <p className="lead">Organize cadastros, registros e relatórios em uma única aplicação desktop. Processamento facial local, alternativa manual e operação supervisionada.</p>
        <div className="actions"><a className="button" href="#demo">Conhecer a solução ↗</a><a className="secondary" href="#produto">Explorar recursos</a></div>
        <p className="note">MVP em validação · Sem promessa de precisão biométrica</p>
      </div>
      <div className="mock">
        <div className="mocktop"><span>● ● ●</span><span>FACE RECOGNITION / STUDIO</span></div>
        <div className="mockbody">
          <div className="side"><b>Visão geral</b><span>Operação</span><span>Pessoas</span><span>Relatórios</span></div>
          <div className="panel"><p className="eyebrow">AMBIENTE ILUSTRATIVO</p><h3>Central de presença</h3>
            <div className="camera"><svg viewBox="0 0 180 130" aria-hidden="true"><path d="M20 38V14h24M136 14h24v24M160 92v24h-24M44 116H20V92" fill="none" stroke="#68e1c3" strokeWidth="3"/><circle cx="90" cy="49" r="23" fill="none" stroke="#7d9db5" strokeWidth="2"/><path d="M48 108c3-27 19-40 42-40s39 13 42 40" fill="none" stroke="#7d9db5" strokeWidth="2"/></svg><span>Processamento no dispositivo</span></div>
            <div className="mockstats"><div><small>Operação</small><b>Supervisionada</b></div><div><small>Dados</small><b>Locais</b></div></div>
          </div>
        </div>
      </div>
    </section>
    <section id="produto" className="wrap section">
      <p className="eyebrow">01 / PRODUTO</p><h2>O essencial para organizar presença.</h2>
      <div className="features">
        <article><span className="num">01</span><h3>Cadastro organizado</h3><p>Nome, matrícula, função e cadastro facial opcional em uma interface administrativa.</p></article>
        <article><span className="num">02</span><h3>Registro de presença</h3><p>Modo supervisionado, intervalo entre registros e alternativa manual por matrícula.</p></article>
        <article><span className="num">03</span><h3>Relatórios claros</h3><p>Consulte registros por pessoa ou período e exporte arquivos CSV e Excel.</p></article>
      </div>
    </section>
    <section id="privacidade" className="wrap section privacy">
      <div><p className="eyebrow">02 / PRIVACIDADE</p><h2>Dados faciais ficam no dispositivo.</h2></div>
      <div><p>O desktop mantém os descritores em armazenamento local. O site não solicita fotos nem dados biométricos. O sistema oferece revogação de cadastro facial e registro manual.</p><p>O MVP ainda requer validação de desempenho, segurança e avaliação jurídica antes de implantação. Não é um sistema certificado de controle de acesso.</p></div>
    </section>
    <section id="demo" className="wrap section contact">
      <div><p className="eyebrow">03 / CONTATO</p><h2>Vamos conversar sobre sua operação.</h2><p>Conheça o projeto e acompanhe sua evolução no GitHub.</p><a className="secondary" href="https://github.com/pethersonzada/face-recognition-desktop">Ver aplicação desktop ↗</a></div>
      <form id="contact">
        <fieldset id="fields" disabled>
          <label>Nome<input name="name" required minLength={2} maxLength={120} autoComplete="name" /></label>
          <label>E-mail profissional<input name="email" type="email" required maxLength={254} autoComplete="email" /></label>
          <label>Empresa ou instituição<input name="organization" required minLength={2} maxLength={160} autoComplete="organization" /></label>
          <label>Finalidade<select name="purpose"><option value="demo">Demonstração comercial</option><option value="privacy">Solicitação de privacidade</option></select></label>
          <label>Como podemos ajudar?<textarea name="message" maxLength={1000} rows={3} placeholder="Não inclua dados pessoais de terceiros ou biometria."></textarea></label>
          <div className="trap" aria-hidden="true"><label>Website<input name="website" tabIndex={-1} autoComplete="off" /></label></div>
          <label className="check"><input type="checkbox" name="consent" required /> Autorizo o tratamento dos dados acima para responder à minha solicitação. <a href="#aviso">Aviso de privacidade</a>.</label>
          <label className="check"><input type="checkbox" name="international_consent" required /> Autorizo especificamente a transferência e o armazenamento dos dados de contato nos Estados Unidos, conforme o aviso abaixo.</label>
          <button className="button" type="submit">Solicitar demonstração ↗</button>
        </fieldset>
        <p id="status" role="status" aria-live="polite">Carregando formulário comercial.</p>
      </form>
    </section>
    <section id="aviso" className="wrap notice"><h3>Aviso de privacidade</h3><p>Versão 2026-11-v2. O responsável pelo projeto Face Recognition recebe nome, e-mail, organização e mensagem, mediante autorização, para responder a pedidos de demonstração e solicitações de privacidade. Não utilizamos esses dados para reconhecimento facial, publicidade comportamental ou decisões automatizadas. O envio é voluntário.</p><p>O site usa Vercel, a API usa Render e o banco PostgreSQL usa Neon. O backend e o banco estão na região dos Estados Unidos; os dados de contato são transferidos e armazenados no exterior com autorização específica solicitada separadamente. Provedores de infraestrutura podem processar registros técnicos de segurança e disponibilidade.</p><p>Os contatos devem ser mantidos somente enquanto necessários ao atendimento, com revisão pelo responsável em até 90 dias e conservação adicional apenas quando justificada. É possível solicitar confirmação, acesso, correção, eliminação, informações sobre compartilhamento e revogação, entre outros direitos previstos na LGPD. Utilize o formulário com a finalidade “Solicitação de privacidade”; informe “Não se aplica” no campo organização, quando necessário. Não envie documentos, fotos, biometria ou dados de terceiros. O responsável poderá verificar sua identidade por meio adequado antes de fornecer informações. Também é possível recorrer à <a href="https://www.gov.br/anpd/pt-br">ANPD</a>.</p><p>Os dados faciais do desktop não são enviados para a API. Este aviso se refere ao site e ao formulário, não substitui a política de tratamento biométrico de cada instituição que utilize o software.</p></section>
  </main>
  <footer className="wrap footer"><span className="footer-brand"><Image className="brand-mark" src="/brand.svg" width={30} height={30} alt="" /> © Face Recognition</span><span>Software de presença local · Brasil</span></footer>

  </>);
}
