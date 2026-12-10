# FinFlow - Fase 4

Esta é a tela Resumo do FinFlow, o app de finanças pessoais que desenhei na Fase 2. A página usa HTML, CSS e Tailwind.

## Como abrir

Extraia o ZIP e abra o `index.html` no navegador.

## O que tem na tela

- Gastos do mês e alertas por categoria.
- Limite mensal, meta de viagem e reserva.
- Gastos por categoria com barras de progresso.

No teste, percebi que os valores sumiam ao clicar em **Ocultar valores**. Pedi uma indicação visual e agora aparece `R$ ••••` no lugar.

## Como testar

Em **Adicionar gasto**, escolha **Transporte** e digite `3000` para registrar R$ 30,00. O total e o saldo mudam na hora. Em **Conferir gastos**, dá para ver o lançamento.

Os valores são fictícios. Recarregue a página para voltar aos valores iniciais.

## Arquivos

- `index.html` tem a estrutura da tela.
- `css/entrada.css` é o CSS de origem. `css/estilos.css` é o compilado pelo Tailwind.
- `js/resumo.js` cuida das interações do painel.
- `img/` guarda os ícones.

Para recompilar o CSS, use `npm ci` e `npm run build:css`.
