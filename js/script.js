// REFERÊNCIAS DO DOM

const modal = document.getElementById("modal-personalizacao");

const nomeModal = document.getElementById("modal-nome");
const tamanhoModal = document.getElementById("modal-tamanho");

const acompanhamentosContainer = document.getElementById(
  "acompanhamentos-gratis",
);
const adicionaisContainer = document.getElementById("adicionais-pagos");

const contadorGratis = document.getElementById("contador-gratis");
const precoTotal = document.getElementById("preco-total");

const observacoes = document.getElementById("observacoes");
const mensagemModal = document.getElementById("mensagem-modal");

const fecharModal = document.getElementById("fechar-modal");
const adicionarProduto = document.getElementById("adicionar-produto");

const contadorCarrinho = document.getElementById("contador-carrinho");
const carrinhoVazio = document.getElementById("carrinho-vazio");
const itensCarrinho = document.getElementById("itens-carrinho");
const subtotalCarrinho = document.getElementById("subtotal-carrinho");
const totalCarrinho = document.getElementById("total-carrinho");
const mensagemCarrinho = document.getElementById("mensagem-carrinho");

const checkoutForm = document.getElementById("checkout-form");
const checkoutNome = document.getElementById("checkout-nome");
const checkoutTelefone = document.getElementById("checkout-telefone");
const checkoutModalidade = document.getElementById("checkout-modalidade");
const camposEntrega = document.getElementById("campos-entrega");
const checkoutBairro = document.getElementById("checkout-bairro");
const checkoutEndereco = document.getElementById("checkout-endereco");
const checkoutNumero = document.getElementById("checkout-numero");
const checkoutComplemento = document.getElementById("checkout-complemento");
const checkoutReferencia = document.getElementById("checkout-referencia");
const checkoutPagamento = document.getElementById("checkout-pagamento");
const camposDinheiro = document.getElementById("campos-dinheiro");
const precisaTroco = document.getElementById("precisa-troco");
const campoValorTroco = document.getElementById("campo-valor-troco");
const checkoutTroco = document.getElementById("checkout-troco");
const subtotalCheckout = document.getElementById("subtotal-checkout");
const taxaEntregaCheckout = document.getElementById("taxa-entrega-checkout");
const totalCheckout = document.getElementById("total-checkout");
const mensagemCheckout = document.getElementById("mensagem-checkout");
const etapaPedido = document.querySelectorAll(".etapas-pedido [data-etapa]");
const irFinalizar = document.getElementById("ir-finalizar");
const finalizarPedido = document.getElementById("finalizar-pedido");
const totalFinalPedido = document.getElementById("total-final-pedido");
const itensFinalPedido = document.getElementById("itens-final-pedido");

function mostrarEtapaPedido(etapa) {
  const numeroEtapa = Number(etapa);
  document.body.dataset.etapa = String(numeroEtapa);
  etapaPedido.forEach((botao) => {
    const ativo = Number(botao.dataset.etapa) === numeroEtapa;
    botao.classList.toggle("etapa-ativa", ativo);
    botao.setAttribute("aria-current", ativo ? "step" : "false");
  });
  document.querySelector(".cardapio").hidden = numeroEtapa !== 0;
  document.querySelector(".carrinho").hidden = numeroEtapa === 0;
  document.querySelectorAll(".carrinho-cabecalho, #mensagem-carrinho, .carrinho-vazio, .itens-carrinho, .resumo-carrinho").forEach((elemento) => {
    elemento.hidden = numeroEtapa > 1;
  });
  document.querySelector(".checkout").hidden = numeroEtapa !== 2;
  finalizarPedido.hidden = numeroEtapa !== 3;
  if (numeroEtapa === 3) {
    const total = atualizarResumoCheckout();
    totalFinalPedido.textContent = total.total === null
      ? `${formatarPreco(total.subtotal / 100)} + entrega a confirmar`
      : formatarPreco(total.total / 100);
    itensFinalPedido.replaceChildren(...carrinho.map((item) => {
      const linha = document.createElement("p");
      const nome = document.createElement("span");
      const preco = document.createElement("strong");
      nome.textContent = `${item.quantidade} × ${item.nome} · ${item.tamanho}`;
      preco.textContent = formatarPreco((paraCentavos(item.total) * item.quantidade) / 100);
      linha.append(nome, preco);
      return linha;
    }));
  }
  window.scrollTo({ top: 0, behavior: "smooth" });
}

etapaPedido.forEach((botao) => botao.addEventListener("click", () => mostrarEtapaPedido(botao.dataset.etapa)));
document.querySelectorAll("[data-etapa='2']").forEach((botao) => botao.addEventListener("click", () => mostrarEtapaPedido(2)));
document.querySelector(".btn-carrinho").addEventListener("click", (evento) => {
  evento.preventDefault();
  mostrarEtapaPedido(1);
});
document.querySelector(".continuar-comprando").addEventListener("click", (evento) => {
  evento.preventDefault();
  mostrarEtapaPedido(0);
});
irFinalizar.addEventListener("click", () => {
  mensagemCheckout.textContent = "";
  atualizarCamposCheckout();
  if (!checkoutForm.reportValidity()) {
    mensagemCheckout.textContent = "Preencha os campos obrigatórios para continuar.";
    return;
  }
  mostrarEtapaPedido(3);
});

const chaveCarrinho = "acaiPrimeCarrinho";

// Configuração comercial
const WHATSAPP_LOJA = "5563992563756";

const acompanhamentos = ["Morango", "Banana", "Granola"];

const adicionais = [
  { nome: "Leite em pó", preco: 2.0 },
  { nome: "Leite condensado", preco: 2.0 },
  { nome: "Paçoca", preco: 2.5 },
  { nome: "Nutella", preco: 4.0 },
];

const limitesPorTamanho = {
  "300 ml": 2,
  "500 ml": 3,
  "700 ml": 3,
};

let produtoAtual = null;

let acompanhamentosSelecionados = [];

let quantidadesAdicionais = {};

let carrinho = [];

// Checkout e valores

function formatarPreco(valor) {
  return valor.toLocaleString("pt-BR", {
    style: "currency",
    currency: "BRL",
  });
}

function paraCentavos(valor) {
  return Math.round(valor * 100);
}

function calcularSubtotalCarrinhoCentavos() {
  return carrinho.reduce(
    (total, item) => total + paraCentavos(item.total) * item.quantidade,
    0,
  );
}

function atualizarResumoCheckout() {
  const subtotal = calcularSubtotalCarrinhoCentavos();
  subtotalCheckout.textContent = formatarPreco(subtotal / 100);

  const modalidade = checkoutModalidade.value;
  const taxaEntrega = modalidade === "retirada" ? 0 : null;
  let taxaTexto = "Selecione a modalidade";
  const total = taxaEntrega === null ? null : subtotal + taxaEntrega;

  if (modalidade === "retirada") {
    taxaTexto = formatarPreco(0);
  } else if (modalidade === "entrega") {
    taxaTexto = "A confirmar pelo atendente";
  }

  taxaEntregaCheckout.textContent = taxaTexto;
  totalCheckout.textContent =
    modalidade === "entrega"
      ? "A confirmar pelo atendente"
      : total === null
        ? "—"
        : formatarPreco(total / 100);

  return { subtotal, taxaEntrega, total };
}

function atualizarCamposCheckout() {
  const entregaSelecionada = checkoutModalidade.value === "entrega";
  camposEntrega.hidden = !entregaSelecionada;
  checkoutBairro.required = entregaSelecionada;
  checkoutEndereco.required = entregaSelecionada;
  checkoutNumero.required = entregaSelecionada;

  const pagamentoEmDinheiro = checkoutPagamento.value === "dinheiro";
  camposDinheiro.hidden = !pagamentoEmDinheiro;

  if (!pagamentoEmDinheiro) {
    precisaTroco.checked = false;
    checkoutTroco.value = "";
  }

  const precisaInformarTroco = pagamentoEmDinheiro && precisaTroco.checked;
  campoValorTroco.hidden = !precisaInformarTroco;
  checkoutTroco.required = precisaInformarTroco;

  atualizarResumoCheckout();
}

function valorInformadoEmCentavos(valor) {
  if (!valor.trim()) {
    return null;
  }

  const valorNumerico = Number(valor);

  if (!Number.isFinite(valorNumerico) || valorNumerico <= 0) {
    return null;
  }

  const centavos = paraCentavos(valorNumerico);
  return Number.isSafeInteger(centavos) ? centavos : null;
}

// Preparação do pedido para WhatsApp

function gerarMensagemPedidoWhatsApp(resumo) {
  const modalidade =
    checkoutModalidade.value === "entrega"
      ? "Entrega"
      : "Retirada no estabelecimento";
  const linhas = [
    "*AÇAÍ PRIME — PEDIDO*",
    "",
    `Cliente: ${checkoutNome.value.trim()}`,
    `Telefone: ${checkoutTelefone.value.trim()}`,
    `Modalidade: ${modalidade}`,
  ];

  if (checkoutModalidade.value === "entrega") {
    linhas.push(
      `Bairro: ${checkoutBairro.value.trim()}`,
      `Endereço: ${checkoutEndereco.value.trim()}, ${checkoutNumero.value.trim()}`,
    );

    const complemento = checkoutComplemento.value.trim();
    const referencia = checkoutReferencia.value.trim();

    if (complemento) {
      linhas.push(`Complemento: ${complemento}`);
    }

    if (referencia) {
      linhas.push(`Ponto de referência: ${referencia}`);
    }
  }

  linhas.push("", "*Produtos*");

  carrinho.forEach((item, indice) => {
    const totalItemCentavos = paraCentavos(item.total) * item.quantidade;
    const acompanhamentosTexto = item.acompanhamentos.length
      ? item.acompanhamentos.join(", ")
      : "Nenhum";
    const adicionaisTexto = item.adicionais.length
      ? item.adicionais
          .map(
            (adicional) =>
              `${adicional.quantidade} x ${adicional.nome} (${formatarPreco(adicional.precoUnitario)} cada)`,
          )
          .join(", ")
      : "Nenhum";

    linhas.push(
      `${indice + 1}. ${item.nome} - ${item.tamanho} | Quantidade: ${item.quantidade}`,
      `   Acompanhamentos gratuitos: ${acompanhamentosTexto}`,
      `   Adicionais pagos: ${adicionaisTexto}`,
      `   Observações: ${item.observacoes || "Nenhuma"}`,
      `   Valor unitário: ${formatarPreco(item.total)} | Total do item: ${formatarPreco(totalItemCentavos / 100)}`,
    );
  });

  const formasPagamento = {
    pix: "PIX",
    dinheiro: "Dinheiro",
    credito: "Cartão de crédito",
    debito: "Cartão de débito",
  };

  linhas.push(
    "",
    `Subtotal dos produtos: ${formatarPreco(resumo.subtotal / 100)}`,
  );

  if (checkoutModalidade.value === "entrega") {
    linhas.push(
      "Taxa de entrega: a confirmar pelo atendente",
      "Total final: a confirmar após definição da taxa de entrega",
    );
  } else {
    linhas.push(
      `Taxa de entrega: ${formatarPreco(resumo.taxaEntrega / 100)}`,
      `Total final: ${formatarPreco(resumo.total / 100)}`,
    );
  }

  linhas.push(`Forma de pagamento: ${formasPagamento[checkoutPagamento.value]}`);

  if (checkoutPagamento.value === "dinheiro") {
    const textoTroco = precisaTroco.checked
      ? `Para ${formatarPreco(valorInformadoEmCentavos(checkoutTroco.value) / 100)}`
      : "Não precisa de troco";
    linhas.push(`Troco: ${textoTroco}`);

    if (precisaTroco.checked && checkoutModalidade.value === "entrega") {
      linhas.push("Confirmar o troco após informar a taxa de entrega.");
    }
  }

  return linhas.join("\n");
}

function criarUrlWhatsApp(mensagem) {
  if (!/^\d{8,15}$/.test(WHATSAPP_LOJA)) {
    return null;
  }

  return `https://wa.me/${WHATSAPP_LOJA}?text=${encodeURIComponent(mensagem)}`;
}

function abrirWhatsApp(url) {
  const link = document.createElement("a");
  link.href = url;
  link.target = "_blank";
  link.rel = "noopener noreferrer";
  link.hidden = true;
  document.body.appendChild(link);
  link.click();
  link.remove();
}

// Carrinho e persistência

function mostrarMensagemCarrinho(mensagem) {
  mensagemCarrinho.textContent = mensagem;
}

function validarItemCarrinho(item) {
  if (
    !item ||
    typeof item !== "object" ||
    Array.isArray(item) ||
    typeof item.nome !== "string" ||
    !item.nome.trim() ||
    typeof item.tamanho !== "string" ||
    !item.tamanho.trim() ||
    typeof item.observacoes !== "string" ||
    !Number.isSafeInteger(item.quantidade) ||
    item.quantidade < 1 ||
    !Number.isFinite(item.precoBase) ||
    item.precoBase < 0 ||
    !Number.isFinite(item.total) ||
    item.total < 0 ||
    !Array.isArray(item.acompanhamentos) ||
    !item.acompanhamentos.every((nome) => typeof nome === "string") ||
    !Array.isArray(item.adicionais)
  ) {
    return false;
  }

  const adicionaisValidos = item.adicionais.every(
    (adicional) =>
      adicional &&
      typeof adicional.nome === "string" &&
      adicional.nome.trim() &&
      Number.isSafeInteger(adicional.quantidade) &&
      adicional.quantidade > 0 &&
      Number.isFinite(adicional.precoUnitario) &&
      adicional.precoUnitario >= 0,
  );

  if (!adicionaisValidos) {
    return false;
  }

  const totalCalculado =
    paraCentavos(item.precoBase) +
    item.adicionais.reduce(
      (total, adicional) =>
        total + paraCentavos(adicional.precoUnitario) * adicional.quantidade,
      0,
    );

  return (
    Number.isSafeInteger(totalCalculado) &&
    Number.isSafeInteger(paraCentavos(item.total)) &&
    paraCentavos(item.total) === totalCalculado &&
    Number.isSafeInteger(paraCentavos(item.total) * item.quantidade)
  );
}

function salvarCarrinho(itens) {
  try {
    localStorage.setItem(chaveCarrinho, JSON.stringify(itens));
    return true;
  } catch (erro) {
    if (erro instanceof DOMException) {
      return false;
    }

    throw erro;
  }
}

function limparCarrinhoInvalido() {
  try {
    localStorage.removeItem(chaveCarrinho);
    return true;
  } catch (erro) {
    if (erro instanceof DOMException) {
      return false;
    }

    throw erro;
  }
}

function carregarCarrinho() {
  let dadosSalvos;

  try {
    dadosSalvos = localStorage.getItem(chaveCarrinho);
  } catch (erro) {
    if (erro instanceof DOMException) {
      mostrarMensagemCarrinho(
        "Não foi possível acessar o armazenamento do carrinho neste navegador.",
      );
      return [];
    }

    throw erro;
  }

  if (!dadosSalvos) {
    return [];
  }

  let itensSalvos;

  try {
    itensSalvos = JSON.parse(dadosSalvos);
  } catch (erro) {
    if (!(erro instanceof SyntaxError)) {
      throw erro;
    }

    const dadosRemovidos = limparCarrinhoInvalido();
    mostrarMensagemCarrinho(
      dadosRemovidos
        ? "Os dados inválidos do carrinho foram removidos."
        : "Os dados do carrinho são inválidos e não puderam ser removidos do navegador.",
    );
    return [];
  }

  if (!Array.isArray(itensSalvos)) {
    const dadosRemovidos = limparCarrinhoInvalido();
    mostrarMensagemCarrinho(
      dadosRemovidos
        ? "Os dados inválidos do carrinho foram removidos."
        : "Os dados do carrinho são inválidos e não puderam ser removidos do navegador.",
    );
    return [];
  }

  const itensValidos = itensSalvos.filter(validarItemCarrinho);

  if (itensValidos.length !== itensSalvos.length) {
    const dadosSalvosAtualizados = salvarCarrinho(itensValidos);
    mostrarMensagemCarrinho(
      dadosSalvosAtualizados
        ? "Itens inválidos foram removidos do carrinho salvo."
        : "Itens inválidos foram ignorados, mas não foi possível atualizar o carrinho salvo.",
    );
  }

  return itensValidos;
}

function criarBotaoCarrinho(texto, acao, indice, rotulo, classe = "") {
  const botao = document.createElement("button");
  botao.type = "button";
  botao.dataset.acaoCarrinho = acao;
  botao.dataset.indice = String(indice);
  botao.textContent = texto;
  botao.setAttribute("aria-label", rotulo);

  if (classe) {
    botao.classList.add(classe);
  }

  return botao;
}

function criarElementoCarrinho(item, indice) {
  const artigo = document.createElement("article");
  artigo.classList.add("item-carrinho");

  const informacoes = document.createElement("div");
  const titulo = document.createElement("h3");
  titulo.textContent = `${item.nome} - ${item.tamanho}`;
  informacoes.appendChild(titulo);

  const acompanhamentos = document.createElement("p");
  acompanhamentos.textContent = `Acompanhamentos: ${
    item.acompanhamentos.length
      ? item.acompanhamentos.join(", ")
      : "Nenhum"
  }`;
  informacoes.appendChild(acompanhamentos);

  const adicionaisTexto = item.adicionais.length
    ? item.adicionais
        .map(
          (adicional) =>
            `${adicional.quantidade} × ${adicional.nome} (${formatarPreco(adicional.precoUnitario)} cada)`,
        )
        .join(", ")
    : "Nenhum";
  const adicionaisResumo = document.createElement("p");
  adicionaisResumo.textContent = `Adicionais: ${adicionaisTexto}`;
  informacoes.appendChild(adicionaisResumo);

  if (item.observacoes) {
    const observacoesResumo = document.createElement("p");
    observacoesResumo.textContent = `Observações: ${item.observacoes}`;
    informacoes.appendChild(observacoesResumo);
  }

  const totalLinha = paraCentavos(item.total) * item.quantidade;
  const preco = document.createElement("p");
  preco.classList.add("preco-item-carrinho");
  preco.textContent = `${formatarPreco(item.total)} por unidade · ${item.quantidade} un. · Total: ${formatarPreco(totalLinha / 100)}`;
  informacoes.appendChild(preco);
  artigo.appendChild(informacoes);

  const controles = document.createElement("div");
  controles.classList.add("controles-item-carrinho");

  const diminuir = criarBotaoCarrinho(
    "−",
    "diminuir",
    indice,
    `Diminuir quantidade de ${item.nome}`,
  );
  diminuir.disabled = item.quantidade <= 1;
  controles.appendChild(diminuir);

  const quantidade = document.createElement("span");
  quantidade.textContent = String(item.quantidade);
  quantidade.setAttribute("aria-label", `Quantidade: ${item.quantidade}`);
  controles.appendChild(quantidade);

  controles.appendChild(
    criarBotaoCarrinho(
      "+",
      "aumentar",
      indice,
      `Aumentar quantidade de ${item.nome}`,
    ),
  );
  controles.appendChild(
    criarBotaoCarrinho(
      "Remover",
      "remover",
      indice,
      `Remover ${item.nome} do carrinho`,
      "btn-remover-carrinho",
    ),
  );

  artigo.appendChild(controles);
  return artigo;
}

function renderizarCarrinho() {
  itensCarrinho.replaceChildren();
  carrinhoVazio.hidden = carrinho.length > 0;

  carrinho.forEach((item, indice) => {
    itensCarrinho.appendChild(criarElementoCarrinho(item, indice));
  });

  const quantidadeTotal = carrinho.reduce(
    (total, item) => total + item.quantidade,
    0,
  );
  contadorCarrinho.textContent = String(quantidadeTotal);
  contadorCarrinho.setAttribute(
    "aria-label",
    `${quantidadeTotal} ${
      quantidadeTotal === 1 ? "unidade" : "unidades"
    } no carrinho`,
  );

  const subtotalEmCentavos = calcularSubtotalCarrinhoCentavos();
  const valorFormatado = formatarPreco(subtotalEmCentavos / 100);
  subtotalCarrinho.textContent = valorFormatado;
  totalCarrinho.textContent = valorFormatado;
  atualizarResumoCheckout();
}

// Personalização de produtos

document.querySelectorAll(".btn-escolher").forEach((botao) => {
  botao.addEventListener("click", () => {
    produtoAtual = {
      nome: botao.dataset.nome,
      tamanho: botao.dataset.tamanho,
      preco: Number(botao.dataset.preco),
    };

    acompanhamentosSelecionados = [];

    quantidadesAdicionais = {};

    adicionais.forEach((adicional) => {
      quantidadesAdicionais[adicional.nome] = 0;
    });

    nomeModal.textContent = produtoAtual.nome;

    tamanhoModal.textContent = produtoAtual.tamanho;

    observacoes.value = "";

    mensagemModal.textContent = "";

    renderizarAcompanhamentos();

    renderizarAdicionais();

    atualizarPreco();

    modal.showModal();
  });
});

// MOSTRAR ACOMPANHAMENTOS GRATUITOS

function renderizarAcompanhamentos() {
  acompanhamentosContainer.replaceChildren();

  acompanhamentos.forEach((nome) => {
    const opcao = document.createElement("div");
    opcao.classList.add("opcao-acompanhamento");

    const label = document.createElement("label");
    const checkbox = document.createElement("input");
    checkbox.type = "checkbox";
    checkbox.value = nome;
    checkbox.classList.add("checkbox-acompanhamento");
    label.appendChild(checkbox);
    label.appendChild(document.createTextNode(nome));

    opcao.appendChild(label);
    acompanhamentosContainer.appendChild(opcao);
  });

  atualizarContadorGratis();
}

// CONTROLAR SELEÇÃO DOS ACOMPANHAMENTOS

acompanhamentosContainer.addEventListener("change", (evento) => {
  if (!evento.target.classList.contains("checkbox-acompanhamento")) {
    return;
  }

  const nome = evento.target.value;

  const limite = limitesPorTamanho[produtoAtual.tamanho];

  if (evento.target.checked) {
    if (acompanhamentosSelecionados.length >= limite) {
      evento.target.checked = false;

      mensagemModal.textContent = `Você pode escolher até ${limite} acompanhamentos gratuitos.`;

      return;
    }

    acompanhamentosSelecionados.push(nome);
  } else {
    acompanhamentosSelecionados = acompanhamentosSelecionados.filter(
      (item) => item !== nome,
    );
  }

  mensagemModal.textContent = "";

  atualizarContadorGratis();
});

// ATUALIZAR CONTADOR DE ACOMPANHAMENTOS

function atualizarContadorGratis() {
  const limite = limitesPorTamanho[produtoAtual.tamanho];

  contadorGratis.textContent = `${acompanhamentosSelecionados.length} de ${limite} selecionados`;
}

// MOSTRAR ADICIONAIS PAGOS

function renderizarAdicionais() {
  adicionaisContainer.replaceChildren();

  adicionais.forEach((adicional, indice) => {
    const item = document.createElement("div");
    item.classList.add("adicional-item");

    const informacoes = document.createElement("div");
    const nome = document.createElement("strong");
    nome.textContent = adicional.nome;
    informacoes.appendChild(nome);

    const preco = document.createElement("p");
    preco.textContent = `${formatarPreco(adicional.preco)} por unidade`;
    informacoes.appendChild(preco);
    item.appendChild(informacoes);

    const controles = document.createElement("div");
    controles.classList.add("controle-quantidade");

    [
      ["diminuir", "−", "Diminuir"],
      ["aumentar", "+", "Aumentar"],
    ].forEach(([acao, texto, rotulo]) => {
      const botao = document.createElement("button");
      botao.type = "button";
      botao.dataset.acao = acao;
      botao.dataset.nome = adicional.nome;
      botao.setAttribute("aria-label", `${rotulo} quantidade de ${adicional.nome}`);
      botao.textContent = texto;
      controles.appendChild(botao);
    });

    const quantidade = document.createElement("span");
    quantidade.id = `quantidade-${indice}`;
    quantidade.setAttribute("aria-live", "polite");
    quantidade.setAttribute("aria-atomic", "true");
    quantidade.textContent = "0";
    controles.insertBefore(quantidade, controles.lastChild);

    item.appendChild(controles);

    adicionaisContainer.appendChild(item);
  });
}

// CONTROLAR QUANTIDADE DOS ADICIONAIS

adicionaisContainer.addEventListener("click", (evento) => {
  const botao = evento.target.closest("button[data-acao]");

  if (!botao) {
    return;
  }

  const nome = botao.dataset.nome;

  const acao = botao.dataset.acao;

  if (acao === "aumentar") {
    quantidadesAdicionais[nome]++;
  }

  if (acao === "diminuir" && quantidadesAdicionais[nome] > 0) {
    quantidadesAdicionais[nome]--;
  }

  const indice = adicionais.findIndex((item) => item.nome === nome);

  document.getElementById(`quantidade-${indice}`).textContent =
    quantidadesAdicionais[nome];

  atualizarPreco();
});

// CALCULAR PREÇO TOTAL

function atualizarPreco() {
  let totalCentavos = paraCentavos(produtoAtual.preco);

  adicionais.forEach((adicional) => {
    const quantidade = quantidadesAdicionais[adicional.nome];

    totalCentavos += quantidade * paraCentavos(adicional.preco);
  });

  precoTotal.textContent = formatarPreco(totalCentavos / 100);
}

// PREPARAR PRODUTO CONFIGURADO PARA O PRÓXIMO FLUXO

function criarProdutoConfigurado() {
  let totalCentavos = paraCentavos(produtoAtual.preco);

  const adicionaisEscolhidos = [];

  adicionais.forEach((adicional) => {
    const quantidade = quantidadesAdicionais[adicional.nome];

    if (quantidade > 0) {
      adicionaisEscolhidos.push({
        nome: adicional.nome,
        quantidade: quantidade,
        precoUnitario: adicional.preco,
      });

      totalCentavos += quantidade * paraCentavos(adicional.preco);
    }
  });

  const produtoConfigurado = {
    nome: produtoAtual.nome,

    tamanho: produtoAtual.tamanho,

    precoBase: produtoAtual.preco,

    acompanhamentos: [...acompanhamentosSelecionados],

    adicionais: adicionaisEscolhidos,

    observacoes: observacoes.value.trim(),

    total: totalCentavos / 100,
  };

  return produtoConfigurado;
}

// Eventos da personalização, carrinho e checkout

adicionarProduto.addEventListener("click", () => {
  const produtoConfigurado = criarProdutoConfigurado();

  carrinho.push({
    ...produtoConfigurado,
    quantidade: 1,
  });

  const salvo = salvarCarrinho(carrinho);
  renderizarCarrinho();
  mostrarMensagemCarrinho(
    salvo
      ? `${produtoConfigurado.nome} (${produtoConfigurado.tamanho}) foi adicionado ao carrinho.`
      : "O produto foi adicionado nesta sessão, mas não foi possível salvar o carrinho no navegador.",
  );
  modal.close();
  mostrarEtapaPedido(1);
});

// FECHAR MODAL

fecharModal.addEventListener("click", () => {
  modal.close();
});

modal.addEventListener("keydown", (evento) => {
  if (evento.key === "Escape") {
    evento.preventDefault();
    modal.close();
  }
});

modal.addEventListener("click", (evento) => {
  if (evento.target === modal) {
    modal.close();
  }
});

itensCarrinho.addEventListener("click", (evento) => {
  const botao = evento.target.closest("button[data-acao-carrinho]");

  if (!botao) {
    return;
  }

  const indice = Number(botao.dataset.indice);
  const item = carrinho[indice];

  if (!Number.isInteger(indice) || indice < 0 || !item) {
    mostrarMensagemCarrinho(
      "Não foi possível atualizar esse item. Recarregue a página e tente novamente.",
    );
    return;
  }

  const acao = botao.dataset.acaoCarrinho;

  if (acao === "aumentar") {
    const novaQuantidade = item.quantidade + 1;

    if (!Number.isSafeInteger(novaQuantidade)) {
      mostrarMensagemCarrinho("A quantidade máxima desse item foi atingida.");
      return;
    }

    item.quantidade = novaQuantidade;
  } else if (acao === "diminuir" && item.quantidade > 1) {
    item.quantidade--;
  } else if (acao === "remover") {
    carrinho.splice(indice, 1);
  } else {
    return;
  }

  const salvo = salvarCarrinho(carrinho);
  renderizarCarrinho();
  mostrarMensagemCarrinho(
    salvo
      ? "Carrinho atualizado."
      : "Carrinho atualizado nesta sessão, mas não foi possível salvar os dados no navegador.",
  );
});

checkoutModalidade.addEventListener("change", () => {
  mensagemCheckout.textContent = "";
  atualizarCamposCheckout();
});

checkoutPagamento.addEventListener("change", () => {
  mensagemCheckout.textContent = "";
  atualizarCamposCheckout();
});

precisaTroco.addEventListener("change", () => {
  mensagemCheckout.textContent = "";
  atualizarCamposCheckout();
});

checkoutForm.addEventListener("input", () => {
  mensagemCheckout.textContent = "";
});

checkoutForm.addEventListener("submit", (evento) => {
  evento.preventDefault();
  mensagemCheckout.textContent = "";
  atualizarCamposCheckout();

  if (carrinho.length === 0) {
    mensagemCheckout.textContent =
      "Adicione ao menos um produto antes de validar o pedido.";
    return;
  }

  if (!checkoutForm.reportValidity()) {
    mensagemCheckout.textContent =
      "Preencha os campos obrigatórios para continuar.";
    return;
  }

  const camposObrigatorios = [
    checkoutNome,
    checkoutTelefone,
    ...(checkoutModalidade.value === "entrega"
      ? [checkoutBairro, checkoutEndereco, checkoutNumero]
      : []),
  ];

  const campoVazio = camposObrigatorios.find(
    (campo) => !campo.value.trim(),
  );

  if (campoVazio) {
    campoVazio.focus();
    mensagemCheckout.textContent =
      "Preencha os campos obrigatórios para continuar.";
    return;
  }

  const resumo = atualizarResumoCheckout();

  if (checkoutPagamento.value === "dinheiro" && precisaTroco.checked) {
    const valorTrocoCentavos = valorInformadoEmCentavos(checkoutTroco.value);
    const valorMinimoTrocoCentavos =
      resumo.total === null ? resumo.subtotal : resumo.total;

    if (valorTrocoCentavos === null) {
      checkoutTroco.focus();
      mensagemCheckout.textContent =
        "Informe um valor válido para calcular o troco.";
      return;
    }

    if (valorTrocoCentavos < valorMinimoTrocoCentavos) {
      checkoutTroco.focus();
      mensagemCheckout.textContent =
        checkoutModalidade.value === "entrega"
          ? "O valor do troco precisa ser igual ou maior que o subtotal dos produtos; a taxa será confirmada pelo atendente."
          : "O valor informado para o troco precisa ser igual ou maior que o total do pedido.";
      return;
    }
  }

  if (!WHATSAPP_LOJA) {
    mensagemCheckout.textContent =
      "O recebimento de pedidos pelo WhatsApp ainda não está disponível.";
    return;
  }

  const mensagemPedido = gerarMensagemPedidoWhatsApp(resumo);
  const urlWhatsApp = criarUrlWhatsApp(mensagemPedido);

  if (!urlWhatsApp) {
    mensagemCheckout.textContent =
      "A configuração do WhatsApp da loja é inválida. O pedido não foi enviado.";
    return;
  }

  abrirWhatsApp(urlWhatsApp);
  mensagemCheckout.textContent =
    "Revise os dados e confirme o envio no WhatsApp. O pedido ainda não foi enviado.";
});

carrinho = carregarCarrinho();
renderizarCarrinho();
atualizarCamposCheckout();
mostrarEtapaPedido(0);
