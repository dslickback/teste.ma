document.addEventListener("DOMContentLoaded", () => {
  const estaNaPastaHTML = window.location.pathname.includes("/HTML/");
  const caminhoPerfil = estaNaPastaHTML ? "perfil.html" : "HTML/perfil.html";

  if (window.location.pathname.includes("colecaoADM.html")) {
    const userAtual = JSON.parse(localStorage.getItem("usuarioLogado"));
    if (!userAtual || userAtual.tipo !== "admin") {
      window.location.href = "colecao.html";
      return;
    }
  }

  const modalAntigo = document.getElementById("modal-auth");
  if (modalAntigo) modalAntigo.remove();

  const styleModal = document.createElement("style");
  styleModal.textContent = `
    .modal-overlay {
      position: fixed; top: 0; left: 0; width: 100vw; height: 100vh;
      background-color: rgba(0, 0, 0, 0.55); backdrop-filter: blur(8px);
      -webkit-backdrop-filter: blur(8px); z-index: 99999;
      display: flex; align-items: center; justify-content: center;
      opacity: 0; pointer-events: none; transition: opacity 0.3s ease; padding: 20px;
    }
    .modal-overlay.ativo { opacity: 1; pointer-events: auto; }
    .modal-card {
      background-color: #F8F3EA; width: 100%; max-width: 420px; max-height: 90vh;
      overflow-y: auto; border-radius: 32px; padding: 35px 30px; position: relative;
      box-shadow: 0 20px 50px rgba(0, 0, 0, 0.3); transform: scale(0.9);
      transition: transform 0.3s ease; color: #333333; font-family: 'Montserrat', sans-serif;
    }
    .modal-overlay.ativo .modal-card { transform: scale(1); }
    .modal-fechar {
      position: absolute; top: 18px; right: 22px; background: transparent;
      border: none; font-size: 26px; color: #777; cursor: pointer; line-height: 1;
    }
    .modal-fechar:hover { color: #111; }
    .modal-abas {
      display: flex; background-color: #E6DFD4; border-radius: 50px;
      padding: 4px; margin-bottom: 25px; margin-top: 10px;
    }
    .aba-btn {
      flex: 1; background: transparent; border: none; padding: 10px 0;
      border-radius: 50px; font-size: 14px; font-weight: 500; color: #7A756C; cursor: pointer;
    }
    .aba-btn.ativo {
      background-color: #FFFFFF; color: #0A436C; font-weight: 600;
      box-shadow: 0 2px 8px rgba(0, 0, 0, 0.08);
    }
    .conteudo-aba { display: none; }
    .conteudo-aba.ativo { display: block; }
    .cabecalho-modal h2 { font-size: 20px; font-weight: 600; color: #111111; margin-bottom: 4px; }
    .cabecalho-modal p { font-size: 13px; color: #777777; margin-bottom: 22px; }
    .form-modal { display: flex; flex-direction: column; gap: 14px; }
    .campo-modal { display: flex; flex-direction: column; gap: 5px; }
    .campo-modal label { font-size: 12px; font-weight: 500; color: #444444; margin-left: 4px; }
    .campo-modal input {
      width: 100%; background-color: #FFFFFF; border: 1px solid #E1D9CD;
      border-radius: 50px; padding: 12px 18px; font-size: 14px; color: #222222; outline: none;
    }
    .campo-modal input::-ms-reveal, .campo-modal input::-ms-clear { display: none; }
    .campo-modal input:focus { border-color: #0A436C; box-shadow: 0 0 0 3px rgba(10, 67, 108, 0.1); }
    .campo-modal input.input-erro { border-color: #fa2e2a !important; }
    .input-com-icone { position: relative; display: flex; align-items: center; }
    .input-com-icone input { padding-right: 48px; }
    .btn-toggle-senha {
      position: absolute; right: 14px; background: transparent; border: none;
      cursor: pointer; color: #777777; display: flex; align-items: center;
      justify-content: center; width: 28px; height: 28px; z-index: 5; padding: 0;
    }
    .btn-toggle-senha svg { width: 18px; height: 18px; pointer-events: none; }
    .btn-toggle-senha .icone-olho-fechado { display: none; }
    .btn-toggle-senha.senha-visivel .icone-olho { display: none; }
    .btn-toggle-senha.senha-visivel .icone-olho-fechado { display: block; }
    .link-esqueci-senha { text-align: right; margin-top: -4px; }
    .link-esqueci-senha a, .rodape-modal-link a { font-size: 12px; color: #0A436C; text-decoration: none; font-weight: 600; }
    .rodape-modal-link { text-align: center; margin-top: 16px; }
    .btn-modal-submit {
      width: 100%; background-color: #0A436C; color: #FFFFFF; border: none;
      border-radius: 50px; padding: 13px; font-size: 15px; font-weight: 600; cursor: pointer; margin-top: 8px;
    }
    .btn-modal-submit:hover { background-color: #073150; }
    .btn-modal-submit.tremer { background-color: #A83232 !important; }
    .toast-global-auth {
      position: fixed; top: 30px; right: 30px; background-color: #0A436C; color: #fff;
      padding: 15px 25px; border-radius: 50px; box-shadow: 0 10px 30px rgba(0,0,0,0.3);
      z-index: 100000; transform: translateY(-120px); opacity: 0; transition: all 0.4s ease;
      border: 1px solid #178195; font-family: 'Montserrat', sans-serif; font-size: 14px;
    }
    .toast-global-auth.ativo { transform: translateY(0); opacity: 1; }
  `;
  document.head.appendChild(styleModal);

  const modalHTML = `
    <div id="modal-auth" class="modal-overlay" aria-hidden="true">
      <div class="modal-card">
        <button type="button" class="modal-fechar" id="fechar-modal" aria-label="Fechar">×</button>
        <div class="modal-abas" id="container-abas">
          <button type="button" class="aba-btn ativo" data-tab="login">Entrar</button>
          <button type="button" class="aba-btn" data-tab="cadastro">Cadastrar</button>
        </div>

        <div class="conteudo-aba ativo" id="tab-login">
          <div class="cabecalho-modal">
            <h2>Bem-vinda de volta</h2>
            <p>Entre para continuar explorando a coleção</p>
          </div>
          <form class="form-modal" id="form-login" novalidate>
            <div class="campo-modal">
              <label for="login-email">E-mail ou CPF</label>
              <input type="text" id="login-email" placeholder="seu@email.com ou 000.000.000-00" required>
            </div>
            <div class="campo-modal">
              <label for="login-senha">Senha</label>
              <div class="input-com-icone">
                <input type="password" id="login-senha" required>
                <button type="button" class="btn-toggle-senha" aria-label="Mostrar senha">
                  <svg class="icone-olho" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                    <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"></path><circle cx="12" cy="12" r="3"></circle>
                  </svg>
                  <svg class="icone-olho-fechado" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                    <path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19m-6.72-1.07a3 3 0 1 1-4.24-4.24"></path>
                    <line x1="1" y1="1" x2="23" y2="23"></line>
                  </svg>
                </button>
              </div>
            </div>
            <div class="link-esqueci-senha"><a href="#" id="link-ir-recuperar">Esqueceu a senha?</a></div>
            <button type="submit" class="btn-modal-submit" id="btn-login-submit">Entrar</button>
          </form>
        </div>

        <div class="conteudo-aba" id="tab-cadastro">
          <div class="cabecalho-modal">
            <h2>Crie sua conta</h2>
            <p>Junte-se à comunidade Maré Alta</p>
          </div>
          <form class="form-modal" id="form-cadastro" novalidate>
            <div class="campo-modal"><label for="cad-nome">Nome completo</label><input type="text" id="cad-nome" required></div>
            <div class="campo-modal"><label for="cad-email">E-mail</label><input type="email" id="cad-email" required></div>
            <div class="campo-modal">
              <label for="cad-cpf">CPF</label>
              <input type="text" id="cad-cpf" placeholder="000.000.000-00" maxlength="14" inputmode="numeric" autocomplete="off" required>
            </div>
            <div class="campo-modal">
              <label for="cad-celular">Celular</label>
              <input type="tel" id="cad-celular" placeholder="(00) 00000-0000" maxlength="15" inputmode="numeric" autocomplete="tel">
            </div>
            <div class="campo-modal">
              <label for="cad-senha">Senha</label>
              <div class="input-com-icone">
                <input type="password" id="cad-senha" required>
                <button type="button" class="btn-toggle-senha"><svg class="icone-olho" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"></path><circle cx="12" cy="12" r="3"></circle></svg><svg class="icone-olho-fechado" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19m-6.72-1.07a3 3 0 1 1-4.24-4.24"></path><line x1="1" y1="1" x2="23" y2="23"></line></svg></button>
              </div>
            </div>
            <div class="campo-modal">
              <label for="cad-confirmar">Confirmar Senha</label>
              <div class="input-com-icone">
                <input type="password" id="cad-confirmar" required>
                <button type="button" class="btn-toggle-senha"><svg class="icone-olho" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"></path><circle cx="12" cy="12" r="3"></circle></svg><svg class="icone-olho-fechado" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19m-6.72-1.07a3 3 0 1 1-4.24-4.24"></path><line x1="1" y1="1" x2="23" y2="23"></line></svg></button>
              </div>
            </div>
            <button type="submit" class="btn-modal-submit" id="btn-cadastro-submit">Criar conta</button>
          </form>
        </div>

        <div class="conteudo-aba" id="tab-recuperar">
          <div class="cabecalho-modal">
            <h2>Recuperar senha</h2>
            <p>Digite seu e-mail para receber as instruções</p>
          </div>
          <form class="form-modal" id="form-recuperar">
            <div class="campo-modal"><label for="rec-email">E-mail cadastrado</label><input type="email" id="rec-email" required></div>
            <button type="submit" class="btn-modal-submit">Enviar link</button>
          </form>
          <div class="rodape-modal-link"><a href="#" id="link-voltar-login">← Voltar para o login</a></div>
        </div>
      </div>
    </div>
    <div id="toast-global-auth" class="toast-global-auth"></div>
  `;
  document.body.insertAdjacentHTML("beforeend", modalHTML);

  function formatarCPFGlobal(valor) {
    const apenasNumeros = String(valor || "").replace(/\D/g, "").slice(0, 11);
    return apenasNumeros
      .replace(/(\d{3})(\d)/, "$1.$2")
      .replace(/(\d{3})(\d)/, "$1.$2")
      .replace(/(\d{3})(\d{1,2})$/, "$1-$2");
  }

  window.formatarCPFGlobal = formatarCPFGlobal;

  const campoCpfCadastro = document.getElementById("cad-cpf");
  if (campoCpfCadastro) {
    campoCpfCadastro.addEventListener("input", function () {
      this.value = formatarCPFGlobal(this.value);
    });
  }

  window.atualizarBadgeCarrinho = function () {
    const carrinho = JSON.parse(localStorage.getItem("mare_alta_carrinho")) || [];
    const totalItens = carrinho.reduce((acc, item) => acc + (Number(item.quantidade) || 1), 0);
    const iconesSacola = document.querySelectorAll('.icone-carrinho, a[href*="carrinho.html"]');

    iconesSacola.forEach((icone) => {
      if (!icone.querySelector("svg, i") && !icone.classList.contains("icone-carrinho")) return;
      icone.style.position = "relative";
      icone.style.display = "inline-flex";
      icone.style.alignItems = "center";

      let badge = icone.querySelector(".badge-sacola-global");
      if (!badge) {
        badge = document.createElement("span");
        badge.className = "badge-sacola-global";
        badge.style.cssText = "position:absolute;top:-6px;right:-8px;background:#D95B43;color:#fff;font-size:10px;font-weight:700;min-width:18px;height:18px;border-radius:50px;display:flex;align-items:center;justify-content:center;padding:0 4px;box-shadow:0 2px 6px rgba(0,0,0,0.25);pointer-events:none;";
        icone.appendChild(badge);
      }
      badge.textContent = totalItens;
      badge.style.display = totalItens > 0 ? "flex" : "none";
    });
  };

  window.atualizarBadgeCarrinho();
  window.addEventListener("storage", window.atualizarBadgeCarrinho);

  const campoCelular = document.getElementById("cad-celular");
  if (campoCelular) {
    campoCelular.addEventListener("input", function () {
      const numeros = this.value.replace(/\D/g, "").slice(0, 11);
      if (numeros.length <= 2) {
        this.value = numeros.length === 2 ? `(${numeros})` : numeros ? `(${numeros}` : "";
      } else {
        const ddd = numeros.slice(0, 2);
        const numero = numeros.slice(2);
        this.value = numero.length <= 5 ? `(${ddd}) ${numero}` : `(${ddd}) ${numero.slice(0, 5)}-${numero.slice(5)}`;
      }
    });
  }

  function atualizarLinksColecaoGlobal() {
    const usuarioLogado = JSON.parse(localStorage.getItem("usuarioLogado"));
    const isAdmin = usuarioLogado && usuarioLogado.tipo === "admin";
    document.querySelectorAll('a[href*="colecao.html"]').forEach((link) => {
      if (isAdmin) {
        link.href = link.getAttribute("href").replace("colecao.html", "colecaoADM.html");
      }
    });
  }

  function atualizarHeaderGlobal() {
    const usuarioLogado = JSON.parse(localStorage.getItem("usuarioLogado"));
    const botoesEntrar = document.querySelectorAll("#btn-entrar-nav, .botao-entrar, .btn-entrar, [href='#login']");
    let btnPerfilExistente = document.getElementById("btn-perfil-nav") || document.querySelector('a[href*="perfil.html"]');

    document.querySelectorAll('.icone-carrinho, .header-actions a[href*="carrinho.html"], .acoes-navegacao a[href*="carrinho.html"]').forEach((sacola) => {
      sacola.style.display = "inline-flex";
      sacola.style.opacity = "1";
      sacola.style.pointerEvents = "auto";
    });

    if (usuarioLogado) {
      const fotoUrl =
        usuarioLogado.foto ||
        `https://ui-avatars.com/api/?name=${encodeURIComponent(usuarioLogado.nome)}&background=178195&color=fff`;

      botoesEntrar.forEach((btn) => (btn.style.display = "none"));

      if (btnPerfilExistente) {
        btnPerfilExistente.style.display = "flex";
        btnPerfilExistente.href = caminhoPerfil;
        btnPerfilExistente.title = `Perfil de ${usuarioLogado.nome}`;
        let img = btnPerfilExistente.querySelector("img");
        if (!img) {
          btnPerfilExistente.innerHTML = "";
          img = document.createElement("img");
          img.style.cssText = "width:38px;height:38px;border-radius:50%;object-fit:cover;border:2px solid #178195;";
          btnPerfilExistente.appendChild(img);
        }
        img.src = fotoUrl;
        img.alt = usuarioLogado.nome;
      } else {
        const primeiroBotaoEntrar = botoesEntrar[0];
        const containerAcoes =
          document.querySelector(".header-actions, .acoes-navegacao, .header-icons, .nav-actions, .acoes-header") ||
          (primeiroBotaoEntrar ? primeiroBotaoEntrar.parentElement : document.querySelector("header nav, .barra-navegacao"));

        if (containerAcoes) {
          const linkPerfil = document.createElement("a");
          linkPerfil.href = caminhoPerfil;
          linkPerfil.id = "btn-perfil-nav";
          linkPerfil.title = `Perfil de ${usuarioLogado.nome}`;
          linkPerfil.style.cssText = "display:flex;align-items:center;justify-content:center;text-decoration:none;flex-shrink:0;";

          const imgPerfil = document.createElement("img");
          imgPerfil.src = fotoUrl;
          imgPerfil.alt = usuarioLogado.nome;
          imgPerfil.style.cssText = "width:38px;height:38px;border-radius:50%;object-fit:cover;border:2px solid #178195;";

          linkPerfil.appendChild(imgPerfil);
          if (primeiroBotaoEntrar && primeiroBotaoEntrar.parentElement === containerAcoes) {
            containerAcoes.insertBefore(linkPerfil, primeiroBotaoEntrar);
          } else {
            containerAcoes.appendChild(linkPerfil);
          }
        }
      }
    }
    atualizarLinksColecaoGlobal();
    if (typeof window.atualizarBadgeCarrinho === "function") {
      window.atualizarBadgeCarrinho();
    }
  }

  atualizarHeaderGlobal();

  const modalAuth = document.getElementById("modal-auth");
  const abasNav = document.getElementById("container-abas");
  const botoesAba = document.querySelectorAll(".aba-btn");
  const conteudosAba = document.querySelectorAll(".conteudo-aba");

  function trocarAba(nomeAba) {
    if (abasNav) abasNav.style.display = nomeAba === "recuperar" ? "none" : "flex";
    botoesAba.forEach((btn) => btn.classList.toggle("ativo", btn.dataset.tab === nomeAba));
    conteudosAba.forEach((c) => c.classList.toggle("ativo", c.id === `tab-${nomeAba}`));
  }

  function abrirModal(aba = "login") {
    if (!modalAuth) return;
    modalAuth.classList.add("ativo");
    document.body.style.overflow = "hidden";
    trocarAba(aba);
  }

  function fecharModal() {
    if (!modalAuth) return;
    modalAuth.classList.remove("ativo");
    document.body.style.overflow = "";
  }

  function notificarGlobal(msg) {
    const toast = document.getElementById("toast-global-auth") || document.getElementById("toast-sucesso");
    if (!toast) return;
    const span = toast.querySelector("span");
    if (span) span.textContent = msg;
    else toast.textContent = msg;
    toast.classList.add("ativo");
    setTimeout(() => toast.classList.remove("ativo"), 3200);
  }

  const CHAVE_USUARIOS = "mareAltaUsuarios";
  const CHAVE_PERFIS_FIXOS = "mareAltaPerfisSalvos";

  function obterUsuariosCadastrados() {
    try {
      const usuarios = JSON.parse(localStorage.getItem(CHAVE_USUARIOS) || "[]");
      return Array.isArray(usuarios) ? usuarios : [];
    } catch (erro) {
      return [];
    }
  }

  function obterPerfisFixosSalvos() {
    try {
      const perfis = JSON.parse(localStorage.getItem(CHAVE_PERFIS_FIXOS) || "{}");
      return perfis && typeof perfis === "object" ? perfis : {};
    } catch (erro) {
      return {};
    }
  }

  window.sincronizarPerfilPersistente = function (usuarioAtualizado, emailAnterior) {
    if (!usuarioAtualizado || !usuarioAtualizado.email) return;

    const emailBusca = (emailAnterior || usuarioAtualizado.email).trim().toLowerCase();
    const emailNovo = usuarioAtualizado.email.trim().toLowerCase();
    const cpfFormatado = formatarCPFGlobal(usuarioAtualizado.cpf || "");

    const usuarios = obterUsuariosCadastrados();
    const indice = usuarios.findIndex(
      (u) => (usuarioAtualizado.id && u.id === usuarioAtualizado.id) || u.email === emailBusca
    );

    if (indice !== -1) {
      usuarios[indice] = {
        ...usuarios[indice],
        nome: usuarioAtualizado.nome ?? usuarios[indice].nome,
        email: emailNovo,
        cpf: cpfFormatado || usuarios[indice].cpf || "",
        telefone: usuarioAtualizado.telefone ?? usuarios[indice].telefone,
        cep: usuarioAtualizado.cep ?? usuarios[indice].cep,
        cidade: usuarioAtualizado.cidade ?? usuarios[indice].cidade,
        foto: usuarioAtualizado.foto ?? usuarios[indice].foto
      };
      localStorage.setItem(CHAVE_USUARIOS, JSON.stringify(usuarios));
    } else {
      const perfisFixos = obterPerfisFixosSalvos();
      const chaveBase = usuarioAtualizado.emailOriginal || emailBusca;
      const dadosSalvos = {
        ...(perfisFixos[chaveBase] || {}),
        ...usuarioAtualizado,
        email: emailNovo,
        cpf: cpfFormatado,
        emailOriginal: chaveBase
      };
      perfisFixos[chaveBase] = dadosSalvos;
      perfisFixos[emailNovo] = dadosSalvos;
      if (cpfFormatado) {
        perfisFixos[cpfFormatado.replace(/\D/g, "")] = dadosSalvos;
      }
      localStorage.setItem(CHAVE_PERFIS_FIXOS, JSON.stringify(perfisFixos));
    }

    localStorage.setItem("usuarioLogado", JSON.stringify({ ...usuarioAtualizado, email: emailNovo, cpf: cpfFormatado }));
    atualizarHeaderGlobal();
  };

  function gerarSaltSenha() {
    if (window.crypto && window.crypto.getRandomValues) {
      const salt = new Uint8Array(16);
      window.crypto.getRandomValues(salt);
      return Array.from(salt).map(b => b.toString(16).padStart(2, "0")).join("");
    }
    return Math.random().toString(36).substring(2, 18);
  }

  async function gerarHashSenha(senha, saltHex) {
    if (window.crypto && window.crypto.subtle && /^[0-9a-fA-F]+$/.test(saltHex)) {
      const salt = new Uint8Array(saltHex.match(/.{1,2}/g).map(b => parseInt(b, 16)));
      const chave = await window.crypto.subtle.importKey(
        "raw",
        new TextEncoder().encode(senha),
        "PBKDF2",
        false,
        ["deriveBits"]
      );
      const resultado = await window.crypto.subtle.deriveBits(
        { name: "PBKDF2", salt: salt, iterations: 250000, hash: "SHA-256" },
        chave,
        256
      );
      return Array.from(new Uint8Array(resultado)).map(b => b.toString(16).padStart(2, "0")).join("");
    }
    return btoa(unescape(encodeURIComponent(`${saltHex}:${senha}`)));
  }

  if (!window.__mareAltaGlobalClickBound) {
    window.__mareAltaGlobalClickBound = true;
    document.addEventListener("click", (e) => {
      const btnEntrar = e.target.closest("#btn-entrar-nav, .botao-entrar, .btn-entrar, [href='#login']");
      if (btnEntrar) {
        e.preventDefault();
        abrirModal("login");
        return;
      }

      const toggleSenha = e.target.closest(".btn-toggle-senha");
      if (toggleSenha) {
        e.preventDefault();
        e.stopImmediatePropagation();
        const container = toggleSenha.closest(".input-com-icone") || toggleSenha.parentElement;
        const input = container ? container.querySelector("input") : null;
        if (input) {
          const isPass = input.type === "password";
          input.type = isPass ? "text" : "password";
          toggleSenha.classList.toggle("senha-visivel", isPass);
        }
        return;
      }

      const linkColecao = e.target.closest('a[href*="colecao.html"]');
      if (linkColecao) {
        const userAtual = JSON.parse(localStorage.getItem("usuarioLogado"));
        if (userAtual && userAtual.tipo === "admin") {
          e.preventDefault();
          window.location.href = linkColecao.getAttribute("href").replace("colecao.html", "colecaoADM.html");
        }
      }
    }, true);
  }

  document.getElementById("fechar-modal")?.addEventListener("click", fecharModal);
  modalAuth?.addEventListener("click", (e) => { if (e.target === modalAuth) fecharModal(); });
  botoesAba.forEach((btn) => btn.addEventListener("click", () => trocarAba(btn.dataset.tab)));
  document.getElementById("link-ir-recuperar")?.addEventListener("click", (e) => { e.preventDefault(); trocarAba("recuperar"); });
  document.getElementById("link-voltar-login")?.addEventListener("click", (e) => { e.preventDefault(); trocarAba("login"); });

  if (!window.__mareAltaFormBound) {
    window.__mareAltaFormBound = true;

    document.addEventListener("submit", async function (e) {
      if (e.target && e.target.id === "form-login") {
        e.preventDefault();
        e.stopImmediatePropagation();

        const emailInput = document.getElementById("login-email");
        const senhaInput = document.getElementById("login-senha");
        const identificador = (emailInput?.value || "").trim().toLowerCase();
        const cpfDigitado = identificador.replace(/\D/g, "");
        const senha = senhaInput?.value || "";

        let db = JSON.parse(localStorage.getItem("mare_alta_db"));
        if (!db) {
          try {
            const caminhoJson = estaNaPastaHTML ? "../JSON/produtos.json" : "JSON/produtos.json";
            const resp = await fetch(caminhoJson);
            const json = await resp.json();
            db = json.Mare_Alta;
            localStorage.setItem("mare_alta_db", JSON.stringify(db));
          } catch (err) {
            db = null;
          }
        }

        let user = null;

        const usuariosCadastrados = obterUsuariosCadastrados();
        const contaCadastrada = usuariosCadastrados.find(
          u => u.email === identificador || (cpfDigitado.length === 11 && (u.cpf || "").replace(/\D/g, "") === cpfDigitado)
        );

        if (contaCadastrada) {
          try {
            const hashDigitado = await gerarHashSenha(senha, contaCadastrada.saltSenha);
            if (hashDigitado === contaCadastrada.hashSenha) {
              user = {
                id: contaCadastrada.id,
                nome: contaCadastrada.nome,
                email: contaCadastrada.email,
                cpf: formatarCPFGlobal(contaCadastrada.cpf || ""),
                telefone: contaCadastrada.telefone || "",
                tipo: contaCadastrada.tipo || "cliente",
                foto: contaCadastrada.foto,
                cep: contaCadastrada.cep || "",
                cidade: contaCadastrada.cidade || ""
              };
            }
          } catch (erro) {
            console.error("Erro ao verificar senha:", erro);
          }
        }

        const perfisFixos = obterPerfisFixosSalvos();

        if (!user && db && Array.isArray(db.Perfil)) {
          const perfilDb = db.Perfil.find(
            (p) =>
              (p.email_perf.toLowerCase() === identificador ||
                (cpfDigitado.length === 11 && String(p.cpf_perf || "").replace(/\D/g, "") === cpfDigitado)) &&
              p.senha_perf === senha
          );
          if (perfilDb) {
            const cliDb = Array.isArray(db.Cliente)
              ? db.Cliente.find((c) => Number(c.cod_perf) === Number(perfilDb.cod_perf))
              : null;
            const endDb = cliDb && Array.isArray(db.Endereco)
              ? db.Endereco.find((end) => Number(end.cod_end) === Number(cliDb.cod_end))
              : null;
            const cepFormatado = endDb && endDb.cep_end
              ? String(endDb.cep_end).replace(/^(\d{5})(\d{3})$/, "$1-$2")
              : "38400-100";

            const isPerfilAdmin = perfilDb.modo_perf.toLowerCase() === "admin";
            const emailBase = perfilDb.email_perf.toLowerCase();
            const overrideSalvo = perfisFixos[emailBase] || perfisFixos[identificador] || (cpfDigitado ? perfisFixos[cpfDigitado] : null) || {};

            user = {
              cod_perf: perfilDb.cod_perf,
              cod_cli: cliDb ? cliDb.cod_cli : null,
              cod_end: endDb ? endDb.cod_end : null,
              nome: cliDb ? cliDb.nome_cli : (isPerfilAdmin ? "Administrador Maré Alta" : "Marina Silva"),
              email: perfilDb.email_perf,
              emailOriginal: emailBase,
              cpf: formatarCPFGlobal(perfilDb.cpf_perf || (cliDb ? cliDb.cpf_cli : "")),
              tipo: isPerfilAdmin ? "admin" : "cliente",
              telefone: cliDb ? cliDb.telefone_cli : "(34) 99812-3711",
              cep: cepFormatado,
              cidade: endDb ? `${endDb.cidade_end} - ${endDb.estado_end}` : "Uberlândia - MG",
              foto: isPerfilAdmin
                ? "https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&q=80&w=200"
                : "https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&q=80&w=200",
              ...overrideSalvo
            };
          }
        }

        const CREDENCIAIS = {
          cliente: { email: "cliente@marealta.com", cpf: "12345678900", senha: "Cliente123", nome: "Marina Silva" },
          admin: { email: "admin@marealta.com", cpf: "00000000000", senha: "Admin123", nome: "Administrador Maré Alta" }
        };

        if (!user && (identificador === CREDENCIAIS.admin.email || cpfDigitado === CREDENCIAIS.admin.cpf) && senha === CREDENCIAIS.admin.senha) {
          user = {
            nome: CREDENCIAIS.admin.nome,
            email: CREDENCIAIS.admin.email,
            emailOriginal: CREDENCIAIS.admin.email,
            cpf: formatarCPFGlobal(CREDENCIAIS.admin.cpf),
            tipo: "admin",
            telefone: "(34) 99812-3711",
            cep: "38400-100",
            cidade: "Uberlândia - MG",
            foto: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&q=80&w=200",
            ...(perfisFixos[CREDENCIAIS.admin.email] || {})
          };
        } else if (!user && (identificador === CREDENCIAIS.cliente.email || cpfDigitado === CREDENCIAIS.cliente.cpf) && senha === CREDENCIAIS.cliente.senha) {
          user = {
            nome: CREDENCIAIS.cliente.nome,
            email: CREDENCIAIS.cliente.email,
            emailOriginal: CREDENCIAIS.cliente.email,
            cpf: formatarCPFGlobal(CREDENCIAIS.cliente.cpf),
            tipo: "cliente",
            telefone: "(34) 99812-3711",
            cep: "38400-100",
            cidade: "Uberlândia - MG",
            foto: "https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&q=80&w=200",
            ...(perfisFixos[CREDENCIAIS.cliente.email] || {})
          };
        }

        if (user) {
          localStorage.setItem("usuarioLogado", JSON.stringify(user));
          sessionStorage.setItem("tipoUsuario", user.tipo);
          fecharModal();
          atualizarHeaderGlobal();
          notificarGlobal(`Bem-vinda(o), ${user.nome.split(" ")[0]}!`);

          if (window.location.pathname.includes("carrinho.html")) {
            setTimeout(() => window.location.reload(), 600);
          }
        } else {
          const btn = document.getElementById("btn-login-submit");
          if (btn) {
            btn.classList.remove("tremer");
            void btn.offsetWidth;
            btn.classList.add("tremer");
            setTimeout(() => btn.classList.remove("tremer"), 450);
          }
          notificarGlobal("E-mail/CPF ou senha incorretos.");
        }
        return;
      }

      if (e.target && e.target.id === "form-cadastro") {
        e.preventDefault();
        e.stopImmediatePropagation();

        const nome = document.getElementById("cad-nome");
        const email = document.getElementById("cad-email");
        const cpfInput = document.getElementById("cad-cpf");
        const celular = document.getElementById("cad-celular");
        const senha = document.getElementById("cad-senha");
        const confirmar = document.getElementById("cad-confirmar");
        const btnCadastro = document.getElementById("btn-cadastro-submit");

        const cpfLimpo = (cpfInput?.value || "").replace(/\D/g, "");

        const erros = [];
        if (!nome?.value.trim()) erros.push(nome);
        if (!email?.value.trim() || !email.validity.valid) erros.push(email);
        if (cpfLimpo.length !== 11) {
          erros.push(cpfInput);
          notificarGlobal("Informe um CPF válido com 11 dígitos numéricos.");
        }
        if (!senha?.value) erros.push(senha);
        if (!confirmar?.value || senha.value !== confirmar.value) erros.push(senha, confirmar);

        const numeroCelular = (celular?.value || "").replace(/\D/g, "");
        if (celular?.value.trim() && numeroCelular.length !== 11) {
          erros.push(celular);
        }

        function destacarErros(campos) {
          if (btnCadastro) {
            btnCadastro.classList.remove("tremer");
            void btnCadastro.offsetWidth;
            btnCadastro.classList.add("tremer");
            setTimeout(() => btnCadastro.classList.remove("tremer"), 450);
          }
          [...new Set(campos)].filter(Boolean).forEach(campo => {
            campo.classList.add("input-erro");
            campo.addEventListener("input", () => campo.classList.remove("input-erro"), { once: true });
          });
        }

        if (erros.length > 0) {
          destacarErros(erros);
          return;
        }

        const emailNormalizado = email.value.trim().toLowerCase();
        const usuarios = obterUsuariosCadastrados();
        const perfisFixos = obterPerfisFixosSalvos();
        const dbAtual = JSON.parse(localStorage.getItem("mare_alta_db") || "null");

        const emailsExistentes = new Set([
          "admin@marealta.com",
          "cliente@marealta.com",
          ...usuarios.map(u => (u.email || "").trim().toLowerCase()),
          ...Object.values(perfisFixos).map(p => (p.email || "").trim().toLowerCase()),
          ...(dbAtual && Array.isArray(dbAtual.Perfil)
            ? dbAtual.Perfil.map(p => (p.email_perf || "").trim().toLowerCase())
            : [])
        ]);

        const cpfsExistentes = new Set([
          "00000000000",
          "12345678900",
          ...usuarios.map(u => String(u.cpf || "").replace(/\D/g, "")),
          ...Object.values(perfisFixos).map(p => String(p.cpf || "").replace(/\D/g, "")),
          ...(dbAtual && Array.isArray(dbAtual.Perfil)
            ? dbAtual.Perfil.map(p => String(p.cpf_perf || "").replace(/\D/g, ""))
            : []),
          ...(dbAtual && Array.isArray(dbAtual.Cliente)
            ? dbAtual.Cliente.map(c => String(c.cpf_cli || "").replace(/\D/g, ""))
            : [])
        ]);

        if (emailsExistentes.has(emailNormalizado)) {
          destacarErros([email]);
          notificarGlobal("Este e-mail já possui uma conta cadastrada.");
          return;
        }

        if (cpfsExistentes.has(cpfLimpo)) {
          destacarErros([cpfInput]);
          notificarGlobal("Este CPF já está cadastrado no site.");
          return;
        }

        if (btnCadastro) btnCadastro.disabled = true;

        try {
          const saltSenha = gerarSaltSenha();
          const hashSenha = await gerarHashSenha(senha.value, saltSenha);
          const idUsuario = `usuario-${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;
          const fotoUsuario = `https://ui-avatars.com/api/?name=${encodeURIComponent(nome.value.trim())}&background=178195&color=fff`;
          const cpfFormatado = formatarCPFGlobal(cpfLimpo);

          const contaPersistente = {
            id: idUsuario,
            nome: nome.value.trim(),
            email: emailNormalizado,
            cpf: cpfFormatado,
            telefone: celular?.value.trim() || "",
            tipo: "cliente",
            foto: fotoUsuario,
            cep: "",
            cidade: "",
            saltSenha: saltSenha,
            hashSenha: hashSenha
          };

          usuarios.push(contaPersistente);
          localStorage.setItem(CHAVE_USUARIOS, JSON.stringify(usuarios));

          const novoUsuario = {
            id: contaPersistente.id,
            nome: contaPersistente.nome,
            email: contaPersistente.email,
            cpf: contaPersistente.cpf,
            telefone: contaPersistente.telefone,
            tipo: contaPersistente.tipo,
            foto: contaPersistente.foto,
            cep: contaPersistente.cep,
            cidade: contaPersistente.cidade
          };

          localStorage.setItem("usuarioLogado", JSON.stringify(novoUsuario));
          sessionStorage.setItem("tipoUsuario", "cliente");

          fecharModal();
          atualizarHeaderGlobal();
          notificarGlobal(`Conta criada com sucesso! Bem-vinda(o), ${novoUsuario.nome.split(" ")[0]}!`);
        } catch (erro) {
          console.error("Erro ao cadastrar:", erro);
          notificarGlobal("Não foi possível concluir o cadastro.");
        } finally {
          if (btnCadastro) btnCadastro.disabled = false;
        }
      }
    }, true);
  }
});
