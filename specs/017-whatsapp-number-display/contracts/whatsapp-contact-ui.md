# Contrato de UI: número de WhatsApp

Textos exatos, estrutura e acessibilidade que os testes devem verificar.

## 1. `app-whatsapp-link` (core/contact/whatsapp-link)

```html
<a class="whatsapp-link"
   href="https://wa.me/553591743986"
   target="_blank"
   rel="noopener noreferrer"
   aria-label="Abrir conversa no WhatsApp do Acha Local: (35) 9174-3986">
  <mat-icon svgIcon="chat" aria-hidden="true" />
  <span>(35) 9174-3986</span>
</a>
```

- Sem inputs; valores vêm de `WHATSAPP_CONTACT`.
- Número visível como texto (copiável). Cor via `--app-color-primary`; foco visível padrão.

## 2. Landing: bloco na seção "Como funciona"

Último filho de `.container` em `app-how-it-works-section`, depois de `.natural-language`:

```html
<div class="whatsapp-channel">
  <h3>Prefere o WhatsApp?</h3>
  <p>Mande sua pergunta para o nosso número e receba as indicações direto no seu celular.</p>
  <app-whatsapp-link />
</div>
```

- Textos em `landing-content.ts` (`WHATSAPP_CHANNEL_TITLE`, `WHATSAPP_CHANNEL_TEXT`).
- Passos (1-2-3), bloco "Funciona com linguagem natural." e link "testar agora" ficam como estão.
- Centralizado; legível de 320 px até desktop.

## 3. Chatbot: convite quando o limite é atingido

`app-chat-whatsapp-invite`, no `.footer` de `app-chat-window`, **antes** de `app-chat-composer`, só
quando `store.isBlocked()`:

```html
<p class="whatsapp-invite">
  Continue suas perguntas pelo WhatsApp:
  <app-whatsapp-link />
</p>
```

- Texto em `chatbot-content.ts` (`WHATSAPP_INVITE_TEXT`).
- Visual de aviso: `--app-color-warning-bg` / `--app-color-warning-text`, como `.blocked-hint`.
- A mensagem de aviso no histórico, a dica de bloqueio do composer e o campo desabilitado continuam
  como estão.

| Estado do chat | Convite visível? |
|---|---|
| `idle` (antes de enviar, depois de resposta, depois de erro genérico, servidor ou sem resultado) | não |
| `waiting` | não |
| `blocked` (429, com ou sem texto do servidor) | **sim** |
