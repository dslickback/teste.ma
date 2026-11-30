document.addEventListener("DOMContentLoaded", async () => {
    if (typeof lucide !== "undefined" && lucide.createIcons) {
        lucide.createIcons();
    }

    let dadosBanco = null;
    try {
        dadosBanco = JSON.parse(localStorage.getItem("mare_alta_db"));
    } catch (e) {
        dadosBanco = null;
    }

    if (!dadosBanco || !Array.isArray(dadosBanco.Produto)) {
        try {
            const response = await fetch("../JSON/produtos.json");
            const data = await response.json();
            dadosBanco = data.Mare_Alta;
            localStorage.setItem("mare_alta_db", JSON.stringify(dadosBanco));
        } catch (error) {
            dadosBanco = null;
        }
    }

    const produtosPadrao = {
        masculino: [
            { cat: "Bermuda", nome: "Bermuda Praia Ilha Tropical", preco: "R$ 149,90", antigo: "R$ 189,90", img: "../imgs/sunga-1.png", cores: ["ivory", "navy"], novo: true, tamanhos: ["PP", "P", "M", "G", "GG"] },
            { cat: "Bermuda", nome: "Bermuda Praia Azul Horizonte", preco: "R$ 129,90", antigo: "R$ 159,90", img: "../imgs/sunga-2.png", cores: ["cornflowerblue", "black"], novo: false, tamanhos: ["PP", "P", "M", "G", "GG"] },
            { cat: "Bermuda", nome: "Bermuda Tricô Listrada Resort", preco: "R$ 179,90", antigo: "R$ 219,90", img: "../imgs/sunga-4.png", cores: ["navy", "white", "saddlebrown"], novo: false, tamanhos: ["PP", "P", "M", "G", "GG"] },
            { cat: "Sunga", nome: "Sunga Boxer Clássica Marinho", preco: "R$ 89,90", antigo: "R$ 119,90", img: "../imgs/sunga-3.png", cores: ["navy", "black"], novo: false, tamanhos: ["PP", "P", "M", "G", "GG"] }
        ],
        feminino: [
            { cat: "Maiô", nome: "Maiô Estrela Degradê Azul", preco: "R$ 239,90", antigo: "R$ 289,90", img: "../imgs/biqui-1.png", cores: ["deepskyblue", "teal"], novo: true, tamanhos: ["PP", "P", "M", "G", "GG"] },
            { cat: "Biquíni", nome: "Biquíni Cortininha Sol Amarelo", preco: "R$ 159,90", antigo: "R$ 199,90", img: "../imgs/biqui-2.png", cores: ["khaki", "gold"], novo: true, tamanhos: ["PP", "P", "M", "G", "GG"] },
            { cat: "Kit", nome: "Kit 3 Peças Tricô Listrado Marinho", preco: "R$ 329,90", antigo: "R$ 389,90", img: "../imgs/biqui-3.png", cores: ["navy", "beige"], novo: true, tamanhos: ["PP", "P", "M", "G", "GG"] },
            { cat: "Biquíni", nome: "Biquíni Azulejo Português", preco: "R$ 189,90", antigo: "R$ 229,90", img: "../imgs/biqui-4.png", cores: ["royalblue", "white"], novo: false, tamanhos: ["PP", "P", "M", "G", "GG"] }
        ]
    };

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

    let generoAtual = window.location.hash === "#feminino" ? "feminino" : "masculino";
    let filtroAtual = "Todos";
    let mostrandoTodos = false;

    function converterPreco(textoPreco) {
        if (!textoPreco) return 0;
        return parseFloat(String(textoPreco).replace("R$", "").replace(/\./g, "").replace(",", ".").trim()) || 0;
    }

    function formatarMoeda(valor) {
        return valor.toLocaleString("pt-BR", { style: "currency", currency: "BRL" });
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
            badgeHtml: badges.join(""),
            parcelaTexto: `ou 10x de ${parcela} sem juros`
        };
    }

    function obterNomeCategoria(codCat) {
        if (!dadosBanco || !Array.isArray(dadosBanco.Categoria)) return null;
        const cat = dadosBanco.Categoria.find(c => Number(c.cod_cat) === Number(codCat));
        return cat ? cat.nome_cat : null;
    }

    function obterListaProdutos() {
        if (dadosBanco && Array.isArray(dadosBanco.Produto) && dadosBanco.Produto.length > 0) {
            return dadosBanco.Produto.filter(p => p.genero === generoAtual).map(p => {
                const categoria = obterNomeCategoria(p.cod_cat) || "Geral";
                const tamanhosPadrao = categoria === "Acessórios" ? ["Único"] : ["PP", "P", "M", "G", "GG"];
                return {
                    cat: categoria,
                    nome: p.nome_prod,
                    preco: p.preco_prod,
                    antigo: p.preco_antigo_prod || "",
                    img: p.img,
                    cores: p.cores || ["black"],
                    novo: Boolean(p.novo),
                    tamanhos: Array.isArray(p.tamanhos) && p.tamanhos.length > 0 ? p.tamanhos : tamanhosPadrao
                };
            });
        }
        return produtosPadrao[generoAtual] || [];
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

    function criarTamanhos(tamanhos) {
        const lista = Array.isArray(tamanhos) && tamanhos.length > 0 ? tamanhos : ["PP", "P", "M", "G", "GG"];
        const padraoIndex = lista.includes("M") ? lista.indexOf("M") : 0;
        return lista.map((tam, index) => {
            return `<button type="button" class="size-btn ${index === padraoIndex ? "active" : ""}" data-size="${tam}">${tam}</button>`;
        }).join("");
    }

    function renderProdutos() {
        const busca = searchInput ? searchInput.value.trim().toLowerCase() : "";
        const lista = obterListaProdutos();

        let filtrados = lista.filter(produto => {
            const categoriaOK = filtroAtual === "Todos" || produto.cat === filtroAtual;
            const buscaOK = !busca ||
                produto.nome.toLowerCase().includes(busca) ||
                produto.cat.toLowerCase().includes(busca);

            return categoriaOK && buscaOK;
        });

        const limite = mostrandoTodos ? filtrados.length : Math.min(6, filtrados.length);
        const visiveis = filtrados.slice(0, limite);

        if (grid) {
            grid.innerHTML = visiveis.map(produto => {
                const { badgeHtml, parcelaTexto } = gerarSeloEDetalhesPreco(produto.preco, produto.antigo, produto.novo);
                return `
                <article class="product-card">
                    <div class="image-wrapper">
                        ${badgeHtml}
                        <img src="${produto.img}" alt="${produto.nome}" loading="lazy"
                             onerror="this.src='https://placehold.co/600x800/e2e8f0/1e293b?text=Sem+Imagem'">
                    </div>
            
                    <div class="card-info">
                        <span class="category-label">${produto.cat}</span>
                        <h3 class="product-title">${produto.nome}</h3>
            
                        <div class="rating">
                            <span class="stars">★★★★★</span>
                            <span class="score">4.9 (120)</span>
                        </div>
            
                        <div class="card-footer">
                            <div class="price-container">
                                <span class="current-price">${produto.preco}</span>
                                <span class="old-price">${produto.antigo}</span>
                                <span class="installment-text">${parcelaTexto}</span>
                            </div>
            
                            <div class="color-options">
                                ${criarCores(produto.cores)}
                            </div>
                        </div>

                        <div class="size-selector">
                            <span class="size-label">Tam:</span>
                            ${criarTamanhos(produto.tamanhos)}
                        </div>
            
                        <button class="btn-add-cart" onclick="adicionarAoCarrinho(this, '${produto.nome}', '${produto.preco}', '${produto.img}')">
                            Adicionar ao Carrinho
                        </button>
                    </div>
                </article>
                `;
            }).join("");
        }

        if (emptyState) {
            emptyState.classList.toggle("visible", filtrados.length === 0);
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
    }

    function exibirToastColecao(mensagem) {
        let toast = document.getElementById("toast-sucesso");
        if (!toast) {
            toast = document.createElement("div");
            toast.id = "toast-sucesso";
            toast.className = "toast-notificacao";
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
        if (toastMsg) {
            toastMsg.textContent = mensagem;
        }

        toast.classList.add("ativo");
        toast.style.transform = "translateY(0)";
        toast.style.opacity = "1";
        toast.style.pointerEvents = "auto";

        clearTimeout(toast.timer);
        toast.timer = setTimeout(() => {
            toast.classList.remove("ativo");
            toast.style.transform = "translateY(-120px)";
            toast.style.opacity = "0";
            toast.style.pointerEvents = "none";
        }, 3500);
    }

    window.adicionarAoCarrinho = function(botao, nome, preco, img) {
        let carrinho = JSON.parse(localStorage.getItem("mare_alta_carrinho")) || [];
        
        const precoNumerico = converterPreco(preco) || 100.00;
        let tamanhoEscolhido = "M";

        if (botao && typeof botao.closest === "function") {
            const card = botao.closest(".product-card");
            const sizeAtivo = card ? card.querySelector(".size-btn.active") : null;
            if (sizeAtivo) {
                tamanhoEscolhido = sizeAtivo.dataset.size || sizeAtivo.textContent.trim();
            }
        }

        const itemExistente = carrinho.find(item => item.nome === nome && item.tamanho === tamanhoEscolhido);
        if (itemExistente) {
            itemExistente.quantidade += 1;
        } else {
            carrinho.push({
                id: Date.now(),
                nome: nome,
                preco: precoNumerico,
                img: img,
                tamanho: tamanhoEscolhido,
                quantidade: 1,
                selecionado: true
            });
        }

        localStorage.setItem("mare_alta_carrinho", JSON.stringify(carrinho));
        exibirToastColecao(`${nome} (Tam. ${tamanhoEscolhido}) adicionado à sacola!`);
    };

    window.adicionarECorrerParaCarrinho = window.adicionarAoCarrinho;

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
            });
        });
    }

    function trocarGenero(novoGenero) {
        generoAtual = novoGenero;
        filtroAtual = "Todos";
        mostrandoTodos = false;

        document.body.classList.toggle("feminino", generoAtual === "feminino");
        document.body.classList.toggle("masculino", generoAtual === "masculino");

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
