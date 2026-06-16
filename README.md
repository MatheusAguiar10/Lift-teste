# Lift — Pedidos

Pequena aplicação web para listar os pedidos do Sistema Lift e visualizar os detalhes de cada um (dados do cliente, itens e valor total).

Feita com Vite, TypeScript e Tailwind CSS.

## Como rodar

```bash
npm install
npm run dev
```

Depois é só abrir o endereço que aparece no terminal (normalmente http://localhost:5173).

## Sobre a API

Os dados vêm da API `https://sistemalift1.com.br/lift_ps/api/`. Como ela não libera CORS para o navegador, o `vite.config.ts` faz um proxy: as chamadas saem de `/api/...` e o dev server repassa para o servidor da Lift.

O valor de cada pedido não vem pronto na API — ele é calculado a partir dos itens (`quantidade × valor do produto`).

## Estrutura

- `index.html` — página base
- `src/main.ts` — telas de lista e de detalhes do pedido
- `src/style.css` — Tailwind
- `vite.config.ts` — proxy da API
