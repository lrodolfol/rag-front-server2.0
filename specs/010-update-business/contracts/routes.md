# Contract: Rotas

| Caminho | Antes | Depois |
|---------|-------|--------|
| `/dashboard/edit` | — (cai no fallback) | `AppPaths.editBusiness`; `authGuard`; título `Editar negócio — AchaLocal`; `loadComponent` → `BusinessEditPage` (lazy); rota irmã de `dashboard` |
| `/editar-negocio` | `authGuard`, `ComingSoonPage` ("Edição de negócio — em breve") | `AppPaths.legacyEditBusiness`; `pathMatch: 'full'`, `redirectTo: AppPaths.editBusiness` (o destino aplica o `authGuard`) |
| `/dashboard` | inalterado | inalterado; o "Editar" do `BusinessCard` aponta para `/dashboard/edit` |
| `/dashboard/new`, `/cadastrar-negocio`, `/excluir-negocio` | inalterados | inalterados |

`loadComingSoonPage` e `features/coming-soon/` são removidos (sem consumidores).

## Acesso

| Visitante | Abre `/dashboard/edit` (URL, link, F5, voltar/avançar) | Resultado |
|-----------|-------------------------------------------------------|-----------|
| Sem sessão / expirada / corrompida | — | `authGuard` → `/login` (sessão descartada) |
| Autenticado sem negócio | GET → `not-found` | `/dashboard` (`replaceUrl`), formulário nunca exibido |
| Autenticado com negócio | GET → `found` | formulário pré-preenchido |
| Sessão recusada pelo serviço (401) | GET ou PUT | interceptor → `/login` |
