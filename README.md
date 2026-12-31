# David Fotografia — Portfólio Profissional

Landing page completa em **HTML5 semântico, CSS3 puro e JavaScript Vanilla**, sem frameworks nem bibliotecas externas.

## 1. Como visualizar

Basta abrir `index.html` no navegador ou servir a pasta localmente:

```bash
cd portfolio-fotografo
python -m http.server 8000
```

Depois acesse `http://localhost:8000`.

## 2. Personalização rápida (`js/config.js`)

Todos os dados de contato ficam centralizados em **`js/config.js`**. Altere apenas esse arquivo para atualizar o site inteiro:

| Chave | O que controla |
|---|---|
| `name` | Nome do fotógrafo (Hero, Sobre e assinaturas). Atualmente: `'David'`. |
| `brandName` | Marca exibida no cabeçalho/rodapé e nos direitos autorais. Atualmente: `'David Fotografia'`. |
| `brandInitials` | Iniciais do quadrado da logo. Atualmente: `'DF'`. |
| `whatsappNumber` | Número com DDI + DDD, só dígitos. Atual: `'5588996414677'`. |
| `whatsappDisplay` | Formato exibido na tela. Atual: `'(88) 99641-4677'`. |
| `whatsappMessage` | Mensagem inicial automática do botão de WhatsApp. |
| `email` | E-mail de contato. **Enquanto vazio (`''`), os links de e-mail ficam ocultos automaticamente.** Na aba "E-mail" do orçamento, se estiver preenchido (sem `formEndpoint`), abre o aplicativo de e-mail do visitante; se vazio, oferece o envio pelo WhatsApp com os dados preenchidos. |
| `instagramUser` / `instagramUrl` | Perfil do Instagram. Atual: `@david.fotografo.nr`. |
| `location` | Região de atendimento exibida no contato. |
| `formEndpoint` | URL do serviço de envio da aba **E-mail** (veja abaixo). A aba **WhatsApp** não precisa de endpoint. |

## 3. Formulário de orçamento (WhatsApp e E-mail, sem simulação de envio)

O card **"Solicitar orçamento"** possui um seletor de canal com duas abas acessíveis (navegáveis por teclado com setas, Home e End): **WhatsApp** (padrão) e **E-mail**. Os dados digitados são preservados ao alternar entre elas, e os botões "Solicitar orçamento" de cada serviço preenchem o serviço nos dois formulários.

- **Aba WhatsApp (padrão):** valida Nome, Tipo de serviço e Mensagem (E-mail e Telefone são opcionais, mas validados se preenchidos). Ao enviar, abre diretamente a conversa no WhatsApp `(88) 99641-4677` com toda a mensagem já escrita. O site informa que basta confirmar o envio dentro do WhatsApp e mostra um botão **"Abrir conversa no WhatsApp"** caso o navegador bloqueie a nova janela — **nunca diz que a mensagem já foi enviada**.
- **Aba E-mail — com `formEndpoint` configurado:** envia os dados de verdade via `fetch` (`POST` JSON, compatível com [Formspree](https://formspree.io/)) e **só mostra sucesso se o servidor responder com sucesso**. Se a rede ou o servidor falhar, mostra erro e oferece WhatsApp (e app de e-mail, se `email` estiver preenchido) como alternativa.
- **Aba E-mail — sem `formEndpoint`:** nunca simula envio. Se `email` estiver preenchido em `js/config.js`, abre o aplicativo de e-mail do visitante (`mailto:`) com assunto e mensagem prontos, orientando a confirmar o envio por lá. Se `email` também estiver vazio (padrão atual), informa que o envio por e-mail não está conectado e oferece um botão que envia **todos os dados digitados** direto para o seu WhatsApp.

**Para ativar envio por e-mail com Formspree:**
1. Crie uma conta gratuita em <https://formspree.io> e adicione um novo formulário.
2. Copie o endpoint fornecido (formato `https://formspree.io/f/xxxxxxxx`).
3. Cole em `formEndpoint` no arquivo `js/config.js` (preencher `email` também é recomendado, para exibir seu e-mail na página e habilitar o botão alternativo de `mailto:` em caso de falha).

## 4. Como trocar as fotografias pelas suas

**O portfólio já usa fotos reais de David** (salvas localmente em `assets/images/portfolio/` em WebP, com `srcset` e `sizes` — 480w, 800w e 1200w na grade, e versão ampliada no lightbox respeitando a proporção original de cada foto). Além dos registros iniciais, foram adicionadas fotos do ensaio natalino (`Dhl0ePFo_L2` e `Dhl0tgYhLdH`). A foto de perfil da seção **Sobre** também já é real, salva localmente em `assets/images/profile/`. As demais seções (Hero e CTA final) ainda usam imagens demonstrativas (Unsplash). Para trocar ou acrescentar fotos:

1. Converta suas fotos para **WebP** (ex.: Squoosh, Photoshop ou `cwebp`), exportando versões de largura ~480px, ~800px, ~1200px (miniaturas) e ~1600px (lightbox).
2. Salve em `assets/images/portfolio/` (por exemplo: `assets/images/portfolio/casamento-01-800w.webp`).
3. No `index.html`, localize o card dentro de `<div class="portfolio-grid">` e atualize **todos** estes atributos juntos:
   - `src` e `srcset` da tag `<img>` (miniaturas);
   - `data-full` (caminho da foto grande do lightbox) no `<button class="portfolio-card">`;
   - `alt` (na `<img>`) e `data-alt` (no `<button>`) com uma descrição fiel da foto;
   - `data-caption` (legenda exibida no lightbox) e `data-category` (categoria do filtro);
   - `width` e `height` com as dimensões reais da miniatura (evita salto de layout / CLS).
4. Categorias de filtro disponíveis (`data-category`): `retratos`, `casamentos`, `eventos`, `ensaios`, `moda`, `paisagens` (o botão `todos` mostra tudo). Atualmente as 17 fotos do portfólio usam `ensaios` (mãe e filha e ensaios natalinos), `casamentos`, `retratos` (estúdio masculino e retrato natalino) e `eventos` (ordenação e quadrilha). **A barra de filtros está oculta no momento** (`hidden` na `<div class="portfolio-filters" ... hidden>`, pois será usada no futuro quando houver mais fotos). Para reativá-la, basta remover o atributo `hidden` dessa div — toda a lógica em `js/gallery.js` já está pronta.
5. A foto do fotógrafo na seção **Sobre** está em `.about-portrait img`. O fundo do CTA está em `.cta-media img`. O Hero está em `.hero-media` (lembre também de atualizar o `<link rel="preload">` no `<head>` se trocar a foto do Hero).

## 5. Conteúdo para revisar antes de publicar

- **Biografia e números** na seção `#sobre` ("3+ anos contando histórias" — já ajustado —, "120+ projetos" etc.) — revise os demais números e textos para a sua trajetória real.
- **Depoimentos** na seção `#depoimentos` são exemplos e já possuem aviso visível de *"Depoimentos demonstrativos para ilustração do layout"*. Substitua por avaliações reais e remova o aviso quando desejar.
- **SEO / Domínio:** quando tiver um domínio próprio, adicione as tags `<link rel="canonical">` e `<meta property="og:url">` no `<head>` com a URL final, e atualize `"url"` no JSON-LD do rodapé. Crie também um `sitemap.xml` com o domínio definitivo e referencie-o em `robots.txt`.

## 6. Estrutura de arquivos

```text
portfolio-fotografo/
├── index.html               # Marcação completa (10 seções + Lightbox)
├── robots.txt               # Permissão de indexação para buscadores
├── README.md                # Este guia
├── assets/
│   ├── icons/favicon.svg    # Favicon vetorial (monograma DF)
│   ├── images/              # Pasta para suas fotos locais (.webp)
│   └── fonts/               # (Fontes carregadas via Google Fonts)
├── css/
│   ├── style.css            # Tokens de design (:root), reset, componentes e layouts
│   ├── animations.css       # Keyframes, reveals e respeito a prefers-reduced-motion
│   └── responsive.css       # Media queries (480, 640, 768, 1024, 1440px) e menu mobile
└── js/
    ├── config.js            # Dados editáveis centralizados (window.SITE_CONFIG)
    ├── main.js              # Aplica SITE_CONFIG ao DOM, ano automático, pré-seleção de serviço
    ├── navigation.js        # Header fixo/blur, menu mobile acessível, scroll-spy, âncoras
    ├── animations.js        # Fade-in na rolagem via IntersectionObserver
    ├── gallery.js           # Filtros do portfólio + Lightbox (teclado, ESC, swipe, foco)
    ├── testimonials.js      # Carrossel de depoimentos (setas, dots, autoplay pausável)
    └── form.js              # Abas WhatsApp/E-mail + validação acessível e envio transparente
```
