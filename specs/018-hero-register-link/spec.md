# Feature Specification: Botão "cadastrar meu negócio" leva ao cadastro de conta

**Feature Branch**: `018-hero-register-link`

**Created**: 2026-12-12

**Status**: Draft

**Input**: User description: "o botao 'cadastrar meu negócio' no inicio da página esta sendo direcionado para /login. ele deve ir para /register"

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Visitante novo vai direto para o cadastro (Priority: P1)

Um dono de negócio chega à página inicial, lê a chamada principal e clica em "cadastrar meu
negócio". Hoje ele cai na tela de **login**, mesmo sem ter conta, e precisa procurar o caminho para
criar uma. Com a correção, o clique o leva direto à tela de **cadastro de conta** (`/register`),
primeiro passo real para colocar o negócio no Acha Local.

**Why this priority**: é a principal chamada para ação da página inicial e o funil de aquisição de
novos negócios. Mandar um visitante sem conta para o login gera atrito e abandono.

**Independent Test**: sem sessão ativa, abrir a página inicial, clicar em "cadastrar meu negócio" e
verificar que a tela exibida é a de cadastro de conta (endereço `/register`), sem passar pelo login.

**Acceptance Scenarios**:

1. **Given** um visitante sem sessão ativa na página inicial, **When** ele clica em "cadastrar meu
   negócio", **Then** a tela de cadastro de conta é exibida e o endereço do navegador é `/register`.
2. **Given** um visitante sem sessão ativa, **When** ele inspeciona o destino do botão (passar o
   mouse, abrir em nova aba ou copiar o link), **Then** o destino indicado é `/register`.
3. **Given** um visitante sem sessão ativa que clicou no botão, **When** ele usa o "voltar" do
   navegador, **Then** retorna à página inicial (a tela de login não aparece no histórico).

---

### User Story 2 - Usuário já logado não é bloqueado (Priority: P2)

Um cliente que já tem sessão ativa volta à página inicial e clica em "cadastrar meu negócio". Como
ele já tem conta, não faz sentido ver o formulário de cadastro: ele segue para a área logada
(painel), como já acontece hoje para qualquer acesso a `/register` com sessão ativa.

**Why this priority**: evita que a correção do fluxo principal crie um beco sem saída para quem já
está logado; é secundário porque o público-alvo do botão é o visitante novo.

**Independent Test**: com sessão ativa, clicar em "cadastrar meu negócio" na página inicial e
verificar que o usuário chega ao painel, sem ver o formulário de cadastro nem o de login.

**Acceptance Scenarios**:

1. **Given** um cliente com sessão ativa na página inicial, **When** ele clica em "cadastrar meu
   negócio", **Then** é levado ao painel (`/dashboard`) e não vê o formulário de cadastro.

---

### Edge Cases

- Sessão expirada no momento do clique: o usuário é tratado como visitante sem sessão e vê o
  cadastro de conta.
- Abrir o botão em nova aba / copiar o link: o destino é `/register` e funciona igual ao clique.
- O endereço antigo `/cadastrar-negocio` (usado por outros links, como o menu do chatbot) continua
  funcionando como antes; esta mudança não o remove nem altera.
- Texto, ícone, estilo e posição do botão não mudam; o segundo botão ("testar o chat online")
  continua levando ao chatbot.

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: O botão "cadastrar meu negócio" da seção principal (topo) da página inicial MUST
  apontar para a tela de cadastro de conta (`/register`).
- **FR-002**: Para um visitante sem sessão ativa, o clique no botão MUST exibir a tela de cadastro
  de conta sem passar pela tela de login.
- **FR-003**: Para um cliente com sessão ativa, o clique no botão MUST seguir a regra já existente
  para `/register` (redirecionar ao painel), sem exibir o formulário de cadastro.
- **FR-004**: O texto, o ícone, o estilo visual e a posição do botão MUST permanecer inalterados.
- **FR-005**: Os demais links que usam o endereço `/cadastrar-negocio` (ex.: menu do chatbot) e o
  próprio endereço MUST continuar funcionando como hoje.
- **FR-006**: Os testes automatizados da seção principal MUST verificar que o destino do botão é
  `/register` (substituindo a verificação atual, que espera `/cadastrar-negocio`).

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: 100% dos cliques em "cadastrar meu negócio" feitos por visitantes sem sessão chegam à
  tela de cadastro de conta em um único passo (zero passagens pela tela de login).
- **SC-002**: Um visitante novo chega ao formulário de cadastro de conta com 1 clique a partir da
  página inicial (antes: clique no botão + clique em "criar conta" na tela de login).
- **SC-003**: Nenhuma regressão visual no topo da página inicial: botão com o mesmo texto, ícone e
  posição, verificável por comparação lado a lado.
- **SC-004**: Nenhuma regressão de navegação: o endereço `/cadastrar-negocio` e o link "cadastrar"
  do chatbot se comportam exatamente como antes.

## Assumptions

- "Início da página" refere-se à seção principal (hero) da página inicial, onde estão os botões
  "cadastrar meu negócio" e "testar o chat online". Outros botões/links de cadastro do site estão
  fora do escopo.
- O comportamento atual (ir para o login) vem do botão apontar para um endereço de cadastro de
  negócio que exige sessão; sem sessão, o visitante é mandado ao login. O destino correto para quem
  ainda não tem conta é o cadastro de conta.
- O fluxo depois do cadastro de conta (confirmação de e-mail, login, cadastro do negócio no painel)
  não muda.
- Para quem já está logado, aceitar a regra existente de `/register` (ir ao painel, de onde se
  cadastra o negócio) é suficiente; não é necessário levá-lo diretamente ao formulário de novo
  negócio.
