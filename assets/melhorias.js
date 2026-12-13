/* Melhorias da LP Air Fryer — sem framework e sem dependências externas.
   1) Cronômetro da oferta até a meia-noite de Brasília.
   2) Propaga UTM da URL para o checkout, mantendo o src de cada CTA.
   3) Barra fixa de compra sempre ativa.
   4) Lightbox das prévias com teclado e retorno de foco.
   5) Reveal contido com IntersectionObserver nativo; sem JS, tudo visível. */
(function () {
  'use strict';
  var reduzMovimento = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* 1) Cronômetro até a meia-noite (horário de Brasília) */
  function pad(n) { return String(n).padStart(2, '0'); }
  function tempoRestante() {
    var t = new Date(Date.now() - 10800000); /* UTC-3 */
    var n = 86400 - (t.getUTCHours() * 3600 + t.getUTCMinutes() * 60 + t.getUTCSeconds());
    return pad(Math.floor(n / 3600)) + ':' + pad(Math.floor(n % 3600 / 60)) + ':' + pad(n % 60);
  }
  var relogios = document.querySelectorAll('[data-testid="offer-timer"]');
  function atualizarRelogios() {
    if (document.hidden) return;
    var texto = tempoRestante();
    relogios.forEach(function (el) { el.textContent = texto; });
  }
  if (relogios.length) {
    atualizarRelogios();
    setInterval(atualizarRelogios, 1000);
    document.addEventListener('visibilitychange', atualizarRelogios);
  }

  /* 2) UTM de entrada -> checkout (src de cada botão é preservado) */
  var entrada = new URLSearchParams(window.location.search);
  var utms = ['utm_source', 'utm_medium', 'utm_campaign', 'utm_content', 'utm_term']
    .filter(function (k) { return entrada.get(k); });
  if (utms.length) {
    document.querySelectorAll('a[href*="pay.cakto.com.br"]').forEach(function (a) {
      var url = new URL(a.href);
      utms.forEach(function (k) { url.searchParams.set(k, entrada.get(k)); });
      a.href = url.toString();
    });
  }

  /* 2b) InitiateCheckout no clique de qualquer botão de compra */
  document.querySelectorAll('a[href*="pay.cakto.com.br"]').forEach(function (a) {
    a.addEventListener('click', function () {
      if (window.fbq) {
        fbq('track', 'InitiateCheckout', {
          content_name: 'Air Fryer: 60 Receitas + Ceia de Natal',
          content_type: 'product', value: 19.90, currency: 'BRL',
          cta_position: a.getAttribute('data-cta') || ''
        });
      }
    });
  });

  /* 3) Barra fixa sempre ativa */

  /* 4) Lightbox das prévias */
  var lb = document.querySelector('.lb');
  var area = lb && lb.querySelector('.lb-area');
  var botoesLb = lb ? lb.querySelectorAll('.lb-top button') : [];
  var ultimoFoco = null, ampliado = false;
  function fecharLb() {
    if (!lb) return;
    lb.style.display = 'none';
    area.innerHTML = '';
    ampliado = false;
    if (ultimoFoco) ultimoFoco.focus();
  }
  if (lb && area) {
    document.querySelectorAll('.galeria button, button.pagina, button[data-ampliar]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var img = btn.querySelector('img');
        var src = btn.getAttribute('data-ampliar') || (img && (img.currentSrc || img.src));
        if (!src) return;
        ultimoFoco = btn;
        area.innerHTML = '';
        var grande = document.createElement('img');
        grande.src = src;
        grande.alt = btn.getAttribute('data-alt') || (img && img.alt) || 'Página ampliada';
        grande.style.maxWidth = '94vw';
        grande.style.maxHeight = '82vh';
        grande.style.objectFit = 'contain';
        area.appendChild(grande);
        lb.style.display = 'flex';
        if (botoesLb[1]) botoesLb[1].focus();
      });
    });
    if (botoesLb[0]) botoesLb[0].addEventListener('click', function () {
      ampliado = !ampliado;
      var img = area.querySelector('img');
      if (img) {
        img.style.maxWidth = ampliado ? 'none' : '94vw';
        img.style.maxHeight = ampliado ? 'none' : '82vh';
        img.style.width = ampliado ? '180%' : '';
      }
      botoesLb[0].textContent = ampliado ? 'Reduzir' : 'Ampliar 2x';
    });
    if (botoesLb[1]) botoesLb[1].addEventListener('click', fecharLb);
    lb.addEventListener('click', function (e) { if (e.target === lb || e.target === area) fecharLb(); });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && lb.style.display === 'flex') fecharLb();
    });
  }

  /* 5) Reveal leve com IntersectionObserver nativo */
  if (!reduzMovimento && 'IntersectionObserver' in window) {
    var alvos = document.querySelectorAll('section .w > h2, section .w > .lead, .galeria li, .caps li, .cards4 > *');
    if (alvos.length) {
      var obs = new IntersectionObserver(function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            entry.target.classList.add('reveal-in');
            obs.unobserve(entry.target);
          }
        });
      }, { rootMargin: '0px 0px -10% 0px', threshold: 0.05 });
      alvos.forEach(function (el) {
        el.classList.add('reveal-init');
        obs.observe(el);
      });
    }
  }
})();
