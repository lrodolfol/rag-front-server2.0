# Contract: Rotas

| Caminho | Antes | Depois |
|---------|-------|--------|
| `/dashboard` | `authGuard`, `DashboardPage` (lazy) | inalterado — toda a exclusão acontece aqui |
| `/excluir-negocio` | `authGuard`, `ComingSoonPage` ("Exclusão de negócio — em breve") | `pathMatch: 'full'`, `redirectTo: AppPaths.dashboard` (o destino aplica o `authGuard`) |
| `/editar-negocio` | `authGuard`, `ComingSoonPage` | inalterado (fora do escopo) |

- Nenhuma navegação é disparada pela lixeira, por "Cancelar" ou por "Remover".
- Única navegação da feature: sessão não aceita → `/login` (`AuthRedirectService`, existente).
