const campoCategoria = document.getElementById("categoria-gasto");
const campoValor = document.getElementById("valor-gasto");
const botaoGasto = document.getElementById("abrir-gasto");
const formulario = document.getElementById("formulario-gasto");
const painelGasto = document.getElementById("novo-gasto");
const painelFinanceiro = document.getElementById("painel-financeiro");
const valoresFinanceiros = painelFinanceiro.querySelectorAll("[data-valor]");
const botaoValores = document.getElementById("alternar-valores");
const barraGeral = document.getElementById("uso-limite-geral");

// Guardamos os valores em centavos para somar gastos sem erros de arredondamento.
const limiteGeral = barraGeral.max;
const registrosImportados = 18;
let registrosManuais = 6;

const moeda = new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL" });
const numero = new Intl.NumberFormat("pt-BR", { maximumFractionDigits: 1 });

const categorias = Array.from(document.querySelectorAll("[data-categoria]"), (cartao) => ({
  cartao,
  nome: cartao.querySelector("h3").textContent,
  gasto: Number(cartao.dataset.gasto),
  limite: Number(cartao.dataset.limite || 0)
}));

function emReais(centavos) {
  return moeda.format(centavos / 100);
}

function percentual(valor, total, casas = 1) {
  const fator = 10 ** casas;
  return numero.format(Math.round(valor * 100 * fator / total) / fator) + "%";
}

function texto(id, mensagem) {
  document.getElementById(id).textContent = mensagem;
}

function atualizarResumo() {
  let gastoTotal = 0;
  for (const categoria of categorias) {
    gastoTotal += categoria.gasto;
  }

  const saldo = limiteGeral - gastoTotal;
  texto("gasto-total", emReais(gastoTotal));
  texto("rotulo-saldo", saldo < 0 ? "Acima do limite geral" : "Disponível no limite geral");
  texto("saldo-geral", emReais(Math.abs(saldo)));
  texto("total-registros", (registrosImportados + registrosManuais) + " registros");
  texto("origem-registros", registrosImportados + " importados · " + registrosManuais + " manuais");

  texto("saldo-meta", emReais(Math.abs(saldo)));
  texto("situacao-meta", saldo < 0 ? "acima do limite neste mês" : "disponíveis neste mês");
  texto("valores-meta", emReais(gastoTotal) + " de " + emReais(limiteGeral));
  texto("percentual-meta", percentual(gastoTotal, limiteGeral) + " do limite usado");
  barraGeral.value = Math.min(gastoTotal, limiteGeral);
  barraGeral.classList.toggle("acima-limite", saldo < 0);

  let categoriaDoAlerta = null;
  let maiorExcesso = 0;

  for (const categoria of categorias) {
    const { cartao, gasto, limite } = categoria;
    cartao.querySelector("[data-total]").textContent = emReais(gasto);
    cartao.querySelector("[data-parcela]").textContent = "· " + percentual(gasto, gastoTotal, 0) + " dos gastos";

    if (limite === 0) {
      continue;
    }

    const excesso = gasto - limite;
    const situacao = excesso > 0 ? " acima" : " disponíveis";
    cartao.classList.toggle("acima-limite", excesso > 0);
    cartao.querySelector("progress").value = Math.min(gasto, limite);
    cartao.querySelector("[data-situacao]").textContent =
      percentual(gasto, limite) + " do limite · " + emReais(Math.abs(excesso)) + situacao;

    if (excesso > maiorExcesso) {
      categoriaDoAlerta = categoria;
      maiorExcesso = excesso;
    }
  }

  const alerta = document.getElementById("alerta-limite");
  alerta.hidden = categoriaDoAlerta === null;
  if (categoriaDoAlerta) {
    const { cartao, nome, gasto, limite } = categoriaDoAlerta;
    texto("categoria-alerta", nome);
    texto("valor-alerta", " em " + emReais(maiorExcesso));
    texto("detalhe-alerta",
      "Você gastou " + emReais(gasto) + " de " + emReais(limite) +
      " previstos (" + percentual(gasto, limite) + " do limite).");
    document.getElementById("conferir-gastos").href = "#" + cartao.id;
  }
}

function mostrarFormulario(aberto) {
  painelGasto.hidden = !aberto;
  botaoGasto.setAttribute("aria-expanded", String(aberto));
  if (aberto) {
    texto("status-gasto", "");
    campoCategoria.focus();
  } else {
    formulario.reset();
    campoValor.setCustomValidity("");
    botaoGasto.focus();
  }
}

botaoGasto.addEventListener("click", () => mostrarFormulario(painelGasto.hidden));
document.getElementById("cancelar-gasto").addEventListener("click", () => mostrarFormulario(false));

campoValor.addEventListener("input", () => campoValor.setCustomValidity(""));

formulario.addEventListener("submit", (evento) => {
  evento.preventDefault();
  const entrada = campoValor.value.trim();
  const formatoValido = /^\d{1,8}([,.]\d{1,2})?$/.test(entrada);
  const valor = Math.round(Number(entrada.replace(",", ".")) * 100);

  if (!formatoValido || valor <= 0) {
    campoValor.setCustomValidity("Informe um valor maior que zero, por exemplo 30,00.");
    campoValor.reportValidity();
    return;
  }

  const categoria = categorias.find((item) => item.cartao.id === campoCategoria.value);
  if (!categoria) {
    return;
  }

  categoria.gasto += valor;
  registrosManuais += 1;
  atualizarResumo();
  mostrarFormulario(false);
  texto("status-gasto", "Gasto registrado em " + categoria.nome + ".");
});

botaoValores.addEventListener("click", () => {
  const ocultos = painelFinanceiro.classList.toggle("valores-ocultos");
  for (const valor of valoresFinanceiros) {
    valor.setAttribute("aria-hidden", String(ocultos));
  }
  botaoValores.textContent = ocultos ? "Mostrar valores" : "Ocultar valores";
  texto("status-visibilidade", ocultos ? "Valores financeiros ocultos." : "Valores financeiros visíveis.");
});

atualizarResumo();
botaoGasto.hidden = false;
botaoValores.hidden = false;
