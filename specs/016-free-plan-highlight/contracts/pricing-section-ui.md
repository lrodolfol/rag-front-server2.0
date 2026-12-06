# UI Contract: Seção de planos (`app-pricing-section`)

Contrato de DOM/texto que os testes de componente verificam. Seletores de classe são os usados nos specs.

## Ordem dentro de `<main>` da landing

```text
app-hero-section → app-how-it-works-section → app-pricing-section → app-closing-call-section
```

`app-why-better-section` MUST NOT existir na página (FR-001).

## Estrutura da seção

```html
<section class="pricing" aria-labelledby="pricing-title">
  <h2 id="pricing-title">
    <s>Planos mensais</s><span class="visually-hidden"> (cancelados)</span>
  </h2>
  <app-plan-card [plan]="plan" />
  <mat-card appearance="outlined" class="free-offer">
    <p class="free-offer-label">Grátis</p>
  </mat-card>
</section>
```

## `app-plan-card` (preço)

```html
<p class="price">
  <span class="visually-hidden">preço anterior: </span><s>R$ 9,99/mês</s>
</p>
```

Nome (`h3`), benefícios (`li`) e nota (`.note`) continuam como estão.

## Garantias

| # | Garantia | Requisito |
|---|---|---|
| C1 | `h2 s` tem o texto exato "Planos mensais" | FR-002 |
| C2 | `h2` contém texto oculto que indica cancelamento ("cancelados") | FR-006 |
| C3 | `.price s` tem o texto "R$ 9,99/mês" | FR-005 |
| C4 | `.price` contém o texto oculto "preço anterior:" | FR-006 |
| C5 | `.free-offer` tem o texto "Grátis" e vem **depois** de `app-plan-card` na seção | FR-003 |
| C6 | Nome, benefícios e nota do plano continuam renderizados | FR-005 |
| C7 | Os estilos da seção e do cartão não declaram `animation` nem `transition` | FR-004 |
| C8 | Cores do quadro "Grátis" usam só `var(--app-color-*)` (sem hexadecimal) | FR-007 |
