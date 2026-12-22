# Instalador Windows do LYUN / Blade Sentinel

O instalador é gerado com Electron Builder no formato NSIS. O executável final inclui o Chromium, o runtime Node/Electron e a versão compilada do painel; a máquina destino não precisa instalar Node, npm ou Vite.

## Gerar o setup

Na raiz do projeto, execute:

```powershell
npm.cmd install
$env:LYUN_GITHUB_OWNER = "srvini6785"
$env:LYUN_GITHUB_REPO = "lyun"
npm.cmd run dist:installer
```

O resultado fica em `release/`, normalmente com o nome `LYUN Setup 0.1.0.exe`.

## Atualização automática

O app usa `electron-updater` com GitHub Releases para Windows. Cada release público precisa conter o arquivo `latest.yml`, o instalador `.exe` e o `.blockmap` gerados pelo Electron Builder. O app verifica atualizações ao abrir, baixa em segundo plano e instala automaticamente no próximo encerramento/abertura.

A combinação `LYUN_GITHUB_OWNER` e `LYUN_GITHUB_REPO` define o repositório de releases em cada build; os valores padrão são `srvini6785` e `lyun`.

Para publicar uma atualização, aumente `version` em `package.json`, gere novamente o instalador e publique os artefatos de `release/` em um novo GitHub Release. As outras máquinas instaladas verão a nova versão no próximo início.

## Limites atuais

A criação do `.exe` e o canal público de releases ficam no repositório GitHub do LYUN. O código e os releases são públicos por escolha do usuário para permitir o update sem credenciais nas outras máquinas.
