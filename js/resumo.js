const campoCategoria = document.getElementById("categoria-gasto");
const campoValor = document.getElementById("valor-gasto");
const botaoGasto = document.getElementById("abrir-gasto");
const formulario = document.getElementById("formulario-gasto");
const painelGasto = document.getElementById("novo-gasto");
const painelFinanceiro = document.getElementById("painel-financeiro");
const painelLancamentos = document.getElementById("lancamentos-categoria");
const listaLancamentos = document.getElementById("lista-lancamentos");
const avisoSemLancamentos = document.getElementById("sem-lancamentos");
const botaoValores = document.getElementById("alternar-valores");
const barraGeral = document.getElementById("uso-limite-geral");

// Guardamos os valores em centavos para somar gastos sem erros de arredondamento.
const limiteGeral = barraGeral.max;
const registrosImportados = 18;
const registrosManuaisIniciais = 6;
let valoresOcultos = false;
let ultimoRegistro = null;

const moeda = new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL" });
const numero = new Intl.NumberFormat("pt-BR", { maximumFractionDigits: 1 });
const formatoCampoValor = new Intl.NumberFormat("pt-BR", {
  minimumFractionDigits: 2,
  maximumFractionDigits: 2
});
const valorMaximo = 9_999_999_999;

const categorias = Array.from(document.querySelectorAll("[data-categoria]"), (cartao) => ({
  cartao,
  nome: cartao.querySelector("h3").textContent.trim(),
  gastoInicial: Number(cartao.dataset.gasto),
  limite: Number(cartao.dataset.limite || 0),
  lancamentos: []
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
  let registrosManuais = registrosManuaisIniciais;
  const resumoCategorias = categorias.map((categoria) => ({
    ...categoria,
    gasto: categoria.lancamentos.reduce((total, valor) => total + valor, categoria.gastoInicial)
  }));

  for (const categoria of resumoCategorias) {
    gastoTotal += categoria.gasto;
    registrosManuais += categoria.lancamentos.length;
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

  for (const categoria of resumoCategorias) {
    const { cartao, gasto, limite } = categoria;
    cartao.querySelector("[data-total]").textContent = emReais(gasto);
    cartao.querySelector("[data-parcela]").textContent = percentual(gasto, gastoTotal, 0) + " dos gastos";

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

  return saldo;
}

function mostrarLancamentos() {
  const idCategoria = window.location.hash.slice(1);
  const categoria = categorias.find((item) => item.cartao.id === idCategoria);

  painelLancamentos.hidden = !categoria;
  if (!categoria) {
    return;
  }

  if (painelLancamentos.parentElement !== categoria.cartao) {
    categoria.cartao.append(painelLancamentos);
  }
  avisoSemLancamentos.hidden = categoria.lancamentos.length > 0;
  listaLancamentos.replaceChildren();

  categoria.lancamentos.forEach((valor, indice) => {
    const linha = document.createElement("li");
    const rotulo = document.createElement("span");
    const quantia = document.createElement("strong");

    rotulo.textContent = "Gasto " + (indice + 1);
    quantia.textContent = emReais(valor);
    quantia.dataset.valor = "moeda";
    quantia.setAttribute("aria-hidden", String(valoresOcultos));
    linha.append(rotulo, quantia);
    listaLancamentos.append(linha);
  });
}

function mostrarConfirmacao() {
  if (!ultimoRegistro) {
    texto("status-gasto", "");
    return;
  }

  const { nome, valor, saldo } = ultimoRegistro;
  if (valoresOcultos) {
    texto("status-gasto", "Gasto registrado em " + nome + ".");
    return;
  }

  const situacao = saldo < 0 ? "Acima do limite geral: " : "Saldo disponível: ";
  texto("status-gasto", emReais(valor) + " registrado em " + nome + ". " +
    situacao + emReais(Math.abs(saldo)) + ".");
}

function mostrarFormulario(aberto) {
  painelGasto.hidden = !aberto;
  botaoGasto.setAttribute("aria-expanded", String(aberto));
  if (aberto) {
    ultimoRegistro = null;
    mostrarConfirmacao();
    campoCategoria.focus();
  } else {
    formulario.reset();
    campoValor.setCustomValidity("");
    botaoGasto.focus();
  }
}

botaoGasto.addEventListener("click", () => mostrarFormulario(painelGasto.hidden));
document.getElementById("cancelar-gasto").addEventListener("click", () => mostrarFormulario(false));

function preencherCampoValor(digitos, digitosDepoisDoCursor = 0) {
  campoValor.value = digitos ? formatoCampoValor.format(Number(digitos) / 100) : "";

  // Mantém o cursor perto dos dígitos editados quando a máscara insere um separador.
  const posicoes = [...campoValor.value.matchAll(/\d/g)];
  const anterior = posicoes.at(-1 - digitosDepoisDoCursor);
  const cursor = anterior ? anterior.index + 1 : 0;
  campoValor.setSelectionRange(cursor, cursor);
}

function aplicarMascara(tipoEdicao) {
  const digitado = campoValor.value;
  const digitos = digitado.replace(/\D/g, "");
  const digitosDepois = digitado.slice(campoValor.selectionStart).replace(/\D/g, "").length;
  const apagouTudo = tipoEdicao.startsWith("delete") && Number(digitos) === 0;

  preencherCampoValor(apagouTudo ? "" : digitos, digitosDepois);
  campoValor.setCustomValidity("");
}

campoValor.addEventListener("input", (evento) => aplicarMascara(evento.inputType || ""));

campoValor.addEventListener("beforeinput", (evento) => {
  const cursor = campoValor.selectionStart;
  if (!evento.cancelable || cursor !== campoValor.selectionEnd) {
    return;
  }

  const apagarAtras = evento.inputType === "deleteContentBackward";
  if (!apagarAtras && evento.inputType !== "deleteContentForward") {
    return;
  }

  const separador = campoValor.value.charAt(apagarAtras ? cursor - 1 : cursor);
  if (separador === "." || separador === ",") {
    evento.preventDefault();
    const inicio = apagarAtras ? cursor - 2 : cursor;
    campoValor.setRangeText("", inicio, inicio + 2, "end");
    aplicarMascara(evento.inputType);
  }
});

campoValor.addEventListener("paste", (evento) => {
  evento.preventDefault();
  const colado = evento.clipboardData.getData("text").trim().replace(/^R\$\s*/, "");
  const partes = colado.match(/^(\d+|\d{1,3}(?:\.\d{3})+)(?:,(\d{1,2}))?$/) ||
    colado.match(/^(\d+)\.(\d{1,2})$/);

  if (!partes) {
    campoValor.setCustomValidity("Cole um valor em reais, por exemplo R$ 30,00.");
    campoValor.reportValidity();
    return;
  }

  const digitos = partes[1].replace(/\./g, "") + (partes[2] || "").padEnd(2, "0");
  if (Number(digitos) > valorMaximo) {
    campoValor.setCustomValidity("O valor máximo é R$ 99.999.999,99.");
    campoValor.reportValidity();
    return;
  }

  preencherCampoValor(digitos);
  campoValor.setCustomValidity("");
});

formulario.addEventListener("submit", (evento) => {
  evento.preventDefault();
  const valor = Number(campoValor.value.replace(/\D/g, ""));

  if (valor <= 0 || valor > valorMaximo) {
    campoValor.setCustomValidity("Informe um valor maior que zero, por exemplo 30,00.");
    campoValor.reportValidity();
    return;
  }

  const categoria = categorias.find((item) => item.cartao.id === campoCategoria.value);
  if (!categoria) {
    return;
  }

  categoria.lancamentos.push(valor);
  const saldo = atualizarResumo();
  ultimoRegistro = { nome: categoria.nome, valor, saldo };
  mostrarFormulario(false);
  mostrarLancamentos();
  mostrarConfirmacao();
});

botaoValores.addEventListener("click", () => {
  valoresOcultos = painelFinanceiro.classList.toggle("valores-ocultos");
  for (const valor of painelFinanceiro.querySelectorAll("[data-valor]")) {
    valor.setAttribute("aria-hidden", String(valoresOcultos));
  }
  botaoValores.textContent = valoresOcultos ? "Mostrar valores" : "Ocultar valores";
  texto("status-visibilidade", valoresOcultos ? "Valores financeiros ocultos." : "Valores financeiros visíveis.");
  mostrarConfirmacao();
});

window.addEventListener("hashchange", mostrarLancamentos);

atualizarResumo();
mostrarLancamentos();
botaoGasto.hidden = false;
botaoValores.hidden = false;
