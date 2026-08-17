/* =========================================================
   Ramon R — interações da LP
   ========================================================= */
(function () {
  'use strict';

  var semAnimacao = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var temObserver = 'IntersectionObserver' in window;

  window.dataLayer = window.dataLayer || [];

  /* ---------- ano no rodapé ---------- */
  var ano = document.getElementById('ano');
  if (ano) ano.textContent = new Date().getFullYear();

  /* ---------- reveal ao entrar na tela ---------- */
  var alvos = document.querySelectorAll('.sec-hd, .num, .steps li, .vip-tx, .vip-box, .faq details, .final .wrap');

  if (semAnimacao || !temObserver) {
    alvos.forEach(function (el) { el.classList.add('rv', 'in'); });
  } else {
    alvos.forEach(function (el, i) {
      el.classList.add('rv');
      el.style.transitionDelay = (i % 4) * 70 + 'ms';
    });

    var obsRv = new IntersectionObserver(function (itens) {
      itens.forEach(function (item) {
        if (!item.isIntersecting) return;
        item.target.classList.add('in');
        obsRv.unobserve(item.target);
      });
    }, { threshold: 0.15, rootMargin: '0px 0px -50px 0px' });

    alvos.forEach(function (el) { obsRv.observe(el); });
  }

  /* =========================================================
     Roleta: esteira que gira e desacelera até parar no marcador
     ========================================================= */
  (function roleta () {
    var trilho = document.getElementById('reelTrack');
    if (!trilho) return;

    // ordem real dos números na roda europeia (não é a ordem numérica)
    var ORDEM = [0,32,15,19,4,21,2,25,17,34,6,27,13,36,11,30,8,23,10,5,
                 24,16,33,1,20,14,31,9,22,18,29,7,28,12,35,3,26];
    var VERMELHOS = [1,3,5,7,9,12,14,16,18,19,21,23,25,27,30,32,34,36];
    var VOLTAS = 10;            // cópias da roda enfileiradas
    var N = ORDEM.length;

    // monta as peças
    var frag = document.createDocumentFragment();
    for (var v = 0; v < VOLTAS; v++) {
      ORDEM.forEach(function (n) {
        var peca = document.createElement('div');
        peca.className = 'tile ' + (n === 0 ? 'zero'
                                  : VERMELHOS.indexOf(n) !== -1 ? 'vermelho' : 'preto');
        peca.textContent = n;
        frag.appendChild(peca);
      });
    }
    trilho.appendChild(frag);

    var pecas = trilho.children;
    var janela = trilho.parentNode;
    var passo = 0;                       // largura da peça + intervalo
    var indice = N;                      // peça centralizada agora
    var timer = null;
    var visivel = true;                  // pausa quando sai da tela

    function medir () {
      passo = pecas[1].offsetLeft - pecas[0].offsetLeft;
    }

    // deslocamento que deixa a peça `i` embaixo do marcador
    function posicao (i) {
      return -(i * passo + pecas[0].offsetWidth / 2 - janela.clientWidth / 2);
    }

    function parar (i) {
      for (var k = 0; k < pecas.length; k++) pecas[k].classList.remove('hit');
      pecas[i].classList.add('hit');
    }

    function girar () {
      // 3 voltas completas + uma casa qualquer
      var destino = indice + N * 3 + Math.floor(Math.random() * N);

      var anim = trilho.animate(
        [{ transform: 'translateX(' + posicao(indice) + 'px)' },
         { transform: 'translateX(' + posicao(destino) + 'px)' }],
        { duration: 4200, easing: 'cubic-bezier(.12,.72,.15,1)', fill: 'forwards' }
      );

      anim.onfinish = function () {
        // volta pro começo da fila sem sair do lugar, pra poder girar de novo
        while (destino >= N * 2) destino -= N;
        indice = destino;
        anim.cancel();
        trilho.style.transform = 'translateX(' + posicao(indice) + 'px)';
        parar(indice);
        timer = visivel ? setTimeout(girar, 2600) : null;
      };
    }

    medir();
    trilho.style.transform = 'translateX(' + posicao(indice) + 'px)';
    parar(indice);

    window.addEventListener('resize', function () {
      medir();
      trilho.style.transform = 'translateX(' + posicao(indice) + 'px)';
    });

    if (semAnimacao) return;            // fica parado num número só

    // só gira enquanto estiver na tela
    if (temObserver) {
      new IntersectionObserver(function (itens) {
        visivel = itens[0].isIntersecting;
        if (visivel) {
          if (!timer) timer = setTimeout(girar, 600);
        } else {
          clearTimeout(timer);
          timer = null;
        }
      }, { threshold: 0.3 }).observe(janela);
    } else {
      timer = setTimeout(girar, 600);
    }
  })();

  /* ---------- barra fixa só depois do hero ---------- */
  var bar = document.querySelector('.bar');
  var hero = document.querySelector('.hero');

  if (bar && hero && temObserver) {
    new IntersectionObserver(function (itens) {
      // o hero saiu da tela -> mostra a barra
      bar.classList.toggle('on', !itens[0].isIntersecting);
    }, { threshold: 0, rootMargin: '-70% 0px 0px 0px' }).observe(hero);
  } else if (bar) {
    bar.classList.add('on');
  }

  /* ---------- contadores ---------- */
  var contadores = document.querySelectorAll('.num b[data-count]');

  function escrever(el, valor) {
    var pre = el.getAttribute('data-prefix') || '';
    var pos = el.getAttribute('data-suffix') || '';
    el.textContent = pre + valor.toLocaleString('pt-BR') + pos;
  }

  function contar(el) {
    var alvo = parseInt(el.getAttribute('data-count'), 10) || 0;

    if (semAnimacao) { escrever(el, alvo); return; }

    var inicio = null;
    var duracao = 1400;

    function passo(agora) {
      if (inicio === null) inicio = agora;
      var t = Math.min((agora - inicio) / duracao, 1);
      var suave = 1 - Math.pow(1 - t, 3);          // easeOutCubic
      escrever(el, Math.round(alvo * suave));
      if (t < 1) requestAnimationFrame(passo);
    }

    requestAnimationFrame(passo);
  }

  if (!temObserver) {
    contadores.forEach(function (el) {
      escrever(el, parseInt(el.getAttribute('data-count'), 10) || 0);
    });
  } else {
    var obsNum = new IntersectionObserver(function (itens) {
      itens.forEach(function (item) {
        if (!item.isIntersecting) return;
        contar(item.target);
        obsNum.unobserve(item.target);
      });
    }, { threshold: 0.6 });

    contadores.forEach(function (el) { obsNum.observe(el); });
  }

  /* ---------- eventos de CTA no dataLayer (GTM) ---------- */
  document.querySelectorAll('[data-cta]').forEach(function (el) {
    el.addEventListener('click', function () {
      var href = el.getAttribute('href') || '';
      var destino = href.indexOf('t.me') !== -1 ? 'telegram'
                  : href.indexOf('instagram') !== -1 ? 'instagram'
                  : 'outro';

      window.dataLayer.push({
        event: 'cta_click',
        cta_local: el.getAttribute('data-cta'),
        cta_destino: destino,
        cta_texto: (el.textContent || '').trim(),
        cta_url: href
      });
    });
  });

  /* ---------- profundidade de scroll ---------- */
  var marcos = [25, 50, 75, 100];
  var jaEnviado = {};

  function medirScroll() {
    var total = document.documentElement.scrollHeight - window.innerHeight;
    if (total <= 0) return;

    var pct = (window.scrollY / total) * 100;

    marcos.forEach(function (m) {
      if (pct >= m && !jaEnviado[m]) {
        jaEnviado[m] = true;
        window.dataLayer.push({ event: 'scroll_depth', percentual: m });
      }
    });
  }

  /* ---------- um único listener de scroll, agendado por frame ---------- */
  var agendado = false;
  window.addEventListener('scroll', function () {
    if (agendado) return;
    agendado = true;
    requestAnimationFrame(function () {
      medirScroll();
      agendado = false;
    });
  }, { passive: true });

  /* ---------- preserva UTMs nos links de saída ---------- */
  var entrada = new URLSearchParams(window.location.search);
  var utms = new URLSearchParams();

  ['utm_source', 'utm_medium', 'utm_campaign', 'utm_content', 'utm_term'].forEach(function (k) {
    if (entrada.has(k)) utms.set(k, entrada.get(k));
  });

  if (utms.toString()) {
    document.querySelectorAll('a[href^="http"]').forEach(function (a) {
      if (a.href.indexOf('t.me') !== -1) return;   // link de convite do Telegram não aceita query
      try {
        var url = new URL(a.href);
        utms.forEach(function (v, k) { url.searchParams.set(k, v); });
        a.href = url.toString();
      } catch (e) { /* href inválido: ignora */ }
    });
  }
})();
