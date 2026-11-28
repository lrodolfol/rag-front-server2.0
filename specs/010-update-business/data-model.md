# Data Model: Edição do negócio do cliente

Todos os tipos são `readonly` e sem `any`. Referências: [research.md](./research.md),
[contracts/business-update-api.md](./contracts/business-update-api.md).

## 1. `BusinessFormField` e `FIELD_ORDER` (MOVIDO de `BusinessRegistrationField`)

`'name' | 'description' | 'details' | 'address' | 'email' | 'telephone'`, nessa ordem (ordem dos
`MatInput` na tela; define o foco no primeiro inválido — FR-008).

## 2. `BusinessFormValue` (NOVO)

`Readonly<Record<BusinessFormField, string>>` — valor cru da tela (com espaços e máscara). Substitui
o tipo local `BusinessRegistrationFormValue` do mapper atual. Usado para o pré-preenchimento e
para a comparação.

## 3. `BusinessFormInput` (MOVIDO de `BusinessRegistrationInput`)

Valor normalizado por `toBusinessFormInput(value: BusinessFormValue)`:

| Campo | Tipo | Regra |
|-------|------|-------|
| `name` | `string` | `trim` |
| `description` | `string \| null` | `trim`; vazio → `null` |
| `details` | `string` | `trim` |
| `address` | `string` | `trim` |
| `email` | `string \| null` | `trim`; vazio → `null` |
| `telephone` | `string \| null` | só dígitos; sem dígitos → `null` |

## 4. Validações do formulário (inalteradas da feature 007)

`createBusinessForm(formBuilder)` monta o mesmo `FormGroup` não anulável de hoje:

| Campo | Validadores | Mensagem (prioridade) |
|-------|-------------|-----------------------|
| `name` | `required`, `notBlank`, `trimmedMinLength(2)`, `maxLength(100)` | "Campo obrigatório." / "Informe pelo menos N caracteres." / "Use no máximo N caracteres." |
| `description` | `maxLength(150)` | "Use no máximo 150 caracteres." |
| `details` | `required`, `notBlank`, `trimmedMinLength(20)`, `maxLength(1000)` | idem `name` |
| `address` | `required`, `notBlank`, `trimmedMinLength(5)`, `maxLength(200)` | idem `name` |
| `email` | `trimmedEmail`, `maxLength(150)` | "Informe um e-mail válido." |
| `telephone` | `brazilianPhone` (0, 10 ou 11 dígitos) | "Informe um telefone válido com DDD." |

Mensagens exibidas em `mat-error` só após `touched` ou tentativa de envio (inclusive quando o valor
carregado já viola a regra — US2-5).

## 5. `BusinessEditLoadResult` (NOVO)

Produzido por `toBusinessEditLoadResult(response)` / `errorToBusinessEditLoadResult(error)`:

```text
{ kind: 'found'; value: BusinessFormValue } | { kind: 'not-found' } | { kind: 'invalid' }
```

Mapeamento de `data.business` → `BusinessFormValue`:

| Campo do formulário | Origem (GET) | Ausente / `null` / não string |
|---------------------|--------------|-------------------------------|
| `name` | `name` (precisa ter texto legível, senão `invalid`) | — |
| `description` | `description` | `''` |
| `details` | `details` | `''` |
| `address` | `address` | `''` |
| `email` | `email` | `''` |
| `telephone` | `formatPhone(extractDigits(telephone))` | `''` |

Valores de texto são mantidos como recebidos (sem `trim`).

## 6. Regra de alteração

`hasBusinessChanges(current, initial) = some field f: toBusinessFormInput(current)[f] !==
toBusinessFormInput(initial)[f]`.

| Situação | Alteração? |
|----------|------------|
| Nada mexido | não |
| Só espaços adicionados nas pontas | não |
| Campo alterado e depois devolvido ao original | não |
| Telefone redigitado com os mesmos dígitos | não |
| Opcional com valor apagado | sim (`valor` → `null`) |
| Qualquer caractere interno diferente | sim |

## 7. `BusinessRequestDto` (MOVIDO de `RegisterBusinessRequestDto`, `core/business/`)

Corpo de `POST` e `PUT {API_BASE_URL}/{clientId}/business`, via `toBusinessRequestDto(input)`:

| Chave | Origem |
|-------|--------|
| `name` | `input.name` |
| `descricao` | `input.description` |
| `email` | `input.email` |
| `address` | `input.address` |
| `telephone` | `input.telephone` |
| `detalhes` | `input.details` |

## 8. `BusinessEditFailure` (NOVO)

| `kind` | Origem (research R-03) | Texto | Efeito |
|--------|------------------------|-------|--------|
| `generic` | rede, 5xx, outros status, timeout, 2xx com `success: false` | "Não foi possível atualizar seu negócio agora. Tente novamente em instantes." | fica na tela, alterações preservadas |
| `invalid-data` | 400, 422 | "Verifique os dados informados e tente novamente." | fica na tela, nenhum campo destacado |
| `not-found` | 404 | "Seu negócio não foi encontrado." | snackbar `warning` + `/dashboard` |

## 9. `BusinessEditStatus` e transições (`BusinessEditStore`)

Estado exposto: `status`, `initialValue: BusinessFormValue | null`, `failureMessage: string | null`,
`isSubmitting` (computed), `showForm` (computed: `ready | submitting | submit-failed`).

```text
            load()                     found
 [início] ─────────► loading ─────────────────────► ready ◄──────────────┐
                       │  ▲                          │ submit(input)     │
             invalid / │  │ retry → load()           ▼                   │
             timeout   ▼  │                      submitting ─ invalid-data / generic ─► submit-failed
                    load-failed                      │                         │ submit(input)
                                                     │                         └──► submitting
  loading ── not-found ──► navega /dashboard (sem snackbar)
  submitting ── sucesso ──► navega /dashboard + "Negócio atualizado com sucesso."
  submitting ── not-found ─► navega /dashboard + "Seu negócio não foi encontrado."
  qualquer ── 401 / sem sessão ──► /login (AuthRedirectService; trava liberada por finalize)
```

Regras: `load()` só em `loading`/`load-failed`; `submit()` só em `ready`/`submit-failed` e sem
requisição em curso; `failureMessage` é limpa ao iniciar um envio; `initialValue` nunca muda após a
carga (base da comparação). A guarda "sem alterações → não envia" fica no formulário (§6).
