# Blade Sentinel — Arquitetura e Design

## Arquitetura

Aplicação web estática, sem backend e sem integrações externas. `index.html` estrutura a experiência, `styles.css` concentra o sistema visual e `app.js` mantém um pequeno estado local para navegação, toggles, slider, tema, toasts e dados de status simulados. O manifesto de rotas fica em `public/manus-routes.json`.

## Direção visual escolhida

### Design Movement

Glassmorphism técnico com influência de HUD sci-fi e painéis de instrumentação de laboratório.

### Core Principles

- Contraste alto entre vidro preto, texto frio e acentos ciano.
- Informação organizada como instrumentos compactos, não como uma página comercial.
- Profundidade construída com bordas finas, reflexos diagonais e brilho controlado.
- Interações rápidas, legíveis e sempre acompanhadas por um estado visual.

### Color Philosophy

O preto azulado cria a sensação de cabine escura e foco operacional. O ciano elétrico é a assinatura de atividade e segurança, enquanto tons âmbar aparecem apenas para sinalizar atenção sem competir com o estado principal.

### Layout Paradigm

Uma moldura de controle com rail vertical estreito e conteúdo em camadas: a navegação permanece estável enquanto o módulo ativo muda dentro do mesmo espaço, como uma estação de monitoramento.

### Signature Elements

- Moldura translúcida com reflexos diagonais e borda iluminada.
- Marca circular “BS” com anéis concêntricos.
- Toggles em formato de cápsula com trilha ciano e microanimação de deslocamento.

### Interaction Philosophy

Cada alteração deve parecer uma confirmação de painel: a mudança é imediata, o controle mostra seu estado e uma notificação curta confirma o que ocorreu. O texto reforça que os valores são simulados.

### Animation

Entradas de painel usam fade e deslocamento de 8px. Toggles têm transição de 180ms, a esfera do preview tem movimento contínuo sutil e o brilho ciano pulsa lentamente apenas quando um módulo está ativo. Respeitar `prefers-reduced-motion`.

### Typography System

Usar `Inter`, `Segoe UI` e sans-serif como fallback. Labels operacionais ficam em 11–13px com espaçamento de 0.12em; títulos usam peso 600–700 e escala curta; números de status usam fonte monoespaçada para reforçar o caráter instrumental.

### Brand Essence

Um cockpit visual para testar ideias de controle e monitoramento com clareza, sem tocar em sistemas externos. Personalidade: preciso, furtivo, confiável.

### Brand Voice

Microcopy curta e operacional, sem prometer automação real. Exemplos: “Simulação local ativa” e “Nenhum processo externo conectado”.

### Wordmark & Logo

Wordmark em caixa alta com um símbolo BS formado por dois círculos concêntricos e um corte diagonal, usado como monograma na barra lateral.

### Signature Brand Color

Ciano elétrico `#43e7f4`, usado como assinatura controlável pelo usuário.
