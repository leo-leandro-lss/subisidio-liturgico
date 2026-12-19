document.addEventListener('DOMContentLoaded', () => {
  const STORAGE_KEY = 'subsidio_sao_sebastiao_arquivos_v1';
  const AVISOS_STORAGE_KEY = 'subsidio_sao_sebastiao_avisos_v1';
  const SESSION_KEY = 'subsidio_sao_sebastiao_adm_logado';
  const SESSION_USER_KEY = 'subsidio_sao_sebastiao_adm_usuario';
  const GITHUB_TOKEN_KEY = 'subsidio_sao_sebastiao_gh_token';

  // Configuração do Repositório GitHub
  const GITHUB_OWNER = 'leo-leandro-lss';
  const GITHUB_REPO = 'subisidio-liturgico';
  const GITHUB_BRANCH = 'main';
  const GITHUB_DADOS_PATH = 'js/dados.js';
  const MAX_UPLOAD_BYTES = 15 * 1024 * 1024; // ~15 MB antes do base64

  // Credenciais do ADM (usuário + assinatura da senha)
  const ADM_USUARIO = 'leandroadm';
  const ADM_SENHA_HASH = '695bf13b4801bbc3';

  function gerarAssinaturaSenha(texto) {
    let h1 = 0x1505;
    let h2 = 0x811c9dc5;
    for (let i = 0; i < texto.length; i++) {
      const code = texto.charCodeAt(i);
      h1 = (((h1 << 5) + h1) ^ code) >>> 0;
      h2 = (((h2 << 5) - h2) + code) >>> 0;
    }
    return h1.toString(16).padStart(8, '0') + h2.toString(16).padStart(8, '0');
  }

  const gridArquivos = document.getElementById('grid-arquivos');
  const gridAvisos = document.getElementById('grid-avisos');
  const botoesFiltro = document.querySelectorAll('[data-filtro]');
  const inputBusca = document.getElementById('busca-repertorio');
  const contadorResultados = document.getElementById('contador-resultados');
  const contadorAvisos = document.getElementById('contador-avisos');
  const bannerParallax = document.querySelector('.hero-bg, .festa-hero-bg');

  // Menu Mobile
  const btnMenuMobile = document.getElementById('menu-mobile-btn');
  const menuMobile = document.getElementById('menu-mobile');

  // Elementos de Login (index.html)
  const btnAbrirLoginAdm = document.getElementById('btn-abrir-login-adm');
  const modalLoginAdm = document.getElementById('modal-login-adm');
  const btnFecharLoginAdm = document.getElementById('btn-fechar-login-adm');
  const btnCancelarLoginAdm = document.getElementById('btn-cancelar-login-adm');
  const formLoginAdm = document.getElementById('form-login-adm');
  const loginErro = document.getElementById('login-erro');

  // Elementos de Login direto (admin.html)
  const formLoginAdmDireto = document.getElementById('form-login-adm-direto');
  const admLoginErro = document.getElementById('adm-login-erro');

  // Modal de leitura de aviso/artigo (index.html)
  const modalLeituraAviso = document.getElementById('modal-leitura-aviso');
  const btnFecharLeituraAviso = document.getElementById('btn-fechar-leitura-aviso');

  // Modal de visualização de PDF / Subsídio (todas as páginas)
  const modalPreviewPdf = document.getElementById('modal-preview-pdf');
  const btnFecharPreviewPdf = document.getElementById('btn-fechar-preview-pdf');
  const previewPdfFrame = document.getElementById('preview-pdf-frame');
  const previewPdfTitulo = document.getElementById('preview-pdf-titulo');
  const previewPdfMeta = document.getElementById('preview-pdf-meta');
  const previewPdfNovaAba = document.getElementById('preview-pdf-nova-aba');
  const previewPdfDownload = document.getElementById('preview-pdf-download');

  // Elementos da Página ADM (admin.html)
  const admBloqueado = document.getElementById('adm-bloqueado');
  const admConteudo = document.getElementById('adm-conteudo');
  const btnSairAdm = document.getElementById('btn-sair-adm');
  const admUsuarioBadge = document.getElementById('adm-usuario-badge');
  const admUsuarioNome = document.getElementById('adm-usuario-nome');
  const admUsuarioSubtitulo = document.getElementById('adm-usuario-subtitulo');

  // Abas do ADM
  const tabBtnSubsidios = document.getElementById('tab-btn-subsidios');
  const tabBtnAvisos = document.getElementById('tab-btn-avisos');
  const abaSubsidios = document.getElementById('aba-subsidios');
  const abaAvisos = document.getElementById('aba-avisos');

  // Form Subsídios (ADM)
  const formNovoSubsidio = document.getElementById('form-novo-subsidio');
  const tituloFormSubsidio = document.getElementById('titulo-form-subsidio');
  const textoBtnSubsidio = document.getElementById('texto-btn-subsidio');
  const btnCancelarEdicaoSubsidio = document.getElementById('btn-cancelar-edicao-subsidio');
  const admEditId = document.getElementById('adm-edit-id');
  const admFeedback = document.getElementById('adm-feedback');
  const inputArquivoFile = document.getElementById('adm-arquivo-file');
  const inputArquivoUrl = document.getElementById('adm-arquivo-url');
  const inputDataAdm = document.getElementById('adm-data');
  const checkboxTemTom = document.getElementById('adm-tem-tom');
  const inputTomAdm = document.getElementById('adm-tom');

  // Form Avisos / Artigos (ADM)
  const formNovoAviso = document.getElementById('form-novo-aviso');
  const tituloFormAviso = document.getElementById('titulo-form-aviso');
  const textoBtnAviso = document.getElementById('texto-btn-aviso');
  const btnCancelarEdicaoAviso = document.getElementById('btn-cancelar-edicao-aviso');
  const avisoEditId = document.getElementById('aviso-edit-id');
  const avisoFeedback = document.getElementById('aviso-feedback');
  const inputDataAviso = document.getElementById('aviso-data');

  const btnExportarDados = document.getElementById('btn-exportar-dados');
  const btnRestaurarPadrao = document.getElementById('btn-restaurar-padrao');

  const isAdminPage = Boolean(admConteudo || admBloqueado);
  const isFestaPadroeiroPage = window.location.pathname.endsWith('festa-sao-sebastiao.html');

  let filtroAtual = isFestaPadroeiroPage ? 'padroeiro' : 'todos';
  let termoBusca = '';
  let arquivoTemporarioUrl = '';
  let arquivoSelecionadoFile = null;

  // ================= CONTROLE DO MENU MOBILE =================
  function definirEstadoMenuMobile(aberto) {
    if (!btnMenuMobile || !menuMobile) return;
    menuMobile.classList.toggle('hidden', !aberto);
    btnMenuMobile.setAttribute('aria-expanded', String(aberto));
  }

  if (btnMenuMobile && menuMobile) {
    btnMenuMobile.addEventListener('click', () => {
      const estaAberto = !menuMobile.classList.contains('hidden');
      definirEstadoMenuMobile(!estaAberto);
    });

    menuMobile.querySelectorAll('a, button').forEach((item) => {
      item.addEventListener('click', () => {
        definirEstadoMenuMobile(false);
      });
    });

    window.addEventListener('resize', () => {
      if (window.innerWidth >= 768) {
        definirEstadoMenuMobile(false);
      }
    });
  }

  function fecharPreviewPdf() {
    if (!modalPreviewPdf) return;
    modalPreviewPdf.classList.add('hidden');
    if (previewPdfFrame) previewPdfFrame.src = '';
  }

  if (btnFecharPreviewPdf) {
    btnFecharPreviewPdf.addEventListener('click', fecharPreviewPdf);
  }
  if (modalPreviewPdf) {
    modalPreviewPdf.addEventListener('click', (e) => {
      if (e.target === modalPreviewPdf) fecharPreviewPdf();
    });
  }

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      definirEstadoMenuMobile(false);
      if (modalPreviewPdf && !modalPreviewPdf.classList.contains('hidden')) {
        fecharPreviewPdf();
      }
      if (modalLeituraAviso && !modalLeituraAviso.classList.contains('hidden')) {
        modalLeituraAviso.classList.add('hidden');
      }
      if (modalLoginAdm && !modalLoginAdm.classList.contains('hidden')) {
        fecharModalLogin();
      }
    }
  });

  function formatarDataHoje() {
    const meses = ['Jan', 'Fev', 'Mar', 'Abr', 'Mai', 'Jun', 'Jul', 'Ago', 'Set', 'Out', 'Nov', 'Dez'];
    const hoje = new Date();
    const dia = String(hoje.getDate()).padStart(2, '0');
    const mes = meses[hoje.getMonth()];
    const ano = hoje.getFullYear();
    return `${dia} ${mes} ${ano}`;
  }

  function atualizarEstadoCampoTom() {
    if (!checkboxTemTom || !inputTomAdm) return;
    const ativo = checkboxTemTom.checked;
    inputTomAdm.disabled = !ativo;
    inputTomAdm.classList.toggle('opacity-50', !ativo);
    inputTomAdm.classList.toggle('cursor-not-allowed', !ativo);
    if (!ativo) {
      inputTomAdm.value = '';
    }
  }

  if (checkboxTemTom) {
    checkboxTemTom.addEventListener('change', atualizarEstadoCampoTom);
    atualizarEstadoCampoTom();
  }

  // Nas páginas públicas, usa sempre os dados oficiais do js/dados.js
  function carregarArquivos() {
    if (isAdminPage) {
      try {
        const salvo = localStorage.getItem(STORAGE_KEY);
        if (salvo) {
          const parsed = JSON.parse(salvo);
          if (Array.isArray(parsed)) return parsed;
        }
      } catch (err) {
        console.warn('Não foi possível ler subsídios do localStorage.', err);
      }
    }
    return typeof ARQUIVOS_RECENTES !== 'undefined' && Array.isArray(ARQUIVOS_RECENTES)
      ? [...ARQUIVOS_RECENTES]
      : [];
  }

  function carregarAvisos() {
    if (isAdminPage) {
      try {
        const salvo = localStorage.getItem(AVISOS_STORAGE_KEY);
        if (salvo) {
          const parsed = JSON.parse(salvo);
          if (Array.isArray(parsed)) return parsed;
        }
      } catch (err) {
        console.warn('Não foi possível ler avisos do localStorage.', err);
      }
    }
    return typeof AVISOS_ARTIGOS !== 'undefined' && Array.isArray(AVISOS_ARTIGOS)
      ? [...AVISOS_ARTIGOS]
      : [];
  }

  let listaArquivos = carregarArquivos();
  let listaAvisos = carregarAvisos();

  function sanitizarNomeArquivo(nome) {
    return nome
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .replace(/[^a-zA-Z0-9._-]/g, '-')
      .replace(/-+/g, '-')
      .toLowerCase();
  }

  function arrayBufferParaBase64(buffer) {
    const bytes = new Uint8Array(buffer);
    const chunk = 0x8000;
    let binario = '';
    for (let i = 0; i < bytes.length; i += chunk) {
      binario += String.fromCharCode.apply(null, bytes.subarray(i, i + chunk));
    }
    return btoa(binario);
  }

  function gerarConteudoDadosJs() {
    const dadosLimpos = listaArquivos.map(item => {
      const copia = { ...item };
      if (copia.arquivoUrl && copia.arquivoUrl.startsWith('blob:')) {
        copia.arquivoUrl = '';
      }
      return copia;
    });

    return (
      `const TEMPOS_LITURGICOS = ${JSON.stringify(TEMPOS_LITURGICOS, null, 2)};\n\n` +
      `const ARQUIVOS_RECENTES = ${JSON.stringify(dadosLimpos, null, 2)};\n\n` +
      `const AVISOS_ARTIGOS = ${JSON.stringify(listaAvisos, null, 2)};\n`
    );
  }

  function textoParaBase64Utf8(texto) {
    const bytes = new TextEncoder().encode(texto);
    let binario = '';
    for (let i = 0; i < bytes.length; i++) {
      binario += String.fromCharCode(bytes[i]);
    }
    return btoa(binario);
  }

  function obterTokenGitHub(solicitarSeAusente = true) {
    let token = '';
    try {
      token = localStorage.getItem(GITHUB_TOKEN_KEY) || '';
    } catch {}

    if (!token && solicitarSeAusente) {
      const digitado = prompt(
        'Para salvar/apagar diretamente no site do GitHub, cole seu Personal Access Token (Fine-grained token com permissão Contents: Read and write no repositório subisidio-liturgico):'
      );
      if (digitado && digitado.trim()) {
        token = digitado.trim();
        try {
          localStorage.setItem(GITHUB_TOKEN_KEY, token);
        } catch {}
      }
    }
    return token;
  }

  async function enviarArquivoBinarioGitHub(file, caminhoRepo, mensagemCommit) {
    const token = obterTokenGitHub(true);
    if (!token) return null;

    const apiUrl = `https://api.github.com/repos/${GITHUB_OWNER}/${GITHUB_REPO}/contents/${caminhoRepo}`;
    const headers = {
      'Authorization': `Bearer ${token}`,
      'Accept': 'application/vnd.github+json',
      'X-GitHub-Api-Version': '2022-11-28',
      'Content-Type': 'application/json'
    };

    let shaExistente = undefined;
    const checkResp = await fetch(`${apiUrl}?ref=${GITHUB_BRANCH}&t=${Date.now()}`, {
      headers,
      cache: 'no-store'
    });

    if (checkResp.status === 401 || checkResp.status === 403) {
      try { localStorage.removeItem(GITHUB_TOKEN_KEY); } catch {}
      throw new Error('Token do GitHub inválido ou sem permissão em Contents (Read and write).');
    }

    if (checkResp.ok) {
      const info = await checkResp.json();
      shaExistente = info.sha;
    } else if (checkResp.status !== 404) {
      throw new Error(`Erro ao consultar ${caminhoRepo} (${checkResp.status})`);
    }

    const buffer = await file.arrayBuffer();
    const base64 = arrayBufferParaBase64(buffer);
    const body = {
      message: mensagemCommit,
      content: base64,
      branch: GITHUB_BRANCH
    };
    if (shaExistente) body.sha = shaExistente;

    const putResp = await fetch(apiUrl, {
      method: 'PUT',
      headers,
      cache: 'no-store',
      body: JSON.stringify(body)
    });

    if (!putResp.ok) {
      const detalhe = await putResp.text();
      throw new Error(`Falha no upload do arquivo (${putResp.status}): ${detalhe}`);
    }
    return caminhoRepo;
  }

  async function sincronizarDadosComGitHub(mensagemCommit) {
    if (!isAdminPage) return false;

    const token = obterTokenGitHub(true);
    if (!token) {
      alert('Alteração salva apenas localmente neste navegador. Configure o token do GitHub para publicar no site oficial.');
      return false;
    }

    const apiUrl = `https://api.github.com/repos/${GITHUB_OWNER}/${GITHUB_REPO}/contents/${GITHUB_DADOS_PATH}`;
    const headers = {
      'Authorization': `Bearer ${token}`,
      'Accept': 'application/vnd.github+json',
      'X-GitHub-Api-Version': '2022-11-28',
      'Content-Type': 'application/json'
    };

    try {
      const getResp = await fetch(`${apiUrl}?ref=${GITHUB_BRANCH}&t=${Date.now()}`, {
        headers,
        cache: 'no-store'
      });

      if (getResp.status === 401 || getResp.status === 403) {
        try { localStorage.removeItem(GITHUB_TOKEN_KEY); } catch {}
        alert('Token do GitHub inválido ou sem permissão em Contents (Read and write). Tente novamente e cole um token válido.');
        return false;
      }

      let shaAtual = undefined;
      if (getResp.ok) {
        const infoArquivo = await getResp.json();
        shaAtual = infoArquivo.sha;
      } else if (getResp.status !== 404) {
        throw new Error(`Erro ao consultar js/dados.js (${getResp.status})`);
      }

      const conteudoBase64 = textoParaBase64Utf8(gerarConteudoDadosJs());
      const body = {
        message: mensagemCommit,
        content: conteudoBase64,
        branch: GITHUB_BRANCH
      };
      if (shaAtual) body.sha = shaAtual;

      const putResp = await fetch(apiUrl, {
        method: 'PUT',
        headers,
        cache: 'no-store',
        body: JSON.stringify(body)
      });

      if (!putResp.ok) {
        const erroDetalhe = await putResp.text();
        throw new Error(`Falha ao gravar no GitHub (${putResp.status}): ${erroDetalhe}`);
      }

      // Sincroniza cache local com o estado publicado
      localStorage.removeItem(STORAGE_KEY);
      localStorage.removeItem(AVISOS_STORAGE_KEY);
      return true;
    } catch (err) {
      console.error('Erro na sincronização com GitHub:', err);
      alert(`Não foi possível atualizar o repositório no GitHub automaticamente.\n\nDetalhe: ${err.message}\n\nVocê ainda pode usar o botão "Exportar dados.js" para subir manualmente.`);
      return false;
    }
  }

  function salvarArquivosLocal() {
    try {
      const paraSalvar = listaArquivos.map(item => {
        const copia = { ...item };
        if (copia.arquivoUrl && copia.arquivoUrl.startsWith('blob:')) {
          copia.arquivoUrl = '';
        }
        return copia;
      });
      localStorage.setItem(STORAGE_KEY, JSON.stringify(paraSalvar));
    } catch (err) {
      console.warn('Não foi possível salvar subsídios.', err);
    }
  }

  function salvarAvisosLocal() {
    try {
      localStorage.setItem(AVISOS_STORAGE_KEY, JSON.stringify(listaAvisos));
    } catch (err) {
      console.warn('Não foi possível salvar avisos.', err);
    }
  }

  if (inputDataAdm && !inputDataAdm.value) {
    inputDataAdm.value = formatarDataHoje();
  }
  if (inputDataAviso && !inputDataAviso.value) {
    inputDataAviso.value = formatarDataHoje();
  }

  function svgLacinho(corHex, temBordaDourada = false) {
    const strokeAttr = temBordaDourada
      ? `stroke="#b48a2c" stroke-width="1.2"`
      : `stroke="none"`;
    return `
      <svg class="w-3.5 h-3.5 shrink-0" viewBox="0 0 16 16" fill="${corHex}" ${strokeAttr} aria-hidden="true">
        <path d="M3.5 1.5h9v13L8 11.2 3.5 14.5v-13z" />
      </svg>
    `;
  }

  // ================= LOGIN E CONTROLE DA PÁGINA ADM =================
  function obterUsuarioLogado() {
    try {
      if (sessionStorage.getItem(SESSION_KEY) !== 'true') return '';
      return sessionStorage.getItem(SESSION_USER_KEY) || '';
    } catch {
      return '';
    }
  }

  function estaLogadoAdm() {
    return Boolean(obterUsuarioLogado());
  }

  function encerrarSessaoAdm() {
    try {
      sessionStorage.removeItem(SESSION_KEY);
      sessionStorage.removeItem(SESSION_USER_KEY);
    } catch {}
  }

  function autenticarCredenciais(usuario, senha) {
    if (usuario === ADM_USUARIO && gerarAssinaturaSenha(senha) === ADM_SENHA_HASH) {
      try {
        sessionStorage.setItem(SESSION_KEY, 'true');
        sessionStorage.setItem(SESSION_USER_KEY, usuario);
      } catch {}
      return true;
    }
    return false;
  }

  function atualizarVisibilidadeAdm() {
    if (!isAdminPage) return;
    const usuarioAtual = obterUsuarioLogado();
    if (usuarioAtual) {
      if (admConteudo) admConteudo.classList.remove('hidden');
      if (admBloqueado) admBloqueado.classList.add('hidden');
      if (btnSairAdm) btnSairAdm.classList.remove('hidden');
      if (admUsuarioBadge) {
        admUsuarioBadge.classList.remove('hidden');
        admUsuarioBadge.classList.add('inline-flex');
      }
      if (admUsuarioNome) admUsuarioNome.textContent = usuarioAtual;
      if (admUsuarioSubtitulo) admUsuarioSubtitulo.textContent = `Operador: ${usuarioAtual}`;
      renderizarArquivos();
      renderizarAvisos();
    } else {
      encerrarSessaoAdm();
      if (admBloqueado) admBloqueado.classList.remove('hidden');
      if (admConteudo) admConteudo.classList.add('hidden');
      if (btnSairAdm) btnSairAdm.classList.add('hidden');
      if (admUsuarioBadge) {
        admUsuarioBadge.classList.add('hidden');
        admUsuarioBadge.classList.remove('inline-flex');
      }
      if (admLoginErro) admLoginErro.textContent = '';
      const campoUser = document.getElementById('adm-login-usuario');
      if (campoUser) campoUser.focus();
    }
  }

  function fecharModalLogin() {
    if (!modalLoginAdm) return;
    modalLoginAdm.classList.add('hidden');
    if (loginErro) loginErro.textContent = '';
    if (formLoginAdm) formLoginAdm.reset();
  }

  if (btnAbrirLoginAdm && modalLoginAdm) {
    btnAbrirLoginAdm.addEventListener('click', () => {
      if (estaLogadoAdm()) {
        window.location.href = 'admin.html';
        return;
      }
      modalLoginAdm.classList.remove('hidden');
      if (loginErro) loginErro.textContent = '';
      const campoUsuario = document.getElementById('login-usuario');
      if (campoUsuario) campoUsuario.focus();
    });
  }

  if (btnFecharLoginAdm) btnFecharLoginAdm.addEventListener('click', fecharModalLogin);
  if (btnCancelarLoginAdm) btnCancelarLoginAdm.addEventListener('click', fecharModalLogin);
  if (modalLoginAdm) {
    modalLoginAdm.addEventListener('click', (e) => {
      if (e.target === modalLoginAdm) fecharModalLogin();
    });
  }

  if (formLoginAdm) {
    formLoginAdm.addEventListener('submit', (e) => {
      e.preventDefault();
      const usuario = document.getElementById('login-usuario').value.trim();
      const senha = document.getElementById('login-senha').value;

      if (autenticarCredenciais(usuario, senha)) {
        window.location.href = 'admin.html';
      } else if (loginErro) {
        loginErro.textContent = 'Usuário ou senha inválidos.';
      }
    });
  }

  if (formLoginAdmDireto) {
    formLoginAdmDireto.addEventListener('submit', (e) => {
      e.preventDefault();
      const usuario = document.getElementById('adm-login-usuario').value.trim();
      const senha = document.getElementById('adm-login-senha').value;

      if (autenticarCredenciais(usuario, senha)) {
        formLoginAdmDireto.reset();
        atualizarVisibilidadeAdm();
      } else if (admLoginErro) {
        admLoginErro.textContent = 'Usuário ou senha inválidos.';
      }
    });
  }

  if (isAdminPage) {
    atualizarVisibilidadeAdm();
  }

  if (btnSairAdm) {
    btnSairAdm.addEventListener('click', () => {
      encerrarSessaoAdm();
      atualizarVisibilidadeAdm();
    });
  }

  // ================= ALTERNAR ABAS NO ADM =================
  function ativarAbaAdm(aba) {
    if (!abaSubsidios || !abaAvisos) return;
    if (aba === 'avisos') {
      abaSubsidios.classList.add('hidden');
      abaAvisos.classList.remove('hidden');
      tabBtnAvisos.className = 'px-5 py-2.5 rounded-xl bg-[#240c10] text-[#f6f3ee] text-xs font-semibold uppercase tracking-wider inline-flex items-center gap-2 cursor-pointer';
      tabBtnSubsidios.className = 'px-5 py-2.5 rounded-xl bg-white border border-stone-200 text-stone-700 hover:border-[#c8a256] text-xs font-semibold uppercase tracking-wider inline-flex items-center gap-2 cursor-pointer';
    } else {
      abaAvisos.classList.add('hidden');
      abaSubsidios.classList.remove('hidden');
      tabBtnSubsidios.className = 'px-5 py-2.5 rounded-xl bg-[#240c10] text-[#f6f3ee] text-xs font-semibold uppercase tracking-wider inline-flex items-center gap-2 cursor-pointer';
      tabBtnAvisos.className = 'px-5 py-2.5 rounded-xl bg-white border border-stone-200 text-stone-700 hover:border-[#c8a256] text-xs font-semibold uppercase tracking-wider inline-flex items-center gap-2 cursor-pointer';
    }
  }

  if (tabBtnSubsidios) tabBtnSubsidios.addEventListener('click', () => ativarAbaAdm('subsidios'));
  if (tabBtnAvisos) tabBtnAvisos.addEventListener('click', () => ativarAbaAdm('avisos'));

  // ================= ROLAGEM SUAVE COM DESACELERAÇÃO =================
  function rolarParaElemento(seletor, duracao = 850) {
    const alvo = document.querySelector(seletor);
    if (!alvo) return;

    const headerOffset = 84;
    const inicio = window.pageYOffset;
    const destino = alvo.getBoundingClientRect().top + window.pageYOffset - headerOffset;
    const distancia = destino - inicio;
    let tempoInicial = null;

    function easeOutQuart(t) {
      return 1 - Math.pow(1 - t, 4);
    }

    function passo(tempoAtual) {
      if (!tempoInicial) tempoInicial = tempoAtual;
      const tempoDecorrido = tempoAtual - tempoInicial;
      const progresso = Math.min(tempoDecorrido / duracao, 1);
      const curva = easeOutQuart(progresso);

      window.scrollTo(0, inicio + distancia * curva);

      if (tempoDecorrido < duracao) {
        requestAnimationFrame(passo);
      }
    }

    requestAnimationFrame(passo);
  }

  document.querySelectorAll('a[href^="#"]').forEach(link => {
    link.addEventListener('click', (e) => {
      const href = link.getAttribute('href');
      if (href && href.length > 1) {
        e.preventDefault();
        rolarParaElemento(href, 850);
      }
    });
  });

  // ================= PARALLAX LEVE NO FUNDO DO HERO / BANNER =================
  let ticking = false;
  window.addEventListener('scroll', () => {
    if (!ticking) {
      window.requestAnimationFrame(() => {
        if (bannerParallax && window.scrollY < window.innerHeight * 1.2) {
          const deslocamento = Math.min(window.scrollY * 0.14, 90);
          document.documentElement.style.setProperty('--parallax-y', `${deslocamento}px`);
        }
        ticking = false;
      });
      ticking = true;
    }
  }, { passive: true });

  // ================= ANIMAÇÃO DE ENTRADA AO ROLAR =================
  const observer = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add('is-visible');
        observer.unobserve(entry.target);
      }
    });
  }, {
    threshold: 0.12,
    rootMargin: '0px 0px -40px 0px'
  });

  function observarElementos() {
    document.querySelectorAll('.reveal-item:not(.is-visible)').forEach((el, index) => {
      el.style.transitionDelay = `${Math.min((index % 3) * 80, 240)}ms`;
      observer.observe(el);
    });
  }

  // ================= CRUD DE SUBSÍDIOS (ADICIONAR / EDITAR / REMOVER) =================
  if (inputArquivoFile) {
    inputArquivoFile.addEventListener('change', (e) => {
      const file = e.target.files && e.target.files[0];
      if (!file) {
        arquivoSelecionadoFile = null;
        arquivoTemporarioUrl = '';
        return;
      }
      if (file.size > MAX_UPLOAD_BYTES) {
        alert('Arquivo muito grande para envio direto pela API do GitHub (limite sugerido: 15 MB).');
        inputArquivoFile.value = '';
        arquivoSelecionadoFile = null;
        arquivoTemporarioUrl = '';
        return;
      }
      arquivoSelecionadoFile = file;
      arquivoTemporarioUrl = URL.createObjectURL(file);
      if (inputArquivoUrl) {
        inputArquivoUrl.value = `assets/subsidios/${sanitizarNomeArquivo(file.name)}`;
      }
    });
  }

  function resetarFormSubsidio() {
    if (!formNovoSubsidio) return;
    formNovoSubsidio.reset();
    if (admEditId) admEditId.value = '';
    if (inputDataAdm) inputDataAdm.value = formatarDataHoje();
    const campoTipo = document.getElementById('adm-tipo');
    if (campoTipo) campoTipo.value = 'Folha + Cifras';
    if (checkboxTemTom) checkboxTemTom.checked = true;
    atualizarEstadoCampoTom();
    arquivoTemporarioUrl = '';
    arquivoSelecionadoFile = null;
    if (tituloFormSubsidio) tituloFormSubsidio.textContent = 'Adicionar Novo Subsídio';
    if (textoBtnSubsidio) textoBtnSubsidio.textContent = 'Adicionar Subsídio';
    if (btnCancelarEdicaoSubsidio) btnCancelarEdicaoSubsidio.classList.add('hidden');
  }

  if (btnCancelarEdicaoSubsidio) {
    btnCancelarEdicaoSubsidio.addEventListener('click', resetarFormSubsidio);
  }

  window.editarSubsidio = (id) => {
    const item = listaArquivos.find(a => String(a.id) === String(id));
    if (!item || !formNovoSubsidio) return;

    const temTom = Boolean(item.tom && item.tom.trim());

    admEditId.value = item.id;
    document.getElementById('adm-titulo').value = item.titulo || '';
    document.getElementById('adm-tempo').value = item.tempo || 'comum';
    document.getElementById('adm-tipo').value = item.tipo || 'Folha + Cifras';
    document.getElementById('adm-subtitulo').value = item.subtitulo || '';
    document.getElementById('adm-data').value = item.data || formatarDataHoje();
    if (inputArquivoUrl) inputArquivoUrl.value = item.arquivoUrl || '';
    arquivoTemporarioUrl = '';
    arquivoSelecionadoFile = null;

    if (checkboxTemTom) {
      checkboxTemTom.checked = temTom;
      atualizarEstadoCampoTom();
    }
    if (inputTomAdm) {
      inputTomAdm.value = temTom ? item.tom : '';
    }

    if (tituloFormSubsidio) tituloFormSubsidio.textContent = 'Editar Subsídio';
    if (textoBtnSubsidio) textoBtnSubsidio.textContent = 'Salvar Alterações';
    if (btnCancelarEdicaoSubsidio) btnCancelarEdicaoSubsidio.classList.remove('hidden');

    const box = document.getElementById('box-form-subsidio');
    if (box) box.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  if (formNovoSubsidio) {
    formNovoSubsidio.addEventListener('submit', async (e) => {
      e.preventDefault();

      const idEmEdicao = admEditId ? admEditId.value : '';
      const titulo = document.getElementById('adm-titulo').value.trim();
      const tempo = document.getElementById('adm-tempo').value;
      const tipo = document.getElementById('adm-tipo').value.trim() || 'Folha + Cifras';
      const subtitulo = document.getElementById('adm-subtitulo').value.trim() || 'Subsídio litúrgico para a celebração.';
      const informarTom = checkboxTemTom ? checkboxTemTom.checked : true;
      const tom = informarTom && inputTomAdm ? inputTomAdm.value.trim() : '';
      const data = document.getElementById('adm-data').value.trim() || formatarDataHoje();
      const urlDigitada = inputArquivoUrl ? inputArquivoUrl.value.trim() : '';

      if (!titulo) return;

      let arquivoUrlFinal = urlDigitada;

      if (arquivoSelecionadoFile) {
        const destino = urlDigitada && urlDigitada.startsWith('assets/')
          ? urlDigitada
          : `assets/subsidios/${sanitizarNomeArquivo(arquivoSelecionadoFile.name)}`;
        try {
          if (admFeedback) admFeedback.textContent = `Enviando arquivo "${arquivoSelecionadoFile.name}" ao GitHub...`;
          const enviado = await enviarArquivoBinarioGitHub(
            arquivoSelecionadoFile,
            destino,
            `Upload subsidio: ${destino}`
          );
          if (enviado) {
            arquivoUrlFinal = enviado;
          } else {
            arquivoUrlFinal = arquivoTemporarioUrl || urlDigitada;
          }
        } catch (err) {
          console.error('Erro no upload do arquivo:', err);
          alert(`Não foi possível enviar o arquivo "${arquivoSelecionadoFile.name}" ao GitHub.\n\nDetalhe: ${err.message}`);
          if (admFeedback) admFeedback.textContent = 'Erro ao enviar o arquivo ao GitHub.';
          return;
        }
      }

      if (idEmEdicao) {
        const idx = listaArquivos.findIndex(a => String(a.id) === String(idEmEdicao));
        if (idx !== -1) {
          listaArquivos[idx] = {
            ...listaArquivos[idx],
            titulo,
            subtitulo,
            tempo,
            tipo,
            data,
            tom,
            arquivoUrl: arquivoUrlFinal
          };
        }
        salvarArquivosLocal();
        renderizarArquivos();
        resetarFormSubsidio();

        if (admFeedback) admFeedback.textContent = `Salvando alterações de "${titulo}" no GitHub...`;
        const ok = await sincronizarDadosComGitHub(`Atualiza subsidio: ${titulo}`);
        if (admFeedback) {
          admFeedback.textContent = ok
            ? `Subsídio "${titulo}" atualizado no GitHub (aguarde ~1 min para refletir no site).`
            : `Subsídio "${titulo}" atualizado localmente.`;
          setTimeout(() => { admFeedback.textContent = ''; }, 5000);
        }
        return;
      }

      const novoItem = {
        id: Date.now(),
        titulo,
        subtitulo,
        tempo,
        tipo,
        data,
        tamanho: '',
        tom,
        arquivoUrl: arquivoUrlFinal,
        destaque: true
      };

      listaArquivos.unshift(novoItem);
      salvarArquivosLocal();
      renderizarArquivos();
      resetarFormSubsidio();

      if (admFeedback) admFeedback.textContent = `Publicando "${titulo}" no GitHub...`;
      const ok = await sincronizarDadosComGitHub(`Adiciona subsidio: ${titulo}`);
      if (admFeedback) {
        admFeedback.textContent = ok
          ? `Subsídio "${titulo}" publicado no GitHub (aguarde ~1 min para refletir no site).`
          : `Subsídio "${titulo}" adicionado localmente.`;
        setTimeout(() => { admFeedback.textContent = ''; }, 5000);
      }
    });
  }

  window.removerSubsidio = async (id) => {
    const item = listaArquivos.find(a => String(a.id) === String(id));
    const nome = item ? item.titulo : 'este subsídio';
    if (!confirm(`Remover "${nome}" definitivamente do site?`)) return;

    listaArquivos = listaArquivos.filter(a => String(a.id) !== String(id));
    salvarArquivosLocal();
    renderizarArquivos();

    if (admFeedback) admFeedback.textContent = `Removendo "${nome}" do GitHub...`;
    const ok = await sincronizarDadosComGitHub(`Remove subsidio: ${nome}`);
    if (admFeedback) {
      admFeedback.textContent = ok
        ? `Subsídio "${nome}" removido do GitHub (aguarde ~1 min para atualizar o site).`
        : `Subsídio "${nome}" removido localmente.`;
      setTimeout(() => { admFeedback.textContent = ''; }, 5000);
    }
  };

  // ================= CRUD DE AVISOS & ARTIGOS =================
  function resetarFormAviso() {
    if (!formNovoAviso) return;
    formNovoAviso.reset();
    if (avisoEditId) avisoEditId.value = '';
    if (inputDataAviso) inputDataAviso.value = formatarDataHoje();
    const campoAutor = document.getElementById('aviso-autor');
    if (campoAutor) campoAutor.value = 'Ministério de Música';
    if (tituloFormAviso) tituloFormAviso.textContent = 'Publicar Novo Aviso ou Artigo';
    if (textoBtnAviso) textoBtnAviso.textContent = 'Publicar Aviso / Artigo';
    if (btnCancelarEdicaoAviso) btnCancelarEdicaoAviso.classList.add('hidden');
  }

  if (btnCancelarEdicaoAviso) {
    btnCancelarEdicaoAviso.addEventListener('click', resetarFormAviso);
  }

  window.editarAviso = (id) => {
    const item = listaAvisos.find(a => String(a.id) === String(id));
    if (!item || !formNovoAviso) return;

    avisoEditId.value = item.id;
    document.getElementById('aviso-titulo').value = item.titulo || '';
    document.getElementById('aviso-categoria').value = item.categoria || 'Aviso do Ministério';
    document.getElementById('aviso-data').value = item.data || formatarDataHoje();
    document.getElementById('aviso-resumo').value = item.resumo || '';
    document.getElementById('aviso-autor').value = item.autor || 'Ministério de Música';
    document.getElementById('aviso-conteudo').value = item.conteudo || '';

    if (tituloFormAviso) tituloFormAviso.textContent = 'Editar Aviso ou Artigo';
    if (textoBtnAviso) textoBtnAviso.textContent = 'Salvar Alterações';
    if (btnCancelarEdicaoAviso) btnCancelarEdicaoAviso.classList.remove('hidden');

    const box = document.getElementById('box-form-aviso');
    if (box) box.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  if (formNovoAviso) {
    formNovoAviso.addEventListener('submit', async (e) => {
      e.preventDefault();

      const idEmEdicao = avisoEditId ? avisoEditId.value : '';
      const titulo = document.getElementById('aviso-titulo').value.trim();
      const categoria = document.getElementById('aviso-categoria').value;
      const data = document.getElementById('aviso-data').value.trim() || formatarDataHoje();
      const autor = document.getElementById('aviso-autor').value.trim() || 'Ministério de Música';
      const conteudo = document.getElementById('aviso-conteudo').value.trim();
      const resumoDigitado = document.getElementById('aviso-resumo').value.trim();
      const resumo = resumoDigitado || (conteudo.length > 140 ? `${conteudo.slice(0, 140)}...` : conteudo);

      if (!titulo || !conteudo) return;

      if (idEmEdicao) {
        const idx = listaAvisos.findIndex(a => String(a.id) === String(idEmEdicao));
        if (idx !== -1) {
          listaAvisos[idx] = {
            ...listaAvisos[idx],
            titulo,
            categoria,
            data,
            resumo,
            autor,
            conteudo
          };
        }
        salvarAvisosLocal();
        renderizarAvisos();
        resetarFormAviso();

        if (avisoFeedback) avisoFeedback.textContent = `Salvando alterações de "${titulo}" no GitHub...`;
        const ok = await sincronizarDadosComGitHub(`Atualiza aviso: ${titulo}`);
        if (avisoFeedback) {
          avisoFeedback.textContent = ok
            ? `Publicação "${titulo}" atualizada no GitHub (aguarde ~1 min para refletir no site).`
            : `Publicação "${titulo}" atualizada localmente.`;
          setTimeout(() => { avisoFeedback.textContent = ''; }, 5000);
        }
        return;
      }

      const novoAviso = {
        id: Date.now(),
        categoria,
        titulo,
        resumo,
        conteudo,
        data,
        autor
      };

      listaAvisos.unshift(novoAviso);
      salvarAvisosLocal();
      renderizarAvisos();
      resetarFormAviso();

      if (avisoFeedback) avisoFeedback.textContent = `Publicando "${titulo}" no GitHub...`;
      const ok = await sincronizarDadosComGitHub(`Publica aviso: ${titulo}`);
      if (avisoFeedback) {
        avisoFeedback.textContent = ok
          ? `Publicação "${titulo}" enviada ao GitHub (aguarde ~1 min para refletir no site).`
          : `Publicação "${titulo}" salva localmente.`;
        setTimeout(() => { avisoFeedback.textContent = ''; }, 5000);
      }
    });
  }

  window.removerAviso = async (id) => {
    const item = listaAvisos.find(a => String(a.id) === String(id));
    const nome = item ? item.titulo : 'esta publicação';
    if (!confirm(`Remover "${nome}" definitivamente do site?`)) return;

    listaAvisos = listaAvisos.filter(a => String(a.id) !== String(id));
    salvarAvisosLocal();
    renderizarAvisos();

    if (avisoFeedback) avisoFeedback.textContent = `Removendo "${nome}" do GitHub...`;
    const ok = await sincronizarDadosComGitHub(`Remove aviso: ${nome}`);
    if (avisoFeedback) {
      avisoFeedback.textContent = ok
        ? `Publicação "${nome}" removida do GitHub (aguarde ~1 min para atualizar o site).`
        : `Publicação "${nome}" removida localmente.`;
      setTimeout(() => { avisoFeedback.textContent = ''; }, 5000);
    }
  };

  window.abrirAvisoCompleto = (id) => {
    const item = listaAvisos.find(a => String(a.id) === String(id));
    if (!item || !modalLeituraAviso) return;

    document.getElementById('leitura-aviso-categoria').textContent = item.categoria || 'Comunicado';
    document.getElementById('leitura-aviso-titulo').textContent = item.titulo || '';
    document.getElementById('leitura-aviso-meta').textContent = `${item.data} · Por ${item.autor || 'Ministério de Música'}`;
    document.getElementById('leitura-aviso-corpo').textContent = item.conteudo || item.resumo || '';

    modalLeituraAviso.classList.remove('hidden');
  };

  if (btnFecharLeituraAviso && modalLeituraAviso) {
    btnFecharLeituraAviso.addEventListener('click', () => modalLeituraAviso.classList.add('hidden'));
    modalLeituraAviso.addEventListener('click', (e) => {
      if (e.target === modalLeituraAviso) modalLeituraAviso.classList.add('hidden');
    });
  }

  // ================= EXPORTAÇÃO E RESTAURAÇÃO DO DADOS.JS =================
  if (btnExportarDados) {
    btnExportarDados.addEventListener('click', () => {
      const blob = new Blob([gerarConteudoDadosJs()], { type: 'application/javascript;charset=utf-8' });
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = 'dados.js';
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(url);
    });
  }

  if (btnRestaurarPadrao) {
    btnRestaurarPadrao.addEventListener('click', () => {
      if (!confirm('Sincronizar com os dados oficiais atualmente publicados no GitHub?')) return;
      localStorage.removeItem(STORAGE_KEY);
      localStorage.removeItem(AVISOS_STORAGE_KEY);
      listaArquivos = typeof ARQUIVOS_RECENTES !== 'undefined' && Array.isArray(ARQUIVOS_RECENTES)
        ? [...ARQUIVOS_RECENTES]
        : [];
      listaAvisos = typeof AVISOS_ARTIGOS !== 'undefined' && Array.isArray(AVISOS_ARTIGOS)
        ? [...AVISOS_ARTIGOS]
        : [];
      renderizarArquivos();
      renderizarAvisos();
    });
  }

  // ================= RENDERIZAÇÃO DOS SUBSÍDIOS =================
  function renderizarArquivos() {
    if (!gridArquivos) return;

    const filtrados = listaArquivos.filter(item => {
      const bateTempo = filtroAtual === 'todos' || item.tempo === filtroAtual;
      const textoCompleto = `${item.titulo} ${item.subtitulo} ${item.tipo} ${item.tom || ''}`.toLowerCase();
      const bateBusca = !termoBusca || textoCompleto.includes(termoBusca.toLowerCase());
      return bateTempo && bateBusca;
    });

    if (contadorResultados) {
      contadorResultados.textContent = `${filtrados.length} ${filtrados.length === 1 ? 'subsídio' : 'subsídios'}`;
    }

    if (filtrados.length === 0) {
      gridArquivos.innerHTML = `
        <div class="col-span-full text-center py-16 bg-white/70 rounded-2xl border border-amber-900/10">
          <p class="font-display text-2xl text-stone-700">Nenhum subsídio publicado ainda</p>
          <p class="text-sm text-stone-500 mt-1">Os próximos lançamentos do Ministério de Música aparecerão aqui.</p>
        </div>
      `;
      return;
    }

    const temposMap = typeof TEMPOS_LITURGICOS !== 'undefined' ? TEMPOS_LITURGICOS : {};

    gridArquivos.innerHTML = filtrados.map((item, idx) => {
      const tempoInfo = temposMap[item.tempo] || temposMap.comum || {
        nome: item.tempo || 'Tempo Comum',
        corHex: '#2f6f4e',
        badgeBg: 'bg-emerald-50 text-emerald-900 border-emerald-200'
      };
      const temBordaDourada = item.tempo === 'natal' || item.tempo === 'pascoa';
      const tomValido = item.tom && item.tom.trim();
      const badgeTom = tomValido
        ? `<span>Tom: <strong class="text-stone-700">${item.tom}</strong></span>`
        : '';

      const acoesAdm = isAdminPage
        ? `<div class="flex items-center gap-1">
             <button type="button" onclick="editarSubsidio(${item.id})" title="Editar subsídio" class="p-1.5 rounded-lg text-amber-800 hover:bg-amber-50 border border-transparent hover:border-amber-200 transition-colors cursor-pointer">
               <i data-lucide="pencil" class="w-4 h-4"></i>
             </button>
             <button type="button" onclick="removerSubsidio(${item.id})" title="Remover subsídio" class="p-1.5 rounded-lg text-red-700 hover:bg-red-50 border border-transparent hover:border-red-200 transition-colors cursor-pointer">
               <i data-lucide="trash-2" class="w-4 h-4"></i>
             </button>
           </div>`
        : '';

      return `
        <article style="transition-delay: ${Math.min((idx % 3) * 90, 270)}ms" class="card-editorial reveal-item is-visible rounded-2xl p-6 md:p-7 flex flex-col justify-between group">
          <div>
            <!-- Topo do Card: Lacinho Litúrgico + Data + Ações ADM -->
            <div class="flex items-center justify-between gap-2 mb-4">
              <span class="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[11px] font-semibold tracking-wide uppercase border ${tempoInfo.badgeBg}">
                ${svgLacinho(tempoInfo.corHex, temBordaDourada)}
                ${tempoInfo.nome}
              </span>
              <div class="flex items-center gap-2">
                <span class="text-xs text-stone-400 font-medium">${item.data}</span>
                ${acoesAdm}
              </div>
            </div>

            <!-- Título e Descrição -->
            <h3 class="font-display text-2xl font-semibold text-stone-900 leading-snug group-hover:text-[#7a232e] transition-colors">
              ${item.titulo}
            </h3>
            <p class="text-sm text-stone-600 mt-2.5 leading-relaxed">
              ${item.subtitulo}
            </p>
          </div>

          <!-- Metadados + Ações -->
          <div class="mt-6 pt-4 border-t border-stone-100">
            <div class="flex items-center justify-between text-xs text-stone-500 mb-4">
              <span class="inline-flex items-center gap-1.5 font-medium text-stone-700">
                <i data-lucide="file-music" class="w-4 h-4 text-[#c8a256]"></i>
                ${item.tipo}
              </span>
              ${badgeTom}
            </div>

            <div class="flex items-center gap-2">
              <button type="button" onclick="abrirPreview('${item.id}')" class="flex-1 py-2.5 px-4 rounded-xl bg-[#240c10] text-[#f6f3ee] text-xs font-semibold tracking-wider uppercase hover:bg-[#3d141b] transition-colors flex items-center justify-center gap-2 cursor-pointer">
                <i data-lucide="eye" class="w-3.5 h-3.5 text-[#c8a256]"></i>
                Visualizar
              </button>
              <button type="button" onclick="baixarArquivo('${item.id}')" title="Baixar arquivo" class="p-2.5 rounded-xl border border-stone-200 text-stone-700 hover:border-[#c8a256] hover:text-[#7a232e] transition-colors cursor-pointer">
                <i data-lucide="download" class="w-4 h-4"></i>
              </button>
            </div>
          </div>
        </article>
      `;
    }).join('');

    if (window.lucide) lucide.createIcons();
    observarElementos();
  }

  // ================= RENDERIZAÇÃO DOS AVISOS & ARTIGOS =================
  function renderizarAvisos() {
    if (!gridAvisos) return;

    if (contadorAvisos) {
      contadorAvisos.textContent = `${listaAvisos.length} ${listaAvisos.length === 1 ? 'publicação' : 'publicações'}`;
    }

    if (listaAvisos.length === 0) {
      gridAvisos.innerHTML = `
        <div class="col-span-full text-center py-12 bg-white/70 rounded-2xl border border-amber-900/10">
          <p class="font-display text-2xl text-stone-700">Nenhum aviso ou artigo publicado</p>
        </div>
      `;
      return;
    }

    gridAvisos.innerHTML = listaAvisos.map((aviso, idx) => {
      const acoesAdm = isAdminPage
        ? `<div class="flex items-center gap-1">
             <button type="button" onclick="editarAviso(${aviso.id})" title="Editar publicação" class="p-1.5 rounded-lg text-amber-800 hover:bg-amber-50 border border-transparent hover:border-amber-200 transition-colors cursor-pointer">
               <i data-lucide="pencil" class="w-4 h-4"></i>
             </button>
             <button type="button" onclick="removerAviso(${aviso.id})" title="Remover publicação" class="p-1.5 rounded-lg text-red-700 hover:bg-red-50 border border-transparent hover:border-red-200 transition-colors cursor-pointer">
               <i data-lucide="trash-2" class="w-4 h-4"></i>
             </button>
           </div>`
        : '';

      return `
        <article style="transition-delay: ${Math.min((idx % 2) * 90, 180)}ms" class="bg-white reveal-item is-visible rounded-2xl p-6 sm:p-7 border border-[#c8a256]/25 shadow-sm flex flex-col justify-between">
          <div>
            <div class="flex items-center justify-between gap-2 mb-3">
              <span class="text-[11px] font-semibold uppercase tracking-[0.22em] text-[#b58d3d]">
                ${aviso.categoria || 'Comunicado'}
              </span>
              <div class="flex items-center gap-2">
                <span class="text-xs text-stone-400">${aviso.data}</span>
                ${acoesAdm}
              </div>
            </div>

            <h3 class="font-display text-2xl font-semibold text-[#2c1e1a] leading-snug">
              ${aviso.titulo}
            </h3>
            <p class="text-sm text-[#6b5c56] mt-2.5 leading-relaxed">
              ${aviso.resumo}
            </p>
          </div>

          <div class="mt-6 pt-4 border-t border-stone-100 flex items-center justify-between gap-2">
            <span class="text-xs text-stone-500">Por <strong class="text-stone-700">${aviso.autor || 'Ministério de Música'}</strong></span>
            ${!isAdminPage ? `
              <button
                type="button"
                onclick="abrirAvisoCompleto(${aviso.id})"
                class="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-[#b58d3d] hover:text-[#240c10] transition-colors shrink-0 cursor-pointer"
              >
                <span>Ler na íntegra</span>
                <i data-lucide="arrow-right" class="w-3.5 h-3.5"></i>
              </button>
            ` : ''}
          </div>
        </article>
      `;
    }).join('');

    if (window.lucide) lucide.createIcons();
    observarElementos();
  }

  botoesFiltro.forEach(btn => {
    btn.addEventListener('click', () => {
      botoesFiltro.forEach(b => {
        b.classList.remove('bg-[#240c10]', 'text-white', 'border-[#240c10]');
        b.classList.add('bg-white', 'text-stone-700', 'border-stone-200');
      });
      btn.classList.remove('bg-white', 'text-stone-700', 'border-stone-200');
      btn.classList.add('bg-[#240c10]', 'text-white', 'border-[#240c10]');

      filtroAtual = btn.getAttribute('data-filtro');
      renderizarArquivos();
    });
  });

  if (inputBusca) {
    inputBusca.addEventListener('input', (e) => {
      termoBusca = e.target.value;
      renderizarArquivos();
    });
  }

  function buscarItemPorId(id) {
    return listaArquivos.find(item => String(item.id) === String(id));
  }

  window.abrirPreview = (id) => {
    const item = buscarItemPorId(id);
    if (!item) return;

    const temposMap = typeof TEMPOS_LITURGICOS !== 'undefined' ? TEMPOS_LITURGICOS : {};
    const tempoNome = temposMap[item.tempo]?.nome || item.tempo;

    if (!item.arquivoUrl) {
      const linhaTom = item.tom && item.tom.trim() ? `\nTom: ${item.tom}` : '';
      alert(`Subsídio: "${item.titulo}"\nTempo Litúrgico: ${tempoNome}${linhaTom}\n\n(Nenhum link/arquivo informado ainda.)`);
      return;
    }

    if (!modalPreviewPdf || !previewPdfFrame) {
      window.open(item.arquivoUrl, '_blank', 'noopener,noreferrer');
      return;
    }

    const tomTexto = item.tom && item.tom.trim() ? ` · Tom: ${item.tom}` : '';
    if (previewPdfTitulo) previewPdfTitulo.textContent = item.titulo || 'Subsídio';
    if (previewPdfMeta) previewPdfMeta.textContent = `${tempoNome} · ${item.tipo || 'Arquivo'}${tomTexto}`;
    if (previewPdfNovaAba) previewPdfNovaAba.href = item.arquivoUrl;
    if (previewPdfDownload) previewPdfDownload.href = item.arquivoUrl;

    previewPdfFrame.src = item.arquivoUrl;
    modalPreviewPdf.classList.remove('hidden');
  };

  window.baixarArquivo = (id) => {
    const item = buscarItemPorId(id);
    if (!item) return;
    if (item.arquivoUrl && !item.arquivoUrl.startsWith('blob:')) {
      const a = document.createElement('a');
      a.href = item.arquivoUrl;
      a.download = '';
      a.target = '_blank';
      a.rel = 'noopener noreferrer';
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      return;
    }
    alert(`Nenhum arquivo vinculado a "${item.titulo}" ainda.`);
  };

  observarElementos();
  renderizarArquivos();
  renderizarAvisos();
});
