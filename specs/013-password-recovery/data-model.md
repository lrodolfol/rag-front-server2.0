# Data Model: Recuperação de Senha do Cliente

Nada é persistido. Todos os campos são `readonly`.

## DTOs

| Tipo | Campos |
|---|---|
| `PasswordRecoveryRequestDto` | `email: string` |
| `PasswordResetRequestDto` | `newPassword: string`, `newPasswordConfirmation: string` |

As respostas usam `ApiResponseDto<null>` (`core/api`).

## `SecretLink`

`clientIdentificationHash` e `keyHash`, ambos obrigatórios no padrão `^[A-Za-z0-9_-]+$`. Sigilosos.
Caminho: guard → `PasswordResetLinkHolder` (`take()` apaga) → campo privado do store.

## Validação

| Campo | Regras | Mensagem |
|---|---|---|
| `email` | obrigatório; e-mail após `trim`; máx. 254 | "Campo obrigatório" / "Informe um e-mail válido" |
| `newPassword` | obrigatório; mín. 8; letra; número; máx. 64 | textos do cadastro |
| `newPasswordConfirmation` | obrigatório; igual a `newPassword` | "As senhas não são iguais." |

O e-mail é enviado sem espaços nas pontas. As senhas são enviadas como digitadas.

## Pedido do link

`PasswordRecoveryStatus`: `idle | submitting | sent | failed`

`PasswordRecoveryFailure`: `{ message: string | null; emailError: string | null }`

```text
idle ──submit──> submitting ──aceito──> sent ──"enviar para outro e-mail"──> idle
                     │
                     └──falha──> failed ──submit──> submitting
```

## Redefinição

`PasswordResetStatus`: `idle | submitting | succeeded | failed | invalid-link`

`PasswordResetFailure`:

- `{ kind: 'link-rejected'; message: string }`
- `{ kind: 'invalid-fields'; message: string; fieldErrors: Partial<Record<'newPassword' | 'newPasswordConfirmation', string>> }`
- `{ kind: 'rate-limited' | 'unavailable'; message: string }`

```text
(sem link) ──> invalid-link
idle ──submit──> submitting ──aceito──> succeeded ──3 s ou botão──> /login
                     ├──link recusado──> invalid-link
                     └──campos | 429 | indisponível──> failed ──submit──> submitting
```

`invalid-link` e `succeeded` são finais: o formulário não é renderizado e o link é descartado.
