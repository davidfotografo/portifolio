/**
 * animations.js — Animações de entrada durante a rolagem (Intersection Observer)
 * Leve, sem dependências e respeitando prefers-reduced-motion.
 */
(function () {
  'use strict';

  // Sinaliza ao CSS que o JS está disponível para ocultar elementos até o reveal.
  // Como o script é defer, roda após o parsing do HTML e antes do primeiro paint interativo.
  document.documentElement.classList.add('js-reveal');

  function initAnimations() {
    var revealElements = Array.prototype.slice.call(document.querySelectorAll('[data-reveal]'));
    var prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    // Aplica escalonamento (stagger) natural em grupos de cards/elementos repetidos
    var staggerGroups = [
      '.services-grid .service-card',
      '.experience-grid .experience-item'
    ];

    staggerGroups.forEach(function (selector) {
      var items = Array.prototype.slice.call(document.querySelectorAll(selector));
      items.forEach(function (item, index) {
        item.style.setProperty('--reveal-delay', (index % 3) * 90 + 'ms');
      });
    });

    // Sem suporte a IntersectionObserver ou com reduced-motion: exibe tudo imediatamente
    if (!('IntersectionObserver' in window) || prefersReducedMotion) {
      revealElements.forEach(function (el) {
        el.classList.add('is-visible');
      });
      return;
    }

    var revealObserver = new IntersectionObserver(function (entries, observer) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          observer.unobserve(entry.target);
        }
      });
    }, {
      root: null,
      rootMargin: '0px 0px -8% 0px',
      threshold: 0.12
    });

    revealElements.forEach(function (el) {
      // Elementos já visíveis no primeiro paint aparecem imediatamente (sem delay desnecessário)
      var rect = el.getBoundingClientRect();
      if (rect.top < window.innerHeight * 0.92 && rect.bottom > 0) {
        el.classList.add('is-visible');
      } else {
        revealObserver.observe(el);
      }
    });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initAnimations);
  } else {
    initAnimations();
  }
})();
