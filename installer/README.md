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

O resultado fica em `release/`, normalmente com o nome `LYUN-Setup-2.0.0.exe`.

## Ativação offline

Na primeira abertura, o instalador mostra o ID SHA-256 da máquina. Envie esse ID ao operador da autoridade de licenças e cole a licença Ed25519 recebida na tela de ativação. A licença é validada localmente e armazenada com a proteção nativa do Windows; não há login nem envio de dados.

O gerador e a chave privada ficam na pasta privada `C:\Users\Occds Santos\Documents\LYUN License Authority`, fora deste repositório e do instalador. Somente `desktop/license-public-key.pem` é distribuído com o app.

## Atualização automática

O app usa `electron-updater` com GitHub Releases para Windows. Cada release público precisa conter o arquivo `latest.yml`, o instalador `.exe` e o `.blockmap` gerados pelo Electron Builder. O app verifica atualizações ao abrir, baixa em segundo plano e instala automaticamente no próximo encerramento/abertura.

A combinação `LYUN_GITHUB_OWNER` e `LYUN_GITHUB_REPO` define o repositório de releases em cada build; os valores padrão são `srvini6785` e `lyun`.

Para publicar uma atualização, aumente `version` em `package.json`, gere novamente o instalador e publique os artefatos de `release/` em um novo GitHub Release. As outras máquinas instaladas verão a nova versão no próximo início.

## Limites atuais

A criação do `.exe` e o canal público de releases ficam no repositório GitHub do LYUN. O código e os releases são públicos por escolha do usuário para permitir o update sem credenciais nas outras máquinas.
