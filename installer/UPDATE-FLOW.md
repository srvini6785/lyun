# Fluxo de atualização

O painel continua sendo compilado como site estático em `dist/`. O wrapper Electron abre esse diretório localmente, isolando o renderer com `contextIsolation`, `sandbox` e `nodeIntegration: false`.

Durante um build empacotado, `electron-updater` consulta os releases públicos de `srvini6785/lyun` usando a configuração do GitHub Provider. O download ocorre em segundo plano e `autoInstallOnAppQuit` aplica a nova versão no próximo encerramento/abertura, sem exigir Node ou npm na máquina destino.

Cada GitHub Release precisa conter `latest.yml`, o instalador NSIS da versão e o `.blockmap`. A aplicação não acessa processos externos e o mecanismo de update só atualiza os arquivos do próprio LYUN.
