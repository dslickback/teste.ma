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

    if (!dadosBanco || !Array.isArray(dadosBanco.Produto) || !Array.isArray(dadosBanco.Estoque)) {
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
            { cod_prod: 13, cat: "Bermuda", nome: "Short Praia Ilha Tropical", descricao: "Tecido leve de secagem ultra-rápida com estampa tropical exclusiva, cós elástico com cordão ajustável e proteção UV50+.", preco: "R$ 149,90", antigo: "R$ 189,90", img: "../imgs/sunga-1.png", cores: ["ivory", "navy"], novo: true, tamanhos: ["PP", "P", "M", "G", "GG"], grade_estoque: { PP: 3, P: 6, M: 7, G: 5, GG: 3 } },
            { cod_prod: 14, cat: "Bermuda", nome: "Short Praia Azul Horizonte", descricao: "Modelagem confortável acima do joelho, bolsos laterais telados para drenagem da água e toque macio.", preco: "R$ 129,90", antigo: "R$ 159,90", img: "../imgs/sunga-2.png", cores: ["cornflowerblue", "black"], novo: false, tamanhos: ["PP", "P", "M", "G", "GG"], grade_estoque: { PP: 4, P: 7, M: 8, G: 6, GG: 3 } },
            { cod_prod: 16, cat: "Bermuda", nome: "Short Tricô Listrado Resort", descricao: "Acabamento texturizado estilo resort com caimento alfaiataria leve, ideal para transição da praia ao pós-sol.", preco: "R$ 179,90", antigo: "R$ 219,90", img: "../imgs/sunga-4.png", cores: ["navy", "white", "saddlebrown"], novo: false, tamanhos: ["PP", "P", "M", "G", "GG"], grade_estoque: { PP: 0, P: 3, M: 4, G: 3, GG: 1 } },
            { cod_prod: 15, cat: "Sunga", nome: "Sunga Boxer Clássica Marinho", descricao: "Poliamida premium com elastano de alta resistência ao cloro e sal marinho, forro duplo e ajuste interno.", preco: "R$ 89,90", antigo: "R$ 119,90", img: "../imgs/sunga-3.png", cores: ["navy", "black"], novo: false, tamanhos: ["PP", "P", "M", "G", "GG"], grade_estoque: { PP: 5, P: 9, M: 10, G: 7, GG: 4 } }
        ],
        feminino: [
            { cod_prod: 1, cat: "Maiô", nome: "Maiô Estrela Degradê Azul", descricao: "Maiô com decote anatômico, estampa degradê inspirada no mar e tecido biodegradável com proteção solar UV50+.", preco: "R$ 239,90", antigo: "R$ 289,90", img: "../imgs/biqui-1.png", cores: ["deepskyblue", "teal"], novo: true, tamanhos: ["PP", "P", "M", "G", "GG"], grade_estoque: { PP: 2, P: 5, M: 6, G: 4, GG: 3 } },
            { cod_prod: 2, cat: "Biquíni", nome: "Biquíni Cortininha Sol Amarelo", descricao: "Top cortininha com bojo removível e calcinha de amarração lateral com ponteiras douradas anticorrosivas.", preco: "R$ 159,90", antigo: "R$ 199,90", img: "../imgs/biqui-2.png", cores: ["khaki", "gold"], novo: true, tamanhos: ["PP", "P", "M", "G", "GG"], grade_estoque: { PP: 0, P: 4, M: 5, G: 4, GG: 2 } },
            { cod_prod: 3, cat: "Kit", nome: "Conjunto 3 Peças Tricô Listrado", descricao: "Acompanha top, calcinha cintura alta e saída de praia coordenada em tricô leve respirável.", preco: "R$ 329,90", antigo: "R$ 389,90", img: "../imgs/biqui-3.png", cores: ["navy", "beige"], novo: true, tamanhos: ["PP", "P", "M", "G", "GG"], grade_estoque: { PP: 1, P: 3, M: 4, G: 3, GG: 1 } },
            { cod_prod: 4, cat: "Biquíni", nome: "Biquíni Azulejo Português", descricao: "Estampa exclusiva em tons de azul mediterrâneo, forro macio de toque gelado e costura embutida.", preco: "R$ 189,90", antigo: "R$ 229,90", img: "../imgs/biqui-4.png", cores: ["royalblue", "white"], novo: false, tamanhos: ["PP", "P", "M", "G", "GG"], grade_estoque: { PP: 3, P: 5, M: 5, G: 3, GG: 2 } }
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

    const paramsUrl = new URLSearchParams(window.location.search);
    const produtoUrlId = Number(paramsUrl.get("produto")) || null;

    let generoInicial = window.location.hash === "#feminino" ? "feminino" : "masculino";
    if (produtoUrlId && dadosBanco && Array.isArray(dadosBanco.Produto)) {
        const prodEncontrado = dadosBanco.Produto.find(p => Number(p.cod_prod) === produtoUrlId);
        if (prodEncontrado && prodEncontrado.genero) {
            generoInicial = prodEncontrado.genero;
        }
    }

    let generoAtual = generoInicial;
    let filtroAtual = "Todos";
    let mostrandoTodos = false;

    function injetarModaisColecao() {
        if (document.getElementById("modal-quickview-prod")) return;
        const estilo = document.createElement("style");
        estilo.textContent = `
            .qv-overlay {
                position: fixed; inset: 0; background: rgba(12, 16, 26, 0.72);
                backdrop-filter: blur(6px); z-index: 99998; display: flex;
                align-items: center; justify-content: center; padding: 20px;
                opacity: 0; pointer-events: none; transition: opacity 0.3s ease;
            }
            .qv-overlay.ativo { opacity: 1; pointer-events: auto; }
            .qv-box {
                background: #F8F3EA; color: #141722; width: 100%; max-width: 760px;
                max-height: 90vh; overflow-y: auto; border-radius: 24px; position: relative;
                display: grid; grid-template-columns: 1fr 1.15fr; box-shadow: 0 24px 60px rgba(0,0,0,0.35);
                font-family: 'Montserrat', sans-serif;
            }
            .qv-img-col { background: #e8e2d7; min-height: 360px; }
            .qv-img-col img { width: 100%; height: 100%; object-fit: cover; display: block; }
            .qv-info-col { padding: 32px 28px; display: flex; flex-direction: column; gap: 12px; }
            .qv-close {
                position: absolute; top: 14px; right: 18px; background: rgba(255,255,255,0.85);
                border: none; width: 34px; height: 34px; border-radius: 50%; font-size: 22px;
                cursor: pointer; color: #141722; display: flex; align-items: center; justify-content: center;
            }
            .qv-cat { font-size: 12px; text-transform: uppercase; letter-spacing: 1px; color: #178195; font-weight: 600; }
            .qv-title { font-family: 'Playfair Display', serif; font-size: 26px; color: #141722; line-height: 1.2; }
            .qv-desc { font-size: 14px; line-height: 1.6; color: #444; }
            .qv-specs { display: flex; gap: 10px; flex-wrap: wrap; margin: 4px 0; }
            .qv-spec-pill { background: #EAE2D3; color: #0A436C; font-size: 11px; font-weight: 600; padding: 5px 12px; border-radius: 50px; }
            .qv-price { font-size: 22px; font-weight: 700; color: #178195; }
            .qv-old { font-size: 14px; color: #888; text-decoration: line-through; margin-left: 8px; font-weight: 400; }
            .qv-sizes { display: flex; gap: 8px; flex-wrap: wrap; align-items: center; margin: 6px 0; }
            .qv-size-btn {
                padding: 7px 14px; border-radius: 50px; border: 1.5px solid #cbd5e1;
                background: #fff; font-weight: 600; font-size: 12px; cursor: pointer;
            }
            .qv-size-btn.active { background: #0A436C; color: #fff; border-color: #0A436C; }
            .qv-size-btn:disabled { opacity: 0.4; cursor: not-allowed; text-decoration: line-through; }
            .btn-guia-medidas {
                background: none; border: none; color: #178195; font-size: 11px; font-weight: 600;
                text-decoration: underline; cursor: pointer; margin-left: auto;
            }
            .tabela-medidas { width: 100%; border-collapse: collapse; font-size: 13px; margin-top: 12px; text-align: center; }
            .tabela-medidas th { background: #0A436C; color: #fff; padding: 10px; }
            .tabela-medidas td { border-bottom: 1px solid #ddd; padding: 9px; color: #222; }
            @media (max-width: 700px) {
                .qv-box { grid-template-columns: 1fr; }
                .qv-img-col { max-height: 280px; }
            }
        `;
        document.head.appendChild(estilo);

        document.body.insertAdjacentHTML("beforeend", `
            <div id="modal-quickview-prod" class="qv-overlay">
                <div class="qv-box">
                    <button type="button" class="qv-close" id="fechar-qv">×</button>
                    <div class="qv-img-col"><img id="qv-img" src="" alt=""></div>
                    <div class="qv-info-col">
                        <span class="qv-cat" id="qv-cat"></span>
                        <h3 class="qv-title" id="qv-title"></h3>
                        <p class="qv-desc" id="qv-desc"></p>
                        <div class="qv-specs">
                            <span class="qv-spec-pill">Proteção UV50+</span>
                            <span class="qv-spec-pill">Secagem Rápida</span>
                            <span class="qv-spec-pill">Toque Macio</span>
                        </div>
                        <div>
                            <span class="qv-price" id="qv-price"></span>
                            <span class="qv-old" id="qv-old"></span>
                        </div>
                        <div class="qv-sizes" id="qv-sizes"></div>
                        <span id="qv-stock-text" style="font-size:12px;color:#555;"></span>
                        <button type="button" class="btn-add-cart" id="qv-add-btn" style="margin-top:8px;">Adicionar à Sacola</button>
                    </div>
                </div>
            </div>

            <div id="modal-guia-medidas" class="qv-overlay">
                <div class="qv-box" style="display:block;max-width:520px;padding:30px;">
                    <button type="button" class="qv-close" id="fechar-guia">×</button>
                    <span class="qv-cat">Provador Virtual</span>
                    <h3 class="qv-title" style="margin:6px 0 12px 0;">Guia de Medidas Maré Alta</h3>
                    <p class="qv-desc">Compare suas medidas corporais (em cm) para escolher o caimento ideal:</p>
                    <table class="tabela-medidas">
                        <thead>
                            <tr><th>Tamanho</th><th>Busto / Tórax</th><th>Cintura</th><th>Quadril</th></tr>
                        </thead>
                        <tbody>
                            <tr><td><strong>PP (36)</strong></td><td>80 - 84 cm</td><td>62 - 66 cm</td><td>88 - 92 cm</td></tr>
                            <tr><td><strong>P (38)</strong></td><td>85 - 89 cm</td><td>67 - 71 cm</td><td>93 - 97 cm</td></tr>
                            <tr><td><strong>M (40)</strong></td><td>90 - 94 cm</td><td>72 - 76 cm</td><td>98 - 102 cm</td></tr>
                            <tr><td><strong>G (42)</strong></td><td>95 - 100 cm</td><td>77 - 82 cm</td><td>103 - 108 cm</td></tr>
                            <tr><td><strong>GG (44)</strong></td><td>101 - 106 cm</td><td>83 - 88 cm</td><td>109 - 114 cm</td></tr>
                        </tbody>
                    </table>
                </div>
            </div>
        `);

        const modalQv = document.getElementById("modal-quickview-prod");
        const modalGuia = document.getElementById("modal-guia-medidas");
        document.getElementById("fechar-qv")?.addEventListener("click", () => modalQv.classList.remove("ativo"));
        document.getElementById("fechar-guia")?.addEventListener("click", () => modalGuia.classList.remove("ativo"));
        modalQv?.addEventListener("click", (e) => { if (e.target === modalQv) modalQv.classList.remove("ativo"); });
        modalGuia?.addEventListener("click", (e) => { if (e.target === modalGuia) modalGuia.classList.remove("ativo"); });
    }

    injetarModaisColecao();

    window.abrirGuiaMedidas = function (e) {
        if (e) e.stopPropagation();
        document.getElementById("modal-guia-medidas")?.classList.add("ativo");
    };

    window.abrirQuickViewProduto = function (produto) {
        const modalQv = document.getElementById("modal-quickview-prod");
        if (!modalQv || !produto) return;

        document.getElementById("qv-img").src = produto.img;
        document.getElementById("qv-cat").textContent = produto.cat;
        document.getElementById("qv-title").textContent = produto.nome;
        document.getElementById("qv-desc").textContent = produto.descricao || "Peça exclusiva da coleção Verão Maré Alta, confeccionada com tecido tecnológico de alta durabilidade, conforto térmico e proteção UV50+.";
        document.getElementById("qv-price").textContent = produto.preco;
        document.getElementById("qv-old").textContent = produto.antigo || "";

        const grade = produto.grade_estoque || { PP: 2, P: 4, M: 5, G: 4, GG: 2 };
        const tamanhos = Object.keys(grade);
        const disponiveis = tamanhos.filter(t => Number(grade[t]) > 0);
        let tamSelecionado = disponiveis.includes("M") ? "M" : (disponiveis[0] || "");

        const sizesContainer = document.getElementById("qv-sizes");
        const stockText = document.getElementById("qv-stock-text");
        const addBtn = document.getElementById("qv-add-btn");

        function renderSizesQv() {
            sizesContainer.innerHTML = `<span style="font-size:12px;font-weight:600;">Tamanho:</span>` +
                tamanhos.map(t => {
                    const qtd = Number(grade[t]) || 0;
                    return `<button type="button" class="qv-size-btn ${t === tamSelecionado ? "active" : ""}" data-tam="${t}" ${qtd <= 0 ? "disabled" : ""}>${t}</button>`;
                }).join("") +
                `<button type="button" class="btn-guia-medidas" onclick="abrirGuiaMedidas(event)">Guia de Medidas</button>`;

            const qtdAtual = tamSelecionado ? Number(grade[tamSelecionado]) : 0;
            stockText.textContent = tamSelecionado
                ? `${qtdAtual} ${qtdAtual === 1 ? "unidade disponível" : "unidades disponíveis"} no tam. ${tamSelecionado}`
                : "Produto esgotado no momento";
            addBtn.disabled = !tamSelecionado;

            sizesContainer.querySelectorAll(".qv-size-btn:not(:disabled)").forEach(b => {
                b.addEventListener("click", () => {
                    tamSelecionado = b.dataset.tam;
                    renderSizesQv();
                });
            });
        }

        renderSizesQv();

        addBtn.onclick = () => {
            if (!tamSelecionado) return;
            const estoqueDisp = Number(grade[tamSelecionado]) || 0;
            adicionarItemNoStorage(produto.nome, produto.preco, produto.img, tamSelecionado, estoqueDisp);
            modalQv.classList.remove("ativo");
        };

        modalQv.classList.add("ativo");
    };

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

    function obterEstoqueProduto(codProd, categoria) {
        const padrao = categoria === "Acessórios" ? { "Único": 10 } : { PP: 2, P: 4, M: 5, G: 4, GG: 2 };
        if (!dadosBanco || !Array.isArray(dadosBanco.Estoque)) return padrao;
        const reg = dadosBanco.Estoque.find(e => Number(e.cod_prod) === Number(codProd));
        if (!reg) return padrao;
        if (reg.grade_estoque && typeof reg.grade_estoque === "object") {
            return reg.grade_estoque;
        }
        const total = Number(reg.quantidade_esto) || 0;
        if (categoria === "Acessórios") return { "Único": total };
        const base = Math.max(1, Math.floor(total / 5));
        return { PP: base, P: base, M: total - base * 4, G: base, GG: base };
    }

    function obterListaProdutos() {
        if (dadosBanco && Array.isArray(dadosBanco.Produto) && dadosBanco.Produto.length > 0) {
            return dadosBanco.Produto.filter(p => p.genero === generoAtual).map(p => {
                const categoria = obterNomeCategoria(p.cod_cat) || "Geral";
                const grade = obterEstoqueProduto(p.cod_prod, categoria);
                const tamanhosLista = Object.keys(grade);
                return {
                    cod_prod: p.cod_prod,
                    cat: categoria,
                    nome: p.nome_prod,
                    descricao: p.descricao_prod || "",
                    preco: p.preco_prod,
                    antigo: p.preco_antigo_prod || "",
                    img: p.img,
                    cores: p.cores || ["black"],
                    novo: Boolean(p.novo),
                    tamanhos: tamanhosLista,
                    grade_estoque: grade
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

    function criarTamanhos(gradeEstoque) {
        const grade = gradeEstoque || { PP: 2, P: 4, M: 5, G: 4, GG: 2 };
        const tamanhos = Object.keys(grade);
        const disponiveis = tamanhos.filter(t => Number(grade[t]) > 0);
        const tamanhoInicial = disponiveis.includes("M") ? "M" : (disponiveis[0] || "");

        const botoesHtml = tamanhos.map(tam => {
            const qtd = Number(grade[tam]) || 0;
            const esgotado = qtd <= 0;
            const ativo = !esgotado && tam === tamanhoInicial;
            return `<button type="button" class="size-btn ${ativo ? "active" : ""} ${esgotado ? "out-of-stock" : ""}" data-size="${tam}" data-stock="${qtd}" ${esgotado ? "disabled title='Tamanho esgotado'" : ""}>${tam}</button>`;
        }).join("");

        const qtdInicial = tamanhoInicial ? Number(grade[tamanhoInicial]) : 0;
        const textoEstoque = tamanhoInicial
            ? `${qtdInicial} ${qtdInicial === 1 ? "unidade disponível" : "unidades disponíveis"} no tam. ${tamanhoInicial}`
            : "Produto esgotado no momento";

        return { botoesHtml, textoEstoque, temEstoque: disponiveis.length > 0 };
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

    let listaRenderizadaAtual = [];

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
        listaRenderizadaAtual = visiveis;

        if (grid) {
            grid.innerHTML = visiveis.map((produto, idx) => {
                const { badgeHtml, parcelaTexto } = gerarSeloEDetalhesPreco(produto.preco, produto.antigo, produto.novo);
                const { botoesHtml, textoEstoque, temEstoque } = criarTamanhos(produto.grade_estoque);
                return `
                <article class="product-card" data-cod="${produto.cod_prod}" data-idx="${idx}">
                    <div class="image-wrapper" style="cursor:pointer;" title="Clique para ver detalhes da peça">
                        ${badgeHtml}
                        <img src="${produto.img}" alt="${produto.nome}" loading="lazy"
                             onerror="this.src='https://placehold.co/600x800/e2e8f0/1e293b?text=Sem+Imagem'">
                    </div>
            
                    <div class="card-info">
                        <span class="category-label">${produto.cat}</span>
                        <h3 class="product-title" style="cursor:pointer;">${produto.nome}</h3>
            
                        <div class="rating">
                            <span class="stars">★★★★★</span>
                            <span class="score">${gerarAvaliacaoProduto(produto.cod_prod)}</span>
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

                        <div class="size-selector" style="display:flex;align-items:center;flex-wrap:wrap;gap:4px;">
                            <span class="size-label">Tam:</span>
                            ${botoesHtml}
                            <button type="button" class="btn-guia-medidas" onclick="abrirGuiaMedidas(event)">Medidas</button>
                        </div>
                        <span class="stock-info">${textoEstoque}</span>
            
                        <button class="btn-add-cart" ${!temEstoque ? "disabled style='opacity:0.5;cursor:not-allowed;'" : ""} onclick="adicionarAoCarrinho(this, '${produto.nome}', '${produto.preco}', '${produto.img}')">
                            ${temEstoque ? "Adicionar ao Carrinho" : "Esgotado"}
                        </button>
                    </div>
                </article>
                `;
            }).join("");

            grid.querySelectorAll(".image-wrapper, .product-title").forEach(el => {
                el.addEventListener("click", (e) => {
                    const card = e.currentTarget.closest(".product-card");
                    const prod = listaRenderizadaAtual[Number(card.dataset.idx)];
                    if (prod) window.abrirQuickViewProduto(prod);
                });
            });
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

    function adicionarItemNoStorage(nome, preco, img, tamanhoEscolhido, estoqueDisponivel) {
        let carrinho = JSON.parse(localStorage.getItem("mare_alta_carrinho")) || [];
        const precoNumerico = converterPreco(preco) || 100.00;
        const itemExistente = carrinho.find(item => item.nome === nome && item.tamanho === tamanhoEscolhido);
        const qtdNoCarrinho = itemExistente ? itemExistente.quantidade : 0;

        if (qtdNoCarrinho + 1 > estoqueDisponivel) {
            exibirToastColecao(`Estoque máximo atingido para ${nome} (${tamanhoEscolhido}): ${estoqueDisponivel} un.`);
            return;
        }

        if (itemExistente) {
            itemExistente.quantidade += 1;
            itemExistente.estoqueMax = estoqueDisponivel;
        } else {
            carrinho.push({
                id: Date.now(),
                nome: nome,
                preco: precoNumerico,
                img: img,
                tamanho: tamanhoEscolhido,
                quantidade: 1,
                estoqueMax: estoqueDisponivel,
                selecionado: true
            });
        }

        localStorage.setItem("mare_alta_carrinho", JSON.stringify(carrinho));
        if (typeof window.atualizarBadgeCarrinho === "function") window.atualizarBadgeCarrinho();
        exibirToastColecao(`${nome} (Tam. ${tamanhoEscolhido}) adicionado à sacola!`);
    }

    window.adicionarAoCarrinho = function(botao, nome, preco, img) {
        let tamanhoEscolhido = "M";
        let estoqueDisponivel = 99;

        if (botao && typeof botao.closest === "function") {
            const card = botao.closest(".product-card");
            const sizeAtivo = card ? card.querySelector(".size-btn.active") : null;
            if (!sizeAtivo) {
                exibirToastColecao("Selecione um tamanho disponível.");
                return;
            }
            tamanhoEscolhido = sizeAtivo.dataset.size || sizeAtivo.textContent.trim();
            estoqueDisponivel = Number(sizeAtivo.dataset.stock) || 0;
        }

        adicionarItemNoStorage(nome, preco, img, tamanhoEscolhido, estoqueDisponivel);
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
        document.querySelectorAll(".size-selector .size-btn:not(.out-of-stock)").forEach(btn => {
            btn.addEventListener("click", event => {
                event.stopPropagation();
                const grupo = btn.parentElement.querySelectorAll(".size-btn");
                grupo.forEach(item => item.classList.remove("active"));
                btn.classList.add("active");

                const card = btn.closest(".product-card");
                const stockLabel = card ? card.querySelector(".stock-info") : null;
                const qtd = Number(btn.dataset.stock) || 0;
                const tam = btn.dataset.size;
                if (stockLabel) {
                    stockLabel.textContent = `${qtd} ${qtd === 1 ? "unidade disponível" : "unidades disponíveis"} no tam. ${tam}`;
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

    if (produtoUrlId) {
        const listaCompleta = obterListaProdutos();
        const produtoAlvo = listaCompleta.find(p => Number(p.cod_prod) === produtoUrlId);
        if (produtoAlvo) {
            mostrandoTodos = true;
            renderProdutos();
            window.abrirQuickViewProduto(produtoAlvo);
            window.history.replaceState({}, document.title, window.location.pathname + window.location.hash);
        }
    }
});
