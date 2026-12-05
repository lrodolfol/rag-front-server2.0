# Feature Specification: Ícone do Site (Favicon)

**Feature Branch**: `main` (branch atual; nenhuma branch nova criada)

**Created**: 2026-12-05

**Status**: Draft

**Input**: User description: "criar o icone para site. exemplo: ./logoIco.ico"

## Contexto

Hoje o site Acha Local exibe, na aba do navegador, o ícone genérico que veio com o projeto inicial — e não a
identidade da marca. O usuário forneceu o arquivo `logoIco.ico` (logo "TNN", em verde-azulado, 32×32 px) como o
ícone que deve representar o site.

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Reconhecer o site pela aba do navegador (Priority: P1)

Um visitante abre o Acha Local (página inicial, chatbot, login, painel etc.) e vê na aba do navegador o ícone da
marca, em vez do ícone genérico. Com várias abas abertas, ele identifica rapidamente qual é a do Acha Local.

**Why this priority**: É o núcleo do pedido: dar identidade visual ao site no navegador. Sozinho já entrega o valor.

**Independent Test**: Abrir qualquer página do site num navegador e conferir que o ícone da aba é o logo fornecido.

**Acceptance Scenarios**:

1. **Given** um visitante sem cache do site, **When** ele abre a página inicial, **Then** a aba mostra o ícone da marca.
2. **Given** um visitante na página inicial, **When** ele navega para qualquer outra página do site (chatbot, login, cadastro, painel, confirmação de e-mail, redefinição de senha), **Then** o ícone da aba continua sendo o da marca.
3. **Given** o site publicado, **When** o endereço do ícone é acessado diretamente, **Then** o arquivo é entregue com sucesso (sem erro "não encontrado").

---

### User Story 2 - Reconhecer o site nos favoritos e no histórico (Priority: P2)

Um visitante salva o Acha Local nos favoritos ou o encontra no histórico do navegador e vê o mesmo ícone da marca
ao lado do nome do site.

**Why this priority**: Reforça a marca fora da aba ativa, mas depende do mesmo ícone da US1.

**Independent Test**: Adicionar o site aos favoritos e conferir o ícone exibido na lista de favoritos.

**Acceptance Scenarios**:

1. **Given** um visitante no site, **When** ele adiciona a página aos favoritos, **Then** o favorito exibe o ícone da marca.

---

### Edge Cases

- Visitante que já acessou o site antes e tem o ícone antigo em cache: após a publicação, o ícone novo deve
  aparecer ao recarregar sem cache ou quando o cache do navegador expirar.
- Rotas internas profundas (ex.: links de confirmação de e-mail e de redefinição de senha) devem exibir o mesmo
  ícone, sem depender do caminho da página.
- Telas com alta densidade de pixels: o ícone pode aparecer levemente suavizado por ser de 32×32 px; isso é aceito.
- O ícone genérico anterior não deve continuar sendo exibido em nenhuma página.

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: O site MUST exibir o logo fornecido (`logoIco.ico`) como ícone na aba do navegador.
- **FR-002**: O mesmo ícone MUST ser exibido em todas as páginas do site, independentemente da rota.
- **FR-003**: O ícone genérico atual MUST deixar de ser exibido em todas as páginas.
- **FR-004**: O arquivo do ícone MUST ser entregue com sucesso em ambiente local e em produção.
- **FR-005**: O ícone MUST ser exibido corretamente nas versões atuais dos principais navegadores (Chrome, Edge, Firefox e Safari).
- **FR-006**: A troca do ícone MUST NOT alterar o título da aba, o conteúdo nem o comportamento das páginas.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: 100% das páginas do site exibem o ícone da marca na aba do navegador.
- **SC-002**: O ícone aparece nos 4 navegadores principais (Chrome, Edge, Firefox, Safari) em teste manual.
- **SC-003**: Zero requisições ao ícone resultam em erro de "não encontrado" após a publicação.
- **SC-004**: Um visitante identifica a aba do Acha Local entre outras abas abertas em menos de 2 segundos.

## Assumptions

- O arquivo `logoIco.ico` fornecido é o ícone final a ser usado como está; criar uma nova arte ou redesenhar o
  logo está fora do escopo.
- O arquivo tem 32×32 px; variantes de maior resolução (ícone de atalho em celular/"tela inicial", manifesto de
  app instalável) ficam fora do escopo desta feature e podem ser tratadas em uma feature futura com uma arte de
  maior resolução.
- O título da aba ("AchaLocal") permanece inalterado.
- O ícone é servido pelo próprio front-end, sem dependência de serviços externos.
