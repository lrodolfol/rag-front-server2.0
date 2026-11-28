# Contract: UI da edição de negócio

Página `BusinessEditPage` em `/dashboard/edit`. Layout, espaçamentos, cartões e barra fixa iguais
aos do cadastro (`specs/007-business-registration/contracts/business-registration-ui.md`). Cores só
por tokens existentes.

## 1. Textos

Comuns (em `features/business-form/business-form-content.ts`, movidos do cadastro): seções
"Informações básicas", "Endereço", "Contato"; rótulos, placeholders, dica da descrição completa,
limites, mensagens de validação, subtítulo, "Voltar", "Continuar editando", "Descartar".

Próprios da edição (`features/business-edit/business-edit-content.ts`):

| Chave | Texto |
|-------|-------|
| `BUSINESS_EDIT_PAGE_TITLE` (aba) | `Editar negócio — AchaLocal` |
| `PAGE_HEADING` (h1) | `Editar negócio` |
| `LOADING_TEXT` (leitor de tela) | `Carregando seus dados` |
| `LOAD_ERROR_TEXT` | `Não foi possível carregar seus dados agora. Tente novamente em instantes.` |
| `RETRY_LABEL` | `Tentar novamente` |
| `SUBMIT_LABEL` | `Salvar alterações` |
| `SUBMITTING_LABEL` (spinner) | `Salvando alterações` |
| `DISCARD_DIALOG_TITLE` | `Descartar as alterações?` |
| `UPDATE_SUCCESS_TEXT` | `Negócio atualizado com sucesso.` |
| `NOT_FOUND_TEXT` | `Seu negócio não foi encontrado.` |
| `GENERIC_FAILURE_TEXT` | `Não foi possível atualizar seu negócio agora. Tente novamente em instantes.` |
| `INVALID_DATA_FAILURE_TEXT` | `Verifique os dados informados e tente novamente.` |
| `SNACKBAR_CLOSE_LABEL` | `Fechar` |
| `BUSINESS_EDIT_TIMEOUT_MS` | `30_000` |

## 2. Estrutura

```text
<app-site-header>  Testar Chatbot | Meus negócios | [Sair]
<main>
  status = loading       → h1 + subtítulo + spinner (role="status", texto oculto "Carregando seus dados")
  status = load-failed   → h1 + subtítulo + bloco role="alert" (texto + "Tentar novamente")
  ready | submitting | submit-failed →
    <app-business-edit-form [initialValue] [submitting] [failureMessage] (submitted) (back)>
      [← Voltar]
      h1 "Editar negócio" + subtítulo (projetados)
      <app-business-form-fields [form]>   3 cartões, campos pré-preenchidos
      p.failure role="alert" (se houver falha de envio)
      barra fixa: [spinner se enviando] [Salvar alterações]
```

## 3. Comportamento do formulário

| Situação | Comportamento | Ref. |
|----------|---------------|------|
| Abertura | campos com `initialValue`; telefone mascarado; ausentes vazios; nenhum erro visível | FR-007, US1-2/3 |
| Sem alteração (§6 do data-model) | "Salvar alterações" `disabled`; `submit()` ignora | FR-010, SC-007 |
| Com alteração e inválido → Salvar | `markAllAsTouched()`, nada é emitido, foco no primeiro inválido (`FIELD_ORDER`) | FR-008, US2-1 |
| Com alteração e válido → Salvar | emite `submitted(BusinessFormInput)` | FR-013 |
| Enviando | formulário e "← Voltar" desabilitados; spinner com `aria-label`; um único envio | FR-014 |
| Falha | `failureMessage` em `role="alert"`; formulário reabilitado com as alterações | FR-016 |
| "← Voltar" sem alteração | emite `back` → `/dashboard` | US3-1/3 |
| "← Voltar" com alteração | abre `DiscardChangesDialog` ("Descartar as alterações?"); `true` → `back`; `false`/Esc → fica | FR-012, US3-2 |
| Máscara do telefone | igual ao cadastro (digitação até 11 dígitos; colagem maior mantida e inválida) | edge cases |

## 4. Feedback após sair da tela

| Evento | Navegação | Snackbar (`FeedbackSnackbarService`, 5 s, "Fechar") |
|--------|-----------|------------------------------------------------------|
| Sucesso | `/dashboard`, `replaceUrl` | `success` "Negócio atualizado com sucesso." (`polite`) |
| PUT 404 | `/dashboard`, `replaceUrl` | `warning` "Seu negócio não foi encontrado." (`assertive`) |
| GET sem negócio | `/dashboard`, `replaceUrl` | nenhum |
| 401 / sem sessão | `/login` (`AuthRedirectService`) | — |

## 5. Acessibilidade e responsividade

- Todos os campos com `mat-label`; erros em `mat-error` (associados pelo Material); obrigatórios
  com `required`.
- Estados anunciados: carregando (`role="status"`), erro de carga e de envio (`role="alert"`),
  envio (spinner com `aria-label`), sucesso/aviso (snackbar com `politeness`).
- Diálogo de descarte: foco inicial em "Continuar editando", Esc fecha mantendo as alterações,
  título ligado por `ariaLabelledBy`.
- 320–1920 px sem rolagem horizontal; contato em 1 coluna < 600 px e 2 colunas ≥ 600 px; textos
  longos quebram (`overflow-wrap: anywhere` na página).
- Nenhuma saída no console.
