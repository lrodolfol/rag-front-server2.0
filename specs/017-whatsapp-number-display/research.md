# Research: Exibir o número de WhatsApp que recebe as perguntas

Feature: [spec.md](./spec.md) · Plano: [plan.md](./plan.md)

Não havia `NEEDS CLARIFICATION` no Technical Context; as decisões abaixo registram escolhas de design.

## R-01 — Número e formato

- **Decision**: número informado pelo usuário no `/speckit-plan`: `+55 35 91743986`. Guardado como
  código do país `55` + número nacional `3591743986` (DDD `35` + `91743986`, 10 dígitos). Exibição:
  `(35) 9174-3986`. Link: `https://wa.me/553591743986`.
- **Rationale**: o valor é usado exatamente como informado. A exibição reaproveita `formatPhone`
  (`core/forms/phone-mask.ts`), que já formata 10 dígitos como `(XX) XXXX-XXXX` e 11 como
  `(XX) XXXXX-XXXX`; se o número for corrigido para 11 dígitos, a máscara se ajusta sozinha.
- **Ponto de atenção**: celulares brasileiros têm 9 dígitos após o DDD (`9 9174-3986`). O WhatsApp
  ainda aceita IDs antigos de 8 dígitos em vários DDDs, então o link tende a funcionar, mas o número
  **deve ser confirmado** abrindo o link antes do deploy (ver [quickstart.md](./quickstart.md) §3).
- **Alternatives considered**: acrescentar o 9 por conta própria (rejeitado: decisão de negócio, a
  constitution proíbe decidir sozinho); `api.whatsapp.com/send?phone=` (rejeitado: `wa.me` é a forma
  curta oficial e equivalente).

## R-02 — Onde fica a fonte única do número (FR-004)

- **Decision**: novo arquivo `src/app/core/contact/whatsapp-contact.ts`, com as partes do número e
  os valores derivados (número exibido e link), calculados por uma função pura testada.
- **Rationale**: o número é usado por **duas** features (`landing` e `chatbot`). Pela arquitetura por
  feature, o que é compartilhado vai para `core/` (como `core/forms/phone-mask.ts`). O
  compartilhamento é real, então atende ao Princípio VII.
- **Alternatives considered**: deixar em `landing-content.ts`, ao lado de `CONTACT_EMAIL` (rejeitado:
  o chatbot importaria conteúdo da landing, acoplando features); variável de ambiente/config de
  runtime (rejeitado: a spec diz que é fixo no código; o nginx só injeta upstreams).

## R-03 — Componente de link compartilhado

- **Decision**: componente standalone `app-whatsapp-link` em `src/app/core/contact/whatsapp-link/`,
  que renderiza o `<a>` (número formatado, `href` wa.me, `target="_blank"`,
  `rel="noopener noreferrer"`, `aria-label` "Abrir conversa no WhatsApp do Acha Local: (35) 9174-3986",
  ícone `chat` decorativo). Os textos ao redor ficam em cada feature.
- **Rationale**: garante que os dois locais tenham o mesmo comportamento e a mesma acessibilidade
  (FR-003, FR-006), sem duplicar o markup. É pequeno, só apresentação, OnPush, sem inputs.
- **Alternatives considered**: duplicar o `<a>` nos dois templates (rejeitado: duas cópias de
  `rel`/`aria-label` divergindo com o tempo); `mat-button` com cara de botão (rejeitado: o número deve
  aparecer como texto legível e copiável; usar link estilizado com a cor primária).

## R-04 — Ícone

- **Decision**: reaproveitar o ícone `chat` já registrado (`core/icons/app-icon-name.ts`), como
  decorativo (`aria-hidden`).
- **Rationale**: não há logo do WhatsApp nos Material Symbols. Adicionar o logo da marca seria um
  asset novo, de marca de terceiro, sem necessidade (VII). O texto "WhatsApp" já identifica o canal.
- **Alternatives considered**: SVG do logo do WhatsApp em `public/icons` (rejeitado por ora; pode
  virar feature própria se o negócio quiser).

## R-05 — Posição na seção "Como funciona" (US1)

- **Decision**: novo bloco no fim do `.container` de `HowItWorksSection`, depois de
  `.natural-language`: título `h3` "Prefere o WhatsApp?", texto "Mande sua pergunta para o nosso
  número e receba as indicações direto no seu celular." e o `app-whatsapp-link`. Cards e bloco atuais
  ficam iguais.
- **Rationale**: a spec pede complemento sem reordenar (Assumptions). No fim da seção, o bloco vem
  logo após o "testar agora", e o visitante vê as duas formas de perguntar.
- **Alternatives considered**: quarto card de passo (rejeitado: muda a narrativa 1-2-3 e o grid de 3
  colunas); subcomponente próprio (rejeitado: são 3 elementos estáticos, cabe no template da seção).

## R-06 — Posição no chat ao atingir o limite (US2)

- **Decision**: novo componente `app-chat-whatsapp-invite` em
  `features/chatbot/chat-window/chat-whatsapp-invite/`, renderizado no `.footer` do `ChatWindow`
  com `@if (store.isBlocked())`, antes do `app-chat-composer`. Texto: "Continue suas perguntas pelo
  WhatsApp:" + `app-whatsapp-link`. Visual de aviso, igual à `.blocked-hint` (tokens
  `--app-color-warning-*`).
- **Rationale**: o estado `blocked` só é atingido com falha `rate-limited` (`ChatSessionStore.fail`),
  e erros genéricos, de servidor e "sem resultados" voltam a `idle` (FR-002, FR-005). Ele vale também
  quando o servidor manda texto próprio no 429, porque a decisão é pelo tipo da falha e não pelo texto
  (edge case). O rodapé fica sempre visível, sem depender da rolagem da lista. Como o bloqueio dura até
  recarregar a página, o convite aparece uma vez por bloqueio, sem duplicar.
- **Alternatives considered**: link dentro do balão de aviso (rejeitado: o balão renderiza texto puro;
  aceitar HTML ou um tipo de mensagem novo traria risco de XSS ou mudanças no modelo de mensagens);
  incluir o número no `BLOCKED_HINT_TEXT` (rejeitado: texto puro, não clicável).

## R-07 — Testes

- **Decision**: Vitest + jsdom, no padrão existente:
  - `whatsapp-contact.spec.ts`: número exibido e link derivados corretamente (10 e 11 dígitos).
  - `whatsapp-link.spec.ts`: `href`, `target`, `rel`, `aria-label` e texto visível.
  - `how-it-works-section.spec.ts`: bloco do WhatsApp presente, com o link, depois dos passos.
  - `chat-whatsapp-invite.spec.ts`: texto e link.
  - `chat-window.spec.ts`: convite aparece só no estado `blocked`, e não aparece em `idle`, `waiting`
    ou depois de erro genérico.
- **Rationale**: Princípio VI. A regra de negócio (derivação do número) e os comportamentos principais
  dos componentes ficam cobertos.
