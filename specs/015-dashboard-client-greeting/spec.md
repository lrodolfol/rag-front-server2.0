# Feature Specification: Saudação com o nome do cliente na área do cliente (/dashboard)

**Feature Branch**: `[015-dashboard-client-greeting]` (a criar; branch atual: `main`)

**Created**: 2026-12-05

**Status**: Draft

**Input**: User description: "Mostrar nome do cliente no dashboard, como uma 'olá {nome-do-cliente}"

## Contexto

A área do cliente (`/dashboard`, feature 006) hoje exibe apenas o título genérico "Meus negócios",
sem indicar quem está logado. O cliente informa o próprio nome no cadastro (`/register`, feature
004), e os dados que a área do cliente já carrega ao abrir incluem esse nome — mas ele não é
mostrado em lugar nenhum. Esta feature adiciona uma saudação personalizada ("Olá, {primeiro nome}!") no topo
da área do cliente, confirmando ao cliente que ele está na própria conta e tornando a experiência
mais acolhedora.

## Clarifications

### Session 2026-12-05

- Q: A saudação deve mostrar o nome completo ou só o primeiro nome do cliente? → A: Só o primeiro
  nome (primeira palavra do nome cadastrado, sem espaços extras), para economizar espaço em tela.

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Ver a saudação com o próprio nome ao abrir a área do cliente (Priority: P1)

Um cliente autenticado abre a área do cliente e, assim que os dados da página terminam de
carregar, vê no topo uma saudação com o primeiro nome que informou no cadastro — por exemplo,
"Olá, Maria!" para quem se cadastrou como "Maria Silva" — acima do título "Meus negócios". A saudação aparece tanto para quem já
tem um negócio cadastrado quanto para quem ainda não tem.

**Why this priority**: é o objetivo inteiro da feature; sozinha já entrega o valor pedido.

**Independent Test**: entrar com uma conta cadastrada com um nome conhecido, abrir `/dashboard` e
verificar que a saudação exibe exatamente o primeiro nome dele, nos casos "com negócio" e "sem negócio".

**Acceptance Scenarios**:

1. **Given** um cliente autenticado cujo nome cadastrado é "Maria Silva" e que possui um negócio,
   **When** ele abre a área do cliente e os dados terminam de carregar,
   **Then** o topo da página exibe "Olá, Maria!" junto ao título da área do cliente.
2. **Given** um cliente autenticado cujo nome cadastrado é "João" e que ainda não possui negócio,
   **When** ele abre a área do cliente,
   **Then** a saudação "Olá, João!" é exibida e o convite para cadastrar o primeiro negócio continua
   aparecendo normalmente.
3. **Given** um cliente autenticado na área do cliente,
   **When** ele exclui, cadastra ou edita o seu negócio e volta à área do cliente,
   **Then** a saudação continua exibindo o mesmo primeiro nome.
4. **Given** um cliente autenticado cujo nome cadastrado é "  Ana   Paula Souza " (com espaços extras),
   **When** ele abre a área do cliente,
   **Then** a saudação exibe "Olá, Ana!".

---

### User Story 2 - Página continua utilizável quando o nome não está disponível (Priority: P2)

Se os dados da área do cliente ainda estão carregando, falharam ou chegaram sem um nome
utilizável, a página não exibe saudação quebrada (como "Olá, !", "Olá, null!" ou "Olá, undefined!");
o título "Meus negócios" e os demais estados da página (carregamento, erro, vazio) continuam
funcionando como hoje.

**Why this priority**: evita uma regressão visual na tela principal do cliente, mas não é o valor
central da feature.

**Independent Test**: simular carregamento lento, falha de carregamento e resposta sem nome, e
verificar que nenhuma saudação incompleta aparece e que o restante da página se comporta como antes.

**Acceptance Scenarios**:

1. **Given** um cliente autenticado abrindo a área do cliente, **When** os dados ainda estão
   carregando, **Then** nenhuma saudação com nome é exibida e o indicador de carregamento aparece
   como hoje.
2. **Given** que o carregamento dos dados falhou, **When** a mensagem de erro é exibida, **Then**
   nenhuma saudação com nome é exibida; ao "Tentar novamente" com sucesso, a saudação passa a
   aparecer.
3. **Given** que os dados chegaram mas o nome está vazio ou contém apenas espaços, **When** a página
   é exibida, **Then** é mostrada a saudação genérica "Olá!" (sem nome).

---

### Edge Cases

- **Nome composto** (ex.: "Maria Clara Souza"): exibe-se apenas a primeira palavra ("Olá, Maria!").
- **Nome de uma só palavra**: exibe-se essa palavra inteira (ex.: "Olá, João!").
- **Primeira palavra muito longa** (o cadastro permite até 150 caracteres sem espaço): a saudação
  MUST continuar legível e não pode quebrar o layout em smartphone, tablet ou desktop (quebra de
  linha ou corte com reticências, com o primeiro nome inteiro acessível a leitores de tela).
- **Espaços extras** no início, no fim ou entre as palavras do nome: são desconsiderados ao
  identificar o primeiro nome.
- **Nome com acentos, cedilha ou caracteres especiais** (ex.: "Ângela D'Ávila"): exibido exatamente
  como cadastrado, sem alterar maiúsculas/minúsculas e sem ser interpretado como conteúdo
  formatado (texto puro).
- **Sessão expira com a página aberta**: comportamento atual mantido (cliente levado ao login); a
  saudação não introduz nenhum fluxo novo.
- **Outro cliente faz login no mesmo navegador após "Sair"**: a saudação MUST exibir o nome do
  novo cliente, nunca o do anterior.

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: A área do cliente MUST exibir, no topo da página e de forma destacada junto ao título
  "Meus negócios", a saudação no formato "Olá, {primeiro nome}!", onde {primeiro nome} é a primeira
  palavra do nome que o cliente informou no cadastro, desconsiderando espaços extras.
- **FR-002**: O nome exibido MUST vir dos dados do cliente autenticado que a área do cliente já
  obtém ao abrir; a feature MUST NOT exigir uma nova consulta exclusiva para buscar o nome.
- **FR-003**: A saudação com nome MUST ser exibida somente depois que os dados da área do cliente
  forem carregados com sucesso (com ou sem negócio cadastrado).
- **FR-004**: Enquanto os dados carregam ou quando o carregamento falha, a página MUST NOT exibir
  saudação com nome nem texto incompleto; os estados atuais de carregamento e erro permanecem
  inalterados.
- **FR-005**: Quando os dados forem carregados mas o nome estiver ausente, vazio ou só com
  espaços, a página MUST exibir a saudação genérica "Olá!".
- **FR-006**: O primeiro nome MUST ser exibido como texto puro, preservando acentos e grafia
  original.
- **FR-007**: A saudação MUST permanecer legível e sem quebrar o layout em smartphone, tablet e
  desktop, inclusive quando a primeira palavra do nome tiver até 150 caracteres.
- **FR-008**: A saudação MUST ser anunciada corretamente por leitores de tela (primeiro nome inteiro
  acessível mesmo quando cortado visualmente).
- **FR-009**: O nome do cliente MUST NOT ser gravado junto aos dados da sessão de login guardados no
  navegador, nem registrado em logs; ele vale apenas enquanto a área do cliente está aberta.
- **FR-010**: Todos os textos da saudação MUST estar em português e seguir a identidade visual do
  projeto.

### Key Entities

- **Cliente**: pessoa dona da conta no AchaLocal. Atributo relevante para esta feature: **nome**
  (informado no cadastro, até 150 caracteres). Já faz parte dos dados que a área do cliente recebe
  ao abrir, junto com o negócio (quando existir).

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: Em 100% das aberturas bem-sucedidas da área do cliente, a saudação exibe o primeiro
  nome cadastrado do cliente logado (ou "Olá!" quando não houver nome), sem precisar de nenhuma ação do
  cliente.
- **SC-002**: A saudação aparece no mesmo momento em que o restante do conteúdo da página, sem
  aumentar de forma perceptível o tempo de carregamento da área do cliente.
- **SC-003**: Em 0% dos casos testados (carregando, erro, nome vazio, nome composto, nome com
  espaços extras, primeira palavra com 150 caracteres, troca de conta) aparece uma saudação incompleta, com o nome de outro cliente, ou que quebre o
  layout em telas de smartphone, tablet ou desktop.
- **SC-004**: Um cliente consegue confirmar em qual conta está logado em menos de 2 segundos ao
  olhar a área do cliente, sem abrir nenhum menu.

## Assumptions

- Exibe-se apenas o **primeiro nome** (primeira palavra do nome cadastrado), para economizar espaço
  em tela; o formato é "Olá, {primeiro nome}!". Não há tratamento especial para nomes compostos
  ("Maria Clara" → "Maria") nem ajuste de maiúsculas/minúsculas.
- A saudação fica na área do cliente (`/dashboard`) apenas; outras páginas autenticadas
  (cadastro/edição de negócio) e o cabeçalho do site estão fora do escopo.
- O título "Meus negócios" e o subtítulo atuais são mantidos; a saudação é acrescentada a eles.
- O serviço de autenticação já devolve, nos dados da área do cliente, um resumo do cliente com o
  nome; nenhuma mudança no backend é necessária.
- O cliente não pode editar o nome nesta feature (edição de perfil está fora do escopo).
- Variações de saudação por horário ("Bom dia", "Boa tarde"...) estão fora do escopo.
