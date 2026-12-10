# FinFlow · Fase 4

Atividade da Fase 4 da FIAP. A tela Resumo reúne os gastos de outubro de 2026, o limite mensal e as metas de economia. Os exemplos usam dados fictícios.

## Como abrir

Extraia os arquivos mantendo as pastas e abra `index.html` no navegador. O CSS compilado e o JavaScript já acompanham o projeto.

## Como testar

1. Selecione **Adicionar gasto**, escolha **Transporte** e digite **3000** no campo de valor. A máscara exibe **30,00**.
2. Escolha **Registrar gasto**. O total passa de R$ 1.850,00 para R$ 1.880,00, o saldo disponível cai para R$ 620,00 e o excesso de Transporte passa para R$ 50,00.
3. Use **Conferir gastos** para ver o lançamento de R$ 30,00 em Transporte. A lista mostra os gastos acrescentados nesta sessão. Use **Ocultar valores** e **Mostrar valores** para alternar a exibição.
4. Recarregue a página para voltar aos dados iniciais da simulação.

## Como o código está organizado

- `index.html` define o conteúdo e usa classes responsivas do Tailwind.
- `css/entrada.css` contém a configuração e os estilos de origem. `css/estilos.css` é a folha compilada carregada pelo navegador.
- `js/resumo.js` valida o formulário, soma os gastos em centavos e atualiza os indicadores, o alerta e a lista da categoria.
- `img/` contém os ícones do protótipo em arquivos locais.

Para editar os estilos com Node.js e npm, rode `npm ci` e depois `npm run build:css`.
