document.addEventListener('DOMContentLoaded', function() {
  const cabecalho = document.getElementById('cabecalho-principal');
  const logoHeader = document.getElementById('header-logo');

  function checarScrollHeader() {
    if (cabecalho) {
      if (window.scrollY > 60) {
        cabecalho.classList.add('com-scroll');
        if (logoHeader) logoHeader.src = '../imgs/meunome.png';
      } else {
        cabecalho.classList.remove('com-scroll');
        if (logoHeader) logoHeader.src = '../imgs/seunome.png';
      }
    }
  }
  const btnMenuMobile = document.getElementById('btn-menu-mobile');
  const navMenuMobile = document.getElementById('menu-links');

  if (btnMenuMobile && navMenuMobile) {
    btnMenuMobile.addEventListener('click', (e) => {
      e.stopPropagation();
      const aberto = navMenuMobile.classList.toggle('ativo');
      navMenuMobile.classList.toggle('aberto', aberto);
      btnMenuMobile.classList.toggle('ativo', aberto);
      btnMenuMobile.setAttribute('aria-expanded', String(aberto));
    });

    navMenuMobile.querySelectorAll('a').forEach((link) => {
      link.addEventListener('click', () => {
        navMenuMobile.classList.remove('ativo', 'aberto');
        btnMenuMobile.classList.remove('ativo');
        btnMenuMobile.setAttribute('aria-expanded', 'false');
      });
    });

    document.addEventListener('click', (e) => {
      if (!e.target.closest('#cabecalho-principal')) {
        navMenuMobile.classList.remove('ativo', 'aberto');
        btnMenuMobile.classList.remove('ativo');
        btnMenuMobile.setAttribute('aria-expanded', 'false');
      }
    });
  }

  window.addEventListener('scroll', checarScrollHeader);
  checarScrollHeader();
});

const dadosPedidosBase = {
  "MA-2026-7102": {
    codigo: "MA-2026-7102",
    status: "A caminho",
    produto: "Bermuda Praia Ilha Tropical",
    transportadora: "Correios (SEDEX)",
    previsao: "06 de dezembro de 2026",
    passoAtual: 5,
    historico: [
      { status: "Saiu para entrega ao destinatário", data: "02 dez - 09:10", local: "Unidade de Distribuição — Uberlândia, MG" },
      { status: "Em trânsito entre unidades", data: "01 dez - 18:40", local: "Centro Logístico — Belo Horizonte, MG" },
      { status: "Pedido despachado", data: "30 nov - 14:15", local: "Armazém Maré Alta — Uberlândia, MG" }
    ]
  },
  "MA-2026-8841": {
    codigo: "MA-2026-8841",
    status: "Em trânsito",
    produto: "Biquíni Cortininha Sol + Maiô Estrela Degradê",
    transportadora: "Jadlog Express",
    previsao: "08 de dezembro de 2026",
    passoAtual: 4,
    historico: [
      { status: "Em trânsito", data: "02 dez - 07:20", local: "Unidade de Tratamento — Ribeirão Preto, SP" },
      { status: "Pedido Enviado", data: "01 dez - 11:05", local: "Armazém Maré Alta — Uberlândia, MG" }
    ]
  }
};

document.addEventListener("DOMContentLoaded", () => {
  const formRastreio = document.getElementById("form-rastreio");
  const inputCodigo = document.getElementById("input-codigo-rastreio");
  const visaoInicial = document.getElementById("visao-inicial");
  const visaoResultado = document.getElementById("visao-resultado");
  const btnVoltar = document.getElementById("btn-voltar-codigos");

  function obterTodosPedidos() {
    const salvos = JSON.parse(localStorage.getItem("mare_alta_pedidos")) || {};
    return { ...dadosPedidosBase, ...salvos };
  }

  function exibirResultado(dados) {
    document.getElementById("res-codigo-pedido").innerText = dados.codigo;
    document.getElementById("res-status-tag").innerText = dados.status;
    document.getElementById("res-produtos").innerText = dados.produto;
    document.getElementById("res-transportadora").innerText = dados.transportadora;
    document.getElementById("res-previsao").innerText = dados.previsao;

    const totalEtapas = 6;
    const porcentagem = ((dados.passoAtual - 1) / (totalEtapas - 1)) * 100;
    document.getElementById("res-barra-progresso").style.width = `${porcentagem}%`;

    const itensEtapa = document.querySelectorAll(".etapa-item");
    itensEtapa.forEach((item) => {
      const step = parseInt(item.getAttribute("data-step"), 10);
      item.classList.remove("ativo", "concluido");
      if (step < dados.passoAtual) {
        item.classList.add("concluido");
      } else if (step === dados.passoAtual) {
        item.classList.add("ativo");
      }
    });

    const containerHistorico = document.getElementById("res-historico-lista");
    containerHistorico.innerHTML = "";

    dados.historico.forEach((hist) => {
      const itemEl = document.createElement("div");
      itemEl.className = "item-historico";
      itemEl.innerHTML = `
        <div class="ponto-timeline"></div>
        <div class="status-historico">${hist.status}</div>
        <div class="detalhes-historico">${hist.data} — ${hist.local}</div>
      `;
      containerHistorico.appendChild(itemEl);
    });

    visaoInicial.classList.add("oculto");
    setTimeout(() => {
      visaoResultado.classList.remove("oculto");
    }, 200);
  }

  // Se acabou de finalizar uma compra no carrinho, exibe o pedido gerado automaticamente
  const ultimoPedido = localStorage.getItem("mare_alta_ultimo_pedido");
  if (ultimoPedido && inputCodigo) {
    const todos = obterTodosPedidos();
    if (todos[ultimoPedido]) {
      inputCodigo.value = ultimoPedido;
      localStorage.removeItem("mare_alta_ultimo_pedido");
      exibirResultado(todos[ultimoPedido]);
    }
  }

  if (formRastreio) {
    formRastreio.addEventListener("submit", (e) => {
      e.preventDefault();
      const codigoDig = inputCodigo.value.trim().toUpperCase();
      const todosPedidos = obterTodosPedidos();
      const pedidoEncontrado = todosPedidos[codigoDig];

      if (pedidoEncontrado) {
        exibirResultado(pedidoEncontrado);
      } else {
        const codigosDisponiveis = Object.keys(todosPedidos).join(", ");
        alert(`Código não encontrado. Códigos disponíveis para teste: ${codigosDisponiveis}`);
      }
    });
  }

  if (btnVoltar) {
    btnVoltar.addEventListener("click", () => {
      visaoResultado.classList.add("oculto");
      setTimeout(() => {
        visaoInicial.classList.remove("oculto");
        inputCodigo.value = "";
        inputCodigo.focus();
      }, 200);
    });
  }
});
