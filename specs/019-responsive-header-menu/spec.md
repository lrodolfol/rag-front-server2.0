# Feature Specification: Menu do cabeçalho responsivo para celulares

**Feature Branch**: `019-responsive-header-menu`

**Created**: 2026-12-12

**Status**: Draft

**Input**: User description: "o menu não fica responsivo para celulares. Veja o print em `.mine/menu-responsivo/menu.png`. Todos os links ficam um cima do outro. O correto seria aparecer o titulo do sistema: 'acha local'  e os outros menus deveria aparecer depois de clicar num icone Menu Toggle. O Link de 'login' pode ficar visivel sozinho"

## Contexto

Em telas estreitas (smartphone), o cabeçalho do site tenta exibir na mesma linha o nome do sistema
e todos os links de navegação. O resultado (print em `.mine/menu-responsivo/menu.png`) é texto
sobreposto: o nome "AchaLocal" fica encavalado com "testar chatbot", que por sua vez se sobrepõe a
"registrar" e "login", deixando os links ilegíveis e difíceis de tocar.

O cabeçalho é o mesmo em todas as páginas do site (página inicial, chatbot, cadastro, login,
recuperação de senha, confirmação de e-mail, painel do cliente, cadastro e edição do negócio); só
mudam os links exibidos em cada uma. A correção vale, portanto, para todas elas.

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Visitante no celular vê um cabeçalho limpo e abre o menu pelo ícone (Priority: P1)

Um visitante acessa a página inicial pelo celular. No topo ele vê o nome do sistema "AchaLocal"
(com o ícone da marca), o link "login" e um ícone de menu (três linhas). Nada fica sobreposto. Ao
tocar no ícone de menu, aparece a lista com os demais links ("testar chatbot", "registrar"), cada
um em sua linha, legível e fácil de tocar. Ao escolher um link, ele é levado à página e o menu se
fecha.

**Why this priority**: é o defeito relatado. Hoje a navegação no celular está ilegível na página
de entrada do site, que é por onde chegam visitantes e donos de negócio.

**Independent Test**: abrir a página inicial com largura de tela de smartphone (ex.: 360 px),
verificar que o cabeçalho mostra só marca, "login" e ícone de menu sem sobreposição; tocar no ícone
e verificar que "testar chatbot" e "registrar" aparecem e levam às páginas corretas.

**Acceptance Scenarios**:

1. **Given** um visitante na página inicial em tela de smartphone, **When** a página carrega,
   **Then** o cabeçalho exibe, numa única linha e sem sobreposição, o nome "AchaLocal" com o ícone
   da marca, o link "login" e um ícone de menu.
2. **Given** o cabeçalho em tela de smartphone com o menu fechado, **When** o visitante procura
   "testar chatbot" e "registrar", **Then** esses links não estão visíveis no cabeçalho.
3. **Given** o menu fechado, **When** o visitante toca no ícone de menu, **Then** uma lista com
   "testar chatbot" e "registrar" é exibida, cada item com seu ícone e texto, um por linha.
4. **Given** o menu aberto, **When** o visitante toca em "registrar", **Then** ele é levado à tela
   de cadastro de conta e o menu se fecha.
5. **Given** o menu aberto, **When** o visitante toca fora do menu ou pressiona Esc, **Then** o
   menu se fecha sem navegar.
6. **Given** um visitante em tela de smartphone, **When** ele toca em "login" no cabeçalho, **Then**
   é levado à tela de login sem precisar abrir o menu.
7. **Given** um visitante em tela de smartphone, **When** ele toca no nome "AchaLocal", **Then** é
   levado ao topo da página inicial (comportamento atual preservado).

---

### User Story 2 - Desktop continua igual (Priority: P1)

Um visitante em computador (ou tablet em modo paisagem) continua vendo todos os links lado a lado
no cabeçalho, exatamente como hoje, sem ícone de menu.

**Why this priority**: a correção não pode piorar a experiência em telas largas, onde o cabeçalho
já funciona.

**Independent Test**: abrir a página inicial com largura de desktop (ex.: 1280 px) e verificar que
"testar chatbot", "registrar" e "login" aparecem lado a lado e que não há ícone de menu.

**Acceptance Scenarios**:

1. **Given** um visitante em tela de desktop, **When** a página carrega, **Then** todos os links de
   navegação aparecem lado a lado no cabeçalho e o ícone de menu não é exibido.
2. **Given** o menu aberto em tela estreita, **When** a janela é alargada até a largura de desktop,
   **Then** o menu recolhido desaparece e os links voltam a aparecer lado a lado.

---

### User Story 3 - Demais páginas também ficam legíveis no celular (Priority: P2)

Um visitante ou cliente logado navega no celular por outras páginas (chatbot, cadastro, login,
recuperação de senha, confirmação de e-mail, painel, cadastro e edição do negócio). Em todas, o
cabeçalho mostra o nome "AchaLocal" e o ícone de menu, e os links da página (incluindo "sair" nas
páginas do cliente logado) ficam dentro do menu.

**Why this priority**: o mesmo defeito ocorre em qualquer página com mais de um link no cabeçalho,
mas o impacto é menor que na página inicial.

**Independent Test**: em largura de smartphone, abrir o painel do cliente logado, tocar no ícone
de menu e verificar que "Testar Chatbot", "Meus negócios" e "sair" estão no menu e funcionam.

**Acceptance Scenarios**:

1. **Given** um cliente logado no painel em tela de smartphone, **When** a página carrega, **Then**
   o cabeçalho exibe o nome "AchaLocal" e o ícone de menu, sem sobreposição.
2. **Given** o menu aberto no painel, **When** o cliente toca em "sair", **Then** a sessão é
   encerrada exatamente como hoje e o menu se fecha.
3. **Given** uma página cujo cabeçalho tem um único link (ex.: confirmação de e-mail, com só
   "início"), **When** ela é aberta em tela de smartphone, **Then** o cabeçalho continua sem
   sobreposição e o link fica acessível (visível ou pelo menu).

---

### Edge Cases

- **Tela muito estreita (≈ 320 px)**: marca, "login" e ícone de menu ainda cabem numa linha, sem
  quebra e sem sobreposição.
- **Página sem links extras além do destacado**: se não houver nenhum link para recolher, o ícone de
  menu não é exibido (não há menu vazio).
- **Navegação com o menu aberto**: ao mudar de página (por link do menu, pelo botão voltar do
  navegador ou pela marca), o menu fica fechado na página seguinte.
- **Rolagem**: abrir o menu não desloca nem esconde o conteúdo da página de forma permanente; ao
  fechá-lo, a página está no mesmo ponto.
- **Rotação do aparelho**: ao girar o celular para paisagem com largura de desktop, vale o
  comportamento de desktop (US2, cenário 2).

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: Em telas de smartphone, o cabeçalho MUST exibir numa única linha, sem sobreposição de
  textos ou ícones: o nome do sistema "AchaLocal" com o ícone da marca, os links marcados como
  sempre visíveis (FR-004) e um botão com ícone de menu.
- **FR-002**: Em telas de smartphone, os links de navegação não marcados como sempre visíveis —
  incluindo ações extras do cabeçalho como "sair" — MUST ficar ocultos até o usuário acionar o
  botão de menu.
- **FR-003**: Ao acionar o botão de menu, o sistema MUST exibir os links recolhidos em lista
  vertical, cada um com seu ícone e texto atuais, com área de toque confortável para o dedo.
- **FR-004**: Na página inicial, o link "login" MUST permanecer visível no cabeçalho em telas de
  smartphone, fora do menu recolhido. Nas demais páginas, todos os links vão para o menu, a não ser
  que a página defina explicitamente um link como sempre visível.
- **FR-005**: O menu aberto MUST fechar quando o usuário escolher um item, tocar fora dele ou
  pressionar Esc.
- **FR-006**: Cada item do menu MUST manter o mesmo destino e a mesma ação que tem hoje no
  cabeçalho (navegar para a página correspondente ou encerrar a sessão, no caso de "sair").
- **FR-007**: Em telas de desktop, o cabeçalho MUST manter o comportamento atual: todos os links e
  ações lado a lado e nenhum botão de menu.
- **FR-008**: O comportamento MUST ser aplicado a todas as páginas que usam o cabeçalho do site.
- **FR-009**: O botão de menu MUST ser acessível: operável por teclado, com rótulo em português
  para leitores de tela (ex.: "abrir menu") e informando se o menu está aberto ou fechado.
- **FR-010**: Se não houver links a recolher numa página, o botão de menu MUST NOT ser exibido.
- **FR-011**: O visual (cores, tipografia, ícones) MUST seguir a identidade visual e a biblioteca de
  componentes já usadas no site.

### Key Entities

- **Link de navegação do cabeçalho**: texto, ícone e destino exibidos no cabeçalho de cada página;
  passa a ter a indicação de "sempre visível no celular" (verdadeiro apenas para "login" na página
  inicial).

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: Em larguras de tela entre 320 px e 599 px, 0 sobreposições de texto ou ícones no
  cabeçalho em todas as páginas do site.
- **SC-002**: Um visitante no celular chega a qualquer link do cabeçalho em no máximo 2 toques
  (abrir o menu + escolher o item); "login" na página inicial em 1 toque.
- **SC-003**: Em larguras de tela a partir de 600 px, o cabeçalho tem exatamente o mesmo conteúdo
  visível de antes da mudança.
- **SC-004**: 100% dos links e ações presentes hoje no cabeçalho de cada página continuam
  acessíveis e levando ao mesmo destino, tanto no celular quanto no desktop.
- **SC-005**: O menu pode ser aberto, percorrido e fechado usando apenas o teclado.

## Assumptions

- "Título do sistema 'acha local'" refere-se à marca já exibida no cabeçalho, "AchaLocal" com o
  ícone de loja; o texto da marca não muda.
- "Tela de smartphone" = largura de janela abaixo de 600 px (limite usual de celulares em modo
  retrato); a partir disso vale o layout de desktop atual. O limite exato pode ser ajustado no
  planejamento se a marca + links não couberem em tablets estreitos.
- O destaque fora do menu vale só para "login" na página inicial, onde ele aparece hoje; as outras
  páginas não têm link de login no cabeçalho.
- O botão "sair" das páginas do cliente logado é tratado como mais um item do menu recolhido.
- A forma de apresentação do menu aberto (lista suspensa sob o ícone ou painel lateral) fica para o
  planejamento, desde que atenda aos requisitos acima.
- Não há mudança de rotas, textos dos links, nem de regras de autenticação.
