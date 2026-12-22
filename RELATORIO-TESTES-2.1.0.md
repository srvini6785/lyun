# LYUN 2.1.0 — Relatório final

## Entregas

- Código enviado ao branch `main` no commit `0dc657c`.
- Release público: https://github.com/srvini6785/lyun/releases/tag/v2.1.0
- Instalador local: `C:\Users\Occds Santos\Desktop\lyun v2\release\LYUN-Setup-2.1.0.exe`
- SHA-256 do instalador: `37724CA86CEC68403078F337629594B460A739DD00733C788A962C7DB8EFE7F5`
- Arquivos de atualização publicados: `LYUN-Setup-2.1.0.exe.blockmap` e `latest.yml`.
- Key Manager recompilado após o tema: `C:\Users\Occds Santos\Documents\LYUN Key Manager\dist\LYUN Key Manager Setup 1.0.0.exe`.

## Passou

- Build Vite e empacotamento NSIS do LYUN concluídos.
- Sintaxe de `app.js`, `desktop/main.cjs` e `desktop/preload.cjs` validada.
- `git diff --check` sem erros.
- Smoke test do `release\win-unpacked\LYUN.exe`: iniciou e permaneceu ativo por 5 segundos.
- Janela frameless, acrylic, redimensionável, com região de arraste e comandos de minimizar/fechar configurados no código.
- DevTools desativado e atalhos de DevTools bloqueados.
- Preferências persistentes via IPC com whitelist.
- Atalho de emergência implementado como ação interna da janela: pausa Auto-Parry e Auto-Farm, registra o evento, renderiza e persiste o estado. Não há captura global de teclado.
- Licenciamento offline Ed25519 mantido; validações de produto, máquina, versão, emissão, validade e relógio permanecem no processo principal.
- Tela de ativação continua bloqueando o painel até licença válida.
- Checagem inequívoca do asar: a chave pública está em `\\desktop\\license-public-key.pem` e não foram encontrados `authority-key`, `license-authority` ou `private-key` no pacote do app.
- A interface compilada não contém os rótulos antigos `Local Simulation`, `Demo Build`, `Safe Mode`, `SIMULATED` ou `BLADE SENTINEL`.
- Tema marrom/cobre, Segoe UI e componentes arredondados aplicados também ao Key Manager.
- Repositório GitHub atualizado e release `v2.1.0` publicado.

## Não testado nesta execução

- Interação visual manual completa de todos os menus, toggles, sliders, botões, arraste e redimensionamento.
- Validação visual em escalas do Windows de 100%, 125% e 150%.
- Teste visual em 1366x768 e 1920x1080, maximizado, restaurado e no tamanho mínimo.
- Instalação, reinício e desinstalação em um Windows limpo.
- Fluxo completo de licença válida gerada pelo Key Manager e ativação no LYUN nesta execução.
- Casos de licença inválida, alterada, expirada, de outra máquina e arquivo de licença apagado nesta execução.
- Teste de atualização automática em uma segunda máquina.
- Assinatura de código: o instalador foi gerado sem certificado de assinatura Authenticode.

## Observações

- Auto-Parry, Auto-Farm, ESP Ball, Tracers e Activation distance são funcionais somente no campo visual interno do LYUN. O app não lê memória, injeta código, envia teclas para outros processos, automatiza jogos nem desenha sobre janelas externas.
- O Key Manager mantém a autoridade privada fora da build; sua chave privada continua no diretório privado da autoridade.
- A instalação do Key Manager registrou dependências locais de build e o npm reportou vulnerabilidades transitivas no ambiente de desenvolvimento; isso não adiciona a autoridade privada ao instalador.
