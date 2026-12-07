window.abrirModalADM = function() {
    const modal = document.getElementById("productModal");
    if (modal) {
        modal.classList.add("active");
        modal.style.opacity = "1";
        modal.style.visibility = "visible";
        modal.style.pointerEvents = "auto";
    }
};

window.fecharModalADM = function() {
    const modal = document.getElementById("productModal");
    const form = document.getElementById("addProductForm");
    if (modal) {
        modal.classList.remove("active");
        modal.style.opacity = "";
        modal.style.visibility = "";
        modal.style.pointerEvents = "";
    }
    if (form) {
        form.reset();
    }
};

document.addEventListener("DOMContentLoaded", async () => {
    function renderIcons() {
        if (typeof lucide !== "undefined" && lucide.createIcons) {
            lucide.createIcons();
        }
    }

    let dadosBanco = null;
    try {
        dadosBanco = JSON.parse(localStorage.getItem("mare_alta_db"));
    } catch (e) {
        dadosBanco = null;
    }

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

    if (!Array.isArray(dadosBanco.Categoria)) dadosBanco.Categoria = [];
    if (!Array.isArray(dadosBanco.Estoque)) dadosBanco.Estoque = [];

    const configuracoes = {
        masculino: {
            titulo: "Masculina",
            descricao: "Bermudas, sungas, camisas e kits para curtir o mar com estilo",
            categorias: ["Todos", "Bermuda", "Sunga", "Camisa", "Kit", "Acessórios"]
        },
        feminino: {
            titulo: "Feminina",
            descricao: "Biquínis, maiôs, saídas e peças leves para viver o verão com estilo",
            categorias: ["Todos", "Biquíni", "Maiô", "Saída de Praia", "Vestido", "Kit", "Acessórios"]
        },
        infantil: {
            titulo: "Infantil",
            descricao: "Biquínis, sungas, conjuntos com proteção UV50+ e kits família para os pequenos",
            categorias: ["Todos", "Biquíni Infantil", "Maiô Infantil", "Sunga Infantil", "Bermuda Infantil", "Proteção UV", "Kit Família", "Acessórios"]
        }
    };

    const grid = document.getElementById("productGrid");
    const filterTags = document.getElementById("filterTags");
    const emptyState = document.getElementById("emptyState");
    const seeMoreBtn = document.getElementById("seeMoreBtn");
    const searchInput = document.getElementById("searchInput");
    const heroGender = document.getElementById("heroGender");
    const heroDescription = document.getElementById("heroDescription");
    const footerCategories = document.getElementById("footerCategories");
    const genderBtns = document.querySelectorAll(".gender-btn");

    const modal = document.getElementById("productModal");
    const closeBtn = document.getElementById("closeModalBtn");
    const cancelBtn = document.getElementById("cancelModalBtn");
    const form = document.getElementById("addProductForm");
    const selectCat = document.getElementById("pCat");

    let generoAtual = window.location.hash === "#feminino"
    ? "feminino"
    : (window.location.hash === "#infantil" ? "infantil" : "masculino");
    let filtroAtual = "Todos";
    let mostrandoTodos = false;

    function converterPreco(textoPreco) {
        if (!textoPreco) return 0;
        return parseFloat(String(textoPreco).replace("R$", "").replace(/\./g, "").replace(",", ".").trim()) || 0;
    }

    function formatarMoeda(valor) {
        return valor.toLocaleString("pt-BR", { style: "currency", currency: "BRL" });
    }

    function normalizarTextoPreco(valorDigitado) {
        const limpo = String(valorDigitado || "").trim();
        if (!limpo) return "";
        if (limpo.toUpperCase().startsWith("R$")) return limpo;
        const num = converterPreco(limpo);
        return num > 0 ? formatarMoeda(num) : `R$ ${limpo}`;
    }

    function gerarSeloEDetalhesPreco(precoStr, antigoStr, isNovo) {
        const atual = converterPreco(precoStr);
        const antigo = converterPreco(antigoStr);
        const parcela = atual > 0 ? formatarMoeda(atual / 10) : "R$ 0,00";

        let badges = [];
        if (isNovo || !(antigo > atual && atual > 0)) {
            badges.push(`<span class="badge-colecao badge-novo">Novo</span>`);
        }
        if (antigo > atual && atual > 0) {
            const desconto = Math.round(((antigo - atual) / antigo) * 100);
            badges.push(`<span class="badge-colecao badge-desconto">-${desconto}%</span>`);
        }

        return {
            badgeHtml: `<div class="badges-container-colecao">${badges.join("")}</div>`,
            parcelaTexto: `ou 10x de ${parcela} sem juros`
        };
    }

    function exibirToastADM(mensagem) {
        let toast = document.getElementById("toast-sucesso");
        if (!toast) {
            toast = document.createElement("div");
            toast.id = "toast-sucesso";
            toast.style.cssText = "position:fixed;top:30px;right:30px;background-color:#0A436C;color:#ffffff;padding:16px 26px;border-radius:50px;box-shadow:0 10px 30px rgba(0,0,0,0.3);display:flex;align-items:center;gap:12px;z-index:10000;transform:translateY(-120px);opacity:0;pointer-events:none;transition:transform 0.4s cubic-bezier(0.175,0.885,0.32,1.275),opacity 0.4s ease;border:1px solid #178195;font-family:'Montserrat',sans-serif;font-size:14px;font-weight:500;";
            toast.innerHTML = `
                <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#E0BA79" stroke-width="2.5">
                    <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"></path>
                    <polyline points="22 4 12 14.01 9 11.01"></polyline>
                </svg>
                <span id="toast-mensagem"></span>
            `;
            document.body.appendChild(toast);
        }

        const toastMsg = toast.querySelector("#toast-mensagem");
        if (toastMsg) toastMsg.textContent = mensagem;

        toast.style.transform = "translateY(0)";
        toast.style.opacity = "1";
        toast.style.pointerEvents = "auto";

        clearTimeout(toast.timer);
        toast.timer = setTimeout(() => {
            toast.style.transform = "translateY(-120px)";
            toast.style.opacity = "0";
            toast.style.pointerEvents = "none";
        }, 3500);
    }

    function obterNomeCategoria(codCat) {
        const cat = dadosBanco.Categoria.find(c => Number(c.cod_cat) === Number(codCat));
        return cat ? cat.nome_cat : "Geral";
    }

    function obterEstoqueProduto(codProd, categoria, genero = generoAtual) {
        const isInfantil = genero === "infantil";
        const padrao = categoria === "Acessórios"
            ? { "Único": 10 }
            : (isInfantil
                ? { "2": 4, "4": 5, "6": 6, "8": 4, "10": 3 }
                : { PP: 3, P: 5, M: 6, G: 4, GG: 2 });

        const reg = dadosBanco.Estoque.find(e => Number(e.cod_prod) === Number(codProd));
        if (!reg) return padrao;
        if (reg.grade_estoque && typeof reg.grade_estoque === "object") {
            return reg.grade_estoque;
        }
        const total = Number(reg.quantidade_esto) || 0;
        if (categoria === "Acessórios") return { "Único": total };
        const base = Math.max(1, Math.floor(total / 5));
        return isInfantil
            ? { "2": base, "4": base, "6": total - base * 4, "8": base, "10": base }
            : { PP: base, P: base, M: total - base * 4, G: base, GG: base };
    }

    function salvarEAtualizar() {
        localStorage.setItem("mare_alta_db", JSON.stringify(dadosBanco));
        renderProdutos();
    }

    window.excluirProdutoADM = function (codProd) {
        const prod = dadosBanco.Produto.find(p => Number(p.cod_prod) === Number(codProd));
        if (!prod) return;
        dadosBanco.Produto = dadosBanco.Produto.filter(p => Number(p.cod_prod) !== Number(codProd));
        dadosBanco.Estoque = dadosBanco.Estoque.filter(e => Number(e.cod_prod) !== Number(codProd));
        salvarEAtualizar();
        exibirToastADM(`Peça "${prod.nome_prod}" removida do catálogo.`);
    };

    window.reporEstoqueADM = function (btn, codProd) {
        const card = btn.closest(".product-card");
        const sizeAtivo = card ? card.querySelector(".size-btn.active") : null;
        const tam = sizeAtivo ? sizeAtivo.dataset.size : "M";
        const regEstoque = dadosBanco.Estoque.find(e => Number(e.cod_prod) === Number(codProd));

        if (regEstoque) {
            if (!regEstoque.grade_estoque) {
                regEstoque.grade_estoque = { PP: 3, P: 5, M: 6, G: 4, GG: 2 };
            }
            regEstoque.grade_estoque[tam] = (Number(regEstoque.grade_estoque[tam]) || 0) + 1;
            regEstoque.quantidade_esto = Object.values(regEstoque.grade_estoque).reduce((a, b) => a + (Number(b) || 0), 0);
            regEstoque.data_atualizacao_esto = new Date().toISOString().slice(0, 10);
            salvarEAtualizar();
            exibirToastADM(`+1 unidade adicionada ao tamanho ${tam}!`);
        }
    };

    function atualizarCategoriasModal() {
        if (!selectCat) return;
        selectCat.innerHTML = configuracoes[generoAtual].categorias
            .filter(cat => cat !== "Todos")
            .map(cat => `<option value="${cat}">${cat}</option>`)
            .join("");
    }

    window.abrirModalADM = function() {
        if (!modal) return;
        atualizarCategoriasModal();
        modal.classList.add("active");
        modal.style.opacity = "1";
        modal.style.visibility = "visible";
        modal.style.pointerEvents = "auto";
    };

    if (closeBtn) closeBtn.addEventListener("click", window.fecharModalADM);
    if (cancelBtn) cancelBtn.addEventListener("click", window.fecharModalADM);

    if (modal) {
        modal.addEventListener("click", (event) => {
            if (event.target === modal) {
                window.fecharModalADM();
            }
        });
    }

    if (form) {
        form.addEventListener("submit", (e) => {
            e.preventDefault();

            const nomeCatSelecionada = selectCat ? selectCat.value : "Geral";
            let catObj = dadosBanco.Categoria.find(c => c.nome_cat === nomeCatSelecionada);

            if (!catObj) {
                catObj = { cod_cat: Date.now(), nome_cat: nomeCatSelecionada };
                dadosBanco.Categoria.push(catObj);
            }

            const novasCores = Array.from(form.querySelectorAll('input[type="checkbox"]:checked')).map(cb => cb.value);
            const inputImg = document.getElementById("pImg").value.trim();
            const nomeProduto = document.getElementById("pNome").value.trim();
            const descricaoDigitada = document.getElementById("pDescricao").value.trim();
            const precoFormatado = normalizarTextoPreco(document.getElementById("pPreco").value);
            const antigoFormatado = normalizarTextoPreco(document.getElementById("pAntigo").value);

            const isInfantil = generoAtual === "infantil";
            const gradeTamanhos = nomeCatSelecionada === "Acessórios"
                ? ["Único"]
                : (isInfantil ? ["2", "4", "6", "8", "10"] : ["PP", "P", "M", "G", "GG"]);
            const gradeEstoque = nomeCatSelecionada === "Acessórios"
                ? { "Único": 15 }
                : (isInfantil
                    ? { "2": 4, "4": 5, "6": 6, "8": 4, "10": 3 }
                    : { PP: 3, P: 5, M: 6, G: 4, GG: 2 });

            let caminhoImagem = inputImg;
            if (!inputImg.startsWith("http") && !inputImg.startsWith("../imgs/") && !inputImg.startsWith("imgs/") && !inputImg.startsWith("data:")) {
                caminhoImagem = `../imgs/${inputImg}`;
            }

            const novoCodigo = Date.now();
            const novoProduto = {
                cod_prod: novoCodigo,
                nome_prod: nomeProduto,
                preco_prod: precoFormatado,
                preco_antigo_prod: antigoFormatado,
                descricao_prod: descricaoDigitada || "Peça exclusiva da coleção Verão Maré Alta com proteção UV50+.",
                tamanho_prod: "M",
                tamanhos: gradeTamanhos,
                cor_prod: novasCores[0] || "Preto",
                genero: generoAtual,
                cod_cat: catObj.cod_cat,
                img: caminhoImagem,
                cores: novasCores.length > 0 ? novasCores : ["black"],
                novo: true
            };

            const totalEstoque = Object.values(gradeEstoque).reduce((acc, v) => acc + v, 0);
            dadosBanco.Estoque.unshift({
                cod_esto: novoCodigo,
                quantidade_esto: totalEstoque,
                grade_estoque: gradeEstoque,
                data_atualizacao_esto: new Date().toISOString().slice(0, 10),
                cod_prod: novoCodigo
            });

            dadosBanco.Produto.unshift(novoProduto);
            window.fecharModalADM();
            salvarEAtualizar();
            exibirToastADM(`${nomeProduto} publicada na coleção!`);
        });
    }

    function criarTags() {
        if (!filterTags) return;
        filterTags.innerHTML = "";
        configuracoes[generoAtual].categorias.forEach(categoria => {
            const button = document.createElement("button");
            button.className = "tag" + (categoria === filtroAtual ? " active" : "");
            button.textContent = categoria;
            button.addEventListener("click", () => {
                filtroAtual = categoria;
                mostrandoTodos = false;
                criarTags();
                renderProdutos();
            });
            filterTags.appendChild(button);
        });
    }

    function criarCores(cores) {
        if (!cores || !Array.isArray(cores)) return "";
        return cores.map((cor, index) => {
            return `<span class="dot ${cor} ${index === 0 ? "active" : ""}" data-color="${cor}"></span>`;
        }).join("");
    }

    function criarTamanhos(gradeEstoque) {
        const grade = gradeEstoque || { PP: 3, P: 5, M: 6, G: 4, GG: 2 };
        const tamanhos = Object.keys(grade);
        const disponiveis = tamanhos.filter(t => Number(grade[t]) > 0);
        const tamanhoInicial = disponiveis.includes("M") ? "M" : (disponiveis[0] || tamanhos[0]);

        const botoesHtml = tamanhos.map(tam => {
            const qtd = Number(grade[tam]) || 0;
            const esgotado = qtd <= 0;
            const ativo = tam === tamanhoInicial;
            return `<button type="button" class="size-btn ${ativo ? "active" : ""} ${esgotado ? "out-of-stock" : ""}" data-size="${tam}" data-stock="${qtd}">${tam}</button>`;
        }).join("");

        const qtdInicial = Number(grade[tamanhoInicial]) || 0;
        const totalGeral = Object.values(grade).reduce((acc, v) => acc + (Number(v) || 0), 0);
        const textoEstoque = `Tam. ${tamanhoInicial}: ${qtdInicial} un. • Total em estoque: ${totalGeral} un.`;

        return { botoesHtml, textoEstoque };
    }

    function gerarAvaliacaoProduto(codProd) {
        if (dadosBanco && Array.isArray(dadosBanco.Avaliacao_Produto)) {
            const avals = dadosBanco.Avaliacao_Produto.filter(a => Number(a.cod_prod) === Number(codProd));
            if (avals.length > 0) {
                const media = (avals.reduce((acc, a) => acc + Number(a.nota_ava), 0) / avals.length).toFixed(1);
                return `${media} (${avals.length})`;
            }
        }
        const id = Number(codProd) || 1;
        const nota = (4.6 + (id % 5) * 0.1).toFixed(1);
        const total = 18 + ((id * 13) % 75);
        return `${nota} (${total})`;
    }

    function renderProdutos() {
        const busca = searchInput ? searchInput.value.trim().toLowerCase() : "";

        let filtrados = dadosBanco.Produto.filter(produto => {
            const nomeCategoria = obterNomeCategoria(produto.cod_cat);
            const generoOK = produto.genero === generoAtual;
            const categoriaOK = filtroAtual === "Todos" || nomeCategoria === filtroAtual;
            const buscaOK = !busca ||
                produto.nome_prod.toLowerCase().includes(busca) ||
                nomeCategoria.toLowerCase().includes(busca);

            return generoOK && categoriaOK && buscaOK;
        });

        const limite = mostrandoTodos ? filtrados.length : Math.min(6, filtrados.length);
        const visiveis = filtrados.slice(0, limite);

        const addCardHTML = `
            <article class="add-product-card" id="openAddModalBtn" onclick="window.abrirModalADM()" style="cursor:pointer;position:relative;z-index:25;">
                <div class="add-icon-circle" style="pointer-events:none;">
                    <i data-lucide="plus"></i>
                </div>
                <span class="add-product-text" style="pointer-events:none;">Adicionar Peça</span>
            </article>
        `;

        const produtosHTML = visiveis.map(produto => {
            const nomeCategoria = obterNomeCategoria(produto.cod_cat);
            const { badgeHtml, parcelaTexto } = gerarSeloEDetalhesPreco(produto.preco_prod, produto.preco_antigo_prod, produto.novo);
            const grade = obterEstoqueProduto(produto.cod_prod, nomeCategoria, produto.genero);
            const { botoesHtml, textoEstoque } = criarTamanhos(grade);
            return `
            <article class="product-card" data-cod="${produto.cod_prod}">
                <div class="image-wrapper" style="position:relative;">
                    ${badgeHtml}
                    <div style="position:absolute;bottom:10px;right:10px;display:flex;gap:6px;z-index:10;">
                        <button type="button" onclick="reporEstoqueADM(this, ${produto.cod_prod})" title="Repor +1 unidade no tamanho selecionado" style="background:#0A436C;color:#fff;border:none;border-radius:50px;padding:6px 11px;font-size:11px;font-weight:600;cursor:pointer;box-shadow:0 3px 10px rgba(0,0,0,0.25);">+1 Estoque</button>
                        <button type="button" onclick="excluirProdutoADM(${produto.cod_prod})" title="Excluir peça" style="background:#D95B43;color:#fff;border:none;border-radius:50px;padding:6px 10px;font-size:11px;font-weight:600;cursor:pointer;box-shadow:0 3px 10px rgba(0,0,0,0.25);">Excluir</button>
                    </div>
                    <img src="${produto.img}" alt="${produto.nome_prod}" loading="lazy" onerror="this.src='https://placehold.co/600x800/e2e8f0/1e293b?text=Sem+Imagem'">
                </div>
                <div class="card-info">
                    <span class="category-label">${nomeCategoria}</span>
                    <h3 class="product-title">${produto.nome_prod}</h3>
                    <div class="rating">
                        <span class="stars">★★★★★</span>
                        <span class="score">${gerarAvaliacaoProduto(produto.cod_prod)}</span>
                    </div>
                    <div class="card-footer">
                        <div class="price-container">
                            <span class="current-price">${produto.preco_prod}</span>
                            <span class="old-price">${produto.preco_antigo_prod || ""}</span>
                            <span class="installment-text">${parcelaTexto}</span>
                        </div>
                        <div class="color-options">
                            ${criarCores(produto.cores)}
                        </div>
                    </div>
                    <div class="size-selector">
                        <span class="size-label">Tam:</span>
                        ${botoesHtml}
                    </div>
                    <span class="stock-info">${textoEstoque}</span>
                </div>
            </article>
            `;
        }).join("");

        if (grid) grid.innerHTML = addCardHTML + produtosHTML;

        if (emptyState) {
            emptyState.classList.toggle("visible", filtrados.length === 0 && filtroAtual !== "Todos");
        }

        if (seeMoreBtn) {
            if (filtrados.length > 6) {
                seeMoreBtn.style.display = "inline-block";
                seeMoreBtn.textContent = mostrandoTodos ? "Ver menos" : "Ver mais";
            } else {
                seeMoreBtn.style.display = "none";
            }
        }

        ativarCores();
        ativarTamanhos();
        renderIcons();
    }

    function ativarCores() {
        document.querySelectorAll(".color-options .dot").forEach(dot => {
            dot.addEventListener("click", event => {
                event.stopPropagation();
                const grupo = dot.parentElement.querySelectorAll(".dot");
                grupo.forEach(item => item.classList.remove("active"));
                dot.classList.add("active");
            });
        });
    }

    function ativarTamanhos() {
        document.querySelectorAll(".size-selector .size-btn").forEach(btn => {
            btn.addEventListener("click", event => {
                event.stopPropagation();
                const grupo = btn.parentElement.querySelectorAll(".size-btn");
                grupo.forEach(item => item.classList.remove("active"));
                btn.classList.add("active");

                const card = btn.closest(".product-card");
                const stockLabel = card ? card.querySelector(".stock-info") : null;
                const qtd = Number(btn.dataset.stock) || 0;
                const tam = btn.dataset.size;
                const totalGeral = Array.from(grupo).reduce((acc, b) => acc + (Number(b.dataset.stock) || 0), 0);
                if (stockLabel) {
                    stockLabel.textContent = `Tam. ${tam}: ${qtd} un. • Total em estoque: ${totalGeral} un.`;
                }
            });
        });
    }

    function trocarGenero(novoGenero) {
        generoAtual = novoGenero;
        filtroAtual = "Todos";
        mostrandoTodos = false;

        document.body.classList.toggle("feminino", generoAtual === "feminino");
        document.body.classList.toggle("masculino", generoAtual === "masculino");
        document.body.classList.toggle("infantil", generoAtual === "infantil");

        genderBtns.forEach(btn => {
            btn.classList.toggle("active", btn.dataset.gender === generoAtual);
        });

        if (heroGender) heroGender.textContent = configuracoes[generoAtual].titulo;
        if (heroDescription) heroDescription.textContent = configuracoes[generoAtual].descricao;

        document.title = `Maré Alta - Ala ${configuracoes[generoAtual].titulo}`;

        criarTags();
        renderProdutos();
        atualizarFooter();
    }

    function atualizarFooter() {
        if (!footerCategories) return;
        footerCategories.innerHTML = configuracoes[generoAtual].categorias
            .slice(1, 5)
            .map(cat => `<li><a href="#">${cat}</a></li>`)
            .join("");
    }

    genderBtns.forEach(btn => {
        btn.addEventListener("click", () => trocarGenero(btn.dataset.gender));
    });

    if (seeMoreBtn) {
        seeMoreBtn.addEventListener("click", () => {
            mostrandoTodos = !mostrandoTodos;
            renderProdutos();
        });
    }

    if (searchInput) {
        searchInput.addEventListener("input", () => {
            mostrandoTodos = false;
            renderProdutos();
        });
    }

    const menuToggleBtn = document.getElementById("menuToggle");
    const navMenu = document.getElementById("navMenu");

    if (menuToggleBtn && navMenu) {
        menuToggleBtn.addEventListener("click", event => {
            event.stopPropagation();
            navMenu.classList.toggle("active");
        });

        document.addEventListener("click", event => {
            if (!navMenu.contains(event.target) && !menuToggleBtn.contains(event.target)) {
                navMenu.classList.remove("active");
            }
        });
    }

    trocarGenero(generoAtual);
});
