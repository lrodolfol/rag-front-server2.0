# Feature Specification: Exibir o número de WhatsApp que recebe as perguntas

**Feature Branch**: `017-whatsapp-number-display`

**Created**: 2026-12-12

**Status**: Draft

**Input**: User description: "O site precisa informar o numero de whatsapp que receberá as perguntas. Ele deve ficar na área de 'como funciona' e aparecer no /chat quando o usuário atingir o rate-limite. o numero real pode ficar fixo no código e será informado no plano"

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Visitante descobre que pode perguntar pelo WhatsApp (Priority: P1)

Um visitante da página inicial chega à seção "Como funciona" e, além dos passos já existentes, vê o
número de WhatsApp do Acha Local que recebe perguntas. Ele entende que pode fazer a mesma busca
direto pelo WhatsApp e, ao tocar no número, abre uma conversa com esse contato.

**Why this priority**: é o ponto de maior visibilidade do produto; divulgar o canal WhatsApp ali
amplia o alcance do serviço para quem prefere não usar o chat do site.

**Independent Test**: abrir a página inicial, rolar até "Como funciona" e verificar que o número
aparece formatado, com um texto explicando que ele recebe perguntas, e que tocar/clicar nele abre
uma conversa de WhatsApp com esse número.

**Acceptance Scenarios**:

1. **Given** um visitante na página inicial, **When** ele chega à seção "Como funciona", **Then** vê
   o número de WhatsApp em formato brasileiro legível (ex.: `(11) 99999-0000`) acompanhado de um texto
   curto dizendo que ele pode enviar sua pergunta por lá.
2. **Given** o número visível na seção, **When** o visitante toca/clica nele, **Then** é aberta (em
   nova aba/aplicativo) uma conversa de WhatsApp com esse número, sem sair da página inicial.
3. **Given** um visitante em smartphone, tablet ou desktop, **When** ele visualiza a seção, **Then** o
   número fica legível e acessível sem quebrar o layout.

---

### User Story 2 - Usuário bloqueado no chat continua pelo WhatsApp (Priority: P2)

Um usuário conversa com o chatbot do site (página `/chatbot`) até atingir o limite de mensagens. Em
vez de ficar sem saída, o aviso de limite atingido informa o número de WhatsApp para que ele continue
fazendo suas perguntas por lá.

**Why this priority**: evita perder o usuário justamente no momento em que ele está engajado; depende
do mesmo número da US1, mas pode ser entregue e testada separadamente.

**Independent Test**: simular a resposta de limite atingido no chat e verificar que o aviso exibido
contém o número de WhatsApp e que tocar/clicar nele abre a conversa de WhatsApp.

**Acceptance Scenarios**:

1. **Given** um usuário no chat, **When** o serviço responde que o limite de mensagens foi atingido,
   **Then** a conversa exibe o aviso de limite e, junto dele, um convite para continuar pelo
   WhatsApp com o número visível.
2. **Given** o aviso de limite com o número, **When** o usuário toca/clica no número, **Then** é
   aberta (em nova aba/aplicativo) uma conversa de WhatsApp com esse número.
3. **Given** um usuário no chat, **When** ocorre qualquer outro erro (falha genérica, sem resultados,
   mensagem do servidor que não seja de limite), **Then** o número de WhatsApp **não** é exibido.
4. **Given** um usuário que ainda não atingiu o limite, **When** ele usa o chat normalmente, **Then**
   o número de WhatsApp não aparece na tela do chat.

---

### Edge Cases

- O aviso de limite traz um texto próprio vindo do servidor: o convite com o número de WhatsApp é
  exibido mesmo assim, além do texto do servidor.
- O dispositivo não tem WhatsApp instalado: o link abre a versão web do WhatsApp; o número continua
  visível como texto, para ser copiado ou anotado.
- O limite é atingido mais de uma vez na mesma sessão (ex.: após recarregar e voltar a ser
  bloqueado): o convite aparece a cada novo aviso de limite, sem duplicar dentro do mesmo aviso.
- Leitores de tela: o número e o link devem ter rótulo acessível que diga que se trata do WhatsApp.

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: O site MUST exibir, na seção "Como funciona" da página inicial, o número de WhatsApp
  que recebe perguntas, com um texto curto em português explicando que o visitante pode enviar sua
  pergunta por esse número.
- **FR-002**: O site MUST exibir o mesmo número na tela do chat **somente** quando o usuário atingir
  o limite de mensagens, junto ao aviso de limite atingido.
- **FR-003**: Em ambos os locais, o número MUST ser apresentado em formato brasileiro legível
  (DDD entre parênteses e hífen) e MUST ser um link que abre uma conversa de WhatsApp com esse
  número em nova aba/aplicativo, sem perder a página atual.
- **FR-004**: O número MUST ter uma única fonte de verdade no site: os dois locais exibem sempre o
  mesmo valor, e trocá-lo exige alteração em um só lugar.
- **FR-005**: O número MUST NOT aparecer no chat em erros que não sejam de limite atingido.
- **FR-006**: O link MUST ter descrição acessível indicando que abre o WhatsApp do Acha Local.
- **FR-007**: A exibição MUST funcionar em desktop, tablet e smartphone, seguindo a identidade visual
  existente (paleta e componentes oficiais).

### Key Entities

- **Contato de WhatsApp do Acha Local**: número único (país + DDD + número) usado tanto para exibição
  formatada quanto para abrir a conversa. Valor fixo no site; o número real será informado no plano
  de implementação.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: 100% das visualizações da seção "Como funciona" exibem o número de WhatsApp, em todos
  os tamanhos de tela suportados.
- **SC-002**: 100% dos avisos de limite atingido no chat exibem o número de WhatsApp; 0% dos demais
  avisos de erro o exibem.
- **SC-003**: Um usuário consegue sair do aviso de limite e abrir a conversa de WhatsApp com 1 toque.
- **SC-004**: O número exibido é idêntico nos dois locais em 100% das verificações.

## Assumptions

- "/chat" na descrição refere-se à página do chatbot do site (rota `/chatbot`); o caminho `/chat` é o
  da API do chat, não uma tela.
- O número é fixo no site (não vem de API nem de configuração de ambiente); o valor real será
  informado no plano de implementação.
- Tocar no número abre a conversa de WhatsApp sem mensagem pré-preenchida.
- Na seção "Como funciona", o número entra como complemento aos passos existentes, sem remover nem
  reordenar os cards atuais.
- O comportamento atual de bloqueio do chat ao atingir o limite (campo de mensagem desabilitado e
  dica de recarregar a página) permanece; apenas se acrescenta o convite para o WhatsApp.
- Não há alteração no back-end nem no número/instância de WhatsApp em si — apenas a divulgação no
  front-end.
