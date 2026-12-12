# Contrato: navegação do botão "cadastrar meu negócio" (seção hero da landing)

Contrato de UI observável pelo usuário. Rotas e guards citados já existem e não mudam.

| Situação do usuário | Ação | Resultado esperado | Requisito |
|---|---|---|---|
| Sem sessão ativa (ou sessão expirada/inválida) | Clica no botão | URL final `/register`; página de cadastro de conta (`app-register-page`) exibida; login não aparece no histórico | FR-001, FR-002 |
| Sem sessão ativa | Abre em nova aba / copia o link | Link aponta para `/register` | FR-001 |
| Com sessão ativa | Clica no botão | `guestGuard` redireciona para `/dashboard`; formulário de cadastro não é exibido | FR-003 |
| Qualquer | Acessa `/cadastrar-negocio` (ex.: link "cadastrar" do chatbot) | Inalterado: com sessão → `/dashboard/new`; sem sessão → `/login` | FR-005 |

Elemento: `<a mat-flat-button>` com ícone `add_business` e texto "cadastrar meu negócio" — texto,
ícone, estilo e posição inalterados (FR-004).
