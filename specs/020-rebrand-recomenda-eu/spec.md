# Feature Specification: Nova marca "recomenda eu!" com crédito à TI NOS NEGÓCIOS no rodapé

**Feature Branch**: `020-rebrand-recomenda-eu`

**Created**: 2026-12-12

**Status**: Draft

**Input**: User description: "Comprei um DNS para meu site (recomendaeu.com.br). Agora o titulo do site será 'recomenda eu!'. Voce deve verificar a aplicação para alterar titulos para esse novo nome.  Detalhe: Esse projeto continua sendo um projeto da empresa 'TI NOS NEGÓCIOS'. Isso deve ser evidenciado explicitamente la no rodapé da página"

## Contexto

O site foi lançado com o nome "AchaLocal" (grafado também "Acha Local"). O dono comprou o domínio
`recomendaeu.com.br` e o produto passa a se chamar **"recomenda eu!"** — grafia exata, em minúsculas
e com ponto de exclamação.

Hoje o nome antigo aparece para o visitante em vários pontos:

- título da aba do navegador, tanto o padrão do site quanto o de cada página (início, chatbot,
  cadastro, login, recuperação e redefinição de senha, confirmação de e-mail, painel "Meus
  negócios", novo negócio, editar negócio);
- marca no cabeçalho, presente em todas as páginas;
- rodapé da página inicial ("© ano AchaLocal — diretório local com IA");
- textos de apoio do login ("Gerencie seus negócios no AchaLocal.") e do cadastro ("Cadastre e
  gerencie seus negócios no AchaLocal.");
- simulação de conversa da seção "como funciona" da página inicial ("AchaLocal · chatbot");
- rótulo acessível do link de WhatsApp ("Abrir conversa no WhatsApp do Acha Local: …");
- nome do assistente no chatbot ("AchaLocalBot": boas-vindas, indicador "está digitando", rótulo da
  conversa).

O produto continua sendo da empresa **TI NOS NEGÓCIOS**, e isso deve ficar explícito no rodapé.

## Clarifications

### Session 2026-12-12

- Q: Qual nome o assistente do chatbot deve ter? → A: "RecomendaEuBot".
- Q: Qual deve ser o título exato da aba na página inicial? → A: "recomenda eu! — diretório local com IA".
- Q: Qual deve ser o texto exato do rodapé da página inicial? → A: "© <ano> recomenda eu! — um projeto da TI NOS NEGÓCIOS" (sem o slogan), com "TI NOS NEGÓCIOS" como link para `https://tinosnegocios.com.br` abrindo em nova aba.
- Q: Como devem ficar os textos de apoio do login e do cadastro, já que o nome termina em "!"? → A: Sem ponto final: "Gerencie seus negócios no recomenda eu!" e "Cadastre e gerencie seus negócios no recomenda eu!".

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Visitante reconhece o site pelo novo nome (Priority: P1)

Um visitante chega pelo endereço `recomendaeu.com.br`. A aba do navegador mostra "recomenda eu!" e o
cabeçalho exibe a marca "recomenda eu!". Ao navegar para chatbot, cadastro, login ou painel, o título
de cada aba segue o padrão "<Página> — recomenda eu!". Em nenhum lugar visível aparece o nome
antigo.

**Why this priority**: é o pedido central. O domínio novo só faz sentido se o site apresentar o mesmo
nome; nome antigo e novo misturados confundem o visitante e enfraquecem a marca.

**Independent Test**: percorrer todas as páginas do site (deslogado e logado) e verificar título da
aba, cabeçalho e textos; nenhuma ocorrência de "AchaLocal"/"Acha Local" visível ou anunciada por
leitor de tela.

**Acceptance Scenarios**:

1. **Given** um visitante na página inicial, **When** ele olha a aba do navegador, **Then** o título
   é "recomenda eu! — diretório local com IA".
2. **Given** qualquer página do site, **When** ela é exibida, **Then** o cabeçalho mostra a marca
   "recomenda eu!" com a grafia exata (minúsculas e "!").
3. **Given** as páginas de chatbot, cadastro, login, recuperação de senha, redefinição de senha,
   confirmação de e-mail, painel, novo negócio e editar negócio, **When** cada uma é aberta,
   **Then** o título da aba segue o padrão "<nome da página> — recomenda eu!".
4. **Given** as telas de login e cadastro, **When** exibidas, **Then** os textos de apoio são
   "Gerencie seus negócios no recomenda eu!" (login) e "Cadastre e gerencie seus negócios no
   recomenda eu!" (cadastro), sem ponto final depois do "!".
5. **Given** a seção "como funciona" da página inicial, **When** a simulação de conversa é exibida,
   **Then** o seu título cita "recomenda eu!".
6. **Given** um usuário de leitor de tela, **When** ele foca o link de WhatsApp, **Then** o rótulo
   anunciado cita "recomenda eu!".

---

### User Story 2 - Rodapé deixa claro que o produto é da TI NOS NEGÓCIOS (Priority: P1)

Um visitante rola até o fim da página inicial e lê no rodapé o nome do produto e, de forma explícita,
que ele é um projeto da empresa TI NOS NEGÓCIOS: "© 2026 recomenda eu! — um projeto da
TI NOS NEGÓCIOS". O nome da empresa é um link que abre o site da TI NOS NEGÓCIOS em nova aba.

**Why this priority**: pedido explícito do dono; associa a marca nova à empresa responsável e dá
credibilidade ao site.

**Independent Test**: abrir a página inicial, rolar até o rodapé e verificar a presença do nome do
produto, do ano corrente e da menção explícita à "TI NOS NEGÓCIOS".

**Acceptance Scenarios**:

1. **Given** a página inicial, **When** o visitante chega ao rodapé, **Then** vê o símbolo ©, o ano
   corrente, "recomenda eu!" e a frase explícita indicando que é um projeto da "TI NOS NEGÓCIOS"
   (nome da empresa em maiúsculas e com acento em "NEGÓCIOS").
2. **Given** a página inicial em um smartphone (ex.: 360 px de largura), **When** o visitante chega
   ao rodapé, **Then** o texto é exibido por completo, legível, sem corte nem rolagem horizontal.
3. **Given** o rodapé da página inicial, **When** o visitante clica em "TI NOS NEGÓCIOS", **Then**
   `https://tinosnegocios.com.br` abre em uma nova aba e a página do recomenda eu! continua aberta
   na aba original.

---

### User Story 3 - Assistente do chatbot com nome alinhado à nova marca (Priority: P2)

Um visitante abre o chatbot e é recebido por um assistente cujo nome acompanha a nova marca. O
mesmo nome aparece no indicador "está digitando" e no rótulo acessível da conversa.

**Why this priority**: o nome antigo dentro do chatbot quebra a consistência, mas o chatbot continua
funcionando; vem depois de títulos e rodapé.

**Independent Test**: abrir o chatbot, verificar a mensagem de boas-vindas, enviar uma pergunta e
verificar o indicador de digitação e o rótulo da conversa.

**Acceptance Scenarios**:

1. **Given** o chatbot aberto, **When** a mensagem de boas-vindas é exibida, **Then** o assistente se
   apresenta como "RecomendaEuBot" (ex.: "👋 Olá! Eu sou o RecomendaEuBot").
2. **Given** uma pergunta enviada, **When** a resposta está sendo gerada, **Then** o indicador de
   digitação usa o mesmo nome do assistente.

---

### Edge Cases

- Usuário que já estava logado antes da mudança MUST continuar logado: a troca de marca não pode
  invalidar a sessão ativa nem forçar novo login.
- Títulos longos de página em abas estreitas: o nome da página vem antes da marca, para que a parte
  distintiva continue visível quando o navegador truncar o título.
- O "!" faz parte do nome e MUST aparecer inclusive em títulos e no meio de frases. Quando o nome
  fecha a frase, o "!" substitui o ponto final (ex.: "Gerencie seus negócios no recomenda eu!"):
  nunca "recomenda eu!.".
- O e-mail de contato exibido no site não muda com esta feature.

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: O site MUST usar "recomenda eu!" (grafia exata: minúsculas, espaço, ponto de
  exclamação) como nome do produto em todo texto visível ao usuário ou anunciado por tecnologias
  assistivas.
- **FR-002**: O título padrão da aba do navegador MUST ser "recomenda eu!"; o título da página
  inicial MUST ser exatamente "recomenda eu! — diretório local com IA".
- **FR-003**: O título da aba de cada página interna (chatbot, cadastro, login, recuperação de senha,
  redefinição de senha, confirmação de e-mail, meus negócios, novo negócio, editar negócio) MUST
  seguir o padrão "<nome da página> — recomenda eu!", mantendo o nome da página atual.
- **FR-004**: A marca exibida no cabeçalho, em todas as páginas, MUST ser "recomenda eu!", mantendo o
  ícone e o comportamento atuais (link para o início).
- **FR-005**: Os textos de apoio MUST ser "Gerencie seus negócios no recomenda eu!" (login) e
  "Cadastre e gerencie seus negócios no recomenda eu!" (cadastro), sem ponto final. A simulação de
  conversa da página inicial e o rótulo acessível do link de WhatsApp MUST citar "recomenda eu!" no lugar do nome antigo.
- **FR-006**: O rodapé da página inicial MUST exibir exatamente "© <ano corrente> recomenda eu! — um
  projeto da TI NOS NEGÓCIOS" (o slogan "diretório local com IA" sai do rodapé).
- **FR-006a**: No rodapé, o texto "TI NOS NEGÓCIOS" MUST ser um link para `https://tinosnegocios.com.br`
  que abre em nova aba, sem dar à página aberta acesso à aba de origem, e com rótulo acessível que
  avisa que abre em nova aba.
- **FR-007**: O assistente do chatbot MUST se chamar "RecomendaEuBot", nome usado de forma
  consistente na boas-vindas, no indicador de digitação e no rótulo da conversa.
- **FR-008**: Após a mudança, nenhum texto visível ou anunciado por leitor de tela MUST conter
  "AchaLocal", "Acha Local" ou "AchaLocalBot".
- **FR-009**: A mudança MUST NOT encerrar sessões ativas nem alterar o comportamento de navegação,
  autenticação ou chat.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: 100% das páginas do site exibem "recomenda eu!" no título da aba e no cabeçalho.
- **SC-002**: 0 ocorrências do nome antigo em textos visíveis ou rótulos acessíveis, verificadas
  percorrendo todas as páginas, deslogado e logado.
- **SC-003**: Um visitante que chega ao rodapé da página inicial identifica, em até 5 segundos de
  leitura, que o produto pertence à TI NOS NEGÓCIOS.
- **SC-004**: Usuários logados antes da publicação continuam logados após ela (0 logouts forçados
  pela mudança).
- **SC-005**: O rodapé é legível sem rolagem horizontal em larguras de 360 px a desktop.

## Assumptions

- "Título do site" foi interpretado como tudo que nomeia o produto para o visitante: títulos das abas,
  marca do cabeçalho, rodapé e textos que citam o nome, não só a tag de título.
- O rodapé existente fica apenas na página inicial; a menção à TI NOS NEGÓCIOS vai nele. Criar rodapé
  nas demais páginas está fora do escopo.
- Identificadores internos que o usuário não vê (ex.: chave de armazenamento da sessão de login)
  permanecem como estão, para não deslogar ninguém.
- O e-mail de contato (domínio da TI NOS NEGÓCIOS) não muda.
- Ícone da marca e favicon continuam os atuais; logotipo novo, se houver, será outra feature.
- A configuração do domínio `recomendaeu.com.br` no servidor (DNS, certificado TLS, endereço do site
  usado em e-mails e CORS) fica fora deste repositório do front e é tratada no stack de produção.
- O slogan "diretório local com IA" sai do rodapé e continua só no título da aba da página inicial.
- E-mails enviados pelo sistema (confirmação, recuperação de senha) e respostas da API do RAG que
  citem o nome antigo pertencem a outros serviços e ficam fora do escopo deste front.
