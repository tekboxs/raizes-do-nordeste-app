# Raízes do Nordeste: protótipo front-end

Protótipo funcional do sistema de pedidos da rede de lanchonetes **Raízes do Nordeste**, feito para o Projeto Multidisciplinar da UNINTER (trilha **Front-End**, opção B: código).

Atende três canais com o mesmo código:

| Canal | Onde | Diferenças |
|---|---|---|
| **App** (celular) | qualquer rota em tela estreita | navegação inferior, sacola em barra flutuante, instalável (manifest) |
| **Web** (desktop) | qualquer rota em tela larga | menu no topo, sacola fixa ao lado do cardápio |
| **Totem** | `#/totem` (opcional: `#/totem?unidade=caruaru-centro`) | sem login, botões grandes, teclado numérico na tela, sessão apagada após 1 min parado |

## Fluxo coberto

Escolha da unidade → cardápio da unidade (cozinha reduzida, item sazonal de São João, item esgotado) → sacola (cupom, resgate de pontos, nome para chamada) → pagamento por **parceiro externo simulado** (aprovado, recusado, demora, fora do ar) → acompanhamento do status → retirada. Mais: cadastro com consentimentos separados, programa de fidelidade e central de privacidade (LGPD).

## Como testar

Abra **Painel de teste** (faixa azul no topo, ou `#/demo`). Lá dá para escolher a resposta do parceiro de pagamento, simular o período junino e acelerar o relógio da cozinha.

- Conta de demonstração: `maria@exemplo.com` / `raizes2026`
- Cupons: `CUSCUZ5`, `BEMVINDO10`
- Cartão válido: `4111 1111 1111 1111`, validade futura, CVV `123`
- Totem, celular com pontos: `(81) 99876-5432`

## Tecnologias e decisões

- **React 19 + Vite**: React está entre as tecnologias do roteiro; Vite é só a ferramenta de build.
- **React Router (HashRouter)**: as rotas funcionam em qualquer hospedagem estática, sem configurar redirecionamento.
- **Estado com `useReducer` + Context**, persistido no `localStorage` do navegador (simula o back-end).
- **CSS próprio, mobile-first**, com breakpoints em 640 px e 960 px, e regra de orientação para o totem vertical.
- **Regras de negócio em funções puras** (`src/dominio`), testadas isoladamente.
- **Fotos com licença livre** no cardápio, com autor e licença de cada uma na tela Créditos.
- **Acessibilidade**: fontes Figtree e Instrument Serif, foco visível, rótulos ARIA, `prefers-reduced-motion`.

## Rodando localmente

```bash
npm install
npm run dev        # desenvolvimento
npm test           # testes (Vitest + Testing Library)
npm run lint       # oxlint
npm run build      # gera dist/
```

## Estrutura

```
src/
  app/          App, Layout (casca) e rotas.js: todas as rotas num lugar só
  core/         utilitários (formato, validação) e estilo/ (tokens, base, componentes, responsivo)
  dominio/      regras puras usadas por várias telas: disponibilidade, carrinho, fidelidade, pagamento, pedido
  dados/        cardápio, unidades, promoções e créditos das fotos (mock)
  estado/       estado global (reducer), provider e hooks
  componentes/  componentes usados por mais de um módulo
  modulos/      uma pasta por funcionalidade: tela, componentes e CSS próprios
    cardapio/ carrinho/ pagamento/ pedido/ fidelidade/ conta/ privacidade/
    inicio/ unidades/ totem/ demo/ creditos/
```

Componente usado por um só módulo mora em `modulos/<modulo>/componentes/`; quando passa a ser usado por outro, sobe para `componentes/`. O `index.css` só importa os CSS na ordem da cascata.

Projeto acadêmico. Marca, unidades, pessoas e dados são fictícios; nenhum pagamento real é feito.
