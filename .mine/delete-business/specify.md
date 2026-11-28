# Delete business

Criar funcionalidade para o cliente poder deletar o negócio cadastrado.


## Comportamento esperado
- Funcionalidade somente na tela de /dashboard
- Cliente clica no icone de lixeira
- Aparece pop up simples na tela pedindo confirmação (Cancelar / Remover)
- Se clicar em 'cancelar', nada acontece e volta para tela principal
- Se clicar em 'Remover', envia solicitação para backend (detalhes serão mostrados no plan)
- Fazer nova requisição para GET /api/v1/1/business para garantir que o delete tenha funcionado
- Tudo acontece na tela /dashboard
