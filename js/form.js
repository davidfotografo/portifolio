/**
 * form.js — Seletor de canal (WhatsApp / E-mail), validação acessível e envio honesto
 *
 * Canais:
 * 1. WhatsApp (padrão): abre a conversa no número configurado já com a mensagem pronta.
 *    NUNCA diz que a mensagem foi "enviada" — informa que basta confirmar o envio no WhatsApp
 *    e exibe um botão direto caso o navegador bloqueie a nova janela.
 * 2. E-mail:
 *    - Com `formEndpoint` configurado (ex.: Formspree), envia de verdade via fetch e só exibe
 *      sucesso quando o servidor responde OK.
 *    - Sem endpoint, mas com `email` configurado: abre o app de e-mail (mailto:) preenchido
 *      e orienta o visitante a confirmar o envio no aplicativo.
 *    - Sem endpoint e sem e-mail: NÃO simula envio; oferece o WhatsApp com todos os dados
 *      já preenchidos (e o botão de app de e-mail permanece oculto).
 */
(function () {
  'use strict';

  var EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

  function prefersReducedMotion() {
    return Boolean(
      window.matchMedia &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches
    );
  }

  function scrollToEl(el) {
    if (!el || typeof el.scrollIntoView !== 'function') return;
    try {
      el.scrollIntoView({
        behavior: prefersReducedMotion() ? 'auto' : 'smooth',
        block: 'nearest'
      });
    } catch (err) {
      el.scrollIntoView(false);
    }
  }

  function getConfig() {
    return window.SITE_CONFIG || {};
  }

  function hasConfiguredEmail() {
    var email = (getConfig().email || '').trim();
    return email.length > 0 && email.indexOf('@') !== -1;
  }

  function getFormEndpoint() {
    var ep = getConfig().formEndpoint;
    return ep && ep.trim() !== '' ? ep.trim() : '';
  }

  function buildWhatsAppUrl(text) {
    var config = getConfig();
    var number = (config.whatsappNumber || '').replace(/\D/g, '');
    return 'https://wa.me/' + number + '?text=' + encodeURIComponent(text);
  }

  function buildMailtoUrl(subject, body) {
    var email = (getConfig().email || '').trim();
    return (
      'mailto:' +
      encodeURIComponent(email) +
      '?subject=' +
      encodeURIComponent(subject) +
      '&body=' +
      encodeURIComponent(body)
    );
  }

  function buildMessageText(data, greeting) {
    var lines = [greeting, ''];
    lines.push('Nome: ' + data.nome);
    if (data.email) lines.push('E-mail: ' + data.email);
    if (data.telefone) lines.push('Telefone: ' + data.telefone);
    lines.push('Serviço: ' + data.servico);
    lines.push('', 'Mensagem:', data.mensagem);
    return lines.join('\n');
  }

  /* --------------------------------------------------------------------------
     Seletor de canal com semântica acessível de abas (WhatsApp é o padrão)
     -------------------------------------------------------------------------- */
  function initChannelTabs() {
    var tablist = document.querySelector('[data-channel-tabs]');
    if (!tablist) return;

    var tabs = Array.prototype.slice.call(tablist.querySelectorAll('[role="tab"]'));
    var box = document.getElementById('orcamento-box');

    function activateTab(tab, moveFocus) {
      if (!tab) return;
      var targetId = tab.getAttribute('aria-controls');

      tabs.forEach(function (item) {
        var isSelected = item === tab;
        item.classList.toggle('is-active', isSelected);
        item.setAttribute('aria-selected', isSelected ? 'true' : 'false');
        item.setAttribute('tabindex', isSelected ? '0' : '-1');

        var panelId = item.getAttribute('aria-controls');
        var panel = panelId ? document.getElementById(panelId) : null;
        if (panel) panel.hidden = !isSelected;
      });

      if (box && targetId) {
        box.setAttribute(
          'data-active-channel',
          targetId === 'panel-email' ? 'email' : 'whatsapp'
        );
      }

      if (moveFocus) tab.focus();
    }

    // Garante estado inicial consistente: WhatsApp ativo
    var defaultTab =
      tabs.filter(function (t) { return t.getAttribute('data-tab') === 'whatsapp'; })[0] ||
      tabs[0];
    activateTab(defaultTab, false);

    tabs.forEach(function (tab, index) {
      tab.addEventListener('click', function () {
        activateTab(tab, false);
      });

      tab.addEventListener('keydown', function (event) {
        var nextIndex = null;
        switch (event.key) {
          case 'ArrowRight':
          case 'ArrowDown':
            nextIndex = (index + 1) % tabs.length;
            break;
          case 'ArrowLeft':
          case 'ArrowUp':
            nextIndex = (index - 1 + tabs.length) % tabs.length;
            break;
          case 'Home':
            nextIndex = 0;
            break;
          case 'End':
            nextIndex = tabs.length - 1;
            break;
          default:
            return;
        }
        event.preventDefault();
        activateTab(tabs[nextIndex], true);
      });
    });
  }

  /* --------------------------------------------------------------------------
     Fábrica de validação acessível por formulário
     -------------------------------------------------------------------------- */
  function createFormController(config) {
    var form = document.getElementById(config.formId);
    if (!form) return null;

    var fields = {
      nome: form.querySelector('[name="nome"]'),
      email: form.querySelector('[name="email"]'),
      telefone: form.querySelector('[name="telefone"]'),
      servico: form.querySelector('[name="servico"]'),
      mensagem: form.querySelector('[name="mensagem"]')
    };

    var validators = {
      nome: function (value) {
        var trimmed = value.trim();
        if (!trimmed) return 'Por favor, informe seu nome.';
        if (trimmed.length < 2) return 'O nome deve ter pelo menos 2 caracteres.';
        return '';
      },
      email: function (value) {
        var trimmed = value.trim();
        if (!trimmed) {
          return config.emailRequired ? 'Por favor, informe seu e-mail.' : '';
        }
        if (!EMAIL_REGEX.test(trimmed)) return 'Informe um e-mail válido (ex.: nome@dominio.com).';
        return '';
      },
      telefone: function (value) {
        var trimmed = value.trim();
        if (!trimmed) return '';
        var digits = trimmed.replace(/\D/g, '');
        if (digits.length < 10 || digits.length > 13) return 'Informe um telefone válido com DDD.';
        return '';
      },
      servico: function (value) {
        return value ? '' : 'Selecione o tipo de serviço desejado.';
      },
      mensagem: function (value) {
        var trimmed = value.trim();
        if (!trimmed) return 'Escreva uma breve mensagem sobre o seu projeto.';
        if (trimmed.length < 10) return 'Conte um pouco mais (mínimo de 10 caracteres).';
        return '';
      }
    };

    function getErrorElement(name) {
      var field = fields[name];
      var describedBy = field ? field.getAttribute('aria-describedby') : '';
      if (describedBy) {
        var byDescribedBy = document.getElementById(describedBy.trim().split(/\s+/)[0]);
        if (byDescribedBy) return byDescribedBy;
      }
      return null;
    }

    function validateField(name) {
      var field = fields[name];
      if (!field || !validators[name]) return true;

      var message = validators[name](field.value);
      var errorEl = getErrorElement(name);

      field.classList.toggle('is-invalid', Boolean(message));
      field.setAttribute('aria-invalid', message ? 'true' : 'false');
      if (errorEl) errorEl.textContent = message;

      return !message;
    }

    function clearErrors() {
      Object.keys(fields).forEach(function (name) {
        var field = fields[name];
        var errorEl = getErrorElement(name);
        if (field) {
          field.classList.remove('is-invalid');
          field.setAttribute('aria-invalid', 'false');
        }
        if (errorEl) errorEl.textContent = '';
      });
    }

    function validateAll() {
      var firstInvalid = null;
      Object.keys(fields).forEach(function (name) {
        var ok = validateField(name);
        if (!ok && !firstInvalid) firstInvalid = fields[name];
      });
      if (firstInvalid) firstInvalid.focus();
      return !firstInvalid;
    }

    Object.keys(fields).forEach(function (name) {
      var field = fields[name];
      if (!field) return;
      field.addEventListener('blur', function () {
        validateField(name);
      });
      field.addEventListener('input', function () {
        if (field.classList.contains('is-invalid')) validateField(name);
      });
      field.addEventListener('change', function () {
        if (field.classList.contains('is-invalid')) validateField(name);
      });
    });

    function getData() {
      return {
        nome: fields.nome ? fields.nome.value.trim() : '',
        email: fields.email ? fields.email.value.trim() : '',
        telefone: fields.telefone ? fields.telefone.value.trim() : '',
        servico: fields.servico ? fields.servico.value : '',
        mensagem: fields.mensagem ? fields.mensagem.value.trim() : ''
      };
    }

    function showFeedback(type, message) {
      var feedback = document.getElementById(config.feedbackId);
      if (!feedback) return;
      feedback.hidden = false;
      feedback.className = 'form-feedback is-' + type;
      feedback.textContent = message;
    }

    function hideFeedback() {
      var feedback = document.getElementById(config.feedbackId);
      if (feedback) feedback.hidden = true;
    }

    function showFallback(show) {
      var box = document.getElementById(config.fallbackId);
      if (box) box.hidden = !show;
      return box;
    }

    function setSubmitting(isSubmitting) {
      var btn = document.getElementById(config.submitId);
      if (!btn) return;
      btn.disabled = isSubmitting;
      btn.classList.toggle('is-loading', isSubmitting);
      var label = btn.querySelector('.btn-label');
      if (label) {
        label.textContent = isSubmitting
          ? 'Enviando...'
          : btn.getAttribute('data-default-label') || label.textContent;
      }
    }

    var submitBtn = document.getElementById(config.submitId);
    if (submitBtn) {
      var defaultLabelEl = submitBtn.querySelector('.btn-label');
      if (defaultLabelEl) {
        submitBtn.setAttribute('data-default-label', defaultLabelEl.textContent);
      }
    }

    return {
      form: form,
      clearErrors: clearErrors,
      validateAll: validateAll,
      getData: getData,
      showFeedback: showFeedback,
      hideFeedback: hideFeedback,
      showFallback: showFallback,
      setSubmitting: setSubmitting
    };
  }

  /* --------------------------------------------------------------------------
     1) Formulário WhatsApp (canal padrão)
     -------------------------------------------------------------------------- */
  function initWhatsAppForm() {
    var ctrl = createFormController({
      formId: 'whatsapp-form',
      feedbackId: 'wa-feedback',
      fallbackId: 'wa-fallback',
      submitId: 'wa-submit',
      emailRequired: false
    });
    if (!ctrl) return;

    var openLink = document.getElementById('wa-open-link');

    ctrl.form.addEventListener('submit', function (event) {
      event.preventDefault();
      ctrl.hideFeedback();
      ctrl.showFallback(false);

      if (!ctrl.validateAll()) {
        ctrl.showFeedback('error', 'Verifique os campos destacados antes de continuar.');
        return;
      }

      var data = ctrl.getData();
      var config = getConfig();
      var ownerFirstName = (config.name || '').trim() || 'David';
      var message = buildMessageText(data, 'Olá, ' + ownerFirstName + '! Vim pelo site e gostaria de solicitar um orçamento.');
      var waUrl = buildWhatsAppUrl(message);

      if (openLink) openLink.href = waUrl;

      // Abre a conversa numa nova aba — o envio só acontece quando o visitante confirmar no WhatsApp.
      try {
        window.open(waUrl, '_blank', 'noopener');
      } catch (err) {
        // Ignora bloqueio de pop-up: o link direto abaixo permanece disponível.
      }

      ctrl.showFeedback(
        'info',
        'Sua conversa foi preparada no WhatsApp! Para concluir, basta confirmar o envio na janela do WhatsApp que foi aberta. Se ela não abriu automaticamente, toque no botão abaixo.'
      );
      var fallbackBox = ctrl.showFallback(true);
      scrollToEl(fallbackBox);
    });
  }

  /* --------------------------------------------------------------------------
     2) Formulário E-mail
     -------------------------------------------------------------------------- */
  function initEmailForm() {
    var ctrl = createFormController({
      formId: 'email-form',
      feedbackId: 'em-feedback',
      fallbackId: 'em-fallback',
      submitId: 'em-submit',
      emailRequired: true
    });
    if (!ctrl) return;

    var fallbackTitle = document.getElementById('em-fallback-title');
    var fallbackText = document.getElementById('em-fallback-text');
    var fallbackWa = document.getElementById('em-fallback-wa');
    var fallbackMail = document.getElementById('em-fallback-mail');
    var channelNote = document.getElementById('em-channel-note');

    function updateChannelNote() {
      if (!channelNote) return;
      if (getFormEndpoint()) {
        channelNote.textContent =
          'Envio direto pelo site: sua mensagem chega ao e-mail do fotógrafo e a resposta vai para o e-mail informado acima.';
      } else if (hasConfiguredEmail()) {
        channelNote.textContent =
          'Seu aplicativo de e-mail será aberto com a mensagem pronta. Você só precisa confirmar o envio por lá.';
      } else {
        channelNote.textContent =
          'O envio automático por e-mail ainda não está conectado. Se preferir, você também pode enviar os mesmos dados pelo WhatsApp.';
      }
    }

    updateChannelNote();

    function updateFallbackLinks(data) {
      var ownerFirstName = (getConfig().name || '').trim() || 'David';
      var greeting = 'Olá, ' + ownerFirstName + '! Vim pelo site e gostaria de solicitar um orçamento.';
      var message = buildMessageText(data, greeting);

      if (fallbackWa) {
        fallbackWa.href = buildWhatsAppUrl(message);
        fallbackWa.hidden = false;
      }

      if (fallbackMail) {
        if (hasConfiguredEmail()) {
          fallbackMail.hidden = false;
          fallbackMail.href = buildMailtoUrl(
            'Orçamento pelo site — ' + data.servico + ' (' + data.nome + ')',
            message
          );
        } else {
          fallbackMail.hidden = true;
          fallbackMail.setAttribute('href', '#');
        }
      }
    }

    ctrl.form.addEventListener('submit', function (event) {
      event.preventDefault();
      ctrl.hideFeedback();
      ctrl.showFallback(false);
      updateChannelNote();

      if (!ctrl.validateAll()) {
        ctrl.showFeedback('error', 'Verifique os campos destacados antes de continuar.');
        return;
      }

      var data = ctrl.getData();
      updateFallbackLinks(data);

      var endpoint = getFormEndpoint();

      // Caso A: Endpoint real configurado — envia de verdade via fetch.
      if (endpoint) {
        ctrl.setSubmitting(true);

        fetch(endpoint, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Accept': 'application/json'
          },
          body: JSON.stringify({
            nome: data.nome,
            email: data.email,
            telefone: data.telefone || 'Não informado',
            servico: data.servico,
            mensagem: data.mensagem,
            canal: 'formulario-email',
            _replyto: data.email,
            _subject: 'Orçamento pelo site — ' + data.servico
          })
        })
          .then(function (response) {
            if (!response.ok) {
              throw new Error('Falha no envio (status ' + response.status + ')');
            }
            ctrl.form.reset();
            ctrl.clearErrors();
            ctrl.showFeedback(
              'success',
              'Mensagem enviada com sucesso! Obrigado pelo contato — responderei em breve no seu e-mail.'
            );
          })
          .catch(function () {
            if (fallbackTitle) fallbackTitle.textContent = 'Não foi possível concluir o envio automático';
            if (fallbackText) {
              fallbackText.textContent = hasConfiguredEmail()
                ? 'Tente novamente ou envie sua mensagem pronta por outro canal:'
                : 'Sua mensagem já está pronta para enviar direto pelo WhatsApp:';
            }
            ctrl.showFallback(true);
            ctrl.showFeedback(
              'error',
              'Não conseguimos enviar sua mensagem por e-mail agora (falha de conexão ou do servidor). Sua mensagem não foi enviada. Você pode tentar de novo ou usar uma das opções abaixo.'
            );
          })
          .finally(function () {
            ctrl.setSubmitting(false);
          });
        return;
      }

      // Caso B: Sem endpoint, mas com e-mail do fotógrafo configurado — usa mailto: com transparência.
      if (hasConfiguredEmail()) {
        var mailLink = fallbackMail ? fallbackMail.href : '';
        if (fallbackTitle) fallbackTitle.textContent = 'Confirme o envio no seu aplicativo de e-mail';
        if (fallbackText) {
          fallbackText.textContent =
            'Caso a janela do seu aplicativo de e-mail não tenha aberto, clique em "Abrir app de e-mail". Se preferir mais agilidade, envie pelo WhatsApp:';
        }
        var fbBox = ctrl.showFallback(true);
        ctrl.showFeedback(
          'info',
          'Seu aplicativo de e-mail foi acionado com a mensagem pronta — nada foi enviado ainda. Confirme o envio por lá para que a mensagem chegue ao fotógrafo.'
        );
        scrollToEl(fbBox);

        if (mailLink) {
          try {
            window.location.href = mailLink;
          } catch (err) {
            // Se o navegador bloquear, os botões do fallback continuam disponíveis.
          }
        }
        return;
      }

      // Caso C: Sem endpoint e sem e-mail configurado — nunca simula sucesso.
      if (fallbackTitle) fallbackTitle.textContent = 'Envie seus dados pelo WhatsApp agora';
      if (fallbackText) {
        fallbackText.textContent =
          'Como o envio automático por e-mail ainda não está conectado, preparamos sua mensagem com todos os dados preenchidos no botão abaixo (basta tocar em enviar no WhatsApp):';
      }
      var fallbackBox = ctrl.showFallback(true);
      ctrl.showFeedback(
        'info',
        'O envio automático de e-mail ainda não está configurado no site, então sua mensagem não foi enviada por e-mail. Você já pode enviá-la agora pelo WhatsApp com todos os dados que preencheu.'
      );
      scrollToEl(fallbackBox);
    });
  }

  function init() {
    initChannelTabs();
    initWhatsAppForm();
    initEmailForm();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
