/**
 * gallery.js — Filtros do portfólio e Lightbox acessível
 * - Filtragem por categoria com transições suaves
 * - Lightbox com navegação anterior/próxima (respeitando o filtro ativo)
 * - Teclado (Setas, ESC, Tab com focus-trap), botão fechar, clique fora e gesto swipe
 */
(function () {
  'use strict';

  function initGallery() {
    var grid = document.getElementById('portfolio-grid');
    var filterButtons = Array.prototype.slice.call(document.querySelectorAll('.filter-btn'));
    if (!grid) return;

    var items = Array.prototype.slice.call(grid.querySelectorAll('.portfolio-item'));
    var filterTimer = null;
    var currentFilter = 'todos';

    function getVisibleCards() {
      return items
        .filter(function (item) { return !item.hidden; })
        .map(function (item) { return item.querySelector('.portfolio-card'); })
        .filter(Boolean);
    }

    /* ---------------------------------------------------------------
       Filtros por categoria
       --------------------------------------------------------------- */
    function applyFilter(category) {
      if (category === currentFilter) return;
      currentFilter = category;

      filterButtons.forEach(function (btn) {
        var active = btn.getAttribute('data-filter') === category;
        btn.classList.toggle('is-active', active);
        btn.setAttribute('aria-pressed', active ? 'true' : 'false');
      });

      if (filterTimer) window.clearTimeout(filterTimer);

      // 1. Saída suave dos itens visíveis
      items.forEach(function (item) {
        if (!item.hidden) item.classList.add('is-filtering-out');
      });

      filterTimer = window.setTimeout(function () {
        items.forEach(function (item) {
          var matches = category === 'todos' || item.getAttribute('data-category') === category;

          if (matches) {
            item.hidden = false;
            // Entrada suave para itens que estavam ocultos
            item.classList.add('is-filtering-out');
            window.requestAnimationFrame(function () {
              window.requestAnimationFrame(function () {
                item.classList.remove('is-filtering-out');
              });
            });
          } else {
            item.hidden = true;
            item.classList.remove('is-filtering-out');
          }
        });
      }, 220);
    }

    filterButtons.forEach(function (btn) {
      btn.addEventListener('click', function () {
        applyFilter(btn.getAttribute('data-filter'));
      });
    });

    /* ---------------------------------------------------------------
       Lightbox
       --------------------------------------------------------------- */
    var lightbox = document.getElementById('lightbox');
    if (!lightbox) return;

    var lightboxImage = document.getElementById('lightbox-image');
    var lightboxCaption = document.getElementById('lightbox-caption');
    var lightboxCounter = document.getElementById('lightbox-counter');
    var prevBtn = lightbox.querySelector('[data-lightbox-prev]');
    var nextBtn = lightbox.querySelector('[data-lightbox-next]');
    var closeButtons = lightbox.querySelectorAll('[data-lightbox-close]');
    var backdrop = lightbox.querySelector('.lightbox-backdrop');
    var stage = lightbox.querySelector('.lightbox-stage');

    var isOpen = false;
    var activeIndex = 0;
    var galleryItems = [];
    var lastTrigger = null;
    var changeTimer = null;
    var touchStartX = 0;
    var touchStartY = 0;

    function updateSlide(index, animate) {
      if (!galleryItems.length) return;
      activeIndex = (index + galleryItems.length) % galleryItems.length;

      var data = galleryItems[activeIndex];
      if (changeTimer) window.clearTimeout(changeTimer);

      var applyContent = function () {
        lightboxImage.src = data.src;
        lightboxImage.alt = data.alt || '';
        lightboxCaption.textContent = data.caption || '';
        lightboxCounter.textContent = (activeIndex + 1) + ' / ' + galleryItems.length;
        lightboxImage.classList.remove('is-changing');
        preloadAround(activeIndex);
      };

      if (animate) {
        lightboxImage.classList.add('is-changing');
        // Pré-carrega a próxima imagem para transição sem "piscar"
        var preloader = new Image();
        preloader.src = data.src;
        var done = false;
        var finish = function () {
          if (done) return;
          done = true;
          applyContent();
        };
        preloader.onload = finish;
        preloader.onerror = finish;
        changeTimer = window.setTimeout(finish, 220);
      } else {
        applyContent();
      }
    }

    function preloadAround(index) {
      if (galleryItems.length < 2) return;
      var nextIndex = (index + 1) % galleryItems.length;
      var prevIndex = (index - 1 + galleryItems.length) % galleryItems.length;
      [nextIndex, prevIndex].forEach(function (i) {
        var img = new Image();
        img.src = galleryItems[i].src;
      });
    }

    function openLightbox(card) {
      var cards = getVisibleCards();
      if (!cards.length) return;

      galleryItems = cards.map(function (c) {
        return {
          src: c.getAttribute('data-full') || '',
          alt: c.getAttribute('data-alt') || '',
          caption: c.getAttribute('data-caption') || ''
        };
      });

      activeIndex = Math.max(0, cards.indexOf(card));
      lastTrigger = card;

      updateSlide(activeIndex, false);

      lightbox.hidden = false;
      lightbox.setAttribute('aria-hidden', 'false');
      document.body.classList.add('no-scroll');

      window.requestAnimationFrame(function () {
        lightbox.classList.add('is-open');
        isOpen = true;
        var closeBtn = lightbox.querySelector('.lightbox-close');
        if (closeBtn) closeBtn.focus({ preventScroll: true });
      });
    }

    function closeLightbox() {
      if (!isOpen) return;
      isOpen = false;

      lightbox.classList.remove('is-open');
      lightbox.setAttribute('aria-hidden', 'true');
      document.body.classList.remove('no-scroll');

      window.setTimeout(function () {
        if (isOpen) return;
        lightbox.hidden = true;
        lightboxImage.src = '';
      }, 420);

      if (lastTrigger && typeof lastTrigger.focus === 'function') {
        lastTrigger.focus({ preventScroll: true });
      }
    }

    function nextSlide() {
      updateSlide(activeIndex + 1, true);
    }

    function prevSlide() {
      updateSlide(activeIndex - 1, true);
    }

    // Abre ao clicar em qualquer card da galeria (delegação de eventos)
    grid.addEventListener('click', function (event) {
      var card = event.target.closest('.portfolio-card');
      if (card) openLightbox(card);
    });

    prevBtn.addEventListener('click', prevSlide);
    nextBtn.addEventListener('click', nextSlide);

    Array.prototype.forEach.call(closeButtons, function (btn) {
      btn.addEventListener('click', function (event) {
        event.preventDefault();
        closeLightbox();
      });
    });

    // Clique no fundo / fora da imagem fecha (sem fechar quando clica dentro do stage em botões)
    if (backdrop) {
      backdrop.addEventListener('click', closeLightbox);
    }

    lightbox.addEventListener('click', function (event) {
      // Clique fora da figura (laterais e espaço vazio da tela) também fecha
      if (event.target === lightbox) closeLightbox();
    });

    if (stage) {
      stage.addEventListener('click', function (event) {
        // Se clicou diretamente na área vazia do stage (fora da imagem e fora de botões)
        if (event.target === stage || event.target.classList.contains('lightbox-body')) {
          closeLightbox();
        }
      });
    }

    // Teclado: ESC fecha, setas navegam, Tab fica contido no modal
    document.addEventListener('keydown', function (event) {
      if (!isOpen) return;

      switch (event.key) {
        case 'Escape':
          event.preventDefault();
          closeLightbox();
          break;
        case 'ArrowRight':
          event.preventDefault();
          nextSlide();
          break;
        case 'ArrowLeft':
          event.preventDefault();
          prevSlide();
          break;
        case 'Tab':
          var focusables = Array.prototype.slice.call(
            lightbox.querySelectorAll('button:not([disabled])')
          ).filter(function (el) { return el.offsetParent !== null; });
          if (!focusables.length) return;
          var first = focusables[0];
          var last = focusables[focusables.length - 1];
          if (event.shiftKey && document.activeElement === first) {
            event.preventDefault();
            last.focus();
          } else if (!event.shiftKey && document.activeElement === last) {
            event.preventDefault();
            first.focus();
          }
          break;
        default:
          break;
      }
    });

    // Suporte a gesto swipe no mobile
    lightbox.addEventListener('touchstart', function (event) {
      if (!event.touches || event.touches.length !== 1) return;
      touchStartX = event.touches[0].clientX;
      touchStartY = event.touches[0].clientY;
    }, { passive: true });

    lightbox.addEventListener('touchend', function (event) {
      if (!touchStartX || !event.changedTouches || !event.changedTouches.length) return;
      var dx = event.changedTouches[0].clientX - touchStartX;
      var dy = event.changedTouches[0].clientY - touchStartY;

      if (Math.abs(dx) > 55 && Math.abs(dx) > Math.abs(dy) * 1.5) {
        if (dx < 0) nextSlide();
        else prevSlide();
      }

      touchStartX = 0;
      touchStartY = 0;
    }, { passive: true });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initGallery);
  } else {
    initGallery();
  }
})();
