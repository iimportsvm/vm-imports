/* =====================================================================
   VM IMPORTS — FUNCIONAMENTO DO SITE
   ---------------------------------------------------------------------
   Este arquivo monta a página a partir de js/produtos.js e js/config.js
   e cuida da busca, dos filtros, do carrinho e do envio pelo WhatsApp.
   Normalmente você NÃO precisa mexer aqui.
   ===================================================================== */

(function () {
  'use strict';

  // ---------- Ajudantes ----------
  const $ = (seletor) => document.querySelector(seletor);

  const formatarPreco = (valor) =>
    valor.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });

  // Tira acentos e deixa minúsculo, para a busca achar "olympea" e "Olympéa"
  const normalizar = (texto) =>
    texto.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();

  const linkWhats = (mensagem) =>
    'https://wa.me/' + LOJA.whatsapp + '?text=' + encodeURIComponent(mensagem);

  // Cria um elemento HTML com classe e texto
  function criar(tag, classe, texto) {
    const el = document.createElement(tag);
    if (classe) el.className = classe;
    if (texto !== undefined) el.textContent = texto;
    return el;
  }

  // ---------- Seções do catálogo (ordem em que aparecem) ----------
  const SECOES = [
    { titulo: 'Perfumes Femininos', categoria: 'perfume', genero: 'feminino' },
    { titulo: 'Perfumes Masculinos', categoria: 'perfume', genero: 'masculino' },
    { titulo: 'Perfumes Unissex', categoria: 'perfume', genero: 'unissex' },
    { titulo: 'Cosméticos', categoria: 'cosmetico', genero: null },
  ];

  // ---------- Textos da loja (vindos do config.js) ----------
  function preencherTextosDaLoja() {
    const faixa = $('#faixa-info');
    [
      '📦 ' + LOJA.prazoResumo,
      '🚚 ' + LOJA.entregaCidade,
      '💳 ' + LOJA.pagamentos.join(' • '),
    ].forEach((t) => faixa.appendChild(criar('span', '', t)));

    $('#passo-prazo').textContent =
      'O produto chega até nós em ' + LOJA.prazoChegada +
      ' e já enviamos ou entregamos pra você. ' + LOJA.entregaCidade + '.';
    $('#nota-prazo').textContent = LOJA.prazoChegada;
    $('#aviso-cartao').textContent = LOJA.avisoCartao;

    const msgPadrao = 'Olá! Vim pelo site da VM IMPORTS e tenho uma dúvida.';
    $('#hero-whats').href = linkWhats(msgPadrao);
    $('#whats-flutuante').href = linkWhats(msgPadrao);
    $('#link-nao-achou').href = linkWhats('Olá! Procurei um perfume no site e não achei. Vocês conseguem encomendar?');

    // Perguntas frequentes
    const perguntas = [
      ['Quanto tempo demora para chegar?',
        'Todos os produtos são por encomenda. Depois do pedido confirmado, o produto chega até nós em ' +
        LOJA.prazoChegada + '. Aí entregamos (em Santo Antônio do Monte) ou enviamos para você.'],
      ['Vocês entregam na minha cidade?',
        LOJA.entregaCidade + '. ' + LOJA.entregaRegiao + '. ' + LOJA.entregaCorreios + '.'],
      ['Quais as formas de pagamento?',
        LOJA.pagamentos.join(', ') + '. ' + LOJA.avisoCartao],
      ['Não achei o perfume que eu queria. E agora?',
        'Chama a gente no WhatsApp! Trabalhamos por encomenda e muitas vezes conseguimos produtos que ainda não estão no site.'],
    ];
    const faq = $('#faq');
    perguntas.forEach(([p, r]) => {
      const d = criar('details');
      d.appendChild(criar('summary', '', p));
      d.appendChild(criar('p', '', r));
      faq.appendChild(d);
    });

    // Rodapé
    const rod = $('#rodape');
    rod.appendChild(criar('strong', '', LOJA.nome));
    rod.appendChild(criar('p', '', LOJA.slogan));
    const links = criar('div', 'rodape-links');
    const aW = criar('a', '', 'WhatsApp');
    aW.href = linkWhats(msgPadrao); aW.target = '_blank'; aW.rel = 'noopener';
    const aI = criar('a', '', 'Instagram @' + LOJA.instagram);
    aI.href = 'https://www.instagram.com/' + LOJA.instagram; aI.target = '_blank'; aI.rel = 'noopener';
    const aC = criar('a', '', 'Como comprar');
    aC.href = '#como-comprar';
    links.append(aW, aI, aC);
    rod.appendChild(links);
    rod.appendChild(criar('p', '', 'Atendimento em ' + LOJA.cidade + ' e região'));
    rod.appendChild(criar('p', '', '© ' + new Date().getFullYear() + ' ' + LOJA.nome + '. Todos os direitos reservados.'));
  }

  // ---------- Cartão de produto ----------
  function criarCartao(produto) {
    const card = criar('article', 'produto');
    card.dataset.nome = produto.nome;

    if (produto.hot) card.appendChild(criar('span', 'etiqueta-hot', '🔥 HOT'));

    const foto = criar('div', 'produto-foto');
    if (produto.foto) {
      const img = document.createElement('img');
      img.src = encodeURI(produto.foto);
      img.alt = produto.nome;
      img.loading = 'lazy';
      if (produto.ajuste) img.style.objectPosition = produto.ajuste; // posição da foto no quadro
      foto.appendChild(img);
    } else {
      foto.appendChild(criar('span', 'sem-foto', 'Foto em breve'));
    }
    card.appendChild(foto);

    const info = criar('div', 'produto-info');
    info.appendChild(criar('span', 'produto-selo', 'Por encomenda'));
    info.appendChild(criar('h4', 'produto-nome', produto.nome));
    info.appendChild(criar('div', 'produto-preco', formatarPreco(produto.preco)));
    info.appendChild(criar('div', 'produto-parcela', 'ou em até 3x no cartão'));
    card.appendChild(info);

    const acoes = criar('div', 'produto-acoes');
    const btn = criar('button', 'adicionar', 'Adicionar');
    btn.type = 'button';
    btn.setAttribute('aria-label', 'Adicionar ' + produto.nome + ' ao carrinho');
    btn.addEventListener('click', () => {
      adicionar(produto.nome);
      btn.textContent = '✓ Adicionado';
      btn.classList.add('ok');
      setTimeout(() => { btn.textContent = 'Adicionar'; btn.classList.remove('ok'); }, 1400);
    });

    const perguntar = document.createElement('a');
    perguntar.className = 'perguntar';
    perguntar.href = linkWhats('Olá! Tenho interesse no ' + produto.nome + ' (' + formatarPreco(produto.preco) + '). Pode me passar mais informações?');
    perguntar.target = '_blank';
    perguntar.rel = 'noopener';
    perguntar.title = 'Perguntar no WhatsApp';
    perguntar.setAttribute('aria-label', 'Perguntar sobre ' + produto.nome + ' no WhatsApp');
    perguntar.innerHTML = '<svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true"><path fill="currentColor" d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2zm0 18a8 8 0 0 1-4.1-1.1l-.3-.2-3 .8.8-2.9-.2-.3A8 8 0 1 1 12 20z"/></svg>';

    acoes.append(btn, perguntar);
    card.appendChild(acoes);
    return card;
  }

  // HOT primeiro, depois a ordem da lista
  const hotPrimeiro = (lista) =>
    lista.filter((p) => p.hot).concat(lista.filter((p) => !p.hot));

  // ---------- Monta a página ----------
  function montarCatalogo() {
    const area = $('#catalogo-secoes');
    $('#total-produtos').textContent = PRODUTOS.length + ' produtos disponíveis por encomenda';

    SECOES.forEach((s) => {
      const itens = PRODUTOS.filter((p) =>
        p.categoria === s.categoria && (s.genero === null || p.genero === s.genero));
      if (!itens.length) return;

      const secao = criar('section', 'secao-catalogo');
      const h = criar('h3', '', s.titulo + ' ');
      const qtd = criar('small', '', '(' + itens.length + ')');
      h.appendChild(qtd);
      secao.appendChild(h);

      const grade = criar('div', 'grade');
      hotPrimeiro(itens).forEach((p) => {
        const card = criarCartao(p);
        card.dataset.categoria = p.categoria;
        card.dataset.genero = p.genero;
        card.dataset.hot = p.hot ? 'sim' : 'nao';
        // Busca também acha pelo nome antigo "Dream Brand"
        card.dataset.busca = normalizar(p.nome + (p.nome.includes('Brand Collection') ? ' dream brand' : ''));
        grade.appendChild(card);
      });
      secao.appendChild(grade);
      area.appendChild(secao);
    });
  }

  // ---------- Busca e filtros ----------
  const filtro = { categoria: 'todos', genero: 'todos', busca: '', hot: false };

  function aplicarFiltros() {
    const termos = normalizar(filtro.busca).split(/\s+/).filter(Boolean);
    let algum = false;

    document.querySelectorAll('.secao-catalogo').forEach((secao) => {
      let visiveis = 0;
      secao.querySelectorAll('.produto').forEach((card) => {
        const ok =
          (filtro.categoria === 'todos' || card.dataset.categoria === filtro.categoria) &&
          (filtro.genero === 'todos' || card.dataset.genero === filtro.genero) &&
          (!filtro.hot || card.dataset.hot === 'sim') &&
          termos.every((t) => card.dataset.busca.includes(t));
        card.hidden = !ok;
        if (ok) visiveis++;
      });
      secao.hidden = visiveis === 0;
      secao.querySelector('h3 small').textContent = '(' + visiveis + ')';
      if (visiveis) algum = true;
    });

    $('#nada-encontrado').hidden = algum;

    // Mostra quantos produtos o filtro está exibindo
    const total = document.querySelectorAll('#catalogo-secoes .produto:not([hidden])').length;
    const filtrando = filtro.hot || filtro.busca.trim() || filtro.categoria !== 'todos' || filtro.genero !== 'todos';
    $('#total-produtos').textContent = filtrando
      ? total + (total === 1 ? ' produto encontrado' : ' produtos encontrados')
      : PRODUTOS.length + ' produtos disponíveis por encomenda';
  }

  // Leva a tela até o começo dos produtos (descontando a barra fixa do topo)
  function rolarParaCatalogo() {
    const alvo = $('#catalogo');
    const fixo = $('.cabecalho').offsetHeight + $('#barra-filtros').offsetHeight;
    const y = alvo.getBoundingClientRect().top + window.scrollY - fixo - 8;
    if (window.scrollY < y - 4) window.scrollTo({ top: y, behavior: 'smooth' });
  }

  // Liga/desliga o filtro "Mais vendidos"
  function definirHot(ligado) {
    filtro.hot = ligado;
    const chip = $('#chip-hot');
    chip.classList.toggle('ativo', ligado);
    chip.setAttribute('aria-pressed', String(ligado));
    aplicarFiltros();
  }

  function ligarFiltros() {
    document.querySelectorAll('.chip[data-filtro]').forEach((chip) => {
      chip.addEventListener('click', () => {
        const tipo = chip.dataset.filtro;
        filtro[tipo] = chip.dataset.valor;
        document.querySelectorAll('.chip[data-filtro="' + tipo + '"]').forEach((c) =>
          c.classList.toggle('ativo', c === chip));
        aplicarFiltros();
        rolarParaCatalogo();
      });
    });

    $('#chip-hot').addEventListener('click', () => {
      definirHot(!filtro.hot);
      rolarParaCatalogo();
    });

    $('#hero-hot').addEventListener('click', (e) => {
      e.preventDefault();
      definirHot(true);
      rolarParaCatalogo();
    });

    let espera;
    $('#campo-busca').addEventListener('input', (e) => {
      clearTimeout(espera);
      espera = setTimeout(() => {
        filtro.busca = e.target.value;
        aplicarFiltros();
        if (filtro.busca.trim()) rolarParaCatalogo();
      }, 200);
    });
  }

  // A barra de filtros gruda logo abaixo do cabeçalho (a altura muda no celular)
  function ajustarAlturaCabecalho() {
    document.documentElement.style.setProperty('--altura-cabecalho', $('.cabecalho').offsetHeight + 'px');
  }

  // ---------- Carrinho ----------
  // Guarda { "nome do produto": quantidade }. O preço vem sempre do produtos.js,
  // então se você mudar um preço, o carrinho já usa o novo.
  let carrinho = {};
  const CHAVE = 'carrinhoVM2';

  function salvar() {
    try { localStorage.setItem(CHAVE, JSON.stringify(carrinho)); } catch (e) { /* navegador sem memória: tudo bem */ }
  }
  function carregar() {
    try {
      const salvo = JSON.parse(localStorage.getItem(CHAVE) || '{}');
      // Só mantém produtos que ainda existem no catálogo
      Object.keys(salvo).forEach((nome) => {
        if (acharProduto(nome) && salvo[nome] > 0) carrinho[nome] = salvo[nome];
      });
    } catch (e) { carrinho = {}; }
  }

  const acharProduto = (nome) => PRODUTOS.find((p) => p.nome === nome);

  function adicionar(nome) {
    carrinho[nome] = (carrinho[nome] || 0) + 1;
    salvar();
    atualizarCarrinho();
    const cont = $('#contador-carrinho');
    cont.classList.remove('pulo'); void cont.offsetWidth; cont.classList.add('pulo');
    mostrarAviso('Adicionado ao carrinho ✓');
  }

  function mudarQuantidade(nome, delta) {
    carrinho[nome] = (carrinho[nome] || 0) + delta;
    if (carrinho[nome] <= 0) delete carrinho[nome];
    salvar();
    atualizarCarrinho();
  }

  function totalCarrinho() {
    return Object.entries(carrinho).reduce((soma, [nome, qtd]) => {
      const p = acharProduto(nome);
      return soma + (p ? p.preco * qtd : 0);
    }, 0);
  }

  function atualizarCarrinho() {
    const lista = $('#carrinho-itens');
    lista.innerHTML = '';
    const nomes = Object.keys(carrinho);
    let quantidade = 0;

    nomes.forEach((nome) => {
      const p = acharProduto(nome);
      if (!p) return;
      const qtd = carrinho[nome];
      quantidade += qtd;

      const item = criar('div', 'item');
      if (p.foto) {
        const img = document.createElement('img');
        img.src = encodeURI(p.foto);
        img.alt = '';
        item.appendChild(img);
      } else {
        item.appendChild(criar('div'));
      }
      const meio = criar('div');
      meio.appendChild(criar('div', 'item-nome', p.nome));
      meio.appendChild(criar('div', 'item-preco', formatarPreco(p.preco * qtd)));
      item.appendChild(meio);

      const controle = criar('div', 'qtd');
      const menos = criar('button', '', '−');
      menos.type = 'button';
      menos.setAttribute('aria-label', 'Diminuir ' + p.nome);
      menos.addEventListener('click', () => mudarQuantidade(nome, -1));
      const mais = criar('button', '', '+');
      mais.type = 'button';
      mais.setAttribute('aria-label', 'Aumentar ' + p.nome);
      mais.addEventListener('click', () => mudarQuantidade(nome, 1));
      controle.append(menos, criar('span', '', String(qtd)), mais);
      item.appendChild(controle);

      lista.appendChild(item);
    });

    $('#contador-carrinho').textContent = quantidade;
    $('#total-carrinho').textContent = formatarPreco(totalCarrinho());
    const vazio = quantidade === 0;
    $('#carrinho-vazio').hidden = !vazio;
    $('#carrinho-final').hidden = vazio;
  }

  function abrirCarrinho() {
    $('#carrinho').classList.add('aberto');
    $('#carrinho').setAttribute('aria-hidden', 'false');
    $('#fundo-escuro').hidden = false;
    document.body.style.overflow = 'hidden';
  }
  function fecharCarrinho() {
    $('#carrinho').classList.remove('aberto');
    $('#carrinho').setAttribute('aria-hidden', 'true');
    $('#fundo-escuro').hidden = true;
    document.body.style.overflow = '';
  }

  function valorMarcado(nome) {
    const el = document.querySelector('input[name="' + nome + '"]:checked');
    return el ? el.value : '';
  }

  function enviarPedido() {
    const nomes = Object.keys(carrinho);
    if (!nomes.length) return;

    let pagamento = valorMarcado('pagamento');
    if (pagamento === 'Cartão') pagamento += ' em ' + $('#parcelas').value;

    const cliente = $('#nome-cliente').value.trim();
    const linhas = ['Olá! Quero fazer um pedido pelo site da VM IMPORTS:', ''];
    nomes.forEach((nome) => {
      const p = acharProduto(nome);
      if (p) linhas.push('• ' + carrinho[nome] + 'x ' + p.nome + ' — ' + formatarPreco(p.preco * carrinho[nome]));
    });
    linhas.push('', '*Total dos produtos: ' + formatarPreco(totalCarrinho()) + '*');
    linhas.push('Entrega: ' + valorMarcado('entrega'));
    linhas.push('Pagamento: ' + pagamento);
    if (cliente) linhas.push('Nome: ' + cliente);

    window.open(linkWhats(linhas.join('\n')), '_blank', 'noopener');
  }

  function ligarCarrinho() {
    $('#abrir-carrinho').addEventListener('click', abrirCarrinho);
    $('#fechar-carrinho').addEventListener('click', fecharCarrinho);
    $('#fundo-escuro').addEventListener('click', fecharCarrinho);
    document.addEventListener('keydown', (e) => { if (e.key === 'Escape') fecharCarrinho(); });
    $('#enviar-pedido').addEventListener('click', enviarPedido);

    // Mostra parcelas e aviso de juros só quando escolhe cartão
    document.querySelectorAll('input[name="pagamento"]').forEach((r) =>
      r.addEventListener('change', () => {
        const cartao = valorMarcado('pagamento') === 'Cartão';
        $('#parcelas').hidden = !cartao;
        $('#aviso-cartao').hidden = !cartao;
      }));

    // Lembra o nome do cliente para a próxima visita
    try { $('#nome-cliente').value = localStorage.getItem('clienteVM') || ''; } catch (e) {}
    $('#nome-cliente').addEventListener('change', (e) => {
      try { localStorage.setItem('clienteVM', e.target.value.trim()); } catch (err) {}
    });
  }

  // ---------- Aviso rápido ----------
  let timerAviso;
  function mostrarAviso(texto) {
    const t = $('#toast');
    t.textContent = texto;
    t.classList.add('mostrar');
    clearTimeout(timerAviso);
    timerAviso = setTimeout(() => t.classList.remove('mostrar'), 1800);
  }

  // ---------- Começa tudo ----------
  preencherTextosDaLoja();
  montarCatalogo();
  ligarFiltros();
  ajustarAlturaCabecalho();
  window.addEventListener('resize', ajustarAlturaCabecalho);
  carregar();
  ligarCarrinho();
  atualizarCarrinho();
})();
