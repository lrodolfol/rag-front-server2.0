# Implementation Plan: Recuperação de Senha do Cliente

**Branch**: `feat/password-recuver` (feature dir `013-password-recovery`) | **Date**: 2026-11-29 | **Spec**: [spec.md](./spec.md)

**Input**: Feature specification from `/specs/013-password-recovery/spec.md` + dados da API em
`.mine/recuperacao-de-senha/plan.md`

## Summary

Três entregas sobre as telas de autenticação existentes:

1. Link "Esqueci minha senha" ao lado do botão "entrar" do login.
2. Tela pública `/forgot-password`: envia
   `POST {API_BASE_URL}/client/new-pass-recuvery-request` e troca o formulário pela confirmação.
3. Tela `/reset-password`, aberta pelo link do e-mail
   `/{clientIdentificationHash}/pass-recuvery/{keyHash}`: envia
   `PUT {API_BASE_URL}/client/{hash}/pass-recuvery/{key}`, encerra a sessão da aba e leva ao login.

Pontos técnicos principais: (a) um guard captura os dados do link em memória e redireciona para
`/reset-password`, tirando-os do endereço e do histórico com mecanismos do próprio router; (b) as
duas chamadas ficam sob `API_BASE_URL` e precisam da marca `PUBLIC_REQUEST`, senão o
`authTokenInterceptor` as descarta para quem não tem sessão. Nenhuma dependência, cor ou ícone novo.

## Technical Context

**Language/Version**: TypeScript ~6.0 (`strict: true`)

**Primary Dependencies**: Angular 22.2 (router, Reactive Forms, `HttpClient`/`HttpContextToken`),
Angular Material (`MatFormField`, `MatInput`, `MatButton`, `MatIconButton`, `MatIcon`,
`MatProgressSpinner`), RxJS 7 (`timeout`, `timer`). **Nenhuma dependência nova.**

**Storage**: nenhum. Dados do link só em memória; a sessão existente é apenas apagada (FR-012,
FR-016).

**Testing**: Vitest + jsdom via `ng test`; `HttpTestingController`; `RouterTestingHarness`; fake
timers para 3 s e 15 s

**Target Platform**: navegadores evergreen; desktop, tablet e smartphone

**Project Type**: Web SPA Angular (projeto único)

**Performance Goals**: metas de uso de SC-001/SC-002; páginas lazy-loaded

**Constraints**: timeout de 15 s; sem `Authorization` nas duas chamadas; senhas e dados do link
fora de storage, logs e mensagens; uma requisição por vez

**Scale/Scope**: 2 páginas, 2 formulários, 2 stores; 2 métodos em `AuthApiService`; 1 guard;
4 rotas; 1 link no login; 2 extrações para `core/` (dados de link e regras de senha)

## Constitution Check

*GATE: Must pass before Phase 0 research. Re-check after Phase 1 design.*

| Princípio | Status | Como o plano atende |
|-----------|--------|---------------------|
| I. Angular moderno / TS estrito | PASS | Standalone, `OnPush`, Signals, `takeUntilDestroyed`, guard funcional; sem `any`. |
| II. Responsabilidade única / por feature | PASS | `features/password-recovery/` separa `request/` e `reset/`; página, formulário, store, mapper e models em arquivos próprios. |
| III. HTTP tipado | PASS | Chamadas só em `AuthApiService`, com DTOs de envio e `ApiResponseDto<null>`; mappers para o modelo de tela. |
| IV. Segurança (NÃO NEGOCIÁVEL) | PASS (com nota) | Rotas públicas por definição; `/forgot-password` com `guestGuard`. Dados do link saem do endereço antes de a página abrir e ficam só em memória; nada em storage ou log. **Nota**: o segredo chega e é enviado no caminho da URL por decisão do back-end. |
| V. UX e identidade visual | PASS | Textos pt-BR centralizados; Reactive Forms; carregamento, sucesso e erros tratados; Material + tokens existentes; layout igual ao de login/cadastro. |
| VI. Testes | PASS | Specs de mappers, validadores, stores, serviço, guard, formulários, páginas e rotas. |
| VII. Dependências mínimas | PASS | Zero dependências; extrações só onde o compartilhamento passa a ser real (R-07, R-08). |
| SDD | PASS | Spec clarificada; endereço do pedido confirmado pelo cliente em 2026-11-29 (R-02). |

**Re-check pós-design (Phase 1)**: PASS. O design não altera o interceptor (a marca
`PUBLIC_REQUEST` já existe) nem introduz violação.

## Project Structure

### Documentation (this feature)

```text
specs/013-password-recovery/
├── plan.md
├── research.md
├── data-model.md
├── quickstart.md
├── contracts/
│   ├── password-recovery-api.md
│   └── password-recovery-ui.md
└── tasks.md             # /speckit-tasks
```

### Source Code (repository root)

```text
src/
├── styles/_auth-form.scss                     # NOVO: estilos dos 2 formulários novos
└── app/
    ├── app.routes.ts | app.routes.spec.ts     # + 4 rotas
    ├── core/
    │   ├── auth/auth-api.service.ts|spec.ts   # + requestPasswordRecovery, resetPassword
    │   ├── forms/password-rules.ts            # NOVO: limites e textos (saem de register-content)
    │   ├── forms/password-strength.validator.ts|spec.ts   # MOVIDO de features/register/validators
    │   ├── routing/app-paths.ts               # + 4 caminhos
    │   ├── routing/secret-link.ts             # NOVO: interface SecretLink (era ConfirmationLink)
    │   └── routing/secret-link.mapper.ts|spec.ts          # MOVIDO de email-confirmation
    └── features/
        ├── login/login-form/                  # + link "Esqueci minha senha"
        ├── register/                          # só imports das regras de senha
        ├── email-confirmation/                # só imports do SecretLink
        └── password-recovery/                 # NOVO
            ├── password-recovery-content.ts   # textos, títulos, timeouts
            ├── request/
            │   ├── password-recovery-page.ts|html|scss|spec.ts
            │   ├── password-recovery-form/password-recovery-form.ts|html|scss|spec.ts
            │   ├── models/                    # request DTO, status, failure, result
            │   ├── services/password-recovery-result.mapper.ts|spec.ts
            │   ├── services/password-recovery-field-message.ts|spec.ts
            │   └── state/password-recovery.store.ts|spec.ts
            └── reset/
                ├── password-reset-page.ts|html|scss|spec.ts
                ├── password-reset-form/password-reset-form.ts|html|scss|spec.ts
                ├── guards/password-reset-link.guard.ts|spec.ts
                ├── models/                    # request DTO, status, failure, result
                ├── services/password-reset-link.holder.ts|spec.ts
                ├── services/password-reset-result.mapper.ts|spec.ts
                ├── services/password-reset-field-message.ts|spec.ts
                ├── state/password-reset.store.ts|spec.ts
                └── validators/passwords-match.validator.ts|spec.ts
```

**Structure Decision**: SPA única organizada por feature. Uma feature `password-recovery` com as
duas etapas em subpastas. HTTP em `core/auth/AuthApiService`; stores providos pela página, como em
login, cadastro e confirmação de e-mail.

## Implementation Notes

1. **Extrações primeiro** (sem mudar comportamento): `SecretLink` e regras de senha para `core/`;
   a suíte existente deve continuar verde antes das telas novas.
2. **Serviço**: os dois métodos usam `PUBLIC_REQUEST` e `encodeURIComponent`
   ([contrato](./contracts/password-recovery-api.md)).
3. **Link**: guard + holder (R-03); a página consome o holder uma única vez.
4. **Stores**: guarda contra envio duplo, `timeout(15_000)`, erro convertido por mapper. No sucesso
   da troca: `AuthSessionService.clear()`, depois `timer(3_000)` → `/login` com `replaceUrl`.
5. **Formulários**: nunca limpam os campos em falha (FR-015); erros do serviço são aplicados depois
   do `enable()`, como em `RegisterForm`.

## Complexity Tracking

| Exceção | Por que é necessária | Mitigação |
|---|---|---|
| Segredo no caminho da URL (Princípio IV) | Formato do link e do `PUT` definidos pelo back-end | Removido do endereço antes de a página abrir (R-03); não exibido, logado nem armazenado |
| Duplicação (Princípio VII, SHOULD): layout das páginas, estilos de formulário, limite de e-mail e mensagens de campo | Evita alterar telas já entregues e importar entre features | Estilos dos formulários novos num único parcial; unificar com as telas antigas fica para outra feature |
