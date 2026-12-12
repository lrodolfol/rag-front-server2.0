# Data Model: Exibir o número de WhatsApp que recebe as perguntas

Não há persistência nem API. O único "dado" é uma constante de apresentação.

## WhatsAppContact (constante, `src/app/core/contact/whatsapp-contact.ts`)

| Campo | Tipo | Valor | Regra |
|---|---|---|---|
| `countryCode` | `string` | `'55'` | só dígitos |
| `nationalNumber` | `string` | `'3591743986'` | só dígitos; DDD (2) + número (8 ou 9) → 10 ou 11 dígitos |
| `displayNumber` | `string` (derivado) | `'(35) 9174-3986'` | `formatPhone(nationalNumber)` de `core/forms/phone-mask.ts` |
| `chatLink` | `string` (derivado) | `'https://wa.me/553591743986'` | `https://wa.me/` + `countryCode` + `nationalNumber`, sem `+`, espaços ou mensagem pré-preenchida |

- Os campos derivados são calculados uma vez, por função pura (`toWhatsAppContact(countryCode,
  nationalNumber)`), e exportados como objeto `readonly` (`WHATSAPP_CONTACT`).
- Fonte única (FR-004): trocar o número = editar `nationalNumber` (e `countryCode`, se for o caso).

## Estado usado (já existente, sem mudança)

- `ChatSessionStore.isBlocked()`: `true` só depois de uma falha `rate-limited` (HTTP 429). Controla a
  exibição do convite no chat. Transições: `idle → waiting → blocked` (429) ou `→ idle` (sucesso ou
  outros erros). `blocked` é terminal até recarregar a página.
