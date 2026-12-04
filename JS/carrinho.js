document.addEventListener("DOMContentLoaded", async () => {
  const cabecalho = document.getElementById("cabecalho-principal");
  const logoHeader = document.getElementById("header-logo");

  function checarScrollHeader() {
    if (cabecalho) {
      if (window.scrollY > 60) {
        cabecalho.classList.add("com-scroll");
        if (logoHeader) logoHeader.src = "../imgs/meunome.png";
      } else {
        cabecalho.classList.remove("com-scroll");
        if (logoHeader) logoHeader.src = "../imgs/seunome.png";
      }
    }
  }

  window.addEventListener("scroll", checarScrollHeader);
  checarScrollHeader();

  let dadosBanco = JSON.parse(localStorage.getItem("mare_alta_db"));
  if (!dadosBanco || !Array.isArray(dadosBanco.Produto) || !Array.isArray(dadosBanco.Estoque)) {
    try {
      const response = await fetch("../JSON/produtos.json");
      const data = await response.json();
      dadosBanco = data.Mare_Alta;
      localStorage.setItem("mare_alta_db", JSON.stringify(dadosBanco));
    } catch (error) {
      dadosBanco = { Produto: [], Categoria: [], Estoque: [] };
    }
  }

  const cartListContainer = document.getElementById("cart-items-list");
  const selectAllCheckbox = document.getElementById("select-all");
  const totalPriceElement = document.getElementById("total-price");
  const subtotalPriceElement = document.getElementById("subtotal-price");
  const qtdItensSelecionadosEl = document.getElementById("qtd-itens-selecionados");
  const cartCountPill = document.getElementById("cart-count-pill");
  const selectedThumbsContainer = document.getElementById("selected-thumbs");
  const btnRemoveSelected = document.getElementById("btn-remove-selected");

  let carrinho = JSON.parse(localStorage.getItem("mare_alta_carrinho")) || [];
  let filtroVisualizacao = "todos";
  let valorFretePadrao = 0;
  let valorFreteExpresso = 29.90;
  let tipoFreteSelecionado = "padrao";
  let cepCalculadoValido = false;
  let ultimoItemRemovido = null;

  // Catálogo de cupons do usuário (padrão + extras salvos no perfil/localStorage)
  const cuponsBase = [
    { codigo: "MARE10", tipo: "percentual", valor: 10, minimo: 0, descricao: "10% OFF em toda a loja" },
    { codigo: "VERAO15", tipo: "percentual", valor: 15, minimo: 250, descricao: "15% OFF em compras acima de R$ 250,00" },
    { codigo: "VERAO40", tipo: "fixo", valor: 40, minimo: 320, descricao: "R$ 40,00 OFF em compras acima de R$ 320,00" },
    { codigo: "FRETEZERO", tipo: "frete", valor: 0, minimo: 0, descricao: "Frete Grátis no envio padrão" }
  ];

  function obterCuponsDoUsuario() {
    const extras = JSON.parse(localStorage.getItem("mare_alta_meus_cupons")) || [];
    const mapa = new Map();
    [...cuponsBase, ...extras].forEach(c => {
      if (c && c.codigo) mapa.set(String(c.codigo).toUpperCase(), c);
    });
    return Array.from(mapa.values());
  }

  let cupomAtivo = null;
  const codigoCupomSalvo = localStorage.getItem("mare_alta_cupom_ativo");
  if (codigoCupomSalvo) {
    cupomAtivo = obterCuponsDoUsuario().find(c => c.codigo === codigoCupomSalvo) || null;
  }

  const placeholderImage =
    'data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" width="100" height="100" viewBox="0 0 100 100"><rect width="100%" height="100%" fill="%23e8e8e8"/><text x="50%" y="50%" dominant-baseline="middle" text-anchor="middle" fill="%23888888" font-size="11" font-family="sans-serif">Sem Imagem</text></svg>';

  function formatarMoeda(valor) {
    return `R$ ${Number(valor || 0).toFixed(2).replace(".", ",")}`;
  }

  function notificarCarrinho(mensagem, permitirDesfazer = false) {
    let toast = document.getElementById("toast-carrinho");
    if (!toast) {
      toast = document.createElement("div");
      toast.id = "toast-carrinho";
      toast.className = "toast-carrinho";
      document.body.appendChild(toast);
    }

    toast.innerHTML = `<span>${mensagem}</span>` +
      (permitirDesfazer ? `<button type="button" class="btn-desfazer-toast" id="btn-desfazer-remocao">Desfazer</button>` : "");

    toast.style.display = "flex";
    toast.classList.add("ativo");

    if (permitirDesfazer) {
      document.getElementById("btn-desfazer-remocao")?.addEventListener("click", () => {
        if (ultimoItemRemovido) {
          carrinho.splice(ultimoItemRemovido.index, 0, ultimoItemRemovido.item);
          ultimoItemRemovido = null;
          salvarCarrinho();
          recalcularFreteSePreenchido();
          renderizarCarrinho();
          toast.classList.remove("ativo");
          toast.style.display = "none";
        }
      });
    }

    clearTimeout(toast.timer);
    toast.timer = setTimeout(() => {
      toast.classList.remove("ativo");
      toast.style.display = "none";
      ultimoItemRemovido = null;
    }, permitirDesfazer ? 5000 : 3200);
  }

  function salvarCarrinho() {
    localStorage.setItem("mare_alta_carrinho", JSON.stringify(carrinho));
    if (typeof window.atualizarBadgeCarrinho === "function") window.atualizarBadgeCarrinho();
  }

  function ajustarCaminhoImg(caminho) {
    if (!caminho) return placeholderImage;
    if (caminho.startsWith("http") || caminho.startsWith("data:") || caminho.startsWith("../")) {
      return caminho;
    }
    return `../${caminho}`;
  }

  function obterGradeEstoqueItem(item) {
    if (dadosBanco && Array.isArray(dadosBanco.Produto) && Array.isArray(dadosBanco.Estoque)) {
      const prod = dadosBanco.Produto.find(p => p.nome_prod.trim().toLowerCase() === String(item.nome).trim().toLowerCase());
      if (prod) {
        const reg = dadosBanco.Estoque.find(e => Number(e.cod_prod) === Number(prod.cod_prod));
        if (reg && reg.grade_estoque && typeof reg.grade_estoque === "object") {
          return reg.grade_estoque;
        }
        if (reg) {
          const total = Number(reg.quantidade_esto) || 0;
          const base = Math.max(1, Math.floor(total / 5));
          return { PP: base, P: base, M: Math.max(1, total - base * 4), G: base, GG: base };
        }
      }
    }
    const fallbackMax = Number(item.estoqueMax) || 5;
    return { PP: fallbackMax, P: fallbackMax, M: fallbackMax, G: fallbackMax, GG: fallbackMax };
  }

  function sincronizarEstoqueCarrinho() {
    let houveAjuste = false;
    carrinho.forEach(item => {
      const grade = obterGradeEstoqueItem(item);
      const tamanhos = Object.keys(grade);
      let tamAtual = item.tamanho || "M";

      if (!Object.prototype.hasOwnProperty.call(grade, tamAtual) || Number(grade[tamAtual]) <= 0) {
        const primeiroDisponivel = tamanhos.find(t => Number(grade[t]) > 0);
        if (primeiroDisponivel) {
          tamAtual = primeiroDisponivel;
          item.tamanho = tamAtual;
          houveAjuste = true;
        }
      }

      const maxDisponivel = Math.max(1, Number(grade[tamAtual]) || 1);
      item.estoqueMax = Number(grade[tamAtual]) || 0;

      if (Number(item.quantidade) > maxDisponivel) {
        item.quantidade = maxDisponivel;
        houveAjuste = true;
      }
    });

    if (houveAjuste) salvarCarrinho();
  }

  sincronizarEstoqueCarrinho();

  // ==========================================
  // LÓGICA DE CUPONS
  // ==========================================
  function calcularDescontoCupom(subtotal) {
    if (!cupomAtivo || subtotal <= 0) return 0;
    if (subtotal < Number(cupomAtivo.minimo || 0)) return 0;
    if (cupomAtivo.tipo === "percentual") {
      return subtotal * (Number(cupomAtivo.valor) / 100);
    }
    if (cupomAtivo.tipo === "fixo") {
      return Math.min(subtotal, Number(cupomAtivo.valor));
    }
    return 0;
  }

  function renderizarListaMeusCupons() {
    const listaEl = document.getElementById("meus-cupons-lista");
    if (!listaEl) return;

    const cupons = obterCuponsDoUsuario();
    listaEl.innerHTML = cupons.map(c => {
      const aplicado = cupomAtivo && cupomAtivo.codigo === c.codigo;
      return `
        <div class="cupom-card-item ${aplicado ? "em-uso" : ""}">
          <div class="cupom-card-info">
            <strong>${c.codigo}</strong>
            <span>${c.descricao}</span>
          </div>
          <button type="button" class="btn-usar-cupom-lista ${aplicado ? "aplicado" : ""}" data-codigo="${c.codigo}">
            ${aplicado ? "Aplicado ✓" : "Usar"}
          </button>
        </div>
      `;
    }).join("");

    listaEl.querySelectorAll(".btn-usar-cupom-lista").forEach(btn => {
      btn.addEventListener("click", () => {
        aplicarCupomPorCodigo(btn.dataset.codigo);
      });
    });
  }

  function aplicarCupomPorCodigo(codigoDigitado) {
    const codigo = String(codigoDigitado || "").trim().toUpperCase();
    const feedbackEl = document.getElementById("cupom-feedback");
    const subtotal = obterSubtotalSelecionado();

    if (!codigo) {
      if (feedbackEl) {
        feedbackEl.textContent = "Digite ou escolha um cupom acima.";
        feedbackEl.style.color = "#b91c1c";
      }
      return;
    }

    const encontrado = obterCuponsDoUsuario().find(c => c.codigo === codigo);
    if (!encontrado) {
      if (feedbackEl) {
        feedbackEl.textContent = `Cupom "${codigo}" não encontrado ou expirado.`;
        feedbackEl.style.color = "#b91c1c";
      }
      return;
    }

    if (subtotal < Number(encontrado.minimo || 0)) {
      const falta = Number(encontrado.minimo) - subtotal;
      if (feedbackEl) {
        feedbackEl.textContent = `Adicione mais ${formatarMoeda(falta)} em itens selecionados para usar ${encontrado.codigo}.`;
        feedbackEl.style.color = "#b45309";
      }
      return;
    }

    cupomAtivo = encontrado;
    localStorage.setItem("mare_alta_cupom_ativo", cupomAtivo.codigo);
    const inputCupom = document.getElementById("input-cupom");
    if (inputCupom) inputCupom.value = cupomAtivo.codigo;

    if (feedbackEl) {
      feedbackEl.textContent = `Cupom ${cupomAtivo.codigo} aplicado com sucesso!`;
      feedbackEl.style.color = "#15803d";
    }

    recalcularFreteSePreenchido();
    renderizarListaMeusCupons();
    updateCartSummary();
  }

  function removerCupomAtivo() {
    cupomAtivo = null;
    localStorage.removeItem("mare_alta_cupom_ativo");
    const inputCupom = document.getElementById("input-cupom");
    const feedbackEl = document.getElementById("cupom-feedback");
    if (inputCupom) inputCupom.value = "";
    if (feedbackEl) feedbackEl.textContent = "";
    recalcularFreteSePreenchido();
    renderizarListaMeusCupons();
    updateCartSummary();
  }

  document.getElementById("btn-aplicar-cupom")?.addEventListener("click", () => {
    aplicarCupomPorCodigo(document.getElementById("input-cupom")?.value);
  });

  document.getElementById("input-cupom")?.addEventListener("keydown", (e) => {
    if (e.key === "Enter") {
      e.preventDefault();
      aplicarCupomPorCodigo(e.target.value);
    }
  });

  document.getElementById("btn-remover-cupom")?.addEventListener("click", removerCupomAtivo);

  document.getElementById("btn-toggle-meus-cupons")?.addEventListener("click", (e) => {
    const btn = e.currentTarget;
    const listaEl = document.getElementById("meus-cupons-lista");
    if (!listaEl) return;
    const aberto = listaEl.style.display !== "none";
    listaEl.style.display = aberto ? "none" : "flex";
    btn.classList.toggle("aberto", !aberto);
    if (!aberto) renderizarListaMeusCupons();
  });

  // ==========================================
  // RENDERIZAÇÃO DOS ITENS DO CARRINHO
  // ==========================================
  function renderizarCarrinho() {
    if (!cartListContainer) return;

    const totalUnidades = carrinho.reduce((acc, item) => acc + (Number(item.quantidade) || 1), 0);
    if (cartCountPill) {
      cartCountPill.textContent = `${totalUnidades} ${totalUnidades === 1 ? "item" : "itens"}`;
    }

    const itensParaExibir = carrinho
      .map((item, index) => ({ item, index }))
      .filter(({ item }) => filtroVisualizacao === "todos" || item.selecionado !== false);

    if (carrinho.length === 0) {
      cartListContainer.innerHTML = `
        <div class="cart-empty-state">
          <p>Seu carrinho está vazio no momento.</p>
          <a href="colecao.html" class="btn-explorar">Explorar Coleção</a>
        </div>
      `;
      updateCartSummary();
      return;
    }

    if (itensParaExibir.length === 0) {
      cartListContainer.innerHTML = `
        <div class="cart-empty-state">
          <p>Nenhum item marcado como selecionado no momento.</p>
        </div>
      `;
      updateCartSummary();
      return;
    }

    cartListContainer.innerHTML = itensParaExibir.map(({ item, index }) => {
      const precoUnit = Number(item.preco) || 0;
      const precoFormatado = precoUnit.toFixed(2).replace(".", ",");
      const grade = obterGradeEstoqueItem(item);
      const listaTamanhos = Object.keys(grade);
      const tamanhoAtual = item.tamanho || listaTamanhos[0] || "M";
      const estoqueTamanhoAtual = Math.max(0, Number(grade[tamanhoAtual]) || 0);
      const maxPermitido = Math.max(1, estoqueTamanhoAtual);
      const qtdAtual = Math.min(Number(item.quantidade) || 1, maxPermitido);
      const subtotalItem = formatarMoeda(precoUnit * qtdAtual);

      const opcoesTamanho = listaTamanhos.map(tam => {
        const qtdTam = Number(grade[tam]) || 0;
        const esgotado = qtdTam <= 0;
        return `
          <div class="dropdown-option ${tam === tamanhoAtual ? "active" : ""} ${esgotado ? "disabled" : ""}" data-value="${tam}">
            Tamanho: ${tam} ${esgotado ? "(Esgotado)" : `(${qtdTam} un.)`}
          </div>
        `;
      }).join("");

      const opcoesQtd = Array.from({ length: maxPermitido }, (_, i) => i + 1).map(num => `
        <div class="dropdown-option ${num === qtdAtual ? "active" : ""}" data-value="${num}">
          Qtd: ${num}${maxPermitido === 1 ? " (Última un.)" : ""}
        </div>
      `).join("");

      const textoEstoque = estoqueTamanhoAtual > 0
        ? `Disponível no tam. ${tamanhoAtual}: ${estoqueTamanhoAtual} ${estoqueTamanhoAtual === 1 ? "unidade" : "unidades"}`
        : `Tamanho ${tamanhoAtual} esgotado`;

      return `
        <div class="cart-item-card" data-index="${index}">
          <label class="custom-checkbox">
            <input type="checkbox" class="item-checkbox" data-index="${index}" ${item.selecionado !== false ? "checked" : ""}>
            <span class="checkmark"></span>
          </label>

          <div class="item-image">
            <img src="${ajustarCaminhoImg(item.img)}" alt="${item.nome}" class="cart-product-img">
          </div>

          <div class="item-details">
            <div class="item-title-row">
              <h3 class="item-title">${item.nome} — R$ ${precoFormatado}</h3>
              <button type="button" class="btn-delete-item" data-index="${index}" title="Remover do carrinho">
                <i class="fas fa-trash-alt"></i>
              </button>
            </div>

            <div class="item-subtotal-pill">Subtotal do item: ${subtotalItem}</div>
            <span class="item-stock-hint">${textoEstoque}</span>

            <div class="item-badges">
              <div class="custom-dropdown item-size-dropdown" data-index="${index}">
                <button type="button" class="dropdown-toggle">
                  <span>Tamanho: ${tamanhoAtual}</span>
                  <i class="fas fa-chevron-down"></i>
                </button>
                <div class="dropdown-menu">
                  ${opcoesTamanho}
                </div>
              </div>

              <div class="custom-dropdown item-qty-dropdown" data-index="${index}">
                <button type="button" class="dropdown-toggle">
                  <span>Qtd: ${qtdAtual}</span>
                  <i class="fas fa-chevron-down"></i>
                </button>
                <div class="dropdown-menu">
                  ${opcoesQtd}
                </div>
              </div>
            </div>
          </div>
        </div>
      `;
    }).join("");

    vincularEventosCards();
    updateCartSummary();
  }

  function vincularEventosCards() {
    document.querySelectorAll(".item-checkbox").forEach((cb) => {
      cb.addEventListener("change", (e) => {
        const idx = Number(e.target.dataset.index);
        carrinho[idx].selecionado = e.target.checked;
        salvarCarrinho();
        recalcularFreteSePreenchido();
        if (filtroVisualizacao === "selecionados") {
          renderizarCarrinho();
        } else {
          updateCartSummary();
        }
      });
    });

    document.querySelectorAll(".btn-delete-item").forEach((btn) => {
      btn.addEventListener("click", (e) => {
        const idx = Number(e.currentTarget.dataset.index);
        const removido = carrinho[idx];
        ultimoItemRemovido = { index: idx, item: { ...removido } };
        carrinho.splice(idx, 1);
        salvarCarrinho();
        recalcularFreteSePreenchido();
        renderizarCarrinho();
        notificarCarrinho(`"${removido.nome}" removido do carrinho.`, true);
      });
    });

    document.querySelectorAll(".custom-dropdown").forEach((dropdown) => {
      const toggle = dropdown.querySelector(".dropdown-toggle");
      const options = dropdown.querySelectorAll(".dropdown-option:not(.disabled)");
      const idx = Number(dropdown.dataset.index);

      toggle.addEventListener("click", (e) => {
        e.stopPropagation();
        document.querySelectorAll(".custom-dropdown").forEach((d) => {
          if (d !== dropdown) d.classList.remove("open");
        });
        dropdown.classList.toggle("open");
      });

      options.forEach((option) => {
        option.addEventListener("click", (e) => {
          e.stopPropagation();
          dropdown.classList.remove("open");

          const valor = option.getAttribute("data-value");
          const item = carrinho[idx];
          const grade = obterGradeEstoqueItem(item);

          if (dropdown.classList.contains("item-qty-dropdown")) {
            const maxTam = Math.max(1, Number(grade[item.tamanho]) || 1);
            const novaQtd = parseInt(valor, 10);
            if (novaQtd > maxTam) {
              item.quantidade = maxTam;
              notificarCarrinho(`Limite máximo em estoque para o tam. ${item.tamanho}: ${maxTam} un.`);
            } else {
              item.quantidade = novaQtd;
            }
          } else if (dropdown.classList.contains("item-size-dropdown")) {
            const estoqueNovoTam = Number(grade[valor]) || 0;
            if (estoqueNovoTam <= 0) {
              notificarCarrinho(`O tamanho ${valor} está esgotado.`);
              return;
            }
            item.tamanho = valor;
            item.estoqueMax = estoqueNovoTam;
            if (item.quantidade > estoqueNovoTam) {
              item.quantidade = estoqueNovoTam;
              notificarCarrinho(`Quantidade ajustada para ${estoqueNovoTam} un. (estoque do tam. ${valor}).`);
            }
          }

          salvarCarrinho();
          recalcularFreteSePreenchido();
          renderizarCarrinho();
        });
      });
    });
  }

  function atualizarBarraFreteGratis(subtotal) {
    const meta = 299;
    const banner = document.getElementById("free-shipping-banner");
    const texto = document.getElementById("free-shipping-text");
    const percentEl = document.getElementById("free-shipping-percent");
    const fillEl = document.getElementById("free-shipping-fill");
    if (!banner || !texto || !fillEl) return;

    const percentual = Math.min(100, Math.round((subtotal / meta) * 100));
    fillEl.style.width = `${percentual}%`;
    if (percentEl) percentEl.textContent = `${percentual}%`;

    if (subtotal >= meta || (cupomAtivo && cupomAtivo.tipo === "frete")) {
      banner.classList.add("desbloqueado");
      texto.innerHTML = `Parabéns! Você desbloqueou <strong>Frete Grátis</strong> no envio padrão!`;
    } else {
      banner.classList.remove("desbloqueado");
      const falta = meta - subtotal;
      texto.innerHTML = `Faltam <strong>${formatarMoeda(falta)}</strong> em itens selecionados para você ganhar <strong>Frete Grátis</strong>!`;
    }
  }

  function obterValorFreteAtivo(subtotal) {
    if (subtotal <= 0 || !cepCalculadoValido) return 0;
    if (tipoFreteSelecionado === "expresso") return valorFreteExpresso;
    if (cupomAtivo && cupomAtivo.tipo === "frete") return 0;
    return subtotal >= 299 ? 0 : valorFretePadrao;
  }

  function updateCartSummary() {
    let subtotal = 0;
    let qtdSelecionada = 0;
    if (selectedThumbsContainer) selectedThumbsContainer.innerHTML = "";

    carrinho.forEach((item) => {
      if (item.selecionado !== false) {
        const price = Number(item.preco) || 0;
        const quantity = Number(item.quantidade) || 1;
        const size = item.tamanho || "M";

        subtotal += price * quantity;
        qtdSelecionada += quantity;

        if (selectedThumbsContainer) {
          const wrapper = document.createElement("div");
          wrapper.className = "thumb-wrapper";

          const thumb = document.createElement("img");
          thumb.src = ajustarCaminhoImg(item.img);
          thumb.alt = item.nome;
          thumb.addEventListener("error", function () {
            this.onerror = null;
            this.src = placeholderImage;
          });

          wrapper.appendChild(thumb);

          const sizeBadge = document.createElement("span");
          sizeBadge.className = "thumb-badge thumb-badge-size";
          sizeBadge.textContent = size;
          wrapper.appendChild(sizeBadge);

          if (quantity > 1) {
            const qtyBadge = document.createElement("span");
            qtyBadge.className = "thumb-badge thumb-badge-qty";
            qtyBadge.textContent = quantity;
            wrapper.appendChild(qtyBadge);
          }

          selectedThumbsContainer.appendChild(wrapper);
        }
      }
    });

    atualizarBarraFreteGratis(subtotal);

    if (btnRemoveSelected) {
      btnRemoveSelected.style.display = qtdSelecionada > 0 ? "inline-block" : "none";
    }

    // Valida se cupom ativo ainda atende ao valor mínimo
    if (cupomAtivo && subtotal > 0 && subtotal < Number(cupomAtivo.minimo || 0)) {
      const feedbackEl = document.getElementById("cupom-feedback");
      if (feedbackEl) {
        feedbackEl.textContent = `Cupom ${cupomAtivo.codigo} exige mínimo de ${formatarMoeda(cupomAtivo.minimo)}.`;
        feedbackEl.style.color = "#b45309";
      }
    }

    const descontoCupom = calcularDescontoCupom(subtotal);
    const cupomTagEl = document.getElementById("cupom-ativo-tag");
    const cupomTagTexto = document.getElementById("cupom-ativo-texto");
    const linhaDesconto = document.getElementById("linha-desconto-cupom");
    const labelDesconto = document.getElementById("label-desconto-cupom");
    const valorDescontoEl = document.getElementById("valor-desconto-cupom");

    if (cupomAtivo && subtotal > 0 && (descontoCupom > 0 || cupomAtivo.tipo === "frete")) {
      if (cupomTagEl && cupomTagTexto) {
        cupomTagEl.style.display = "flex";
        cupomTagTexto.textContent = cupomAtivo.tipo === "frete"
          ? `Cupom ${cupomAtivo.codigo}: Frete Grátis aplicado`
          : `Cupom ${cupomAtivo.codigo}: -${formatarMoeda(descontoCupom)}`;
      }
      if (linhaDesconto && descontoCupom > 0) {
        linhaDesconto.style.display = "flex";
        if (labelDesconto) labelDesconto.textContent = `Cupom (${cupomAtivo.codigo})`;
        if (valorDescontoEl) valorDescontoEl.textContent = `- ${formatarMoeda(descontoCupom)}`;
      } else if (linhaDesconto) {
        linhaDesconto.style.display = "none";
      }
    } else {
      if (cupomTagEl) cupomTagEl.style.display = "none";
      if (linhaDesconto) linhaDesconto.style.display = "none";
    }

    const freteFinal = obterValorFreteAtivo(subtotal);
    const totalFinal = subtotal > 0 ? Math.max(0, subtotal - descontoCupom) + freteFinal : 0;

    if (qtdItensSelecionadosEl) qtdItensSelecionadosEl.textContent = qtdSelecionada;
    if (subtotalPriceElement) subtotalPriceElement.textContent = formatarMoeda(subtotal);

    const valorFreteResumo = document.getElementById("valor-frete-resumo");
    if (valorFreteResumo) {
      if (!cepCalculadoValido || subtotal <= 0) {
        valorFreteResumo.textContent = "A calcular";
      } else if (freteFinal === 0) {
        valorFreteResumo.innerHTML = `<strong style="color:#15803d;">Grátis</strong>`;
      } else {
        valorFreteResumo.textContent = formatarMoeda(freteFinal);
      }
    }

    if (totalPriceElement) {
      totalPriceElement.textContent = formatarMoeda(totalFinal);
    }

    const pixHint = document.getElementById("pix-parcelas-hint");
    if (pixHint) {
      if (totalFinal > 0) {
        const valorPix = totalFinal * 0.95;
        const parcela10x = totalFinal / 10;
        pixHint.textContent = `${formatarMoeda(valorPix)} no PIX (5% OFF) ou 10x de ${formatarMoeda(parcela10x)} sem juros`;
      } else {
        pixHint.textContent = "5% OFF no PIX ou até 10x sem juros no cartão";
      }
    }

    if (selectAllCheckbox) {
      selectAllCheckbox.checked = carrinho.length > 0 && carrinho.every((item) => item.selecionado !== false);
    }
  }

  function obterSubtotalSelecionado() {
    return carrinho.reduce((acc, item) => {
      return item.selecionado !== false
        ? acc + (Number(item.preco) || 0) * (Number(item.quantidade) || 1)
        : acc;
    }, 0);
  }

  function calcularFretePorCep(cepDigitado) {
    if (typeof $ === "undefined") return;

    const cepLimpo = (cepDigitado || "").replace(/\D/g, "");
    const $resultado = $("#frete-resultado");
    const $opcoes = $("#frete-opcoes");
    const subtotalItens = obterSubtotalSelecionado();

    if (cepLimpo.length !== 8) {
      cepCalculadoValido = false;
      $opcoes.hide();
      $resultado.text("Digite um CEP válido com 8 números.").css("color", "#b91c1c");
      updateCartSummary();
      return;
    }

    $resultado.text("Calculando frete...").css("color", "#475569");

    $.getJSON(`https://viacep.com.br/ws/${cepLimpo}/json/`, function (dados) {
      if (dados.erro) {
        cepCalculadoValido = false;
        $opcoes.hide();
        $resultado.text("CEP não encontrado.").css("color", "#b91c1c");
        updateCartSummary();
        return;
      }

      cepCalculadoValido = true;
      const uf = dados.uf;
      let prazoPadrao = "5 a 10 dias úteis";
      let prazoExpresso = "2 a 4 dias úteis";

      if (uf === "MG") {
        valorFretePadrao = 15.90;
        valorFreteExpresso = 24.90;
        prazoPadrao = "2 a 4 dias úteis";
        prazoExpresso = "1 a 2 dias úteis";
      } else if (["SP", "RJ", "ES"].includes(uf)) {
        valorFretePadrao = 22.90;
        valorFreteExpresso = 34.90;
        prazoPadrao = "3 a 6 dias úteis";
        prazoExpresso = "1 a 3 dias úteis";
      } else {
        valorFretePadrao = 34.90;
        valorFreteExpresso = 49.90;
        prazoPadrao = "5 a 10 dias úteis";
        prazoExpresso = "2 a 5 dias úteis";
      }

      const gratisPadrao = subtotalItens >= 299 || (cupomAtivo && cupomAtivo.tipo === "frete");
      const textoPadrao = gratisPadrao ? "Grátis" : formatarMoeda(valorFretePadrao);

      $("#label-frete-padrao").html(`Padrão (${prazoPadrao}) — <strong>${textoPadrao}</strong>`);
      $("#label-frete-expresso").html(`Expresso SEDEX (${prazoExpresso}) — <strong>${formatarMoeda(valorFreteExpresso)}</strong>`);
      $opcoes.show();

      $resultado
        .html(`Destino: <strong>${dados.localidade}/${uf}</strong>`)
        .css("color", "#0f172a");

      updateCartSummary();
    }).fail(function () {
      cepCalculadoValido = false;
      $opcoes.hide();
      $resultado.text("Erro ao consultar CEP. Tente novamente.").css("color", "#b91c1c");
      updateCartSummary();
    });
  }

  function recalcularFreteSePreenchido() {
    if (typeof $ !== "undefined") {
      const cepAtual = $("#cep-carrinho").val();
      if (cepAtual && cepAtual.replace(/\D/g, "").length === 8) {
        calcularFretePorCep(cepAtual);
      }
    }
  }

  if (typeof $ !== "undefined") {
    $("#cep-carrinho").on("input", function () {
      let v = $(this).val().replace(/\D/g, "");
      if (v.length > 5) v = v.replace(/^(\d{5})(\d)/, "$1-$2");
      $(this).val(v);
    });

    $("#btn-calcular-frete").on("click", function () {
      calcularFretePorCep($("#cep-carrinho").val());
    });

    $(document).on("change", "input[name='tipo-frete']", function () {
      tipoFreteSelecionado = $(this).val();
      updateCartSummary();
    });

    const usuarioPerfil = JSON.parse(localStorage.getItem("usuarioLogado"));
    if (usuarioPerfil && usuarioPerfil.cep) {
      $("#cep-carrinho").val(usuarioPerfil.cep);
      calcularFretePorCep(usuarioPerfil.cep);
    }
  }

  // Filtros e remoção em lote
  document.querySelectorAll(".btn-filter").forEach(btn => {
    btn.addEventListener("click", () => {
      document.querySelectorAll(".btn-filter").forEach(b => b.classList.remove("active"));
      btn.classList.add("active");
      filtroVisualizacao = btn.dataset.filter || "todos";
      renderizarCarrinho();
    });
  });

  btnRemoveSelected?.addEventListener("click", () => {
    const antes = carrinho.length;
    carrinho = carrinho.filter(item => item.selecionado === false);
    const removidos = antes - carrinho.length;
    if (removidos > 0) {
      salvarCarrinho();
      recalcularFreteSePreenchido();
      renderizarCarrinho();
      notificarCarrinho(`${removidos} ${removidos === 1 ? "item removido" : "itens removidos"} do carrinho.`);
    }
  });

  if (selectAllCheckbox) {
    selectAllCheckbox.addEventListener("change", (e) => {
      carrinho.forEach((item) => {
        item.selecionado = e.target.checked;
      });
      salvarCarrinho();
      recalcularFreteSePreenchido();
      renderizarCarrinho();
    });
  }

  document.addEventListener("click", () => {
    document.querySelectorAll(".custom-dropdown").forEach((d) => {
      d.classList.remove("open");
    });
  });

  // ==========================================
  // CHECKOUT SIMULADO + BAIXA NO ESTOQUE
  // ==========================================
  function injetarCheckoutSimulado() {
    if (!document.getElementById("modal-checkout-simulado")) {
      document.body.insertAdjacentHTML("beforeend", `
        <div id="modal-checkout-simulado" style="position:fixed;inset:0;background:rgba(12,16,26,0.75);backdrop-filter:blur(6px);z-index:100000;display:none;align-items:center;justify-content:center;padding:20px;">
          <div style="background:#F8F3EA;color:#141722;width:100%;max-width:460px;border-radius:26px;padding:32px 28px;position:relative;box-shadow:0 24px 60px rgba(0,0,0,0.35);font-family:'Montserrat',sans-serif;">
            <button type="button" id="fechar-checkout" style="position:absolute;top:16px;right:20px;background:none;border:none;font-size:26px;cursor:pointer;color:#444;">×</button>
            <div id="checkout-etapa-form">
              <span style="font-size:11px;text-transform:uppercase;letter-spacing:1px;color:#178195;font-weight:700;">Checkout Simulado</span>
              <h3 style="font-family:'Playfair Display',serif;font-size:26px;margin:4px 0 14px 0;">Finalizar Pedido</h3>
              <p id="checkout-resumo-texto" style="font-size:14px;color:#333;margin-bottom:18px;line-height:1.6;"></p>
              <label style="display:block;font-size:12px;font-weight:600;margin-bottom:6px;">Forma de Pagamento</label>
              <select id="checkout-pagamento" style="width:100%;padding:12px 16px;border-radius:50px;border:1px solid #d6cbb9;background:#fff;font-family:'Montserrat',sans-serif;font-size:14px;margin-bottom:20px;">
                <option value="PIX (5% de desconto aplicado)">PIX (5% OFF — Aprovação Imediata)</option>
                <option value="Cartão de Crédito (10x sem juros)">Cartão de Crédito (até 10x sem juros)</option>
              </select>
              <button type="button" id="btn-confirmar-pedido-final" style="width:100%;background:#0A436C;color:#fff;border:none;padding:14px;border-radius:50px;font-size:15px;font-weight:600;cursor:pointer;">Confirmar Compra</button>
            </div>
            <div id="checkout-etapa-sucesso" style="display:none;text-align:center;">
              <div style="width:56px;height:56px;border-radius:50%;background:#178195;color:#fff;display:flex;align-items:center;justify-content:center;font-size:28px;margin:0 auto 14px auto;">✓</div>
              <h3 style="font-family:'Playfair Display',serif;font-size:26px;margin-bottom:8px;">Pedido Confirmado!</h3>
              <p style="font-size:14px;color:#444;margin-bottom:14px;">Seu pedido foi registrado e o estoque atualizado.</p>
              <div style="background:#EAE2D3;padding:12px 18px;border-radius:14px;margin-bottom:20px;">
                <span style="font-size:11px;color:#555;display:block;">Código de Rastreio:</span>
                <strong id="checkout-codigo-gerado" style="font-size:18px;color:#0A436C;letter-spacing:1px;"></strong>
              </div>
              <a href="rastreio.html" style="display:inline-block;width:100%;background:#178195;color:#fff;text-decoration:none;padding:13px;border-radius:50px;font-weight:600;font-size:14px;">Rastrear meu pedido agora</a>
            </div>
          </div>
        </div>
      `);
    }

    const modalCheckout = document.getElementById("modal-checkout-simulado");
    const fecharBtn = document.getElementById("fechar-checkout");
    if (fecharBtn) fecharBtn.onclick = () => { modalCheckout.style.display = "none"; };

    const btnFinalizar = document.getElementById("btn-finalizar-compra");
    const selectPagamento = document.getElementById("checkout-pagamento");

    function atualizarResumoModalCheckout() {
      const selecionados = carrinho.filter(i => i.selecionado !== false);
      const usuario = JSON.parse(localStorage.getItem("usuarioLogado"));
      if (!usuario) return;

      const subtotal = obterSubtotalSelecionado();
      const descontoCupom = calcularDescontoCupom(subtotal);
      const frete = obterValorFreteAtivo(subtotal);
      const baseTotal = Math.max(0, subtotal - descontoCupom) + frete;
      const isPix = selectPagamento?.value.startsWith("PIX");
      const totalComPagamento = isPix ? baseTotal * 0.95 : baseTotal;

      document.getElementById("checkout-resumo-texto").innerHTML =
        `Cliente: <strong>${usuario.nome}</strong><br>` +
        `Itens selecionados: <strong>${selecionados.reduce((a, b) => a + b.quantidade, 0)} un.</strong><br>` +
        (descontoCupom > 0 ? `Cupom (${cupomAtivo.codigo}): <strong style="color:#15803d;">-${formatarMoeda(descontoCupom)}</strong><br>` : "") +
        `Total a pagar: <strong>${formatarMoeda(totalComPagamento)}</strong>`;
    }

    selectPagamento?.addEventListener("change", atualizarResumoModalCheckout);

    if (btnFinalizar) {
      btnFinalizar.addEventListener("click", (e) => {
        e.preventDefault();
        const selecionados = carrinho.filter(i => i.selecionado !== false);
        if (selecionados.length === 0) {
          notificarCarrinho("Selecione pelo menos um item para finalizar a compra.");
          return;
        }

        const usuario = JSON.parse(localStorage.getItem("usuarioLogado"));
        if (!usuario) {
          notificarCarrinho("Faça login para concluir seu pedido!");
          const btnEntrar = document.getElementById("btn-entrar-nav") || document.querySelector(".botao-entrar");
          if (btnEntrar) btnEntrar.click();
          return;
        }

        document.getElementById("checkout-etapa-form").style.display = "block";
        document.getElementById("checkout-etapa-sucesso").style.display = "none";
        atualizarResumoModalCheckout();
        modalCheckout.style.display = "flex";
      });
    }

    document.getElementById("btn-confirmar-pedido-final")?.addEventListener("click", () => {
      const selecionados = carrinho.filter(i => i.selecionado !== false);
      if (selecionados.length === 0) return;

      // Dá baixa na grade_estoque dentro de mare_alta_db
      if (dadosBanco && Array.isArray(dadosBanco.Produto) && Array.isArray(dadosBanco.Estoque)) {
        selecionados.forEach(item => {
          const prod = dadosBanco.Produto.find(p => p.nome_prod.trim().toLowerCase() === item.nome.trim().toLowerCase());
          if (prod) {
            const regEst = dadosBanco.Estoque.find(e => Number(e.cod_prod) === Number(prod.cod_prod));
            if (regEst && regEst.grade_estoque && regEst.grade_estoque[item.tamanho] !== undefined) {
              regEst.grade_estoque[item.tamanho] = Math.max(0, Number(regEst.grade_estoque[item.tamanho]) - Number(item.quantidade));
              regEst.quantidade_esto = Object.values(regEst.grade_estoque).reduce((a, b) => a + (Number(b) || 0), 0);
            }
          }
        });
        localStorage.setItem("mare_alta_db", JSON.stringify(dadosBanco));
      }

      const codigoPedido = `MA-2026-${Math.floor(1000 + Math.random() * 9000)}`;
      const hoje = new Date();
      const dataFormatada = hoje.toLocaleDateString("pt-BR", { day: "2-digit", month: "short" });
      const diasPrazo = tipoFreteSelecionado === "expresso" ? 2 : 5;
      const previsao = new Date(hoje.getTime() + diasPrazo * 86400000).toLocaleDateString("pt-BR", { day: "2-digit", month: "long", year: "numeric" });

      const pedidosSalvos = JSON.parse(localStorage.getItem("mare_alta_pedidos")) || {};
      pedidosSalvos[codigoPedido] = {
        codigo: codigoPedido,
        status: "Em separação",
        produto: selecionados.map(i => `${i.nome} (${i.tamanho} x${i.quantidade})`).join(" + "),
        transportadora: tipoFreteSelecionado === "expresso" ? "Correios (SEDEX Expresso)" : "Correios (PAC Padrão)",
        previsao: previsao,
        passoAtual: 2,
        historico: [
          { status: "Pedido em separação no estoque", data: `${dataFormatada} - Agora`, local: "Centro de Distribuição Maré Alta — Uberlândia, MG" },
          { status: "Pagamento confirmado", data: `${dataFormatada} - Agora`, local: document.getElementById("checkout-pagamento").value }
        ]
      };
      localStorage.setItem("mare_alta_pedidos", JSON.stringify(pedidosSalvos));
      localStorage.setItem("mare_alta_ultimo_pedido", codigoPedido);

      // Remove itens comprados e limpa cupom utilizado
      carrinho = carrinho.filter(i => i.selecionado === false);
      removerCupomAtivo();
      salvarCarrinho();
      renderizarCarrinho();

      document.getElementById("checkout-codigo-gerado").textContent = codigoPedido;
      document.getElementById("checkout-etapa-form").style.display = "none";
      document.getElementById("checkout-etapa-sucesso").style.display = "block";
    });
  }

  if (cupomAtivo) {
    const inputCupom = document.getElementById("input-cupom");
    if (inputCupom) inputCupom.value = cupomAtivo.codigo;
  }

  renderizarCarrinho();
  injetarCheckoutSimulado();

  const btnMenuMobile = document.getElementById("btn-menu-mobile");
  const navMenuMobile = document.getElementById("menu-links");

  if (btnMenuMobile && navMenuMobile) {
    btnMenuMobile.addEventListener("click", (e) => {
      e.stopPropagation();
      const aberto = navMenuMobile.classList.toggle("ativo");
      navMenuMobile.classList.toggle("aberto", aberto);
      btnMenuMobile.classList.toggle("ativo", aberto);
      btnMenuMobile.setAttribute("aria-expanded", String(aberto));
    });

    navMenuMobile.querySelectorAll("a").forEach((link) => {
      link.addEventListener("click", () => {
        navMenuMobile.classList.remove("ativo", "aberto");
        btnMenuMobile.classList.remove("ativo");
        btnMenuMobile.setAttribute("aria-expanded", "false");
      });
    });

    document.addEventListener("click", (e) => {
      if (!e.target.closest("#cabecalho-principal")) {
        navMenuMobile.classList.remove("ativo", "aberto");
        btnMenuMobile.classList.remove("ativo");
        btnMenuMobile.setAttribute("aria-expanded", "false");
      }
    });
  }
});
