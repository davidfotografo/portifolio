/**
 * testimonials.js — Carrossel simples de depoimentos em Vanilla JS
 * - Navegação por setas, indicadores (dots), teclado e autoavance discreto
 * - Pausa ao passar o mouse, focar ou tocar; respeita prefers-reduced-motion
 */
(function () {
  'use strict';

  function initTestimonials() {
    var track = document.querySelector('[data-testimonial-track]');
    var prevBtn = document.querySelector('[data-testimonial-prev]');
    var nextBtn = document.querySelector('[data-testimonial-next]');
    var dotsContainer = document.querySelector('[data-testimonial-dots]');
    if (!track || !prevBtn || !nextBtn || !dotsContainer) return;

    var slides = Array.prototype.slice.call(track.querySelectorAll('.testimonial-card'));
    var dots = Array.prototype.slice.call(dotsContainer.querySelectorAll('.dot'));
    if (slides.length < 2) return;

    var current = 0;
    var autoplayTimer = null;
    var AUTOPLAY_DELAY = 7500;
    var reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

    function goTo(index) {
      var next = (index + slides.length) % slides.length;

      slides.forEach(function (slide, i) {
        slide.classList.remove('is-active', 'is-prev');
        if (i === next) {
          slide.classList.add('is-active');
        } else if (i === (next - 1 + slides.length) % slides.length) {
          slide.classList.add('is-prev');
        }
        // Acessibilidade: slides ocultos não são lidos/focáveis
        slide.setAttribute('aria-hidden', i === next ? 'false' : 'true');
      });

      dots.forEach(function (dot, i) {
        var active = i === next;
        dot.classList.toggle('is-active', active);
        if (active) dot.setAttribute('aria-current', 'true');
        else dot.removeAttribute('aria-current');
      });

      current = next;
    }

    function next() { goTo(current + 1); }
    function prev() { goTo(current - 1); }

    function stopAutoplay() {
      if (autoplayTimer) {
        window.clearInterval(autoplayTimer);
        autoplayTimer = null;
      }
    }

    function startAutoplay() {
      stopAutoplay();
      if (reducedMotion.matches || document.hidden) return;
      autoplayTimer = window.setInterval(next, AUTOPLAY_DELAY);
    }

    prevBtn.addEventListener('click', function () {
      prev();
      startAutoplay();
    });

    nextBtn.addEventListener('click', function () {
      next();
      startAutoplay();
    });

    dots.forEach(function (dot) {
      dot.addEventListener('click', function () {
        var index = parseInt(dot.getAttribute('data-slide'), 10) || 0;
        goTo(index);
        startAutoplay();
      });
    });

    // Pausa em interações
    var viewport = track.closest('.testimonial-viewport') || track;
    viewport.addEventListener('mouseenter', stopAutoplay);
    viewport.addEventListener('mouseleave', startAutoplay);
    viewport.addEventListener('focusin', stopAutoplay);
    viewport.addEventListener('focusout', startAutoplay);
    viewport.addEventListener('touchstart', stopAutoplay, { passive: true });
    viewport.addEventListener('touchend', function () {
      window.setTimeout(startAutoplay, 3000);
    }, { passive: true });

    // Pausa quando a aba do navegador não está visível
    document.addEventListener('visibilitychange', function () {
      if (document.hidden) stopAutoplay();
      else startAutoplay();
    });

    if (typeof reducedMotion.addEventListener === 'function') {
      reducedMotion.addEventListener('change', startAutoplay);
    }

    goTo(0);
    startAutoplay();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initTestimonials);
  } else {
    initTestimonials();
  }
})();
