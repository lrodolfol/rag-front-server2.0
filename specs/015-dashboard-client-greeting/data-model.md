# Data Model: Saudação com o primeiro nome do cliente

## Entrada (DTO existente, sem mudança de forma)

`ClientBusinessResponseDataDto.client: BusinessOwnerClientDto`
(`src/app/core/business/business-response-data.dto.ts`) — só `name` passa a ser lido. O comentário
"Não é lido" do DTO deve ser atualizado.

| Campo | Tipo | Regra |
|-------|------|-------|
| `name` | `string` | Até 150 caracteres (validação do cadastro). Pode, defensivamente, faltar, ser `null`, não-texto ou só espaços. |

## Valor derivado: `clientFirstName: string | null`

Produzido por `toClientFirstName(response)` (`features/dashboard/services/client-greeting.mapper.ts`).

| Entrada (`data.client.name`) | `clientFirstName` |
|------------------------------|-------------------|
| `"Maria Silva"` | `"Maria"` |
| `"  Ana   Paula Souza "` | `"Ana"` |
| `"João"` | `"João"` |
| `"Ângela D'Ávila"` | `"Ângela"` (grafia preservada, sem mudar caixa) |
| palavra única de 150 caracteres | a palavra inteira |
| `""`, `"   "`, ausente, `null`, não-texto, `client` ausente/não-objeto, envelope inválido | `null` |
| Erro HTTP / timeout (sem resposta) | `null` |

Regra: `name.trim().split(/\s+/)[0]`, considerado só quando o resultado não é vazio.

## Estado do `DashboardStore` (acréscimo)

| Signal | Tipo | Inicial | Escrito por |
|--------|------|---------|-------------|
| `clientFirstName` (novo, readonly) | `string \| null` | `null` | `load()` → `null` ao entrar em `loading`; `apply()` → valor do mapper (carga inicial, retry e verificação pós-exclusão) |

Os signals existentes (`status`, `business`, `deletionStatus`) e suas transições não mudam.

## Valor de apresentação: `greeting: string | null` (computed na página)

| `status` | `clientFirstName` | `greeting` |
|----------|-------------------|------------|
| `loading` | — | `null` (nada exibido) |
| `failed` | — | `null` (nada exibido) |
| `loaded` / `empty` | `"Maria"` | `"Olá, Maria!"` |
| `loaded` / `empty` | `null` | `"Olá!"` |

Ciclo de vida: o store é provido pela página; o nome existe só enquanto `/dashboard` está aberta e
nunca é gravado em `sessionStorage`/`localStorage` nem logado (FR-009).
