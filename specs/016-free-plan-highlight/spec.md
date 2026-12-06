# Feature Specification: Destaque "Grátis" na seção de planos da página inicial

**Feature Branch**: `016-free-plan-highlight`

**Created**: 2026-12-05

**Status**: Draft

**Input**: User description: "Dentro da pagina inicial, existe uma area 'Por que é melhor que o Google?' e uma area de 'Planos mensais'. O objetivo é remover a area 'Por que é melhor que o Google?' e colocar um risco em 'Planos mensais' (como se fosse algo cancelado) para logo abaixo ter um 'Grátis'. Isso gera uma animação para o cliente usar a aplicação."

## Clarifications

### Session 2026-12-05

- Q: O destaque "Grátis" deve ser animado? → A: Não. Sem nenhuma animação; apenas um novo quadro (cartão) estático dizendo "Grátis", logo abaixo do título "Planos mensais" riscado. O "animação" da descrição original significa "animar/incentivar o cliente", não efeito visual.
- Q: O que fazer com o cartão atual do plano "Essencial" agora que existe o quadro "Grátis"? → A: Manter o cartão "Essencial" com o preço riscado e o quadro "Grátis" logo abaixo dele.

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Visitante percebe que o uso é gratuito (Priority: P1)

Um visitante (dono de negócio em potencial) rola a página inicial e chega à seção de planos. O título
"Planos mensais" aparece riscado, como uma oferta cancelada, e logo abaixo há um novo quadro dizendo
"Grátis". O visitante entende imediatamente que pode usar o serviço sem pagar e se sente incentivado
a se cadastrar.

**Why this priority**: é o objetivo central da mudança — comunicar gratuidade de forma clara para
aumentar a adesão.

**Independent Test**: abrir a página inicial, rolar até a seção de planos e verificar que "Planos
mensais" está riscado, que o quadro "Grátis" aparece logo abaixo e que nenhum valor cobrado é
apresentado como vigente.

**Acceptance Scenarios**:

1. **Given** um visitante na página inicial, **When** ele chega à seção de planos, **Then** o título
   "Planos mensais" é exibido com um risco horizontal (tachado) e um quadro com o texto "Grátis"
   aparece imediatamente abaixo dele.
2. **Given** a seção de planos exibida, **When** o visitante observa o cartão do plano "Essencial",
   **Then** o cartão continua visível com nome e benefícios, o preço mensal aparece riscado (não como
   valor vigente) e o quadro "Grátis" fica logo abaixo do cartão.
3. **Given** a seção de planos exibida, **When** o visitante observa a seção, **Then** nenhum
   elemento da seção é animado (risco e quadro já aparecem no estado final).
4. **Given** um visitante usando leitor de tela, **When** ele chega à seção de planos, **Then** é
   anunciado que os planos mensais foram cancelados/substituídos e que o uso é gratuito (o risco não
   é transmitido apenas visualmente).

---

### User Story 2 - Página inicial sem a seção "Por que é melhor que o Google?" (Priority: P2)

O visitante percorre a página inicial e não encontra mais a seção "Por que é melhor que o Google?".
A sequência de seções fica: apresentação → como funciona → planos (Grátis) → chamada final → rodapé.

**Why this priority**: simplifica a página e aproxima o destaque "Grátis" do conteúdo explicativo,
mas é independente da comunicação de gratuidade.

**Independent Test**: abrir a página inicial e confirmar que o título "Por que é melhor que o
Google?" e seu conteúdo não aparecem em nenhum tamanho de tela, e que as demais seções continuam na
ordem esperada.

**Acceptance Scenarios**:

1. **Given** um visitante na página inicial, **When** ele percorre toda a página, **Then** a seção
   "Por que é melhor que o Google?" não é exibida.
2. **Given** a seção removida, **When** a página é exibida, **Then** a seção "Como funciona" é
   seguida diretamente pela seção de planos, sem espaços vazios ou quebras de layout.

---

### Edge Cases

- Telas estreitas (smartphone): título riscado e quadro "Grátis" permanecem legíveis, sem estouro
  horizontal.
- Links ou âncoras internas que apontavam para a seção removida (se existirem) não devem levar a
  destino inexistente.

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: A página inicial MUST NOT exibir a seção "Por que é melhor que o Google?" nem seu
  conteúdo.
- **FR-002**: A seção de planos MUST exibir o título "Planos mensais" com aparência de riscado
  (tachado), comunicando que a cobrança mensal foi cancelada.
- **FR-003**: A seção de planos MUST exibir um novo quadro (cartão) com o texto "Grátis" em destaque,
  usando a cor primária da identidade visual. A ordem na seção MUST ser: título "Planos mensais"
  riscado → cartão "Essencial" (preço riscado) → quadro "Grátis".
- **FR-004**: A seção de planos MUST NOT conter animações ou transições; todo o conteúdo é exibido
  de forma estática.
- **FR-005**: O cartão do plano "Essencial" MUST permanecer na seção, com o preço mensal riscado para
  não contradizer a mensagem "Grátis"; nome e benefícios do cartão MUST continuar visíveis.
- **FR-006**: O conteúdo da seção MUST ser compreensível por tecnologias assistivas: o estado
  "cancelado" do plano mensal e a gratuidade MUST ser transmitidos em texto, não apenas pelo estilo
  visual.
- **FR-007**: Todos os textos novos MUST estar em português e seguir a paleta e a tipografia
  existentes do site.
- **FR-008**: A seção MUST funcionar corretamente em desktop, tablet e smartphone.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: Em 100% dos carregamentos da página inicial, a seção "Por que é melhor que o Google?"
  está ausente.
- **SC-002**: Em teste com visitantes, pelo menos 9 em cada 10 identificam em até 5 segundos, ao ver
  a seção de planos, que o uso é gratuito.
- **SC-003**: A seção de planos exibe 0 animações; o quadro "Grátis" fica visível assim que a seção
  aparece na tela.
- **SC-004**: A taxa de cliques em "registrar" a partir da página inicial aumenta em relação ao
  período anterior à mudança (meta: +20% em 30 dias).

## Assumptions

- "Grátis" é uma mensagem de marketing da página inicial; não há alteração em cobrança, cadastro ou
  regras de negócio no backend (hoje não existe cobrança implementada).
- O texto "cancele quando quiser" pode permanecer ou ser removido a critério do
  design, desde que não sugira cobrança vigente.
- O conteúdo da seção removida não será reaproveitado em outra parte do site.
- A navegação do cabeçalho não possui link para a seção removida; nenhuma alteração de menu é
  necessária.
