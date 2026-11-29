# Feature Specification: Confirmação de E-mail do Cliente

**Feature Branch**: `feat/delete-update-business` (branch atual; nenhuma branch nova criada)

**Created**: 2026-11-28

**Status**: Draft

**Input**: User description: "Confirmação de e-mail. Após o cliente realizar seu cadastro, ele receberá um e-mail no endereço de e-mail informado para confirmação de e-mail. Deve existir uma tela que será exibida quando o cliente clicar no link informado. Comportamento esperado: tela de confirmação será aberta quando o usuário clicar no link enviado para o e-mail dele; front-end envia requisição para API de auth para confirmar o email do cliente; front-end recebe confirmação do backend; usuário é redirecionado para tela de login. Dados da API e payload serão informados no plan." (fonte: `.mine/pagina-confirmacao-email/specify.md`)

## Contexto

Ao concluir o cadastro (feature 004), o cliente é avisado de que precisa confirmar o cadastro pelo
e-mail. O serviço de autenticação envia a ele uma mensagem com um link de confirmação. Hoje não
existe nenhuma página no AchaLocal para receber esse link. Esta feature cria essa página: ao abri-la
pelo link, o sistema pede ao serviço de autenticação que confirme o e-mail do cliente, mostra o
resultado e, em caso de sucesso, leva o cliente à tela de login.

> **Nota**: o endereço exato da página, o formato do link e os dados trocados com o serviço de
> autenticação serão definidos no plano. Esta especificação descreve apenas o comportamento.

## Clarifications

### Session 2026-11-28

- Q: Ao recarregar a página ou reabrir o link após uma confirmação bem-sucedida, a solicitação deve ser reenviada ao serviço? → A: Sim — recarregar/reabrir reenvia e exibe "já confirmado"; SC-004 vale apenas para duplicidade dentro da mesma visita (cliques repetidos, solicitações simultâneas); "voltar" nunca repete (FR-007). Nada é armazenado no navegador (FR-013).
- Q: Como tratar respostas de erro do serviço que não se encaixam nos casos previstos? → A: Erros de servidor, falha de rede e tempo esgotado (15 s) → tela "indisponível" com "tentar novamente"; qualquer outra recusa inesperada → tela "link inválido ou expirado", sem nova tentativa.
- Q: A tela de link inválido/expirado deve oferecer forma de solicitar novo e-mail de confirmação? → A: Não — apenas "ir para o login" e link para a página inicial; a ação de reenvio virá em feature própria.

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Cliente confirma o e-mail e segue para o login (Priority: P1)

O cliente recém-cadastrado abre o e-mail de confirmação e clica no link. A página de confirmação do
AchaLocal abre, indica que a confirmação está em andamento e, assim que o serviço confirma o e-mail,
exibe uma mensagem de sucesso e leva o cliente à tela de login para que ele entre na conta.

**Why this priority**: é o objetivo da feature — sem ela o cliente não tem como concluir a ativação
da conta pelo link recebido.

**Independent Test**: com um link de confirmação válido, abrir a página e verificar que o serviço é
acionado, a mensagem de sucesso aparece e o cliente chega à tela de login.

**Acceptance Scenarios**:

1. **Given** um cliente com link de confirmação válido, **When** ele abre o link, **Then** a página
   de confirmação é exibida no padrão visual do AchaLocal com um indicador de "confirmando seu
   e-mail…" enquanto aguarda a resposta.
2. **Given** a página aberta com um link válido, **When** o serviço confirma o e-mail, **Then** é
   exibida a mensagem de sucesso (a mensagem devolvida pelo serviço ou, na falta dela, "E-mail
   confirmado com sucesso! Você já pode entrar na sua conta.").
3. **Given** a mensagem de sucesso exibida, **When** se passam 3 segundos, **Then** o cliente é
   levado automaticamente à tela de login.
4. **Given** a mensagem de sucesso exibida, **When** o cliente clica em "ir para o login" antes dos
   3 segundos, **Then** é levado imediatamente à tela de login.
5. **Given** o cliente levado ao login após a confirmação, **When** ele usa o botão "voltar" do
   navegador, **Then** a confirmação não é solicitada novamente ao serviço.

---

### User Story 2 - Cliente entende quando a confirmação não é possível (Priority: P2)

Se o link estiver incompleto, inválido, expirado, já tiver sido usado, ou se o serviço estiver
indisponível, o cliente vê uma mensagem clara explicando o problema e o que pode fazer, em vez de
uma tela em branco ou de ser redirecionado sem explicação.

**Why this priority**: falhas no link são comuns (link copiado pela metade, link antigo); sem
mensagem clara o cliente fica sem saber se a conta está ativa.

**Independent Test**: simular as respostas de link inválido/expirado, e-mail já confirmado e serviço
indisponível, além de abrir a página sem os dados do link, e verificar a mensagem de cada caso.

**Acceptance Scenarios**:

1. **Given** a página aberta sem os dados de confirmação no link, **When** ela carrega, **Then** o
   serviço não é acionado e é exibida a mensagem "Link de confirmação inválido. Verifique se você
   copiou o link completo do e-mail."
2. **Given** um link inválido ou expirado, **When** o serviço recusa a confirmação, **Then** é
   exibida a mensagem devolvida pelo serviço (ou "Este link de confirmação é inválido ou expirou.")
   e o cliente não é redirecionado automaticamente.
3. **Given** um e-mail que já foi confirmado antes, **When** o serviço informa isso, **Then** é
   exibida a mensagem devolvida pelo serviço (ou "Seu e-mail já foi confirmado. Você já pode entrar
   na sua conta.") com o botão "ir para o login".
4. **Given** o serviço indisponível ou sem resposta, **When** a confirmação falha, **Then** é exibida
   a mensagem "Não foi possível confirmar seu e-mail agora. Tente novamente em instantes." com o
   botão "tentar novamente".
5. **Given** qualquer mensagem de falha exibida, **When** o cliente olha a página, **Then** há sempre
   uma forma de sair dela (botão "ir para o login" e/ou link para a página inicial).

---

### Edge Cases

- Cliente clica no link duas vezes ou recarrega a página após o sucesso: o serviço trata a segunda
  tentativa como "já confirmado" e a página exibe o cenário 3 da User Story 2.
- Cliente já logado abre o link: a confirmação ocorre normalmente; ao final ele é levado à tela de
  login, que, pela regra da feature 011, o encaminha à área do cliente.
- Cliente clica em "tentar novamente" várias vezes: enquanto uma tentativa está em andamento, o botão
  não fica disponível (a tela volta ao indicador de carregamento), evitando envios duplicados.
- Resposta do serviço demora mais que o normal: o indicador de carregamento permanece; após 15
  segundos sem resposta, a tentativa é tratada como serviço indisponível.
- Link aberto em celular: a página é legível e utilizável em telas pequenas.
- Dados do link nunca são exibidos na tela nem registrados em mensagens de erro.

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: O sistema MUST disponibilizar uma página pública de confirmação de e-mail, acessível
  pelo link enviado ao cliente, sem exigir login.
- **FR-002**: Ao abrir a página, o sistema MUST ler do link os dados de confirmação e, se presentes,
  solicitar automaticamente ao serviço de autenticação a confirmação do e-mail, sem exigir nenhuma
  ação do cliente.
- **FR-003**: Se os dados de confirmação estiverem ausentes no link, o sistema MUST NOT acionar o
  serviço e MUST exibir a mensagem de link inválido.
- **FR-004**: Enquanto aguarda a resposta do serviço, o sistema MUST exibir um indicador de
  carregamento com o texto "confirmando seu e-mail…".
- **FR-005**: Em caso de sucesso, o sistema MUST exibir a mensagem do serviço (ou a mensagem padrão
  de sucesso) e levar o cliente à tela de login após 3 segundos.
- **FR-006**: Na tela de sucesso, o sistema MUST oferecer o botão "ir para o login", que leva o
  cliente imediatamente à tela de login.
- **FR-007**: O redirecionamento ao login MUST substituir a página de confirmação no histórico do
  navegador, de modo que "voltar" não repita a confirmação.
- **FR-008**: Quando o serviço recusar o link (inválido/expirado) ou devolver qualquer outra recusa
  não prevista que não seja erro de servidor, o sistema MUST exibir a mensagem do serviço ou a
  mensagem padrão de link inválido/expirado, sem redirecionar automaticamente e sem oferecer
  "tentar novamente". As ações oferecidas nessa tela MUST ser apenas "ir para o login" e o link para a
  página inicial (nenhuma ação de reenvio de e-mail).
- **FR-009**: Quando o serviço informar que o e-mail já foi confirmado, o sistema MUST exibir a
  mensagem correspondente e o botão "ir para o login".
- **FR-010**: Quando o serviço estiver indisponível (erro de servidor ou falha de rede) ou não
  responder em 15 segundos, o sistema MUST exibir a mensagem de indisponibilidade e o botão "tentar novamente", que repete a solicitação.
- **FR-011**: O sistema MUST impedir solicitações simultâneas de confirmação (nenhuma ação de envio
  disponível enquanto há uma em andamento).
- **FR-012**: Toda tela de falha MUST oferecer ao cliente um caminho de saída (login e/ou página
  inicial).
- **FR-013**: Os dados de confirmação do link MUST NOT ser exibidos na tela, armazenados no
  navegador ou registrados em logs. A entrada de histórico criada pelo próprio navegador ao abrir
  o link é inevitável; ao sair da página pelas ações dela, essa entrada MUST ser substituída.
- **FR-014**: A página MUST seguir a identidade visual do AchaLocal e ser utilizável em telas de
  celular e desktop.

### Key Entities

- **Link de confirmação**: endereço enviado por e-mail ao cliente após o cadastro; carrega os dados
  que identificam a solicitação de confirmação (definidos no plano).
- **Resultado da confirmação**: resposta do serviço de autenticação — sucesso, link inválido/expirado,
  e-mail já confirmado ou falha de comunicação — com uma mensagem opcional a ser exibida.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: Com um link válido, o cliente vê o resultado da confirmação em até 3 segundos após
  abrir a página, em condições normais de rede.
- **SC-002**: 100% das confirmações bem-sucedidas terminam com o cliente na tela de login, sem
  nenhuma ação obrigatória dele além de clicar no link.
- **SC-003**: Em 100% dos casos de falha (link incompleto, inválido, expirado, já usado ou serviço
  indisponível), o cliente vê uma mensagem específica e ao menos uma opção de próxima ação.
- **SC-004**: 0 ocorrências de confirmação solicitada em duplicidade dentro de uma mesma visita à
  página (cliques repetidos nos botões ou solicitações simultâneas) ou ao voltar no histórico após o
  redirecionamento. Recarregar a página ou reabrir o link inicia uma nova visita e pode reenviar a
  solicitação, que o serviço responde como "já confirmado".

## Assumptions

- O e-mail com o link de confirmação é enviado pelo serviço de autenticação; o conteúdo e o envio do
  e-mail estão fora do escopo deste front-end.
- O endereço da página, o formato do link e os dados trocados com o serviço serão definidos no plano,
  conforme indicado pelo cliente.
- O serviço de autenticação devolve respostas distinguíveis para sucesso, link inválido/expirado e
  e-mail já confirmado, possivelmente acompanhadas de uma mensagem em português; quando não houver
  mensagem, são usados os textos padrão desta especificação.
- As mensagens devolvidas pelo serviço nunca contêm os dados do link; o front as exibe sem filtrá-las.
- A confirmação não faz login automático: o cliente entra normalmente pela tela de login existente
  (feature 005).
- Reenvio do e-mail de confirmação está fora do escopo desta feature.
- Modo escuro está fora do escopo, como nas demais telas.
