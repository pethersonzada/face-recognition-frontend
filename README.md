# Face Recognition | Frontend

Landing page responsiva em HTML, CSS e JavaScript. O painel ilustrado não é uma captura real do desktop.

## Desenvolvimento

Execute `python -m http.server 5173`. Na Vercel, o arquivo vercel.json define a compilação estática e os cabeçalhos de segurança.

O formulário está desativado por padrão. Para habilitá-lo, defina responsável, canal de direitos e retenção no aviso de privacidade, configure a origem HTTPS da API em config.js, autorize a origem da API em connect-src no vercel.json, ajuste CORS e DEMO_REQUESTS_ENABLED no backend e valide o fluxo de ponta a ponta.

## Projetos relacionados

- [Backend](https://github.com/pethersonzada/face-recognition-backend)
- [Desktop](https://github.com/pethersonzada/face-recognition-desktop)

Nenhum dado biométrico é coletado no site. O dashboard administrativo não faz parte desta versão.
