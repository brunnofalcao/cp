/* Dra. Carine Petry · Motion system v2
   Revelacoes em cascata, parallax, magnetismo, luz no cursor e progresso de leitura.
   Trabalha sobre o DOM ja renderizado pelo runtime e observa novas renderizacoes. */
(function () {
  'use strict';
  if (window.__mvInit) return; window.__mvInit = true;
  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var fine = window.matchMedia && window.matchMedia('(hover: hover) and (pointer: fine)').matches;
  var doc = document.documentElement;

  /* Progresso de leitura */
  var bar = document.createElement('div'); bar.id = 'mv-progress'; bar.setAttribute('aria-hidden', 'true');
  document.body.appendChild(bar);

  var REVEAL_SEL = [
    'main section h2', 'main section h3', 'main section > div > p', 'main section > div > div > p',
    'main section ol > li', 'main section ul > li', 'main section dl', 'main section blockquote',
    'main section img', 'main article [ref] > *', 'main section details', 'footer h2', 'footer p'
  ].join(',');

  var io = ('IntersectionObserver' in window) ? new IntersectionObserver(function (entries) {
    entries.forEach(function (e) {
      if (e.isIntersecting) { e.target.setAttribute('data-mv', 'in'); io.unobserve(e.target); }
    });
  }, { rootMargin: '0px 0px -8% 0px', threshold: 0.08 }) : null;

  var coverIO = ('IntersectionObserver' in window) ? new IntersectionObserver(function (entries) {
    entries.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('mv-open'); coverIO.unobserve(e.target); } });
  }, { threshold: 0.15 }) : null;

  var parEls = [];

  function inHero(el) { return !!el.closest('section[data-hero-dark], main > section:first-child, article > header'); }

  function scan(root) {
    root = root || document;
    if (!reduce && io) {
      var groups = new Map();
      root.querySelectorAll(REVEAL_SEL).forEach(function (el) {
        if (el.hasAttribute('data-mv') || el.closest('[data-reveal]') || el.hasAttribute('data-reveal')) return;
        if (el.closest('header nav, [role="dialog"], .mv-hero-art, .mv-cover')) return;
        if (inHero(el) && el.tagName === 'H1') return;
        var r = el.getBoundingClientRect();
        if (r.top < window.innerHeight * 0.9 && r.bottom > 0) { return; } /* ja visivel: nao esconder */
        var parent = el.parentElement; var i = groups.get(parent) || 0; groups.set(parent, i + 1);
        el.style.setProperty('--mv-d', Math.min(i * 70, 420) + 'ms');
        el.setAttribute('data-mv', '');
        io.observe(el);
      });
    }
    /* Cartoes e botoes pilula, detectados pelo estilo calculado (o runtime normaliza o atributo style) */
    root.querySelectorAll('main a, main button, main section div, footer a').forEach(function (el) {
      if (el.classList.contains('mv-card') || el.classList.contains('mv-pill') || el.closest('header, .mv-hero-art, .mv-cover')) return;
      var cs = getComputedStyle(el); var rad = parseFloat(cs.borderTopLeftRadius) || 0;
      if (rad < 14) return;
      var bg = cs.backgroundColor; var m = bg && bg.match(/rgba?\(([\d.]+),\s*([\d.]+),\s*([\d.]+)(?:,\s*([\d.]+))?/);
      if (!m || (m[4] !== undefined && parseFloat(m[4]) < 0.05)) return;
      var r = el.getBoundingClientRect();
      if ((el.tagName === 'A' || el.tagName === 'BUTTON') && rad >= 100 && r.height <= 72) { el.classList.add('mv-pill'); return; }
      if (r.width >= 220 && r.height >= 120 && rad < 100) {
        el.classList.add('mv-card');
        var lum = (0.299 * m[1] + 0.587 * m[2] + 0.114 * m[3]);
        if (lum < 110) el.classList.add('mv-dark');
      }
    });
    /* Parallax de imagens dentro de molduras com overflow oculto */
    if (!reduce) root.querySelectorAll('main img').forEach(function (img) {
      if (img.classList.contains('mv-par') || img.closest('.mv-hero-art, .mv-cover, header')) return;
      var p = img.parentElement; if (!p) return;
      var cs = getComputedStyle(p);
      if (cs.overflow === 'hidden' && img.getBoundingClientRect().height > 180) { img.classList.add('mv-par'); parEls.push(img); }
    });
    root.querySelectorAll('.mv-cover figure').forEach(function (f) { if (coverIO && !reduce) coverIO.observe(f); else f.classList.add('mv-open'); });
  }

  /* Rolagem: progresso, cabecalho, parallax */
  var ticking = false;
  function onScroll() {
    if (ticking) return; ticking = true;
    requestAnimationFrame(function () {
      var h = doc.scrollHeight - window.innerHeight; var y = window.scrollY || doc.scrollTop;
      bar.style.setProperty('--mv-p', h > 0 ? (y / h).toFixed(4) : 0);
      doc.classList.toggle('mv-scrolled', y > 24);
      if (!reduce) {
        var vh = window.innerHeight;
        parEls = parEls.filter(function (el) { return el.isConnected; });
        parEls.forEach(function (el) {
          var r = el.getBoundingClientRect(); if (r.bottom < -100 || r.top > vh + 100) return;
          var c = (r.top + r.height / 2 - vh / 2) / vh; el.style.setProperty('--mv-py', (c * -26).toFixed(1) + 'px');
        });
        document.querySelectorAll('.mv-cover img').forEach(function (el) {
          var r = el.getBoundingClientRect(); var c = (r.top + r.height / 2 - vh / 2) / vh; el.style.setProperty('--mv-py', (c * -30).toFixed(1) + 'px');
        });
        document.querySelectorAll('.mv-hero-art img').forEach(function (el) { el.style.setProperty('--mv-hy', (y * 0.18).toFixed(1) + 'px'); });
      }
      ticking = false;
    });
  }
  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('resize', onScroll, { passive: true });

  /* Ponteiro: luz nos heros, nos cartoes e magnetismo nos botoes */
  if (fine && !reduce) {
    document.addEventListener('pointermove', function (e) {
      var t = e.target; if (!t || !t.closest) return;
      var hero = t.closest('section[data-hero-dark]');
      if (hero) { var hr = hero.getBoundingClientRect(); hero.style.setProperty('--hx', (e.clientX - hr.left) + 'px'); hero.style.setProperty('--hy', (e.clientY - hr.top) + 'px'); }
      var card = t.closest('.mv-card');
      if (card) { var cr = card.getBoundingClientRect(); card.style.setProperty('--mx', (e.clientX - cr.left) + 'px'); card.style.setProperty('--my', (e.clientY - cr.top) + 'px'); }
      var pill = t.closest('.mv-pill');
      if (pill) { var pr = pill.getBoundingClientRect();
        pill.style.setProperty('--bx', ((e.clientX - pr.left - pr.width / 2) * 0.18).toFixed(1) + 'px');
        pill.style.setProperty('--by', ((e.clientY - pr.top - pr.height / 2) * 0.28).toFixed(1) + 'px'); }
    }, { passive: true });
    document.addEventListener('pointerout', function (e) {
      var pill = e.target && e.target.closest && e.target.closest('.mv-pill');
      if (pill && !pill.contains(e.relatedTarget)) { pill.style.setProperty('--bx', '0px'); pill.style.setProperty('--by', '0px'); }
    }, { passive: true });
  }

  /* O runtime renderiza de forma assincrona: varrer agora, depois e a cada mudanca */
  var pending = null;
  function schedule() { if (pending) return; pending = setTimeout(function () { pending = null; scan(document); onScroll(); }, 120); }
  if ('MutationObserver' in window) new MutationObserver(schedule).observe(document.body, { childList: true, subtree: true });
  [0, 400, 1200, 2500].forEach(function (t) { setTimeout(function () { scan(document); onScroll(); }, t); });

  /* Seguranca: nada fica invisivel se algo falhar */
  setTimeout(function () { document.querySelectorAll('[data-mv=""]').forEach(function (el) {
    var r = el.getBoundingClientRect(); if (r.top < window.innerHeight && r.bottom > 0) el.setAttribute('data-mv', 'in'); }); }, 3500);
})();
