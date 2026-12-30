/**
 * navigation.js — Cabeçalho fixo, menu mobile, scroll-spy e navegação por âncoras
 */
(function () {
  'use strict';

  function initNavigation() {
    var header = document.querySelector('[data-header]');
    var nav = document.querySelector('[data-nav]');
    var toggle = document.querySelector('[data-menu-toggle]');
    var overlay = document.querySelector('[data-nav-overlay]');
    var navLinks = Array.prototype.slice.call(document.querySelectorAll('.nav-link'));

    if (!header || !nav || !toggle) return;

    var isMenuOpen = false;
    var lastScrollY = window.scrollY;
    var scrollTicking = false;
    var desktopBreakpoint = window.matchMedia('(min-width: 1024px)');
    var reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

    /* ---------------------------------------------------------------
       Abertura e fechamento do menu mobile
       --------------------------------------------------------------- */
    function openMenu() {
      if (isMenuOpen) return;
      isMenuOpen = true;
      nav.classList.add('is-open');
      header.classList.add('is-menu-open');
      if (overlay) overlay.classList.add('is-visible');
      document.body.classList.add('no-scroll');

      toggle.setAttribute('aria-expanded', 'true');
      toggle.setAttribute('aria-label', 'Fechar menu');

      // Move o foco para o primeiro link do menu para facilitar navegação por teclado
      var firstLink = nav.querySelector('.nav-link');
      if (firstLink) {
        window.setTimeout(function () {
          if (isMenuOpen) firstLink.focus({ preventScroll: true });
        }, 120);
      }
    }

    function closeMenu(returnFocus) {
      if (!isMenuOpen) return;
      isMenuOpen = false;
      nav.classList.remove('is-open');
      header.classList.remove('is-menu-open');
      if (overlay) overlay.classList.remove('is-visible');
      document.body.classList.remove('no-scroll');

      toggle.setAttribute('aria-expanded', 'false');
      toggle.setAttribute('aria-label', 'Abrir menu');

      if (returnFocus) toggle.focus({ preventScroll: true });
    }

    toggle.addEventListener('click', function () {
      if (isMenuOpen) {
        closeMenu(true);
      } else {
        openMenu();
      }
    });

    if (overlay) {
      overlay.addEventListener('click', function () {
        closeMenu(true);
      });
    }

    // Fecha ao clicar em qualquer link de âncora dentro do menu
    nav.addEventListener('click', function (event) {
      var link = event.target.closest('a');
      if (link) closeMenu(false);
    });

    // Fecha com ESC e contém o foco dentro do menu quando aberto
    document.addEventListener('keydown', function (event) {
      if (!isMenuOpen) return;

      if (event.key === 'Escape') {
        closeMenu(true);
        return;
      }

      if (event.key === 'Tab') {
        var focusables = Array.prototype.slice.call(
          nav.querySelectorAll('a[href], button:not([disabled])')
        );
        focusables.push(toggle);
        focusables = focusables.filter(function (el) { return el.offsetParent !== null || el === toggle; });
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
      }
    });

    // Garante reset quando a janela cruza o breakpoint desktop
    function handleBreakpointChange(event) {
      if (event.matches) closeMenu(false);
    }
    if (typeof desktopBreakpoint.addEventListener === 'function') {
      desktopBreakpoint.addEventListener('change', handleBreakpointChange);
    } else if (typeof desktopBreakpoint.addListener === 'function') {
      desktopBreakpoint.addListener(handleBreakpointChange);
    }

    /* ---------------------------------------------------------------
       Comportamento do header durante a rolagem
       - Fundo sólido com blur após passar do topo
       - Oculta discretamente ao descer e reaparece ao subir (somente desktop)
       --------------------------------------------------------------- */
    function onScroll() {
      var currentY = window.scrollY || window.pageYOffset;
      var heroHeight = window.innerHeight * 0.7;

      header.classList.toggle('is-scrolled', currentY > 32);

      if (!isMenuOpen) {
        var goingDown = currentY > lastScrollY && currentY > heroHeight;
        header.classList.toggle('is-hidden', goingDown && desktopBreakpoint.matches);
      }

      lastScrollY = currentY;
      scrollTicking = false;
    }

    window.addEventListener('scroll', function () {
      if (!scrollTicking) {
        window.requestAnimationFrame(onScroll);
        scrollTicking = true;
      }
    }, { passive: true });

    onScroll();

    /* ---------------------------------------------------------------
       Scroll-spy: destaca o link da seção visível no momento
       --------------------------------------------------------------- */
    var sections = navLinks
      .map(function (link) {
        var id = link.getAttribute('href');
        return id && id.charAt(0) === '#' ? document.querySelector(id) : null;
      })
      .filter(Boolean);

    function setActiveLink(id) {
      navLinks.forEach(function (link) {
        var isActive = link.getAttribute('href') === '#' + id;
        link.classList.toggle('is-active', isActive);
        if (isActive) {
          link.setAttribute('aria-current', 'location');
        } else {
          link.removeAttribute('aria-current');
        }
      });
    }

    if ('IntersectionObserver' in window && sections.length) {
      var visibleSections = {};

      var spyObserver = new IntersectionObserver(function (entries) {
        entries.forEach(function (entry) {
          visibleSections[entry.target.id] = entry.isIntersecting ? entry.intersectionRatio : 0;
        });

        // No topo exato da página, marca Início
        if (window.scrollY < 120) {
          setActiveLink('inicio');
          return;
        }

        var bestId = null;
        var bestRatio = 0;
        Object.keys(visibleSections).forEach(function (id) {
          if (visibleSections[id] > bestRatio) {
            bestRatio = visibleSections[id];
            bestId = id;
          }
        });

        if (bestId) setActiveLink(bestId);
      }, {
        rootMargin: '-25% 0px -45% 0px',
        threshold: [0, 0.15, 0.35, 0.6]
      });

      sections.forEach(function (section) {
        spyObserver.observe(section);
      });
    }

    /* ---------------------------------------------------------------
       Rolagem suave de âncoras levando em conta a altura do header fixo
       (fallback/complemento para scroll-padding-top do CSS)
       --------------------------------------------------------------- */
    document.addEventListener('click', function (event) {
      var anchor = event.target.closest('a[href^="#"]');
      if (!anchor) return;

      var href = anchor.getAttribute('href');
      if (!href || href === '#') return;

      var target = document.querySelector(href);
      if (!target) return;

      event.preventDefault();

      if (isMenuOpen) closeMenu(false);

      var headerHeight = header.offsetHeight || 80;
      var targetTop = target.getBoundingClientRect().top + window.scrollY - headerHeight;

      window.scrollTo({
        top: href === '#inicio' ? 0 : Math.max(0, targetTop),
        behavior: reducedMotion.matches ? 'auto' : 'smooth'
      });

      // Atualiza a URL sem pular (mantém o histórico limpo)
      if (window.history && window.history.replaceState) {
        window.history.replaceState(null, '', href);
      }
    });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initNavigation);
  } else {
    initNavigation();
  }
})();
