# Quickstart: validar o número de WhatsApp no site

Contrato de referência: [contracts/whatsapp-contact-ui.md](./contracts/whatsapp-contact-ui.md).

## 1. Testes automatizados

```bash
npm test
```

Esperado: todos verdes, inclusive os specs novos/alterados listados em [research.md](./research.md) R-07.

## 2. Página inicial (US1)

1. `npm start` e abrir `http://localhost:4200/`.
2. Rolar até "Como funciona" e conferir: os 3 passos e o bloco "Funciona com linguagem natural."
   continuam iguais. Abaixo deles aparece "Prefere o WhatsApp?" com `(35) 9174-3986`.
3. Clicar no número e conferir que abre uma nova aba em `https://wa.me/553591743986`, com a landing
   ainda aberta na aba original.
4. Repetir com o DevTools em 360 px, 768 px e 1280 px de largura e conferir que nada quebra.

## 3. Conferir o número real (antes do deploy)

Abrir `https://wa.me/553591743986` num celular com WhatsApp e confirmar que a conversa aberta é a da
instância do Acha Local. Se não for, corrigir `nationalNumber` em `src/app/core/contact/whatsapp-contact.ts`
(ex.: 11 dígitos com o 9 extra); exibição e link se ajustam sozinhos.

## 4. Chat ao atingir o limite (US2)

O limite da rag-api está desligado (`MAX_MESSAGES_PER_WINDOW = -1`), então simule o 429:

- **Opção A (rag-api local)**: ligar temporariamente um limite baixo na rag-api e enviar mensagens até
  bloquear.
- **Opção B (DevTools)**: em `/chatbot`, usar *Network → Override/Block* ou um mock que responda
  `POST /chat` com status `429`.

Esperado:
1. Aparece o aviso de limite no histórico e o campo fica desabilitado, como antes.
2. Acima do campo aparece "Continue suas perguntas pelo WhatsApp:" com `(35) 9174-3986`. Clicar no
   número abre `wa.me` em nova aba.
3. Forçar um 500 ou cortar a rede: aparece o erro genérico e **não** aparece o número.
