# Feature Specification: Recuperação de Senha do Cliente

**Feature Branch**: `feat/password-recuver` (branch atual; nenhuma branch nova criada)

**Created**: 2026-11-29

**Status**: Draft

**Input**: User description: "Recuperação de senha. O cliente deve ter a opção de recuperar a senha caso tenha esquecido. Link 'Esqueci minha senha' na tela de login, ao lado do botão de login, que leva à tela de recuperação de senha. Nessa tela o cliente informa o e-mail cadastrado; o front-end envia a solicitação ao back-end, que envia um e-mail com um link para redefinir a senha. O link leva a uma tela de redefinição, onde o cliente informa a nova senha e a confirmação (devem ser idênticas). O front-end envia a solicitação ao back-end, que atualiza a senha. Dados de payload e endereços serão mostrados no plan." (fonte: `.mine/recuperacao-de-senha/specify.md`)

## Contexto

Hoje o cliente entra no AchaLocal pela tela de login (feature 005) e não tem como recuperar o acesso
se esquecer a senha. Esta feature cria o caminho completo: um link "Esqueci minha senha" na tela de
login, uma tela para pedir o link de redefinição pelo e-mail cadastrado e uma tela, aberta pelo link
recebido, para definir a nova senha.

> **Nota**: o formato do link e os dados trocados com o serviço de autenticação serão definidos no
> plano. Esta especificação descreve apenas o comportamento.

## Clarifications

### Session 2026-11-29

- Q: Se um cliente ainda logado neste navegador redefinir a senha pelo link, o que acontece com a sessão atual? → A: Após a troca bem-sucedida, a sessão deste navegador é encerrada e o cliente é levado ao login. (Ajustado após a análise: a sessão existe por aba, então o encerramento vale para a aba em que a senha foi redefinida; ver FR-012.)
- Q: Os dados do link devem ser retirados da barra de endereço depois de lidos? → A: Sim, logo após a leitura; ao recarregar, a tela mostra "link inválido" e orienta a abrir o link do e-mail de novo ou pedir outro.
- Q: O que o cliente vê quando o serviço recusa um envio por excesso de tentativas? → A: A mensagem "Muitas tentativas. Aguarde alguns minutos e tente novamente.", mantendo o que foi digitado e o botão disponível, nas duas telas.
- Q: Depois da confirmação na tela de recuperação, como o cliente pede o link de novo? → A: A confirmação substitui o formulário e oferece "voltar ao login" e "enviar para outro e-mail ou tentar de novo", que reabre o formulário.
- Q: O texto da confirmação do pedido é fixo no front-end ou o devolvido pelo serviço? → A: O devolvido pelo serviço; o texto padrão é usado só quando ele não vier.

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Cliente pede o link de redefinição de senha (Priority: P1)

O cliente que esqueceu a senha clica em "Esqueci minha senha" na tela de login, informa o e-mail
cadastrado na tela de recuperação e envia. A tela confirma que, se o e-mail estiver cadastrado, um
link de redefinição será enviado em instantes.

**Why this priority**: é a porta de entrada da recuperação; sem o pedido não existe link para
redefinir a senha.

**Independent Test**: partir da tela de login, seguir o link, enviar um e-mail e verificar que o
serviço é acionado uma vez e que a mensagem de confirmação aparece.

**Acceptance Scenarios**:

1. **Given** a tela de login, **When** o cliente olha a área do botão de login, **Then** vê ao lado
   dele o link "Esqueci minha senha".
2. **Given** a tela de login, **When** o cliente clica em "Esqueci minha senha", **Then** é levado à
   tela de recuperação de senha, sem que o formulário de login seja enviado ou validado.
3. **Given** a tela de recuperação, **When** o cliente informa um e-mail em formato válido e envia,
   **Then** a solicitação é enviada ao serviço, com indicador de envio em andamento.
4. **Given** a solicitação aceita pelo serviço, **When** a resposta chega, **Then** é exibida a
   mensagem devolvida pelo serviço (ou "Se o e-mail estiver cadastrado, enviaremos um link para
   redefinir a senha em instantes.") no lugar do formulário, com as ações "voltar ao login" e
   "enviar para outro e-mail ou tentar de novo".
5. **Given** o campo de e-mail vazio ou em formato inválido, **When** o cliente tenta enviar,
   **Then** o serviço não é acionado e o campo mostra a mensagem de validação.
6. **Given** o serviço recusa o e-mail informando um erro no campo, **When** a resposta chega,
   **Then** a mensagem do serviço é exibida junto ao campo de e-mail.
7. **Given** o serviço indisponível, **When** o envio falha, **Then** é exibida uma mensagem de
   indisponibilidade, o e-mail digitado é mantido e o cliente pode enviar de novo.

---

### User Story 2 - Cliente define a nova senha pelo link recebido (Priority: P1)

O cliente abre o e-mail, clica no link e chega à tela de redefinição. Informa a nova senha e a
confirmação, envia, vê a mensagem de sucesso e segue para o login para entrar com a nova senha.

**Why this priority**: é o que de fato devolve o acesso ao cliente. Junto com a User Story 1 forma o
mínimo utilizável da feature.

**Independent Test**: abrir a tela com um link válido, informar duas senhas iguais e verificar que o
serviço recebe os dados do link e a nova senha, que o sucesso é exibido e que o cliente chega ao
login.

**Acceptance Scenarios**:

1. **Given** um link de redefinição completo, **When** o cliente o abre, **Then** vê a tela com os
   campos "nova senha" e "confirmar nova senha", sem precisar estar logado.
2. **Given** duas senhas idênticas que atendem às regras de senha, **When** o cliente envia,
   **Then** a nova senha é enviada ao serviço junto com os dados do link.
3. **Given** senhas diferentes, **When** o cliente tenta enviar, **Then** o serviço não é acionado e
   é exibida a mensagem "As senhas não são iguais."
4. **Given** uma senha que não atende às regras, **When** o cliente tenta enviar, **Then** o serviço
   não é acionado e o campo informa a regra não atendida.
5. **Given** a troca aceita pelo serviço, **When** a resposta chega, **Then** é exibida a mensagem de
   sucesso e, após 3 segundos ou ao clicar em "ir para o login", o cliente é levado ao login.

---

### User Story 3 - Cliente entende quando a redefinição não é possível (Priority: P2)

Se o link estiver incompleto, inválido, expirado ou já usado, ou se o serviço estiver indisponível,
o cliente vê o que aconteceu e o que pode fazer.

**Why this priority**: links antigos ou cortados são comuns; sem orientação o cliente continua sem
acesso e não sabe que pode pedir outro link.

**Independent Test**: abrir a tela com link incompleto e simular recusa do link, erro de validação e
serviço indisponível, verificando a mensagem e a próxima ação de cada caso.

**Acceptance Scenarios**:

1. **Given** um link sem todos os dados necessários (ou a tela recarregada), **When** a tela
   carrega, **Then** o formulário não é oferecido, o serviço não é acionado e é exibida a mensagem de link inválido com a opção de
   pedir um novo link.
2. **Given** um link inválido, expirado ou já usado, **When** o serviço recusa a troca, **Then** é
   exibida a mensagem do serviço (ou "Este link de redefinição é inválido ou expirou.") com a opção
   de pedir um novo link.
3. **Given** o serviço recusa a nova senha por uma regra própria, **When** a resposta chega, **Then**
   a mensagem do serviço é exibida junto ao campo correspondente e o cliente pode corrigir e reenviar.
4. **Given** o serviço indisponível ou sem resposta, **When** o envio falha, **Then** é exibida uma
   mensagem de indisponibilidade e o cliente pode enviar de novo sem reabrir o link.

---

### Edge Cases

- Clique repetido no botão de envio (nas duas telas): enquanto há uma solicitação em andamento, o
  botão não fica disponível.
- Serviço sem resposta por 15 segundos: tratado como indisponibilidade.
- Recusa por excesso de tentativas (nas duas telas): é exibida a mensagem própria desse caso, não a
  de indisponibilidade nem a de link inválido.
- E-mail não cadastrado: a tela exibe a mesma confirmação de um e-mail cadastrado.
- E-mail com espaços nas pontas: os espaços são removidos antes do envio.
- Recarregar a tela de redefinição antes do envio: como os dados já saíram do endereço, é exibida a
  mensagem de link inválido, com a orientação de abrir o link do e-mail de novo ou pedir outro.
- Voltar no navegador depois da troca bem-sucedida: a troca não é reenviada e o formulário preenchido
  não reaparece.
- Cliente já logado: ao acessar a tela de recuperação, é encaminhado à área do cliente (regra da
  feature 011); o link de redefinição, porém, abre normalmente. A sessão é mantida enquanto a troca
  não for aceita e é encerrada nesta aba quando for aceita. Sessões abertas em outras abas não são
  afetadas por este front-end.
- Cliente já logado com link recusado: "pedir um novo link" segue a regra da feature 011 e leva à
  área do cliente. É o comportamento aceito para este caso.
- Sair da tela de redefinição com o envio em andamento: a solicitação é cancelada no front-end. O
  serviço pode já ter trocado a senha, e a sessão local não é encerrada (limitação aceita).
- Telas pequenas: o link "Esqueci minha senha" e o botão de login continuam legíveis e acionáveis,
  podendo quebrar em linhas.

## Requirements *(mandatory)*

### Functional Requirements

**Tela de login**

- **FR-001**: A tela de login MUST exibir, ao lado do botão de login, o link "Esqueci minha senha",
  que leva à tela de recuperação de senha.

**Solicitação do link**

- **FR-002**: O sistema MUST oferecer uma tela de recuperação de senha, sem exigir login, com um
  campo de e-mail, um botão de envio e um caminho de volta ao login.
- **FR-003**: O e-mail MUST ser obrigatório, ter formato válido e respeitar o mesmo limite de tamanho
  da tela de login.
- **FR-004**: Ao enviar um e-mail válido, o sistema MUST solicitar ao serviço de autenticação o envio
  do link de redefinição.
- **FR-005**: Em caso de aceite, o sistema MUST exibir a mensagem devolvida pelo serviço (ou, se ela
  não vier, "Se o e-mail estiver cadastrado, enviaremos um link para redefinir a senha em
  instantes."). O front-end MUST NOT acrescentar nada que revele se o e-mail está cadastrado. A
  confirmação MUST substituir o formulário e oferecer "voltar ao login" e "enviar para outro e-mail
  ou tentar de novo"; esta última MUST reabrir o formulário.
- **FR-006**: Quando o serviço devolver erro de validação do e-mail, o sistema MUST exibir a mensagem
  junto ao campo.

**Redefinição da senha**

- **FR-007**: O sistema MUST oferecer uma tela de redefinição de senha, acessível pelo link enviado
  por e-mail, sem exigir login.
- **FR-008**: O sistema MUST ler do link os dados de redefinição e enviá-los junto com a nova senha;
  se algum estiver ausente, MUST NOT oferecer o formulário nem acionar o serviço. Logo após a
  leitura, MUST retirar esses dados da barra de endereço sem deixar o endereço completo como entrada
  anterior no histórico, mantendo-os apenas em memória para o envio e os reenvios.
- **FR-009**: A tela MUST ter os campos "nova senha" e "confirmar nova senha", ambos obrigatórios,
  ocultos por padrão e com opção de exibir o conteúdo.
- **FR-010**: A nova senha MUST seguir as mesmas regras do cadastro: mínimo de 8 caracteres, ao menos
  uma letra e um número, e o mesmo limite máximo.
- **FR-011**: O sistema MUST NOT enviar a solicitação enquanto a nova senha e a confirmação não forem
  idênticas.
- **FR-012**: Em caso de sucesso, o sistema MUST exibir a mensagem do serviço (ou "Senha redefinida
  com sucesso! Entre com a nova senha.") e levar o cliente ao login após 3 segundos, oferecendo
  também o botão "ir para o login". Se houver sessão ativa nesta aba, o sistema MUST
  encerrá-la assim que a troca for aceita, para que o login seja exibido; recusa ou falha MUST NOT
  encerrar a sessão.
- **FR-013**: Quando o serviço recusar o link, o sistema MUST exibir a mensagem correspondente e a
  ação de pedir um novo link.

**Comuns às duas telas**

- **FR-014**: O sistema MUST indicar o envio em andamento e impedir solicitações simultâneas.
- **FR-015**: Em erro de servidor, falha de rede ou ausência de resposta em 15 segundos, o sistema
  MUST exibir mensagem de indisponibilidade e permitir novo envio, mantendo o que foi digitado.
- **FR-018**: Quando o serviço recusar o envio por excesso de tentativas, o sistema MUST exibir
  "Muitas tentativas. Aguarde alguns minutos e tente novamente.", manter o que foi digitado e deixar
  o botão de envio disponível, sem contagem regressiva.
- **FR-016**: Senhas e dados do link MUST NOT ser armazenados no navegador, exibidos em mensagens ou
  registrados em logs.
- **FR-017**: As telas MUST ter design equivalente ao das telas de login e cadastro, usar as cores
  principais do sistema, exibir textos em português e funcionar em celular, tablet e desktop.

### Key Entities

- **Pedido de recuperação**: o e-mail informado pelo cliente para receber o link.
- **Link de redefinição**: endereço enviado por e-mail que carrega os dados que identificam o pedido
  de redefinição (definidos no plano).
- **Nova senha**: senha escolhida pelo cliente e sua confirmação; usada apenas para o envio.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: A partir da tela de login, o cliente chega à tela de recuperação com um único clique e
  pede o link em menos de 1 minuto.
- **SC-002**: Com o link em mãos, o cliente define a nova senha e chega ao login em menos de
  2 minutos, sem ajuda de suporte.
- **SC-003**: Para a mesma resposta do serviço, a tela exibida a um pedido aceito é idêntica para
  e-mails cadastrados e não cadastrados em 100% dos casos.
- **SC-004**: 0 solicitações enviadas com senhas divergentes, fora das regras ou em duplicidade por
  cliques repetidos.
- **SC-005**: Em 100% dos casos de falha, o cliente vê uma mensagem específica e ao menos uma opção
  de próxima ação.

## Assumptions

- O serviço devolve a mesma mensagem de aceite para e-mails cadastrados e não cadastrados; essa
  neutralidade é responsabilidade dele.
- O envio do e-mail, a geração do link, sua validade e o uso único são responsabilidade do serviço de
  autenticação e estão fora do escopo deste front-end.
- A validade do link é verificada somente no envio da nova senha; não há checagem ao abrir a tela.
- As regras de senha são as já usadas no cadastro (feature 004).
- A redefinição não faz login automático: o cliente entra pela tela de login existente.
- Este front-end encerra apenas a sessão da própria aba (FR-012), pois a sessão existe por aba.
  Invalidar sessões de outras abas ou dispositivos é responsabilidade do serviço, se aplicável.
- Os tempos de redirecionamento (3 segundos) e de espera (15 segundos) seguem a confirmação de e-mail
  (feature 012).
- Trocar a senha estando logado e modo escuro estão fora do escopo.
