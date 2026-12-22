# Retirada do desktop histórico

A importação de arquivos no commit `0eebab054974192ff9b8a6f7ffb337fadb3a4da0` não preservou o histórico Git nem releases.

Antes de retirar a origem, criar e verificar backup completo:

```sh
git clone --mirror https://github.com/pethersonzada/face-recognition-desktop.git
git -C face-recognition-desktop.git bundle create ../face-recognition-desktop.bundle --all
git -C face-recognition-desktop.git bundle verify ../face-recognition-desktop.bundle
```

Preservar separadamente releases, artefatos, issues e metadados necessários; o bundle não os inclui. Inventário de releases ainda pendente. Testar restauração.

## Critérios

- [ ] Equivalência funcional ou aceitação explícita de diferenças.
- [ ] Teste real Windows do instalador, banco existente, câmera e exportações.
- [ ] CI aprovado no commit final.
- [ ] Documentação e links atualizados nos dois repositórios ativos.
- [ ] Backup verificado e releases preservados.
- [ ] Merge na main e validação do deploy web.
- [ ] Arquivar a origem antes de considerar exclusão.

A interface React ainda não substitui integralmente Tkinter. O site público não recebe biometria.

### Auditoria de dependências

A CVE-2026-137940 motivou a retirada do Pillow das dependências de execução e do empacotamento. A interface clássica agora renderiza com OpenCV e Tkinter. O instalador Tauri usa o ICO versionado e validado sem Pillow. O script opcional `scripts/generate-windows-icon.py` ainda usa Pillow para regeneração manual do ícone, fora do pipeline de distribuição; não o execute em ambiente não confiável sem revisar a versão instalada.

Na revisão `6ee06de`, os quatro workflows de CI passaram: frontend, desktop, distribuição e instalador Tauri NSIS. Evidência: https://github.com/pethersonzada/face-recognition-frontend/actions/runs/51145510143 . Esse resultado comprova build e testes automatizados, não homologação em equipamento real.

### Aceite manual obrigatório do instalador Tauri (Windows)

- [ ] Baixar o artefato do workflow aprovado e registrar o SHA-256 do instalador.
- [ ] Instalar em Windows 10/11 x64 limpo, sem Python de desenvolvimento; abrir e fechar o Studio.
- [ ] Verificar permissões de câmera no Windows e no WebView2; testar concessão, recusa e ausência de dispositivo.
- [ ] Com adultos voluntários e consentimento documentado, cadastrar uma pessoa, capturar amostras e testar reconhecimento, incluindo falha e cancelamento.
- [ ] Encerrar e reabrir o aplicativo; verificar persistência do SQLite, histórico e configurações.
- [ ] Testar cadastro manual, desativação/revogação, exportações e alternativa sem biometria.
- [ ] Validar atualização/desinstalação e integridade do banco existente, com backup e restauração testados.
- [ ] Registrar versão do Windows, WebView2, hardware, logs, resultados e problemas antes de aprovar distribuição.

Usar dados sintéticos sempre que possível. Nunca publicar imagens biométricas, dados pessoais ou bancos reais como artefatos de CI.
