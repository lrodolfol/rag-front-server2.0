# Feature Specification: Redirecionar Cliente Já Logado (/login e /register)

**Feature Branch**: `feat/delete-update-business` (branch atual; nenhuma branch nova criada)

**Created**: 2026-11-28

**Status**: Draft

**Input**: User description: "Validação usuário logado. Ao acessar /login, /registrar, o sistema deve verificar se o usuário já está logado ou não. Caso o usuário já esteja logado, deve ser redirecionado para /dashboard. Do contrário, deve seguir a rota normalmente. Tarefa simples e direto ao ponto." (fonte: `.mine/validacao-usuario-logado/specify.md`)

## Contexto

Hoje um cliente com sessão ativa ainda consegue abrir as páginas de login e de cadastro, o que não
faz sentido: ele já está dentro do sistema. Esta feature faz com que, ao tentar abrir essas
páginas já logado, o cliente seja levado direto à área do cliente (`/dashboard`). Quem não está
logado continua vendo as páginas normalmente.

> **Nota sobre o endereço de cadastro**: a descrição cita `/registrar`, mas a página de cadastro de
> clientes existente (feature 004) fica em `/register`. Esta especificação aplica a regra a
> `/register`; nenhum endereço novo é criado.

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Cliente logado é levado à área do cliente (Priority: P1)

Um cliente com sessão ativa abre `/login` ou `/register` (pelo menu, por um link salvo ou digitando
o endereço). Em vez de ver o formulário, ele é levado direto para `/dashboard`.

**Why this priority**: é o objetivo da feature — evitar que quem já está logado veja telas de
entrada que não se aplicam a ele.

**Independent Test**: fazer login, depois abrir `/login` e `/register`; em ambos os casos o cliente
deve chegar a `/dashboard` sem ver o formulário.

**Acceptance Scenarios**:

1. **Given** um cliente com sessão ativa, **When** ele abre `/login`, **Then** é levado a
   `/dashboard` e o formulário de login não é exibido.
2. **Given** um cliente com sessão ativa, **When** ele abre `/register`, **Then** é levado a
   `/dashboard` e o formulário de cadastro não é exibido.
3. **Given** um cliente com sessão ativa redirecionado a `/dashboard`, **When** ele usa o botão
   "voltar" do navegador, **Then** não volta a ver o formulário de login/cadastro.

---

### User Story 2 - Visitante sem sessão segue normalmente (Priority: P1)

Um visitante sem sessão (ou com sessão expirada/inválida) abre `/login` ou `/register` e vê a
página normalmente, como hoje.

**Why this priority**: o redirecionamento não pode impedir o acesso de quem precisa entrar ou se
cadastrar.

**Independent Test**: sem sessão, abrir `/login` e `/register` e verificar que os formulários são
exibidos normalmente.

**Acceptance Scenarios**:

1. **Given** um visitante sem sessão, **When** ele abre `/login` ou `/register`, **Then** a página
   é exibida normalmente.
2. **Given** um cliente cuja sessão expirou, **When** ele abre `/login` ou `/register`, **Then** a
   página é exibida normalmente (sessão expirada equivale a não logado).

### Edge Cases

- Sessão expirada ou corrompida: tratada como "não logado"; a página abre normalmente.
- Cliente faz logout e abre `/login`: a página abre normalmente.
- Cliente logado em `/login` e a sessão expira enquanto navega: na próxima tentativa de abrir
  `/login`, a página abre normalmente.
- A verificação não depende de consulta ao servidor; não há estado de carregamento visível.

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: Ao abrir `/login`, o sistema MUST verificar se o cliente possui sessão ativa (válida e
  não expirada) antes de exibir a página.
- **FR-002**: Ao abrir `/register`, o sistema MUST fazer a mesma verificação do FR-001.
- **FR-003**: Havendo sessão ativa, o sistema MUST levar o cliente a `/dashboard` sem exibir a
  página solicitada.
- **FR-004**: Não havendo sessão ativa (inexistente, expirada ou inválida), o sistema MUST exibir a
  página solicitada normalmente.
- **FR-005**: O critério de "sessão ativa" MUST ser o mesmo já usado para liberar o acesso à área
  do cliente, para que as duas regras nunca se contradigam (sem laço de redirecionamento entre
  `/login` e `/dashboard`).
- **FR-006**: O redirecionamento MUST substituir o endereço solicitado no histórico de navegação,
  de modo que "voltar" não reabra a página de login/cadastro.
- **FR-007**: As demais páginas públicas (início, chatbot) MUST NOT ser afetadas por esta regra.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: 100% das tentativas de abrir `/login` ou `/register` com sessão ativa terminam em
  `/dashboard`, sem que o formulário apareça na tela.
- **SC-002**: 100% das tentativas de abrir `/login` ou `/register` sem sessão ativa exibem a página
  normalmente.
- **SC-003**: Nenhum laço de redirecionamento ocorre entre login e área do cliente em qualquer
  estado de sessão (ativa, expirada, inexistente).
- **SC-004**: O redirecionamento é percebido pelo cliente como imediato (sem tela intermediária ou
  indicador de carregamento).

## Assumptions

- "Logado" significa possuir a sessão de cliente já mantida pelo sistema (feature 005), válida e
  não expirada; não há nova consulta ao serviço de autenticação.
- `/registrar` da descrição refere-se à página de cadastro existente em `/register`.
- Não há mensagem explicativa no redirecionamento; o cliente simplesmente chega à área do cliente.
- Destino fixo: sempre `/dashboard` (não há retorno a uma página "de origem").
- Fora do escopo: alterações visuais nas páginas de login, cadastro ou dashboard.
