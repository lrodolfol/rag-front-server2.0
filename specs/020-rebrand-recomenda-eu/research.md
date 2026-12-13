# Research: Nova marca "recomenda eu!" (feature 020)

Nenhum item do Technical Context ficou como NEEDS CLARIFICATION: as decisões de negócio (título da
landing, texto do rodapé, nome do bot, pontuação dos textos de apoio) foram fechadas na sessão de
clarificação da spec. Esta pesquisa cobre as decisões técnicas.

Inventário feito com `grep -rniE "acha ?local|achalocal" src`: 22 ocorrências em código de produção
(títulos de rota, `*-content.ts`, 3 templates, `index.html`, rótulo do WhatsApp, chave de sessão) e
~20 em specs.

## R-01 — Fonte única da marca

- **Decision**: criar `src/app/core/branding/brand.ts` com `BRAND_NAME = 'recomenda eu!'` e
  `OWNER_COMPANY = { name: 'TI NOS NEGÓCIOS', websiteUrl: 'https://tinosnegocios.com.br' }`.
  Os textos que citam a marca são montados com template literal (`` `Login — ${BRAND_NAME}` ``).
- **Rationale**: o nome aparece em `core/layout`, `core/contact` e 8 features; espalhar o literal
  repetiria a situação atual (rebrand = caçar strings). Segue o padrão já usado em
  `core/contact/whatsapp-contact.ts` ("fonte única: para trocá-lo, edite só esta constante").
- **Alternatives considered**: (a) só trocar os literais — mais simples hoje, mas mantém ~20 cópias
  da grafia com "!" que precisa ser exata; (b) função `buildPageTitle(page)` — abstração extra para
  um template literal de uma linha (YAGNI, Princípio VII); (c) i18n do Angular — fora de escopo,
  site só em português.

## R-02 — Títulos de aba

- **Decision**: `src/index.html` → `<title>recomenda eu!</title>` (literal; HTML estático não importa
  TS). Rota `home` → `` `${BRAND_NAME} — diretório local com IA` ``. Rotas `chatbot`, `register`,
  `login`, `dashboard` (hoje literais em `app.routes.ts`) e as constantes `*_PAGE_TITLE` dos
  `*-content.ts` → `` `<Página> — ${BRAND_NAME}` ``, mantendo o nome da página atual (FR-003).
- **Rationale**: padrão "<Página> — marca" já existe; nome da página antes da marca atende o edge
  case de abas estreitas.
- **Testes**: `app.routes.spec.ts` afirma os **literais** novos (ex.: `'Login — recomenda eu!'`), não
  a constante — assim um erro de grafia em `BRAND_NAME` é pego.

## R-03 — Rodapé com crédito à TI NOS NEGÓCIOS

- **Decision**: `SiteFooter` passa a renderizar
  `© {{ currentYear }} {{ brandName }} — um projeto da <a …>TI NOS NEGÓCIOS</a>` dentro do `<p>`
  existente. O link: `href="https://tinosnegocios.com.br"`, `target="_blank"`,
  `rel="noopener noreferrer"`, `aria-label="TI NOS NEGÓCIOS (abre em nova aba)"`. Estilo no SCSS do
  componente: `color: var(--app-color-primary)`, `font-weight: 600`, sublinhado no hover/focus.
  Contrato em [contracts/site-footer-ui.md](./contracts/site-footer-ui.md).
- **Rationale**: FR-006/FR-006a. `noopener noreferrer` impede `window.opener` (sem acesso à aba de
  origem). O `aria-label` começa pelo texto visível (WCAG 2.5.3, "label in name"). Âncora nativa é
  o equivalente correto — o Material não tem componente de link em texto corrido; o
  `WhatsAppLink` usa o mesmo padrão.
- **Alternatives considered**: texto visível "(abre em nova aba)" — polui o rodapé; ícone de link
  externo — exige SVG novo sem pedido da spec; `mat-button` — visual de botão no meio da frase.

## R-04 — Rodapé em 360 px

- **Decision**: nenhum `white-space: nowrap` no `<p>` do rodapé; o texto (~52 caracteres a
  0,875 rem) quebra naturalmente e o `padding: 24px 16px` existente mantém margem. O link pode
  quebrar em duas linhas sem problema.
- **Rationale**: SC-005; o estilo atual já é fluido.

## R-05 — Rótulo acessível do WhatsApp

- **Decision**: `` `Abrir conversa no WhatsApp do ${BRAND_NAME} ${WHATSAPP_CONTACT.displayNumber}` `` →
  "Abrir conversa no WhatsApp do recomenda eu! (35) 9174-3986".
- **Rationale**: a spec define que o "!" substitui a pontuação quando o nome fecha a frase; "eu!:"
  seria o equivalente de "eu!." para os dois-pontos. O leitor de tela faz a pausa no "!".
- **Alternatives considered**: manter os dois-pontos ("recomenda eu!: (35)…") — pontuação dupla;
  reescrever a frase ("…pelo WhatsApp, número …") — muda o texto além do necessário.

## R-06 — Cabeçalho em 320 px com nome mais longo

- **Decision**: a marca no `SiteHeader` passa a `{{ brandName }}` (13 caracteres contra 9). No modo
  compacto (< 600 px), a landing mostra marca + "login" + botão de menu. Estimativa a 1,25 rem
  negrito: ~330 px, no limite de 320 px. **Validar no quickstart (passo 4)**; se houver rolagem
  horizontal em 320 px, aplicar só no modo compacto
  `.container--compact .brand { font-size: 1.125rem; }` no SCSS do header.
- **Rationale**: preserva a garantia da feature 019 sem mexer no layout de desktop.
- **Alternatives considered**: esconder o texto da marca no celular (só ícone) — perde a marca
  justamente onde o visitante chega pelo domínio novo; quebrar a marca em duas linhas — visual ruim.

## R-07 — Assistente do chatbot e simulação

- **Decision**: `chatbot-content.ts` → `ASSISTANT_NAME = 'RecomendaEuBot'`, e `WELCOME_TITLE`,
  `TYPING_INDICATOR_LABEL`, `CONVERSATION_LABEL` derivados de `ASSISTANT_NAME`. A simulação da
  landing (`chat-simulation.html`) passa a `{{ brandName }} · chatbot`, com `brandName` exposto pela
  classe do componente.
- **Rationale**: FR-007 (nome consistente nos três pontos) com uma só origem; o nome do bot é
  "RecomendaEuBot" (clarificação), não derivado de `BRAND_NAME` porque a grafia é outra.

## R-08 — O que NÃO muda

- `AUTH_SESSION_STORAGE_KEY = 'achalocal.auth-session'` e a menção dele no `README.md`: trocar
  deslogaria todo mundo (FR-009, SC-004).
- Favicon, ícone `storefront`, paleta, e-mail de contato, número de WhatsApp.
- Domínio/DNS/TLS/`SITE_ADDRESS`, e-mails da rag-auth e respostas da rag-api: outros repositórios
  (Assumptions da spec). O `CLAUDE.md` do stack (pasta pai) ainda chama o produto de "Acha Local":
  atualização fica como follow-up fora deste repositório.
- Identificadores internos e descrições de teste não visíveis podem ser atualizados por limpeza
  (comentário em `whatsapp-link.ts`, descrição em `whatsapp-contact.spec.ts`), para que o grep de
  verificação só encontre a chave de sessão.
