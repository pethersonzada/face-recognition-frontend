# Face Recognition | Frontend

Landing page responsiva em Next.js App Router, com páginas pré-renderizadas e exportação estática opcional. O painel ilustrado não é uma captura real do desktop.

## Desenvolvimento

Execute `npm install` e `npm run dev`. Valide com `npm run lint`, `npm test` e `npm run build`. Na Vercel, o arquivo vercel.json define a compilação estática e os cabeçalhos de segurança.

O formulário usa a API de produção configurada em config.js. O aviso versionado descreve finalidade, transferência internacional, consentimento e canal de direitos. A identidade formal do controlador, a rotina de retenção e o atendimento de direitos precisam de confirmação e operação pelo responsável. Não é certificação de conformidade LGPD.

## Projetos relacionados

- [Backend](https://github.com/pethersonzada/face-recognition-backend)
- [Desktop](https://github.com/pethersonzada/face-recognition-desktop)

Nenhum dado biométrico é coletado no site. O dashboard administrativo não faz parte desta versão.

Marca canônica: `app/icon.svg`; favicons e Open Graph no App Router. A imagem OG é ilustrativa, não contém dados pessoais. O CSP permite scripts inline gerados pelo Next.js na hidratação das páginas; não injete conteúdo não confiável.

Vercel usa a saída Next.js padrão (`.next`); `STATIC_EXPORT=1 npm run build` gera `out/` para hospedagem estática alternativa.

## Validação da exportação estática

Após `STATIC_EXPORT=1 npm run build` em um shell POSIX, sirva a pasta `out/` por HTTP local (por exemplo, `python -m http.server 8080 --bind 127.0.0.1 --directory out`). Verifique navegação, imagens e links. Não envie formulários de teste à API de produção; use dados sintéticos em ambiente autorizado.
