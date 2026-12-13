# Feature Specification: Logo oficial na página principal e no ícone da aba

**Feature Branch**: `020-rebrand-recomenda-eu` (branch atual; nenhuma branch nova criada)

**Created**: 2026-12-13

**Status**: Draft

**Input**: User description: "Alteração no logo do sistema. Logo oficial em: .mine/logo/2250x2250-s-fundo.png deve aparecer na pagina principal e usar como .ICO no icone da aba do navegador"

## Contexto

Com a nova marca **"recomenda eu!"** (feature 020), o site ganhou um logo oficial: o símbolo de um
**pino de localização** sobre uma **rede de pontos conectados**, em tons de verde, sem texto e com
fundo transparente, fornecido em alta resolução (2250×2250 px) no arquivo
`.mine/logo/2250x2250-s-fundo.png`.

Hoje esse logo não aparece em lugar nenhum:

- a marca no cabeçalho (presente em todas as páginas, inclusive a página principal) mostra um ícone
  genérico de "loja" ao lado do nome "recomenda eu!";
- a aba do navegador mostra o ícone antigo (logo "TNN", definido na feature 014).

O usuário também forneceu `.mine/logo/2250x2250-s-fundo.ico` como referência do ícone da aba; esse
arquivo tem uma única imagem de 35×35 px.

## Clarifications

### Session 2026-12-13

- Q: O `.ico` fornecido (`.mine/logo/2250x2250-s-fundo.ico`) tem só uma imagem de 35×35 px. Usar como está ou publicar um ícone com os tamanhos que os navegadores pedem? → A: Publicar um `.ico` com 16, 32 e 48 px gerado a partir do logo oficial; o arquivo de 35 px fornecido serve de referência visual.
- Q: O logo deve aparecer só na página inicial ou no cabeçalho de todas as páginas? → A: No cabeçalho de todas as páginas (sem destaque extra na abertura da página inicial).

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Reconhecer a marca na página principal (Priority: P1)

Um visitante abre a página principal do "recomenda eu!" e vê, na marca do cabeçalho, o logo oficial
(pino + rede de pontos) ao lado do nome do produto, em vez do ícone genérico de loja.

**Why this priority**: É a vitrine da marca: a página principal é o primeiro contato do visitante e
o pedido explícito do usuário.

**Independent Test**: Abrir a página principal em desktop e em smartphone e conferir que a marca do
cabeçalho exibe o logo oficial, nítido, ao lado de "recomenda eu!".

**Acceptance Scenarios**:

1. **Given** um visitante na página principal, **When** a página carrega, **Then** a marca do cabeçalho exibe o logo oficial ao lado do nome "recomenda eu!".
2. **Given** a página principal aberta em smartphone, tablet ou desktop, **When** o visitante olha o cabeçalho, **Then** o logo aparece inteiro, proporcional (sem distorção nem corte) e alinhado ao nome.
3. **Given** a marca do cabeçalho com o logo, **When** o visitante clica nela, **Then** o comportamento atual se mantém (leva/rola para o início).
4. **Given** um leitor de tela, **When** ele percorre o cabeçalho, **Then** o link da marca é anunciado pelo nome do produto, sem leitura duplicada nem descrição redundante da imagem.
5. **Given** qualquer outra página que exiba o mesmo cabeçalho (chatbot, login, cadastro, painel etc.), **When** ela carrega, **Then** a marca mostra o mesmo logo oficial (consistência da marca).

---

### User Story 2 - Reconhecer o site pela aba do navegador (Priority: P1)

Um visitante com várias abas abertas identifica a aba do "recomenda eu!" pelo logo oficial, que
substitui o ícone antigo "TNN".

**Why this priority**: Faz parte explícita do pedido e completa a troca de identidade visual; é
independente da US1 e entrega valor sozinha.

**Independent Test**: Abrir qualquer página do site num navegador sem cache e conferir que o ícone
da aba é o logo oficial; acessar diretamente o endereço do ícone e confirmar que ele é entregue.

**Acceptance Scenarios**:

1. **Given** um visitante sem cache do site, **When** ele abre qualquer página, **Then** a aba mostra o logo oficial.
2. **Given** um visitante que já tinha o ícone antigo em cache, **When** a nova versão é publicada e ele recarrega a página, **Then** a aba passa a mostrar o logo oficial.
3. **Given** o site publicado, **When** o endereço do ícone é acessado diretamente, **Then** o arquivo é entregue com sucesso no formato de ícone (.ico).
4. **Given** o site salvo nos favoritos ou no histórico, **When** o visitante consulta a lista, **Then** o logo oficial aparece ao lado do nome do site.

---

### Edge Cases

- **Tamanhos pequenos**: no ícone da aba (16×16 e 32×32 px) os detalhes finos (linhas que ligam os
  pontos) podem ficar pouco visíveis; o símbolo deve continuar reconhecível pelo pino e pelos pontos.
- **Telas de alta densidade (retina)**: o logo no cabeçalho e o ícone da aba não devem parecer
  borrados; o ícone deve incluir resoluções maiores além de 16×16.
- **Fundo transparente**: o logo deve ficar legível sobre o fundo do cabeçalho e sobre abas claras e
  escuras do navegador.
- **Falha ao carregar o logo do cabeçalho**: o nome "recomenda eu!" continua visível e clicável; o
  cabeçalho não "pula" de layout.
- **Peso da página**: o arquivo original (≈ 280 KB, 2250×2250 px) não deve ser entregue como está ao
  visitante; o logo publicado deve ter tamanho adequado ao uso.
- **Ícone antigo**: o logo "TNN" não deve continuar aparecendo em nenhuma página.

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: A marca do cabeçalho MUST exibir o logo oficial (`.mine/logo/2250x2250-s-fundo.png`) ao lado do nome "recomenda eu!", substituindo o ícone genérico de loja.
- **FR-002**: O logo do cabeçalho MUST aparecer em todas as páginas que usam o cabeçalho (página inicial, chatbot, login, cadastro, recuperação/redefinição de senha, confirmação de e-mail, painel e telas de negócio), sem variação por página.
- **FR-003**: O logo MUST ser exibido proporcional (sem distorção nem corte), com altura compatível com o texto da marca, em smartphone, tablet e desktop.
- **FR-004**: O logo do cabeçalho MUST ser decorativo para tecnologias assistivas: o nome acessível do link continua sendo o nome do produto.
- **FR-005**: O ícone da aba do navegador MUST ser um arquivo `.ico` gerado a partir do logo oficial (referência visual: `.mine/logo/2250x2250-s-fundo.ico`), contendo as resoluções 16×16, 32×32 e 48×48 px, com fundo transparente. O arquivo fornecido de 35×35 px MUST NOT ser publicado como está.
- **FR-006**: O novo ícone MUST ser exibido em todas as páginas do site, substituindo o ícone "TNN", e MUST ser entregue com sucesso em ambiente local e em produção.
- **FR-007**: A publicação MUST forçar a atualização do ícone para visitantes que tinham o ícone antigo em cache (o navegador não deve continuar exibindo o "TNN" após recarregar).
- **FR-008**: O logo entregue ao visitante MUST ser uma versão otimizada (dimensões e peso adequados ao uso), e não o arquivo original de 2250×2250 px.
- **FR-009**: A troca MUST NOT alterar o nome da marca, o título da aba, os demais textos nem o comportamento das páginas.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: 100% das páginas com o cabeçalho exibem o logo oficial na marca, inclusive a página principal.
- **SC-002**: 100% das páginas exibem o logo oficial na aba do navegador; o ícone "TNN" não aparece em nenhuma.
- **SC-003**: O ícone aparece corretamente nos 4 navegadores principais (Chrome, Edge, Firefox, Safari) em teste manual.
- **SC-004**: Zero requisições ao ícone ou ao logo resultam em erro de "não encontrado" após a publicação.
- **SC-005**: O logo do cabeçalho acrescenta no máximo 30 KB ao carregamento da página principal.
- **SC-006**: Em teste com 5 pessoas, todas identificam a aba do "recomenda eu!" entre outras abas abertas em menos de 2 segundos.

## Assumptions

- "Página principal" = página inicial (`/`). Confirmado na clarificação: o logo fica no cabeçalho
  compartilhado e aparece em todas as páginas.
- O logo **complementa** o nome "recomenda eu!" no cabeçalho (o logo não tem texto); o nome
  continua visível.
- Nenhuma outra posição de destaque (ex.: logo grande na seção de abertura da página inicial) faz
  parte deste escopo.
- O arquivo `2250x2250-s-fundo.png` (sem fundo) é a fonte oficial do logo; o
  `2250x2250-s-fundo.ico` (35×35 px) é a referência visual do ícone da aba. O arquivo
  `2250x2250.png` já versionado em `.mine/logo/` não é usado.
- As cores do logo são usadas como estão; não há recoloração para a paleta do tema.
- Ícones para instalação como app (PWA/manifest, ícone de tela inicial do iOS) ficam fora do escopo.
- O título da aba ("recomenda eu!") já foi tratado na feature 020 e não muda aqui.
