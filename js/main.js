/**
 * main.js — Ponto de entrada e configurações globais do site
 * - Aplica dados de window.SITE_CONFIG (definidos em js/config.js) ao conteúdo e links do site
 * - Preenche automaticamente o ano do rodapé
 * - Preenche o serviço selecionado quando o visitante clica em "Solicitar orçamento" de um card
 */
(function () {
  'use strict';

  function getInitials(text) {
    var words = (text || '').trim().split(/\s+/).filter(Boolean);
    if (!words.length) return '';
    if (words.length === 1) return words[0].slice(0, 2).toUpperCase();
    return (words[0].charAt(0) + words[1].charAt(0)).toUpperCase();
  }

  function initSiteConfig() {
    var config = window.SITE_CONFIG;
    if (!config) return;

    function setAttr(selector, attr, value) {
      var el = document.querySelector(selector);
      if (el && value) el.setAttribute(attr, value);
    }

    function setText(selector, value) {
      var el = document.querySelector(selector);
      if (el && value) el.textContent = value;
    }

    function setVisibility(selector, visible) {
      var els = document.querySelectorAll(selector);
      Array.prototype.forEach.call(els, function (el) {
        el.hidden = !visible;
      });
    }

    var photographerName = config.name || config.brandName || '';
    var brandName = config.brandName || config.name || '';
    var initials = config.brandInitials || getInitials(brandName);

    // Nome, marca e iniciais
    setText('#hero-kicker', photographerName);
    setText('#about-name', photographerName);
    setText('#manifesto-signature', photographerName);
    setText('#about-signature-name', photographerName);
    setText('#footer-brand-name', brandName);
    setText('#footer-tagline', config.tagline);

    if (initials) {
      Array.prototype.forEach.call(document.querySelectorAll('.brand-mark'), function (el) {
        el.textContent = initials;
      });
    }

    Array.prototype.forEach.call(document.querySelectorAll('.brand'), function (el) {
      if (brandName) el.setAttribute('aria-label', brandName + ' - Ir para o início');
    });

    // Links de WhatsApp (hero, contato, CTA, rodapé, botão flutuante)
    var digits = (config.whatsappNumber || '').replace(/\D/g, '');
    var defaultMessage = config.whatsappMessage || 'Olá! Vim pelo site e gostaria de solicitar um orçamento.';
    var whatsappUrl = digits
      ? 'https://wa.me/' + digits + '?text=' + encodeURIComponent(defaultMessage)
      : '';

    ['#hero-whatsapp', '#contact-whatsapp', '#footer-whatsapp', '#floating-whatsapp', '#cta-whatsapp'].forEach(function (selector) {
      setAttr(selector, 'href', whatsappUrl);
    });
    setText('#contact-whatsapp', config.whatsappDisplay);
    setVisibility('#contact-whatsapp-item', Boolean(digits));
    if (config.whatsappDisplay) {
      Array.prototype.forEach.call(document.querySelectorAll('[data-whatsapp-display]'), function (el) {
        el.textContent = config.whatsappDisplay;
      });
    }

    // E-mail (oculta completamente se não configurado — nenhum e-mail fictício é mostrado)
    var email = (config.email || '').trim();
    var hasEmail = email.length > 0 && email.indexOf('@') !== -1;
    setVisibility('#contact-email-item', hasEmail);
    setVisibility('#footer-email-item', hasEmail);
    if (hasEmail) {
      setAttr('#contact-email', 'href', 'mailto:' + email);
      setAttr('#footer-email', 'href', 'mailto:' + email);
      setText('#contact-email', email);
    }

    // Instagram
    var instagramUser = (config.instagramUser || '').replace(/^@/, '');
    var instagramUrl = config.instagramUrl || (instagramUser ? 'https://www.instagram.com/' + instagramUser + '/' : '');
    setAttr('#hero-instagram', 'href', instagramUrl);
    setAttr('#contact-instagram', 'href', instagramUrl);
    setText('#contact-instagram', instagramUser ? '@' + instagramUser : '');
    setAttr('#footer-instagram', 'href', instagramUrl);

    // Localização
    setText('#contact-location', config.location);
  }

  function initFooterYear() {
    var yearEl = document.getElementById('footer-year');
    if (yearEl) yearEl.textContent = String(new Date().getFullYear());
  }

  function initServicePreselect() {
    var serviceLinks = document.querySelectorAll('[data-service]');
    var wrap = document.querySelector('.contact-form-wrap');
    if (!wrap || !serviceLinks.length) return;

    Array.prototype.forEach.call(serviceLinks, function (link) {
      link.addEventListener('click', function () {
        var serviceValue = link.getAttribute('data-service');
        Array.prototype.forEach.call(wrap.querySelectorAll('select[name="servico"]'), function (select) {
          var hasOption = Array.prototype.some.call(select.options, function (opt) {
            return opt.value === serviceValue;
          });
          if (hasOption) {
            select.value = serviceValue;
            select.dispatchEvent(new Event('change', { bubbles: true }));
          }
        });
      });
    });
  }

  function init() {
    initSiteConfig();
    initFooterYear();
    initServicePreselect();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
