# Feature Specification: Exclusão do negócio pelo cliente (/dashboard)

**Feature Branch**: `feat/delete-update-business`

**Created**: 2026-11-28

**Status**: Draft

**Input**: User description: "Criar funcionalidade para o cliente poder deletar o negócio cadastrado. Comportamento esperado: funcionalidade somente na tela de /dashboard; cliente clica no ícone de lixeira; aparece pop up simples na tela pedindo confirmação (Cancelar / Remover); se clicar em 'Cancelar', nada acontece e volta para tela principal; se clicar em 'Remover', envia solicitação para backend (detalhes serão mostrados no plan); fazer nova requisição para GET /api/v1/1/business para garantir que o delete tenha funcionado; tudo acontece na tela /dashboard." (fonte: `.mine/delete-business/specify.md`)

## Contexto

A área do cliente (`/dashboard`, feature 006) mostra o negócio cadastrado do cliente em um cartão
com as ações "Editar" e "Excluir" (ícone de lixeira). Hoje, "Excluir" apenas leva a uma página
"em breve" (`/excluir-negocio`) e nada é excluído. Esta feature torna a exclusão real: o cliente
confirma em uma janela simples e o negócio é removido sem sair da área do cliente. Como cada cliente
tem **um e somente um** negócio, após a exclusão a área do cliente passa a exibir o estado vazio
("Nenhum negócio ainda"), convidando a cadastrar um novo.

## Clarifications

### Session 2026-11-28

- Q: Enquanto a exclusão está em andamento, a janela de confirmação deve continuar aberta e travada, ignorando "Cancelar", Esc e clique fora até a resposta do serviço? → A: Sim — a janela permanece aberta; "Cancelar" e "Remover" ficam desabilitados, Esc e clique fora são ignorados e o indicador de andamento é exibido até a conclusão.
- Q: Por quanto tempo as mensagens breves de sucesso e de falha da remoção ficam na tela, e o cliente pode fechá-las antes? → A: Somem sozinhas após 5 segundos e têm botão "Fechar" para dispensar antes.
- Q: Para onde vai o foco quando a janela fecha e a lixeira não existe mais (estado vazio ou de erro)? → A: Para "Cadastrar agora" no estado vazio e para "Tentar novamente" no estado de erro; nos demais casos, volta para a lixeira (FR-016).

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Excluir o negócio com confirmação (Priority: P1)

O cliente autenticado que tem um negócio aciona o ícone de lixeira no cartão do negócio. Uma janela
simples pede confirmação, com as opções "Cancelar" e "Remover". Ao escolher "Remover", o negócio é
excluído, a área do cliente consulta novamente o negócio do cliente para confirmar a exclusão e
passa a exibir o estado vazio — tudo sem sair de `/dashboard`.

**Why this priority**: é o objetivo central da feature; sem ela o cliente não consegue remover o
negócio do diretório.

**Independent Test**: entrar com um cliente que tem negócio, acionar a lixeira, escolher "Remover"
e verificar que o estado vazio é exibido em `/dashboard` e que o negócio não volta a aparecer ao
recarregar a página.

**Acceptance Scenarios**:

1. **Given** um cliente autenticado com negócio exibido no cartão, **When** aciona o ícone de
   lixeira, **Then** permanece em `/dashboard` e vê uma janela de confirmação com uma pergunta
   identificando o negócio pelo nome e as opções "Cancelar" e "Remover".
2. **Given** a janela de confirmação aberta, **When** o cliente aciona "Remover", **Then** a
   solicitação de exclusão é enviada e a janela permanece aberta, com um indicador de andamento e
   as ações desabilitadas (Esc e clique fora ignorados) até a conclusão.
3. **Given** a exclusão foi aceita pelo serviço, **When** a área do cliente consulta novamente o
   negócio do cliente e o serviço informa que não há negócio, **Then** a janela é fechada, o estado
   vazio ("Nenhum negócio ainda", "Cadastrar agora" e "Novo negócio") é exibido e uma breve
   mensagem confirma "Negócio removido com sucesso.".
4. **Given** o negócio foi excluído, **When** o cliente recarrega `/dashboard`, **Then** continua
   vendo o estado vazio.

---

### User Story 2 - Desistir da exclusão (Priority: P1)

Na janela de confirmação, o cliente pode desistir. Nada é excluído e a área do cliente continua
como estava.

**Why this priority**: a exclusão é irreversível; o cliente precisa de uma saída segura caso tenha
acionado a lixeira por engano.

**Independent Test**: acionar a lixeira, escolher "Cancelar" (ou fechar a janela de outra forma) e
verificar que nenhuma solicitação de exclusão foi feita e que o cartão do negócio continua exibido.

**Acceptance Scenarios**:

1. **Given** a janela de confirmação aberta, **When** o cliente aciona "Cancelar", **Then** a janela
   é fechada, nenhuma solicitação de exclusão é enviada e o cartão do negócio continua exibido.
2. **Given** a janela de confirmação aberta e "Remover" ainda não acionado, **When** o cliente
   pressiona a tecla Esc ou clica fora da janela, **Then** o efeito é o mesmo de "Cancelar".

---

### User Story 3 - Tratar falha na exclusão (Priority: P2)

Se a exclusão não puder ser concluída, o cliente é informado em português e o negócio continua
exibido, podendo tentar novamente.

**Why this priority**: a constitution exige tratamento dos estados de erro; o cliente não pode
ficar sem saber se o negócio foi excluído.

**Independent Test**: simular indisponibilidade do serviço ao excluir e verificar a mensagem de
erro, a permanência do cartão do negócio e a possibilidade de repetir a ação.

**Acceptance Scenarios**:

1. **Given** o serviço indisponível, sem resposta em até 30 segundos ou respondendo com erro
   (exceto sessão não aceita, cenário 3), **When** o cliente aciona "Remover", **Then** a janela é
   fechada, o cartão do negócio continua exibido e é mostrada a mensagem "Não foi possível remover
   o negócio agora. Tente novamente em instantes.".
2. **Given** a exclusão foi aceita, **When** a nova consulta mostra que o negócio ainda existe,
   **Then** o cartão do negócio (com os dados retornados) continua exibido e é mostrada a mesma
   mensagem de falha na remoção.
3. **Given** o serviço responde que a sessão não é mais aceita (na exclusão ou na nova consulta),
   **When** a área do cliente recebe essa resposta, **Then** a sessão é descartada e o cliente é
   levado a `/login`.
4. **Given** a exclusão foi aceita, **When** a nova consulta falha (serviço indisponível, tempo
   esgotado ou dados inválidos), **Then** a área do cliente exibe o estado de erro já existente
   ("Não foi possível carregar seus dados agora. Tente novamente em instantes." com "Tentar
   novamente").

---

### Edge Cases

- Cliques repetidos em "Remover" ou na lixeira enquanto a exclusão está em andamento: apenas uma
  solicitação de exclusão é enviada; a janela permanece aberta com "Cancelar" e "Remover"
  desabilitados, e Esc/clique fora são ignorados até a conclusão.
- Negócio já excluído em outra aba ou dispositivo (serviço informa que o negócio não existe ao
  excluir): tratado como exclusão concluída — a nova consulta é feita e o estado vazio é exibido.
- Sessão expira enquanto a janela de confirmação está aberta: ao acionar "Remover", a sessão é
  descartada e o cliente é levado a `/login`, sem excluir nada.
- Cliente sai da página durante a exclusão: a espera é cancelada sem erros visíveis.
- Nome do negócio muito longo na janela de confirmação: exibido sem quebrar o layout.
- Telas pequenas (smartphone): a janela de confirmação se ajusta à largura disponível, sem rolagem
  horizontal.
- Estado vazio, carregando ou de erro: a lixeira não existe nesses estados, então não há exclusão a
  iniciar.

## Requirements *(mandatory)*

### Functional Requirements

**Início e confirmação**

- **FR-001**: A exclusão do negócio MUST estar disponível somente na área do cliente (`/dashboard`),
  pelo ícone de lixeira do cartão do negócio.
- **FR-002**: Acionar a lixeira MUST abrir uma janela de confirmação sem sair de `/dashboard`; a
  lixeira MUST NOT mais levar à página "em breve" de exclusão.
- **FR-003**: A janela de confirmação MUST exibir uma pergunta em português que identifique o
  negócio pelo nome (ex.: "Remover o negócio "<nome>"?"), um aviso de que a ação não pode ser
  desfeita e as ações "Cancelar" e "Remover".
- **FR-004**: Antes de "Remover" ser acionado, "Cancelar", a tecla Esc e o clique fora da janela
  MUST fechar a janela sem enviar qualquer solicitação ao serviço e sem alterar a área do cliente.

**Exclusão e verificação**

- **FR-005**: "Remover" MUST enviar ao serviço uma solicitação de exclusão do negócio do cliente
  autenticado. O endereço e o formato serão definidos no plano de implementação.
- **FR-006**: Enquanto a exclusão estiver em andamento, a janela de confirmação MUST permanecer
  aberta exibindo um indicador de andamento; "Cancelar" e "Remover" MUST ficar desabilitados, Esc e
  clique fora MUST ser ignorados e o sistema MUST impedir novas solicitações de exclusão. A janela
  só fecha ao término (sucesso, falha ou sessão não aceita).
- **FR-007**: Após o serviço aceitar a exclusão, o sistema MUST consultar novamente o negócio do
  cliente (a mesma consulta usada ao abrir a área do cliente) para confirmar que ele não existe mais.
- **FR-008**: Quando a nova consulta indicar que o cliente não tem negócio, o sistema MUST exibir o
  estado vazio da área do cliente (feature 006) e uma mensagem breve "Negócio removido com
  sucesso.".
- **FR-009**: Quando o serviço informar, na exclusão, que o negócio não existe, o sistema MUST
  tratar como exclusão concluída e seguir FR-007.

**Falhas**

- **FR-010**: Em falha na exclusão (serviço indisponível, erro ou sem resposta em até 30 segundos),
  o sistema MUST manter o cartão do negócio exibido e mostrar "Não foi possível remover o negócio
  agora. Tente novamente em instantes.", sem códigos, status técnicos ou identificadores de
  rastreamento.
- **FR-011**: Quando a nova consulta mostrar que o negócio ainda existe, o sistema MUST manter o
  cartão do negócio exibido e mostrar a mensagem de FR-010.
- **FR-012**: Quando a nova consulta falhar, o sistema MUST exibir o estado de erro de carregamento
  já existente na área do cliente, com "Tentar novamente".
- **FR-013**: Quando o serviço indicar que a sessão não é mais aceita, o sistema MUST descartar a
  sessão e levar o cliente a `/login` (comportamento já existente).

**Segurança, acessibilidade e idioma**

- **FR-014**: As solicitações de exclusão e de nova consulta MUST se identificar com a credencial
  de acesso da sessão; a credencial MUST NOT aparecer no endereço da página, na tela ou no console.
- **FR-015**: O sistema MUST NOT escrever mensagens, erros ou logs no console do navegador.
- **FR-016**: A janela de confirmação MUST ser operável por teclado, receber o foco ao abrir,
  devolver o foco ao fechar e ter título acessível; as mensagens de sucesso e falha MUST ser
  anunciadas a leitores de tela (sucesso de forma educada, falha de forma imediata). Ao fechar, o
  foco MUST ir para: a lixeira, quando o cartão do negócio continua exibido; "Cadastrar agora",
  quando o estado vazio é exibido; "Tentar novamente", quando o estado de erro é exibido.
- **FR-017**: Todos os textos exibidos ao cliente MUST estar em português.
- **FR-018**: As mensagens breves de sucesso (FR-008) e de falha (FR-010) MUST desaparecer
  automaticamente após 5 segundos e MUST oferecer um botão "Fechar", operável por teclado, para
  dispensá-las antes.

### Key Entities

- **Negócio**: o estabelecimento que o cliente cadastrou no diretório (nome, entre outros dados).
  Relação 1:1 com o cliente: após a exclusão, o cliente passa a ter zero negócios.
- **Solicitação de exclusão**: pedido ao serviço para remover o negócio do cliente autenticado;
  resulta em aceita, negócio inexistente, sessão não aceita ou falha.
- **Estado da exclusão**: inativa, confirmando (janela aberta), em andamento, concluída ou com falha.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: Um cliente com negócio consegue excluí-lo com 2 cliques (lixeira + "Remover"), sem
  sair de `/dashboard`.
- **SC-002**: Em 100% das exclusões confirmadas pelo serviço, o estado vazio é exibido em até 3
  segundos em condições normais de rede, e o negócio não reaparece ao recarregar a página.
- **SC-003**: Em 100% das desistências ("Cancelar", Esc ou clique fora), nenhuma solicitação de
  exclusão é enviada e o cartão do negócio continua exibido.
- **SC-004**: Em 100% dos casos de teste de falha (serviço fora do ar, tempo esgotado, negócio
  ainda existente após a exclusão), o cliente vê uma mensagem em português sem códigos técnicos e a
  página nunca fica presa no estado de andamento.
- **SC-005**: Zero solicitações de exclusão duplicadas por confirmação, mesmo com cliques
  repetidos.
- **SC-006**: A janela de confirmação é utilizável em larguras de 320 px a 1920 px, sem rolagem
  horizontal.

## Assumptions

- **Escopo**: apenas a exclusão; a edição do negócio continua levando à página "em breve"
  (o nome da branch cita "update", mas a descrição trata somente da exclusão).
- **Exclusão definitiva**: não há desfazer, lixeira de recuperação nem exclusão em etapas; por isso
  a janela avisa que a ação não pode ser desfeita.
- **"Volta para tela principal"** ao cancelar: entende-se como fechar a janela e permanecer na área
  do cliente (`/dashboard`), sem navegação.
- **Nova consulta**: é a mesma consulta do negócio do cliente já usada pela área do cliente
  (feature 006, `GET /api/v1/1/business` citado na descrição); o resultado "sem negócio" leva ao
  estado vazio existente.
- **Mensagens**: sucesso e falha da exclusão são exibidas como aviso breve e não bloqueante, no
  padrão visual do projeto; os textos exatos são os definidos em FR-008 e FR-010; duração e
  dispensa conforme FR-018.
- **Página "em breve" de exclusão** (`/excluir-negocio`): deixa de ser usada pelo cartão do
  negócio; mantê-la ou removê-la será decidido no plano de implementação.
- **Tempo máximo de espera**: 30 segundos, mesmo padrão das demais solicitações do projeto.
- **Endereço e formato da exclusão**: serão informados no plano, como indicado na descrição.
- **Fora do escopo**: edição do negócio; exclusão da conta do cliente; exclusão em outras telas;
  desfazer a exclusão; múltiplos negócios por cliente.
