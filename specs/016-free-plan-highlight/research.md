# Research: Destaque "Grátis" na seção de planos

Não havia itens "NEEDS CLARIFICATION" no Technical Context. As decisões abaixo resolvem as escolhas de design.

## R1. Como riscar o texto

- **Decision**: usar o elemento `<s>` (texto que deixou de valer) em volta de "Planos mensais" e do preço.
- **Rationale**: `<s>` tem o significado certo ("não é mais preciso/relevante") e já aplica `text-decoration:
  line-through` por padrão. Não precisa de CSS para o risco.
- **Alternatives considered**: `<del>` (significa edição de documento, não oferta encerrada); só
  `text-decoration` no CSS (perde o significado no HTML).

## R2. Acessibilidade do tachado (FR-006)

- **Decision**: junto ao texto riscado, incluir um `<span class="visually-hidden">` com o contexto em texto:
  " (cancelados)" no título e "preço anterior: " antes do preço. O quadro "Grátis" é texto visível normal.
- **Rationale**: NVDA, JAWS e VoiceOver, na configuração padrão, não anunciam `<s>`. Um texto oculto
  visualmente é a forma mais compatível de transmitir o estado "cancelado".
- **Alternatives considered**: `aria-label` no `h2` (substitui o texto e é ignorado em alguns leitores para
  elementos sem papel interativo); CSS `::before` com `content` (suporte de leitura inconsistente).
- **Nota**: a classe `.visually-hidden` é declarada no SCSS de cada componente, seguindo o padrão já usado
  em `dashboard-page`, `chat-typing-indicator` etc. Não é criada uma classe global (Constituição V/VII).

## R3. Onde fica o quadro "Grátis"

- **Decision**: `mat-card` inline no template da `PricingSection`, depois de `<app-plan-card>`. O texto vem de
  `FREE_OFFER_LABEL` em `landing-content.ts`.
- **Rationale**: é um cartão com uma única palavra e sem lógica. Um componente novo seria abstração sem
  necessidade (Constituição VII). Manter o texto em `landing-content.ts` segue o padrão dos outros textos da landing.
- **Alternatives considered**: componente `FreeOfferCard` (mais arquivos sem ganho); estender o modelo `Plan`
  com um plano "Grátis" (o quadro não tem preço/benefícios, então o modelo não se encaixa).

## R4. Preço riscado no `PlanCard`

- **Decision**: riscar o preço sempre, sem input novo.
- **Rationale**: `PlanCard` só é usado na `PricingSection`. Um input `struck`/`discontinued` só existiria para
  um caso hipotético (YAGNI).
- **Alternatives considered**: `input<boolean>()` para controlar o tachado; novo campo no modelo `Plan`.

## R5. Sem animação (FR-004)

- **Decision**: não adicionar `@keyframes`, `transition` nem animações do Angular. O `mat-card` com aparência
  `outlined` não anima.
- **Rationale**: decisão do usuário na clarificação.

## R6. Remoção da seção "Por que é melhor que o Google?"

- **Decision**: apagar a pasta `why-better-section/` inteira e as referências em `landing-page.*`.
- **Rationale**: o conteúdo não será reaproveitado (Assumptions da spec), e o componente não é usado em outro
  lugar. O cabeçalho não tem link/âncora para a seção (confirmado: nenhum `why-better` fora da pasta e de
  `landing-page.*`).
