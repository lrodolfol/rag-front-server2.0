# Data Model: Destaque "Grátis" na seção de planos

Não há dados persistidos, APIs nem estado. Só conteúdo estático da landing page.

## Plan (existente, sem alteração)

`src/app/features/landing/models/plan.ts`

| Campo | Tipo | Uso nesta feature |
|---|---|---|
| `name` | `string` | "Essencial", continua visível |
| `monthlyPriceInCents` | `number` | 999, exibido **riscado** ("R$ 9,99/mês") |
| `benefits` | `readonly string[]` | continua visível |
| `cancellationNote` | `string` | "cancele quando quiser", continua visível (Assumptions da spec) |

## FREE_OFFER_LABEL (nova constante)

`src/app/features/landing/landing-content.ts`

| Nome | Tipo | Valor |
|---|---|---|
| `FREE_OFFER_LABEL` | `string` | `'Grátis'` |

Regras: texto em português; exibido uma única vez, dentro do quadro "Grátis" da `PricingSection`.

## Removido

- `WhyBetterSection`: componente sem dados (texto fixo no template). Não há modelo a remover.
