# Quickstart: validar o destaque "Grátis"

## Pré-requisitos

- Node/npm do projeto instalados (`npm install` já executado).

## 1. Testes automatizados

```bash
npm test
```

Esperado: todos os specs passam, incluindo:
- `landing-page.spec.ts`: seções em `main` = hero, how-it-works, pricing, closing-call (sem why-better).
- `pricing-section.spec.ts`: garantias C1, C2 e C5 de [contracts/pricing-section-ui.md](./contracts/pricing-section-ui.md).
- `plan-card.spec.ts`: garantias C3, C4 e C6.

## 2. Build

```bash
npm run build
```

Esperado: build sem erros nem avisos novos.

## 3. Verificação manual

```bash
npm start
```

Abra `http://localhost:4200/` e confira:

1. Não existe o título "Por que é melhor que o Google?" em lugar nenhum da página (SC-001).
2. Depois de "Como funciona" vem a seção de planos: "Planos mensais" **riscado** → cartão "Essencial" com
   **preço riscado**, benefícios e nota → quadro **"Grátis"** em verde (FR-002, FR-003, FR-005).
3. Nada na seção se move ao rolar ou recarregar a página (FR-004, SC-003).
4. Com as DevTools em modo dispositivo (360 px, 768 px, 1280 px), sem rolagem horizontal e com tudo legível
   (FR-008).
5. Com um leitor de tela (NVDA/Narrador), a seção é lida como "Planos mensais (cancelados)", "preço anterior:
   R$ 9,99 por mês" e "Grátis" (FR-006).
