/**
 * config.js — DADOS EDITÁVEIS DO FOTÓGRAFO (fonte única de verdade)
 * =====================================================================
 * Altere apenas os valores abaixo para personalizar o site. Os links de
 * WhatsApp, e-mail e Instagram no cabeçalho, hero, contato, CTA, botão
 * flutuante e rodapé são atualizados automaticamente.
 * =====================================================================
 */
window.SITE_CONFIG = {
  // Nome do fotógrafo (aparece no Hero, seção Sobre e assinaturas)
  name: 'David',
  // Nome da marca (aparece na marca do cabeçalho/rodapé e direitos autorais)
  brandName: 'David Fotografia',
  // Iniciais exibidas no quadrado da logo (se vazio, gera automaticamente pelo brandName)
  brandInitials: 'DF',

  tagline: 'Fotografia autoral para histórias reais.',
  location: 'Ceará • Atendimento na região e viagens',

  // Número com DDI + DDD, apenas dígitos (ex.: 55 88 996414677)
  whatsappNumber: '5588996414677',
  whatsappDisplay: '(88) 99641-4677',
  whatsappMessage: 'Olá, David! Vi seu portfólio e gostaria de conversar sobre um projeto.',

  /**
   * E-mail de contato (ex.: 'seuemail@gmail.com').
   * Enquanto estiver vazio (''), os links de e-mail ficam ocultos e a aba "E-mail"
   * do formulário oferece envio direto pelo WhatsApp com os dados já preenchidos.
   * Se preenchido (sem formEndpoint), abre o aplicativo de e-mail do visitante.
   */
  email: '',

  instagramUser: 'david.fotografo.nr',
  instagramUrl: 'https://www.instagram.com/david.fotografo.nr/',

  /**
   * Endpoint de envio da aba "E-mail" (ex.: Formspree -> 'https://formspree.io/f/SEU_ID').
   * - Preenchido: a aba E-mail envia os dados via fetch para esse endereço.
   * - Vazio (''): o site NÃO simula envio. A aba E-mail abre o app de e-mail (se `email`
   *   estiver preenchido) ou oferece o WhatsApp com a mensagem pronta.
   * A aba WhatsApp (padrão do site) não depende de endpoint: abre direto no WhatsApp.
   */
  formEndpoint: ''
};
