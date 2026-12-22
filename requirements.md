# Blade Sentinel — Requisitos

## Objetivo

Construir um painel web demonstrativo com estética de overlay futurista, inspirado na referência enviada pelo usuário, para explorar controles de automação simulada e monitoramento visual sem interagir com jogos ou processos externos.

## Requisitos funcionais

- Exibir navegação lateral para Controle, Visual, Configurações e Status.
- Permitir alternar Auto-Parry em modo simulado, Auto-Farm demonstrativo, ESP Ball e Tracers.
- Ajustar a distância de ativação simulada com slider entre 2 e 30 studs.
- Mostrar um preview visual de trajetória e estado do sistema.
- Permitir personalizar a cor de destaque por seletor de cor.
- Exibir e simular a configuração de tecla de emergência.
- Exibir informações de status simuladas, incluindo conexão, ping e última atividade.
- Manter o layout responsivo para janelas menores.
- Usar microinterações, estados ativos, toasts e animações leves.

## Limites de segurança

- O app não lê memória, não abre handles de processos, não injeta código e não envia teclas para outros aplicativos.
- O app não automatiza jogos, não implementa auto-parry real, auto-farm real, ESP real ou tracers sobre uma janela externa.
- Todos os números, eventos e estados exibidos são locais e simulados para fins de demonstração de interface.

## Critérios de aceite

- A interface deve iniciar sem configuração adicional além do comando de desenvolvimento.
- Todas as áreas da navegação devem ser acessíveis sem recarregar a página.
- Toggles, slider, seletor de cor, rebind simulado e botão de reset devem atualizar o estado visível.
- O app deve ser verificável por build e por uma requisição HTTP ao manifesto `/manus-routes.json`.
