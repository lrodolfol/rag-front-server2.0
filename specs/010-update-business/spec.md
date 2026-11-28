# Feature Specification: Edição do Negócio do Cliente

**Feature Branch**: `feat/delete-update-business`

**Created**: 2026-11-28

**Status**: Draft

**Input**: User description: "Atualizar negócio de cliente. Criar tela para atualizar o negócio do cliente. Comportamento esperado: Cliente já logado, clica no ícone 'editar' e é redirecionado para tela de editar o negócio. A tela já possui os dados do cliente e dados do negócio, é necessário somente puxar as informações. Use a tela de cadastro e os campos como exemplo, mas crie outra tela. Deixe os campos pré-preenchidos com os dados atuais. Assim, o cliente edita somente o que for necessário. Endereço de API e payload serão mostrados no 'plan'." (fonte: `.mine/update-business/specify.md`)

## Contexto

A área do cliente (`/dashboard`, feature 006) mostra o cartão do negócio do cliente com a ação
"Editar", que hoje leva a uma página "em breve". O cadastro de negócio (`/dashboard/new`, features
007 e 008) já existe com o formulário completo. Esta feature cria uma **tela própria de edição**,
separada da tela de cadastro, mas com os mesmos campos, regras e identidade visual. A tela abre com
os campos **pré-preenchidos com os dados atuais do negócio**, para que o cliente altere somente o
que precisar. Cada cliente tem um e somente um negócio, então a edição é sempre sobre o negócio do
cliente autenticado.

## Clarifications

### Session 2026-11-28

- Q: Na edição, a "Descrição rápida" (`descricao`) deve continuar opcional como no cadastro, apesar do exemplo de erro 400 do PUT indicar "Informe a descrição do negócio."? → A: Sim — mantém-se opcional (até 150), igual ao cadastro; campo vazio é enviado sem valor (`null`). Uma eventual rejeição do serviço segue a User Story 5, cenário 2.

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Editar os dados do negócio (Priority: P1)

O cliente autenticado com negócio aciona "Editar" no cartão do negócio, vê o formulário de edição
com os dados atuais já preenchidos, altera o que deseja e salva. O negócio é atualizado e o cliente
volta à área do cliente, que exibe os dados atualizados.

**Why this priority**: é o objetivo central da feature; sem ela o cliente não consegue corrigir ou
atualizar as informações que aparecem no diretório e no chatbot.

**Independent Test**: entrar com um cliente que tem negócio, acionar "Editar", conferir que os
campos mostram os dados atuais, alterar um campo, salvar e verificar que a área do cliente mostra o
dado alterado.

**Acceptance Scenarios**:

1. **Given** um cliente autenticado com negócio na área do cliente, **When** aciona "Editar" no
   cartão do negócio, **Then** é levado à tela de edição de negócio.
2. **Given** a tela de edição aberta, **When** os dados do negócio são carregados, **Then** todos
   os campos (nome, descrição rápida, descrição completa, endereço, e-mail e telefone) aparecem
   preenchidos com os valores atuais do negócio; o telefone aparece com a máscara de exibição.
3. **Given** um campo opcional sem valor no negócio atual, **When** a tela é aberta, **Then** esse
   campo aparece vazio (sem textos como "null" ou "undefined").
4. **Given** o cliente alterou ao menos um campo com valor válido, **When** aciona "Salvar
   alterações", **Then** o negócio é atualizado, o cliente é levado imediatamente a `/dashboard`,
   que exibe os dados atualizados e um aviso temporário "Negócio atualizado com sucesso.".
5. **Given** o envio em andamento, **When** o cliente observa o formulário, **Then** vê um
   indicador de envio e não consegue enviar novamente até a resposta chegar.

---

### User Story 2 - Validação dos dados editados (Priority: P1)

O cliente recebe orientações claras, em português, quando deixa um campo obrigatório vazio ou
informa um valor em formato inválido, antes de qualquer envio — com as mesmas regras do cadastro.

**Why this priority**: a edição não pode deixar o negócio em estado inválido ou incompleto no
diretório; a constitution exige validações com mensagens amigáveis.

**Independent Test**: apagar campos obrigatórios e informar valores inválidos em cada campo,
verificando as mensagens e que nada é enviado.

**Acceptance Scenarios**:

1. **Given** o cliente apagou o conteúdo de um campo obrigatório, **When** aciona "Salvar
   alterações", **Then** nada é enviado, o campo é destacado com mensagem em português e o foco vai
   para o primeiro campo inválido.
2. **Given** um e-mail em formato inválido, **When** o cliente sai do campo ou tenta salvar,
   **Then** vê a mensagem "Informe um e-mail válido.".
3. **Given** um telefone com quantidade de dígitos inválida, **When** o cliente sai do campo ou
   tenta salvar, **Then** vê a mensagem "Informe um telefone válido com DDD.".
4. **Given** um campo com texto acima do tamanho máximo, **When** o cliente digita, **Then** vê o
   limite de caracteres e não consegue salvar até corrigir.
5. **Given** os dados atuais do negócio violam alguma regra do formulário (ex.: cadastrados antes
   de uma regra existir), **When** a tela é aberta, **Then** os valores são exibidos como estão e a
   mensagem do campo aparece quando o cliente interage com ele ou tenta salvar.

---

### User Story 3 - Cancelar a edição sem perder dados por engano (Priority: P2)

O cliente pode desistir da edição e voltar à área do cliente. Se já tiver alterado algo, o sistema
pede confirmação antes de descartar as alterações.

**Why this priority**: evita perder alterações por um clique acidental, mantendo o mesmo padrão do
cadastro.

**Independent Test**: abrir a edição, acionar "← Voltar" sem alterar nada e depois com alterações,
verificando a confirmação e o resultado de cada opção.

**Acceptance Scenarios**:

1. **Given** a tela de edição sem nenhuma alteração em relação aos dados atuais, **When** o cliente
   aciona "← Voltar", **Then** é levado a `/dashboard` sem confirmação e nada é alterado.
2. **Given** a tela de edição com ao menos um campo diferente dos dados atuais, **When** o cliente
   aciona "← Voltar", **Then** vê a confirmação "Descartar as alterações?" com as ações
   "Descartar" e "Continuar editando"; "Descartar" leva a `/dashboard` sem alterar o negócio e
   "Continuar editando" fecha a confirmação mantendo as alterações.
3. **Given** o cliente alterou um campo e depois o devolveu ao valor original, **When** aciona
   "← Voltar", **Then** é tratado como sem alterações (não há confirmação).

---

### User Story 4 - Acesso restrito ao dono do negócio (Priority: P1)

Somente clientes autenticados que possuem negócio acessam a tela de edição. Visitantes sem sessão
são levados ao login; clientes sem negócio são levados à área do cliente.

**Why this priority**: requisito de segurança não negociável da constitution e regra de domínio
(não há o que editar sem negócio).

**Independent Test**: abrir a tela de edição pelo endereço sem sessão, com sessão expirada e com um
cliente sem negócio, verificando o redirecionamento em cada caso.

**Acceptance Scenarios**:

1. **Given** nenhuma sessão, sessão expirada ou corrompida, **When** o visitante abre a tela de
   edição, **Then** a sessão inválida é descartada e ele é levado a `/login` sem ver o formulário.
2. **Given** um cliente autenticado sem negócio, **When** abre a tela de edição (por endereço
   digitado, link, recarregamento ou botões voltar/avançar), **Then** é levado a `/dashboard` sem
   ver o formulário.
3. **Given** os dados do negócio sendo carregados, **When** a tela é aberta, **Then** é exibido um
   indicador de carregamento no lugar do formulário.
4. **Given** não é possível carregar os dados do negócio (serviço indisponível, sem resposta em até
   30 segundos ou erro), **When** o cliente abre a tela de edição, **Then** vê a mensagem "Não foi
   possível carregar seus dados agora. Tente novamente em instantes." com o botão "Tentar
   novamente", e o formulário não é exibido.
5. **Given** o formulário aberto, **When** o serviço responde que a sessão não é mais aceita (ao
   carregar ou ao salvar), **Then** a sessão é descartada e o cliente é levado a `/login`.

---

### User Story 5 - Tratar falha ao salvar as alterações (Priority: P2)

Se o serviço não conseguir concluir a atualização, o cliente vê uma mensagem em português, mantém as
alterações já digitadas e pode tentar novamente.

**Why this priority**: evita perda do trabalho digitado; a constitution exige tratamento de erros
em português sem detalhes técnicos.

**Independent Test**: simular indisponibilidade do serviço, rejeição dos dados e negócio
inexistente no envio, verificando a mensagem, a preservação dos dados e o comportamento.

**Acceptance Scenarios**:

1. **Given** o serviço indisponível, sem resposta em até 30 segundos ou com erro inesperado,
   **When** o cliente salva, **Then** vê a mensagem "Não foi possível atualizar seu negócio agora.
   Tente novamente em instantes.", as alterações permanecem no formulário e ele pode salvar
   novamente.
2. **Given** o serviço rejeita os dados informados, **When** o cliente salva, **Then** vê a
   mensagem "Verifique os dados informados e tente novamente." e as alterações permanecem no
   formulário; nenhum campo é destacado com base na resposta do serviço.
3. **Given** o negócio não existe mais (ex.: excluído em outra aba), **When** o cliente salva,
   **Then** vê a mensagem "Seu negócio não foi encontrado." e é levado a `/dashboard`.

---

### Edge Cases

- Cliente dá duplo clique em "Salvar alterações": apenas um envio é feito.
- Cliente aciona "Salvar alterações" sem ter alterado nada: nenhum envio é feito e o botão permanece
  indisponível enquanto não houver alteração.
- Cliente altera um campo apenas adicionando espaços no início/fim: após a remoção dos espaços, o
  valor é igual ao atual e não conta como alteração.
- Cliente apaga um campo opcional (e-mail, telefone ou descrição rápida) que tinha valor: a remoção
  conta como alteração e o campo é enviado sem valor (`null`), como no cadastro; se o serviço
  rejeitar, aplica-se a User Story 5, cenário 2.
- Cliente sai da página durante o envio: o envio em andamento não gera erros visíveis; o resultado é
  refletido na próxima abertura da área do cliente.
- Sessão expira enquanto o cliente edita: ao salvar, a sessão é descartada e ele é levado a
  `/login` (as alterações são perdidas; aceitável nesta versão).
- Negócio excluído em outra aba enquanto a edição está aberta: tratado pela User Story 5,
  cenário 3.
- Telefone atual guardado só com dígitos (ex.: `35995678901`): é exibido com a máscara
  (`(35) 99567-8901`); telefone colado com formatação diferente segue as mesmas regras do cadastro.
- Textos longos (nome, endereço, descrição): o formulário e a contagem de caracteres não quebram o
  layout, sem rolagem horizontal.
- Telas pequenas (smartphone): os campos ficam em uma coluna, com botões acessíveis sem rolagem
  horizontal.

## Requirements *(mandatory)*

### Functional Requirements

**Rota e acesso**

- **FR-001**: O sistema MUST disponibilizar uma tela de edição de negócio própria, separada da tela
  de cadastro, no endereço `/dashboard/edit`, como parte da área do cliente.
- **FR-002**: A ação "Editar" do cartão do negócio na área do cliente MUST levar à tela de edição
  (substituindo a página "em breve" atual); o endereço antigo de edição MUST continuar válido,
  levando à nova tela.
- **FR-003**: A tela de edição MUST seguir as mesmas regras de acesso de `/dashboard` (sessão
  guardada, completa e não expirada); caso contrário, a sessão inválida é descartada e o visitante
  é levado a `/login`, sem ver o formulário.
- **FR-004**: O formulário MUST ser exibido somente a clientes que comprovadamente possuem negócio;
  clientes sem negócio MUST ser levados a `/dashboard`, em toda forma de navegação.
- **FR-005**: Enquanto os dados do negócio são carregados, MUST ser exibido um indicador de
  carregamento; em falha do carregamento, MUST ser exibida a mensagem de erro com "Tentar
  novamente" (User Story 4, cenário 4).

**Formulário**

- **FR-006**: O formulário MUST conter os mesmos campos, rótulos, obrigatoriedade e limites do
  cadastro de negócio (feature 007, FR-007): "Nome do negócio" (obrigatório, 2 a 100), "Descrição
  rápida" (opcional, até 150), "Descrição completa" (obrigatório, 20 a 1000), "Endereço completo"
  (obrigatório, 5 a 200), "E-mail" (opcional, formato válido, até 150) e "Telefone" (opcional, 10
  ou 11 dígitos com DDD, com máscara automática). Campos opcionais vazios MUST ser enviados sem
  valor (`null`), como no cadastro — inclusive a "Descrição rápida".
- **FR-007**: Todos os campos MUST ser pré-preenchidos com os valores atuais do negócio do cliente
  ao abrir a tela; campos sem valor atual MUST aparecer vazios.
- **FR-008**: O sistema MUST validar cada campo com as mesmas regras e mensagens do cadastro, ao
  sair do campo e ao tentar salvar; nenhum envio MUST ocorrer enquanto houver campo inválido, e o
  foco MUST ir para o primeiro campo inválido ao tentar salvar.
- **FR-009**: Espaços no início e no fim de todos os campos MUST ser removidos antes da validação
  final, da comparação com os dados atuais e do envio.
- **FR-010**: A ação "Salvar alterações" MUST ficar indisponível enquanto os valores do formulário
  forem iguais aos dados atuais do negócio.
- **FR-011**: A página MUST seguir o layout da tela de cadastro, com título "Editar negócio",
  campos agrupados em "Informações básicas", "Endereço" e "Contato", a ação principal "Salvar
  alterações" — fixa na tela, sempre visível durante a rolagem — e a ação "← Voltar", que leva a
  `/dashboard` sem alterar nada.
- **FR-012**: Se algum campo estiver diferente dos dados atuais, "← Voltar" MUST antes pedir
  confirmação ("Descartar as alterações?" — "Descartar" / "Continuar editando"); a confirmação MUST
  ser acessível por teclado e leitores de tela. Outras formas de sair da página (links do
  cabeçalho, botão voltar do navegador) NÃO pedem confirmação nesta versão.

**Envio**

- **FR-013**: Ao salvar dados válidos e alterados, o sistema MUST solicitar ao serviço a
  atualização do negócio do cliente autenticado, enviando os dados completos do formulário. O
  endereço e o formato da solicitação serão definidos no plano de implementação.
- **FR-014**: Durante o envio, o sistema MUST exibir um indicador de envio e impedir novos envios.
- **FR-015**: Em caso de sucesso, o sistema MUST levar o cliente imediatamente a `/dashboard`, que
  exibe os dados atualizados e um aviso temporário "Negócio atualizado com sucesso.". O aviso MUST
  desaparecer sozinho após cerca de 5 segundos, MUST poder ser fechado pelo cliente (inclusive por
  teclado), MUST ser anunciado a leitores de tela e MUST NOT reaparecer ao recarregar `/dashboard`.
- **FR-016**: Em falha, o sistema MUST exibir a mensagem correspondente (User Story 5), sem
  códigos, status técnicos, mensagens brutas do serviço ou identificadores de rastreamento, e MUST
  preservar as alterações digitadas. Sem resposta em até 30 segundos MUST ser tratado como falha.
- **FR-017**: Quando o serviço indicar que o negócio não existe, o sistema MUST exibir "Seu negócio
  não foi encontrado." e levar o cliente a `/dashboard`.
- **FR-018**: Quando o serviço indicar que a sessão não é mais aceita, o sistema MUST descartar a
  sessão e levar o cliente a `/login`.

**Layout, segurança e acessibilidade**

- **FR-019**: A página MUST manter o cabeçalho da área do cliente ("Testar Chatbot", "Meus
  negócios", "Sair") e a identidade visual do projeto.
- **FR-020**: A página MUST exibir um título da aba do navegador identificando a edição de negócio
  no AchaLocal.
- **FR-021**: A página MUST funcionar em desktop, tablet e smartphone (320 px a 1920 px), sem
  rolagem horizontal.
- **FR-022**: Toda solicitação ao serviço MUST se identificar com a credencial da sessão; a
  credencial MUST NOT aparecer no endereço da página, na tela, em armazenamento persistente ou no
  console.
- **FR-023**: O sistema MUST NOT escrever mensagens, erros ou logs no console do navegador.
- **FR-024**: Todos os campos MUST ter rótulos acessíveis, ser operáveis por teclado e ter as
  mensagens de erro associadas ao campo; os estados de carregamento, envio, sucesso e erro MUST ser
  anunciados a leitores de tela.
- **FR-025**: Todos os textos exibidos ao cliente MUST estar em português.

### Key Entities

- **Sessão do cliente**: credencial, expiração e identificação do cliente (feature 005); libera o
  acesso e identifica de quem é o negócio editado.
- **Negócio**: estabelecimento do cliente no diretório — nome, descrição rápida, descrição
  completa, endereço, e-mail e telefone. Relação 1:1 com o cliente. As datas de
  criação/atualização são definidas pelo serviço.
- **Dados atuais do negócio**: os valores carregados ao abrir a tela; servem para pré-preencher o
  formulário e para detectar se houve alteração.
- **Estado da página de edição**: carregando, formulário disponível, enviando, sucesso, erro de
  carregamento, erro de envio.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: Um cliente com negócio consegue alterar um campo e salvar em menos de 1 minuto,
  partindo da área do cliente.
- **SC-002**: Em 100% das aberturas da tela de edição por clientes com negócio, todos os campos
  aparecem preenchidos com os dados atuais, sem que o cliente precise digitar novamente os dados
  que não quer alterar.
- **SC-003**: Em 100% das tentativas de abrir a tela de edição sem sessão válida, o visitante é
  levado ao login sem ver o formulário; em 100% das tentativas por clientes sem negócio, ele é
  levado à área do cliente.
- **SC-004**: Em 100% dos casos de teste com dados inválidos, nenhum envio é feito e o cliente vê
  mensagem em português junto a cada campo com problema.
- **SC-005**: Em 100% dos casos de teste de falha ao salvar, o cliente vê mensagem em português sem
  detalhes técnicos, mantém as alterações e consegue tentar novamente; a página nunca fica presa no
  estado de envio.
- **SC-006**: Após uma atualização bem-sucedida, os dados atualizados aparecem na área do cliente em
  até 3 segundos em condições normais de rede.
- **SC-007**: Zero envios duplicados gerados por cliques repetidos e zero envios quando não há
  alteração.
- **SC-008**: A página é utilizável em larguras de 320 px a 1920 px, sem rolagem horizontal.

## Assumptions

- **Endereço da tela**: `/dashboard/edit`, por consistência com `/dashboard/new`; o endereço atual
  de edição (`/editar-negocio`) passa a levar à nova tela. Pode ser ajustado no plano.
- **Origem dos dados**: os dados do negócio são obtidos da mesma consulta do negócio do cliente já
  usada pela área do cliente (feature 006). Se a área do cliente já tiver os dados carregados, eles
  podem ser reaproveitados; ao abrir a tela pelo endereço ou recarregar, os dados são consultados
  novamente.
- **Campos e regras**: idênticos ao cadastro (features 007 e 008), incluindo nomes de dados enviados
  ao serviço; endereço e formato exatos da atualização serão definidos no plano.
- **Envio completo**: a atualização envia todos os campos do formulário (não somente os alterados),
  salvo definição diferente no plano.
- **Tela separada**: a edição é uma tela nova; partes do cadastro (campos, validações, máscara de
  telefone, confirmação de descarte) podem ser reaproveitadas, sem transformar a tela de cadastro
  em tela de edição.
- **Aviso de sucesso**: mesmo padrão de aviso temporário usado após o cadastro (feature 007).
- **Tempo máximo de espera**: 30 segundos, padrão do projeto.
- **Sessão**: armazenamento apenas da sessão da aba, conforme features 005 e 006.
- **Fora do escopo**: edição de imagem/logo; histórico de alterações; edição simultânea com
  resolução de conflitos (a última gravação prevalece); edição dos dados da conta do cliente;
  confirmação de saída por links do cabeçalho ou botão voltar do navegador; modo escuro.
