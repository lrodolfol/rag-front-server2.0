# Data Model: Nova marca "recomenda eu!" (feature 020)

Sem entidades persistidas, sem API e sem mudança de armazenamento. O "modelo" desta feature são
constantes de apresentação.

## Brand (constante, `src/app/core/branding/brand.ts`)

| Campo | Tipo | Valor | Regra |
|---|---|---|---|
| `BRAND_NAME` | `string` (const) | `'recomenda eu!'` | Grafia exata: minúsculas, um espaço, `!` final (FR-001). Fonte única do nome do produto. |

## OwnerCompany (constante, `src/app/core/branding/brand.ts`)

```text
interface OwnerCompany {
  readonly name: string;        // 'TI NOS NEGÓCIOS' — maiúsculas, acento em "NEGÓCIOS"
  readonly websiteUrl: string;  // 'https://tinosnegocios.com.br' — https, sem barra final
}
export const OWNER_COMPANY: OwnerCompany
```

Usada só pelo rodapé da landing (FR-006/FR-006a).

## Constantes derivadas (já existentes, valores novos)

| Constante | Arquivo | Valor novo |
|---|---|---|
| `ASSISTANT_NAME` | `features/chatbot/chatbot-content.ts` | `'RecomendaEuBot'` |
| `WELCOME_TITLE` | idem | `` `👋 Olá! Eu sou o ${ASSISTANT_NAME}` `` |
| `TYPING_INDICATOR_LABEL` | idem | `` `${ASSISTANT_NAME} está digitando` `` |
| `CONVERSATION_LABEL` | idem | `` `Conversa com o ${ASSISTANT_NAME}` `` |
| `*_PAGE_TITLE` (6) | `features/*/*-content.ts` | `` `<Página> — ${BRAND_NAME}` `` |
| `LOGIN_SUBHEADING` | `features/login/login-content.ts` | `` `Gerencie seus negócios no ${BRAND_NAME}` `` |
| `REGISTER_SUBTITLE_TEXT` | `features/register/register-content.ts` | `` `Cadastre e gerencie seus negócios no ${BRAND_NAME}` `` |

Textos exatos resultantes: [contracts/brand-copy.md](./contracts/brand-copy.md).

## Invariantes

- Nenhum texto termina em `!.` (o `!` do nome substitui o ponto final).
- `AUTH_SESSION_STORAGE_KEY` permanece `'achalocal.auth-session'` (FR-009).
