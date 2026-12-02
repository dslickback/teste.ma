window.addEventListener('scroll', function() {
  const cabecalho = document.getElementById('cabecalho-principal');
  if (cabecalho) {
    if (window.scrollY > 60) {
      cabecalho.classList.add('com-scroll');
    } else {
      cabecalho.classList.remove('com-scroll');
    }
  }

  const secaoCategorias = document.querySelector('.secao-categorias');
  if (secaoCategorias) {
    const posicao = secaoCategorias.getBoundingClientRect();
    if (posicao.top < window.innerHeight * 0.75 && posicao.bottom > window.innerHeight * 0.2) {
      secaoCategorias.classList.add('iluminado-scroll');
    }
  }
});

document.addEventListener('DOMContentLoaded', function() {
  const modalAuth = document.getElementById('modal-auth');
  const btnFecharModal = document.getElementById('fechar-modal');
  const abasNav = document.getElementById('container-abas');
  const botoesAba = document.querySelectorAll('.aba-btn');
  const conteudosAba = document.querySelectorAll('.conteudo-aba');

  const linkIrRecuperar = document.getElementById('link-ir-recuperar');
  const linkVoltarLogin = document.getElementById('link-voltar-login');

  const btnEntrarNav = document.getElementById('btn-entrar-nav');
  const btnPerfilNav = document.getElementById('btn-perfil-nav');
  const avatarImgNav = document.getElementById('avatar-img-nav');
  const toastSucesso = document.getElementById('toast-sucesso');
  const toastMensagem = document.getElementById('toast-mensagem');

  window.mostrarToast = function(mensagem) {
    if (!toastSucesso) return;
    if (toastMensagem) toastMensagem.innerText = mensagem;
    
    toastSucesso.classList.add('ativo');
    setTimeout(() => {
      toastSucesso.classList.remove('ativo');
    }, 3500);
  };

  function atualizarInterfaceUsuario() {
    const usuarioLogado = JSON.parse(localStorage.getItem('usuarioLogado'));

    if (usuarioLogado) {
      if (btnEntrarNav) btnEntrarNav.style.display = 'none';
      if (btnPerfilNav) {
        btnPerfilNav.style.display = 'flex';
        avatarImgNav.src = usuarioLogado.foto || `https://ui-avatars.com/api/?name=${encodeURIComponent(usuarioLogado.nome)}&background=178195&color=fff`;
      }
    } else {
      if (btnEntrarNav) btnEntrarNav.style.display = 'inline-block';
      if (btnPerfilNav) btnPerfilNav.style.display = 'none';
    }
  }

  atualizarInterfaceUsuario();

  window.abrirModalAuth = function(abaInicial = 'login') {
    if (!modalAuth) return;
    modalAuth.classList.add('ativo');
    document.body.style.overflow = 'hidden';
    trocarAba(abaInicial);
  };

  window.fecharModalAuth = function() {
    if (!modalAuth) return;
    modalAuth.classList.remove('ativo');
    document.body.style.overflow = '';
  };

  function trocarAba(nomeAba) {
    if (nomeAba === 'recuperar') {
      if (abasNav) abasNav.style.display = 'none';
    } else {
      if (abasNav) abasNav.style.display = 'flex';
    }

    botoesAba.forEach(btn => btn.classList.toggle('ativo', btn.dataset.tab === nomeAba));
    conteudosAba.forEach(conteudo => conteudo.classList.toggle('ativo', conteudo.id === `tab-${nomeAba}`));
  }

  botoesAba.forEach(btn => btn.addEventListener('click', () => trocarAba(btn.dataset.tab)));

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

  document.addEventListener('click', function(e) {
    const target = e.target.closest('#btn-entrar-nav, [href="#login"]');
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

  document.addEventListener('click', function(e) {
    const botaoToggle = e.target.closest('.btn-toggle-senha');
    if (!botaoToggle) return;

    e.preventDefault();

    const containerInput = botaoToggle.closest('.input-com-icone');
    if (!containerInput) return;

    const inputSenha = containerInput.querySelector('input');
    if (!inputSenha) return;

    const eSenha = inputSenha.type === 'password';
    inputSenha.type = eSenha ? 'text' : 'password';

    botaoToggle.classList.toggle('senha-visivel', eSenha);
  });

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

  const formLogin = document.getElementById('form-login');
  const btnLoginSubmit = document.getElementById('btn-login-submit');

  const CREDENCIAIS = {
    cliente: { email: 'cliente@marealta.com', senha: 'Cliente123', nome: 'Marina Silva' },
    admin: { email: 'admin@marealta.com', senha: 'Admin123', nome: 'Administrador Maré Alta' }
  };

  if (formLogin) {
    formLogin.addEventListener('submit', function(e) {
      e.preventDefault();

      const email = document.getElementById('login-email');
      const senha = document.getElementById('login-senha');
      const emailDigitado = email.value.trim().toLowerCase();
      const senhaDigitada = senha.value;

      let usuarioAutenticado = null;

      if (emailDigitado === CREDENCIAIS.admin.email && senhaDigitada === CREDENCIAIS.admin.senha) {
        usuarioAutenticado = {
          nome: CREDENCIAIS.admin.nome,
          email: CREDENCIAIS.admin.email,
          tipo: 'admin',
          foto: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&q=80&w=200'
        };
        sessionStorage.setItem('tipoUsuario', 'admin');
      } else if (emailDigitado === CREDENCIAIS.cliente.email && senhaDigitada === CREDENCIAIS.cliente.senha) {
        usuarioAutenticado = {
          nome: CREDENCIAIS.cliente.nome,
          email: CREDENCIAIS.cliente.email,
          tipo: 'cliente',
          foto: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&q=80&w=200'
        };
        sessionStorage.setItem('tipoUsuario', 'cliente');
      }

      if (usuarioAutenticado) {
        localStorage.setItem('usuarioLogado', JSON.stringify(usuarioAutenticado));
        fecharModalAuth();
        atualizarInterfaceUsuario();
        window.mostrarToast(`Bem-vinda(o) de volta, ${usuarioAutenticado.nome.split(' ')[0]}!`);
      } else {
        dispararErroBotao(btnLoginSubmit, [email, senha]);
      }
    });
  }

  const formCadastro = document.getElementById('form-cadastro');
  const btnCadastroSubmit = document.getElementById('btn-cadastro-submit');
// Formatação e limitação do número de celular
const campoCelular = document.getElementById('cad-celular');

if (campoCelular) {
    campoCelular.addEventListener('input', function() {

        // Remove tudo que não for número e limita a 11 dígitos
        const numeros = this.value.replace(/\D/g, '').slice(0, 11);

        // Aplica a formatação do celular brasileiro
        if (numeros.length <= 2) {
            this.value = numeros.length === 2
                ? `(${numeros})`
                : numeros ? `(${numeros}` : '';
        } else {
            const ddd = numeros.slice(0, 2);
            const numero = numeros.slice(2);

            this.value = numero.length <= 5
                ? `(${ddd}) ${numero}`
                : `(${ddd}) ${numero.slice(0, 5)}-${numero.slice(5)}`;
        }
    });
}
  if (formCadastro) {
    formCadastro.addEventListener('submit', function(e) {
      e.preventDefault();
      const nome = document.getElementById('cad-nome');
      const email = document.getElementById('cad-email');
      const senha = document.getElementById('cad-senha');
      const confirmar = document.getElementById('cad-confirmar');
      const celular = document.getElementById('cad-celular');

      let erros = [];

if (!nome.value) erros.push(nome);
if (!email.value) erros.push(email);
if (!senha.value) erros.push(senha);

if (senha.value !== confirmar.value || !confirmar.value) {
    erros.push(senha, confirmar);
}

// Validação do celular
if (celular.value.trim() && celular.value.replace(/\D/g, '').length !== 11) {
    erros.push(celular);
}

if (erros.length > 0) {
    dispararErroBotao(btnCadastroSubmit, erros);
    return;
}

      const novoUsuario = {
        nome: nome.value,
        email: email.value,
        tipo: 'cliente',
        foto: `https://ui-avatars.com/api/?name=${encodeURIComponent(nome.value)}&background=178195&color=fff`
      };

      localStorage.setItem('usuarioLogado', JSON.stringify(novoUsuario));
      sessionStorage.setItem('tipoUsuario', 'cliente');

      fecharModalAuth();
      atualizarInterfaceUsuario();
      window.mostrarToast('Conta criada com sucesso!');
    });
  }

  document.addEventListener('click', function(e) {
    const linkColecao = e.target.closest('.links-navegacao a[href="HTML/colecao.html"], .coluna-links-rodape a[href="HTML/colecao.html"]');
    if (!linkColecao) return;

    e.preventDefault();
    const tipoUsuario = sessionStorage.getItem('tipoUsuario');
    window.location.href = (tipoUsuario === 'admin') ? 'HTML/colecaoADM.html' : 'HTML/colecao.html';
  });

  const formContato = document.getElementById('form-contato-principal');
  if (formContato) {
    formContato.addEventListener('submit', function(e) {
      e.preventDefault();
      window.mostrarToast('Mensagem enviada! Em breve entraremos em contato.');
      formContato.reset();
    });
  }

  const formNewsletter = document.getElementById('form-newsletter-clube');
  if (formNewsletter) {
    formNewsletter.addEventListener('submit', function(e) {
      e.preventDefault();
      window.mostrarToast('Inscrição confirmada no Clube Maré Alta!');
      formNewsletter.reset();
    });
  }

  const conteudosInfo = {
    faq: {
      titulo: 'Perguntas Frequentes (FAQ)',
      html: `
        <p><strong>Qual o prazo de entrega?</strong><br>O prazo varia de 3 a 10 dias úteis conforme o seu CEP. Pedidos acima de R$ 299 têm frete grátis.</p>
        <p><strong>As peças possuem proteção UV?</strong><br>Sim, todos os nossos biquínis, maiôs e sungas contam com tecnologia de proteção UV50+.</p>
        <p><strong>Quais são as formas de pagamento?</strong><br>Aceitamos PIX com aprovação imediata e cartões de crédito em até 10x sem juros.</p>
      `
    },
    trocas: {
      titulo: 'Trocas e Devoluções',
      html: `
        <p><strong>Prazo para solicitação:</strong><br>Você tem até 7 dias corridos após o recebimento para solicitar devolução gratuita e até 30 dias para troca de tamanho.</p>
        <p><strong>Condições da peça:</strong><br>O produto deve estar sem sinais de uso, com o protetor higiênico intacto e etiqueta original fixada.</p>
        <p><strong>Como solicitar:</strong><br>Envie o número do seu pedido pelo nosso WhatsApp ou formulário de contato para receber o código de postagem reversa.</p>
      `
    }
  };

  const modalInfo = document.getElementById('modal-info-institucional');
  const modalTitulo = document.getElementById('modal-info-titulo');
  const modalConteudo = document.getElementById('modal-info-conteudo');
  const btnFecharInfo = document.getElementById('fechar-modal-info');

  document.addEventListener('click', function(e) {
    const linkInfo = e.target.closest('[data-modal-info]');
    if (!linkInfo) return;

    e.preventDefault();
    const chave = linkInfo.getAttribute('data-modal-info');
    const dados = conteudosInfo[chave];
    if (dados && modalInfo) {
      modalTitulo.textContent = dados.titulo;
      modalConteudo.innerHTML = dados.html;
      modalInfo.classList.add('ativo');
    }
  });

  if (btnFecharInfo && modalInfo) {
    btnFecharInfo.addEventListener('click', function() {
      modalInfo.classList.remove('ativo');
    });
    modalInfo.addEventListener('click', function(e) {
      if (e.target === modalInfo) {
        modalInfo.classList.remove('ativo');
      }
    });
  }

  const btnMenuMobile = document.getElementById('btn-menu-mobile');
  const linksNavegacao = document.getElementById('links-navegacao');
  const cabecalhoPrincipal = document.getElementById('cabecalho-principal');

  function fecharMenuMobile() {
    if (!btnMenuMobile || !linksNavegacao) return;
    btnMenuMobile.classList.remove('ativo');
    linksNavegacao.classList.remove('aberto');
    btnMenuMobile.setAttribute('aria-expanded', 'false');
    if (cabecalhoPrincipal) cabecalhoPrincipal.classList.remove('menu-aberto');
  }

  if (btnMenuMobile && linksNavegacao) {
    btnMenuMobile.addEventListener('click', function(e) {
      e.stopPropagation();
      const estaAberto = linksNavegacao.classList.toggle('aberto');
      btnMenuMobile.classList.toggle('ativo', estaAberto);
      btnMenuMobile.setAttribute('aria-expanded', String(estaAberto));
      if (cabecalhoPrincipal) cabecalhoPrincipal.classList.toggle('menu-aberto', estaAberto);
    });

    linksNavegacao.querySelectorAll('a').forEach(link => {
      link.addEventListener('click', fecharMenuMobile);
    });

    document.addEventListener('click', function(e) {
      if (linksNavegacao.classList.contains('aberto') && !linksNavegacao.contains(e.target) && !btnMenuMobile.contains(e.target)) {
        fecharMenuMobile();
      }
    });

    document.addEventListener('keydown', function(e) {
      if (e.key === 'Escape' && linksNavegacao.classList.contains('aberto')) {
        fecharMenuMobile();
      }
    });
  }

  const trackDepoimentos = document.getElementById('track-depoimentos');
  const btnDepoimentoPrev = document.getElementById('btn-depoimento-prev');
  const btnDepoimentoNext = document.getElementById('btn-depoimento-next');

  if (trackDepoimentos && btnDepoimentoPrev && btnDepoimentoNext) {
    const cardsDepoimentos = Array.from(trackDepoimentos.querySelectorAll('.cartao-depoimento'));
    let indiceAtual = Math.floor(cardsDepoimentos.length / 2);

    function centralizarDepoimento(animar = true) {
      const cardRef = cardsDepoimentos[0];
      if (!cardRef) return;

      const estilo = window.getComputedStyle(cardRef);
      const larguraSlot = cardRef.offsetWidth + parseFloat(estilo.marginLeft) + parseFloat(estilo.marginRight);
      const larguraViewport = trackDepoimentos.parentElement.offsetWidth;
      const deslocamento = (larguraViewport / 2) - (larguraSlot / 2) - (indiceAtual * larguraSlot);

      trackDepoimentos.style.transition = animar ? 'transform 0.45s cubic-bezier(0.25, 1, 0.5, 1)' : 'none';
      trackDepoimentos.style.transform = `translateX(${deslocamento}px)`;

      cardsDepoimentos.forEach((card, idx) => {
        card.classList.toggle('ativo', idx === indiceAtual);
      });
    }

    btnDepoimentoNext.addEventListener('click', () => {
      indiceAtual = (indiceAtual + 1) % cardsDepoimentos.length;
      centralizarDepoimento(true);
    });

    btnDepoimentoPrev.addEventListener('click', () => {
      indiceAtual = (indiceAtual - 1 + cardsDepoimentos.length) % cardsDepoimentos.length;
      centralizarDepoimento(true);
    });

    window.addEventListener('resize', () => centralizarDepoimento(false));
    centralizarDepoimento(false);
  }

  
});
