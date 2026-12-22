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

CVE-2026-137940 (Pillow 13.0.0): a auditoria não informou versão corrigida. O fluxo de importação restringe explicitamente o decodificador a JPEG e PNG; não utiliza ImageMath. Essa redução de superfície não corrige a biblioteca. A auditoria permanece bloqueante até resolução ou avaliação formal documentada.
