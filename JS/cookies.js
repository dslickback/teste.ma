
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

    window.addEventListener('scroll', checarScrollHeader);
    checarScrollHeader();

    window.addEventListener('scroll', function() {
      const secaoCategorias = document.querySelector('.secao-categorias');
      if (secaoCategorias) {
        const posicao = secaoCategorias.getBoundingClientRect();
        if (posicao.top < window.innerHeight * 0.75 && posicao.bottom > window.innerHeight * 0.2) {
          secaoCategorias.classList.add('iluminado-scroll');
        } else {
          secaoCategorias.classList.remove('iluminado-scroll');
        }
      }
    });

    const modalAuth = document.getElementById('modal-auth');
    const btnFecharModal = document.getElementById('fechar-modal');
    const abasNav = document.getElementById('container-abas');
    const botoesAba = document.querySelectorAll('.aba-btn');
    const conteudosAba = document.querySelectorAll('.conteudo-aba');
  
    const linkIrRecuperar = document.getElementById('link-ir-recuperar');
    const linkVoltarLogin = document.getElementById('link-voltar-login');
  
    // Abrir Modal
    window.abrirModalAuth = function(abaInicial = 'login') {
      if (!modalAuth) return;
      modalAuth.classList.add('ativo');
      document.body.style.overflow = 'hidden';
      trocarAba(abaInicial);
    };
  
    // Fechar Modal
    window.fecharModalAuth = function() {
      if (!modalAuth) return;
      modalAuth.classList.remove('ativo');
      document.body.style.overflow = '';
    };
  
    // Troca de Abas
    function trocarAba(nomeAba) {
      if (nomeAba === 'recuperar') {
        if (abasNav) abasNav.style.display = 'none';
      } else {
        if (abasNav) abasNav.style.display = 'flex';
      }
  
      botoesAba.forEach(btn => {
        btn.classList.toggle('ativo', btn.dataset.tab === nomeAba);
      });
  
      conteudosAba.forEach(conteudo => {
        conteudo.classList.toggle('ativo', conteudo.id === `tab-${nomeAba}`);
      });
    }
  
    botoesAba.forEach(btn => {
      btn.addEventListener('click', () => trocarAba(btn.dataset.tab));
    });
  
    if (linkIrRecuperar) {
      linkIrRecuperar.addEventListener('click', (e) => {
        e.preventDefault();
        trocarAba('recuperar');
      });
    }
  
    if (linkVoltarLogin) {
      linkVoltarLogin.addEventListener('click', (e) => {
        e.preventDefault();
        trocarAba('login');
      });
    }
  
    // Abrir ao clicar em qualquer botão de entrar
    document.addEventListener('click', function(e) {
      const target = e.target.closest('.botao-entrar, [href="#login"]');
      if (target) {
        e.preventDefault();
        abrirModalAuth('login');
      }
    });
  
    if (btnFecharModal) btnFecharModal.addEventListener('click', fecharModalAuth);
  
    if (modalAuth) {
      modalAuth.addEventListener('click', function(e) {
        if (e.target === modalAuth) fecharModalAuth();
      });
    }
  
    document.addEventListener('keydown', function(e) {
      if (e.key === 'Escape' && modalAuth && modalAuth.classList.contains('ativo')) {
        fecharModalAuth();
      }
    });
  
    // Mostrar / Ocultar Senha
    const botoesToggleSenha = document.querySelectorAll('.btn-toggle-senha');
    botoesToggleSenha.forEach(botao => {
      botao.addEventListener('click', function() {
        const inputSenha = this.parentElement.querySelector('input');
        const modoSenha = inputSenha.type === 'password';
  
        inputSenha.type = modoSenha ? 'text' : 'password';
        this.classList.toggle('senha-visivel', modoSenha);
      });
    });
  
    // Função Auxiliar de Erro no Botão
    function dispararErroBotao(botao, camposComErro = []) {
      botao.classList.remove('tremer');
      void botao.offsetWidth;
      botao.classList.add('tremer');
  
      camposComErro.forEach(campo => {
        if (campo) {
          campo.classList.add('input-erro');
          campo.addEventListener('input', () => campo.classList.remove('input-erro'), { once: true });
        }
      });
  
      setTimeout(() => {
        botao.classList.remove('tremer');
      }, 450);
    }
  
    // Validação do Form de Login
    const formLogin = document.getElementById('form-login');
    const btnLoginSubmit = document.getElementById('btn-login-submit');
  
    if (formLogin) {
      formLogin.addEventListener('submit', function(e) {
        e.preventDefault();
        const email = document.getElementById('login-email');
        const senha = document.getElementById('login-senha');
  
        if (!email.value || !senha.value || senha.value.length < 4) {
          dispararErroBotao(btnLoginSubmit, [email, senha]);
          return;
        }
  
        fecharModalAuth();
      });
    }
  
    // Validação do Form de Cadastro
    const formCadastro = document.getElementById('form-cadastro');
    const btnCadastroSubmit = document.getElementById('btn-cadastro-submit');
  
    if (formCadastro) {
      formCadastro.addEventListener('submit', function(e) {
        e.preventDefault();
        const nome = document.getElementById('cad-nome');
        const email = document.getElementById('cad-email');
        const senha = document.getElementById('cad-senha');
        const confirmar = document.getElementById('cad-confirmar');
  
        let erros = [];
        if (!nome.value) erros.push(nome);
        if (!email.value) erros.push(email);
        if (!senha.value) erros.push(senha);
  
        if (senha.value !== confirmar.value || !confirmar.value) {
          erros.push(senha, confirmar);
        }
  
        if (erros.length > 0) {
          dispararErroBotao(btnCadastroSubmit, erros);
          return;
        }
  
        fecharModalAuth();
      });
    }
    // ==========================================================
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
  });
