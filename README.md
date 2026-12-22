# Face Recognition Studio | Web e Desktop

Landing page responsiva em Next.js App Router, com páginas pré-renderizadas e exportação estática opcional. O painel ilustrado não é uma captura real do desktop.

## Desenvolvimento

Execute `npm install` e `npm run dev`. Valide com `npm run lint`, `npm test` e `npm run build`. Na Vercel, o arquivo vercel.json define a compilação estática e os cabeçalhos de segurança.

O formulário usa a API de produção configurada em config.js. O aviso versionado descreve finalidade, transferência internacional, consentimento e canal de direitos. A identidade formal do controlador, a rotina de retenção e o atendimento de direitos precisam de confirmação e operação pelo responsável. Não é certificação de conformidade LGPD.

## Projetos relacionados

- [Backend](https://github.com/pethersonzada/face-recognition-backend)
- [Desktop Python integrado](desktop/README.md)
- Desktop Python integrado em `desktop/`; interface React experimental em `app/studio/`.

Nenhum dado biométrico é coletado no site. A rota `/studio` depende do motor local Tauri; o navegador comum ainda não oferece operação administrativa.

Marca canônica: `app/icon.svg`; favicons e Open Graph no App Router. A imagem OG é ilustrativa, não contém dados pessoais. O CSP permite scripts inline gerados pelo Next.js na hidratação das páginas; não injete conteúdo não confiável.

Vercel usa a saída Next.js padrão (`.next`); `STATIC_EXPORT=1 npm run build` gera `out/` para hospedagem estática alternativa.

## Validação da exportação estática

Após `STATIC_EXPORT=1 npm run build` em um shell POSIX, sirva a pasta `out/` por HTTP local (por exemplo, `python -m http.server 8080 --bind 127.0.0.1 --directory out`). Verifique navegação, imagens e links. Não envie formulários de teste à API de produção; use dados sintéticos em ambiente autorizado.

## Studio unificado experimental

React em `app/studio`, Tauri em `src-tauri`, motor Python em `desktop/face_capture`. O SQLite mantém o diretório original. Para desenvolvimento, instale Node.js, Rust, ferramentas C++ do Visual Studio, WebView2 e Python 3.11 com as dependências do desktop. Execute `npm install` e `npm run desktop:dev` na raiz. O workflow Studio Tauri Windows gera instalador experimental; a distribuição Tkinter permanece disponível. Consulte [critérios de migração](docs/unified-migration.md).

O ícone ICO do instalador é regenerado automaticamente a partir de `public/face_recognition_logo_claro.png`, o mesmo logo usado no README do perfil GitHub, por `python scripts/generate-windows-icon.py` (OpenCV, sem Pillow). Os PNGs oficiais em `public/` são a fonte da marca.
