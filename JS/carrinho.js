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
  const selectedThumbsContainer = document.getElementById("selected-thumbs");

  let carrinho = JSON.parse(localStorage.getItem("mare_alta_carrinho")) || [];
  let valorFreteAtual = 0;

  const placeholderImage =
    'data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" width="100" height="100" viewBox="0 0 100 100"><rect width="100%" height="100%" fill="%23e8e8e8"/><text x="50%" y="50%" dominant-baseline="middle" text-anchor="middle" fill="%23888888" font-size="11" font-family="sans-serif">Sem Imagem</text></svg>';

  function notificarCarrinho(mensagem) {
    let toast = document.getElementById("toast-carrinho");
    if (!toast) {
      toast = document.createElement("div");
      toast.id = "toast-carrinho";
      toast.className = "toast-carrinho";
      toast.style.cssText = "position:fixed;top:30px;right:30px;background:#0A436C;color:#fff;padding:15px 24px;border-radius:50px;z-index:100001;box-shadow:0 10px 25px rgba(0,0,0,0.3);font-family:'Montserrat',sans-serif;font-size:14px;";
      document.body.appendChild(toast);
    }
    toast.textContent = mensagem;
    toast.style.display = "block";
    toast.classList.add("ativo");
    clearTimeout(toast.timer);
    toast.timer = setTimeout(() => {
      toast.classList.remove("ativo");
      toast.style.display = "none";
    }, 3200);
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

  function renderizarCarrinho() {
    if (!cartListContainer) return;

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

    cartListContainer.innerHTML = carrinho.map((item, index) => {
      const precoFormatado = Number(item.preco).toFixed(2).replace(".", ",");
      const grade = obterGradeEstoqueItem(item);
      const listaTamanhos = Object.keys(grade);
      const tamanhoAtual = item.tamanho || listaTamanhos[0] || "M";
      const estoqueTamanhoAtual = Math.max(0, Number(grade[tamanhoAtual]) || 0);
      const maxPermitido = Math.max(1, estoqueTamanhoAtual);
      const qtdAtual = Math.min(Number(item.quantidade) || 1, maxPermitido);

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
        updateCartSummary();
      });
    });

    document.querySelectorAll(".btn-delete-item").forEach((btn) => {
      btn.addEventListener("click", (e) => {
        const idx = Number(e.currentTarget.dataset.index);
        carrinho.splice(idx, 1);
        salvarCarrinho();
        recalcularFreteSePreenchido();
        renderizarCarrinho();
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

  function updateCartSummary() {
    let subtotal = 0;
    if (selectedThumbsContainer) selectedThumbsContainer.innerHTML = "";

    carrinho.forEach((item) => {
      if (item.selecionado !== false) {
        const price = Number(item.preco) || 0;
        const quantity = Number(item.quantidade) || 1;
        const size = item.tamanho || "M";

        subtotal += price * quantity;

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

    const totalFinal = subtotal > 0 ? subtotal + valorFreteAtual : 0;

    if (totalPriceElement) {
      totalPriceElement.textContent = `R$ ${totalFinal.toFixed(2).replace(".", ",")}`;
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
    const subtotalItens = obterSubtotalSelecionado();

    if (cepLimpo.length !== 8) {
      valorFreteAtual = 0;
      $resultado.text("Digite um CEP válido com 8 números.").css("color", "#b91c1c");
      updateCartSummary();
      return;
    }

    $resultado.text("Calculando frete...").css("color", "#475569");

    $.getJSON(`https://viacep.com.br/ws/${cepLimpo}/json/`, function (dados) {
      if (dados.erro) {
        valorFreteAtual = 0;
        $resultado.text("CEP não encontrado.").css("color", "#b91c1c");
        updateCartSummary();
        return;
      }

      const uf = dados.uf;
      let prazo = "5 a 10 dias úteis";

      if (subtotalItens >= 299) {
        valorFreteAtual = 0;
        prazo = uf === "MG" ? "2 a 4 dias úteis" : "4 a 8 dias úteis";
        $resultado
          .html(`<strong>Frete Grátis</strong> para ${dados.localidade}/${uf} (${prazo})`)
          .css("color", "#15803d");
      } else {
        if (uf === "MG") {
          valorFreteAtual = 15.90;
          prazo = "2 a 4 dias úteis";
        } else if (["SP", "RJ", "ES"].includes(uf)) {
          valorFreteAtual = 22.90;
          prazo = "3 a 6 dias úteis";
        } else {
          valorFreteAtual = 34.90;
          prazo = "5 a 10 dias úteis";
        }

        const freteFormatado = valorFreteAtual.toFixed(2).replace(".", ",");
        $resultado
          .html(`Entrega para ${dados.localidade}/${uf}: <strong>R$ ${freteFormatado}</strong> (${prazo})`)
          .css("color", "#0f172a");
      }

      updateCartSummary();
    }).fail(function () {
      $resultado.text("Erro ao consultar CEP. Tente novamente.").css("color", "#b91c1c");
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

    const usuarioPerfil = JSON.parse(localStorage.getItem("usuarioLogado"));
    if (usuarioPerfil && usuarioPerfil.cep) {
      $("#cep-carrinho").val(usuarioPerfil.cep);
      calcularFretePorCep(usuarioPerfil.cep);
    }
  }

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
              <p id="checkout-resumo-texto" style="font-size:14px;color:#333;margin-bottom:18px;line-height:1.5;"></p>
              <label style="display:block;font-size:12px;font-weight:600;margin-bottom:6px;">Forma de Pagamento</label>
              <select id="checkout-pagamento" style="width:100%;padding:12px 16px;border-radius:50px;border:1px solid #d6cbb9;background:#fff;font-family:'Montserrat',sans-serif;font-size:14px;margin-bottom:20px;">
                <option value="PIX (Aprovação Imediata)">PIX (Aprovação Imediata)</option>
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

    // Garante que existe um botão de finalizar compra no resumo do carrinho
    const summaryContainer = totalPriceElement ? totalPriceElement.closest(".cart-summary, .summary-card, aside, div") : null;
    let btnFinalizar = document.querySelector("#btn-checkout, #btn-finalizar-compra, .btn-checkout, .btn-finalizar");
    if (!btnFinalizar && summaryContainer) {
      btnFinalizar = document.createElement("button");
      btnFinalizar.type = "button";
      btnFinalizar.id = "btn-finalizar-compra";
      btnFinalizar.textContent = "Finalizar Compra";
      btnFinalizar.style.cssText = "width:100%;margin-top:16px;background:#0A436C;color:#fff;border:none;padding:14px 20px;border-radius:50px;font-family:'Montserrat',sans-serif;font-size:15px;font-weight:600;cursor:pointer;";
      summaryContainer.appendChild(btnFinalizar);
    }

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

        const subtotal = obterSubtotalSelecionado();
        const total = subtotal + valorFreteAtual;
        document.getElementById("checkout-etapa-form").style.display = "block";
        document.getElementById("checkout-etapa-sucesso").style.display = "none";
        document.getElementById("checkout-resumo-texto").innerHTML =
          `Cliente: <strong>${usuario.nome}</strong><br>` +
          `Itens selecionados: <strong>${selecionados.reduce((a, b) => a + b.quantidade, 0)} un.</strong><br>` +
          `Total com frete: <strong>R$ ${total.toFixed(2).replace(".", ",")}</strong>`;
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

      // Gera código de rastreio e salva no histórico local
      const codigoPedido = `MA-2026-${Math.floor(1000 + Math.random() * 9000)}`;
      const hoje = new Date();
      const dataFormatada = hoje.toLocaleDateString("pt-BR", { day: "2-digit", month: "short" });
      const previsao = new Date(hoje.getTime() + 5 * 86400000).toLocaleDateString("pt-BR", { day: "2-digit", month: "long", year: "numeric" });

      const pedidosSalvos = JSON.parse(localStorage.getItem("mare_alta_pedidos")) || {};
      pedidosSalvos[codigoPedido] = {
        codigo: codigoPedido,
        status: "Em separação",
        produto: selecionados.map(i => `${i.nome} (${i.tamanho} x${i.quantidade})`).join(" + "),
        transportadora: "Correios (SEDEX)",
        previsao: previsao,
        passoAtual: 2,
        historico: [
          { status: "Pedido em separação no estoque", data: `${dataFormatada} - Agora`, local: "Centro de Distribuição Maré Alta — Uberlândia, MG" },
          { status: "Pagamento confirmado", data: `${dataFormatada} - Agora`, local: document.getElementById("checkout-pagamento").value }
        ]
      };
      localStorage.setItem("mare_alta_pedidos", JSON.stringify(pedidosSalvos));
      localStorage.setItem("mare_alta_ultimo_pedido", codigoPedido);

      // Remove itens comprados do carrinho
      carrinho = carrinho.filter(i => i.selecionado === false);
      salvarCarrinho();
      renderizarCarrinho();

      document.getElementById("checkout-codigo-gerado").textContent = codigoPedido;
      document.getElementById("checkout-etapa-form").style.display = "none";
      document.getElementById("checkout-etapa-sucesso").style.display = "block";
    });
  }

  renderizarCarrinho();
  injetarCheckoutSimulado();
});
