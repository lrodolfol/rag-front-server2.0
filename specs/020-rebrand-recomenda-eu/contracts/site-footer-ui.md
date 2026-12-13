# Contrato de UI: `SiteFooter` (`features/landing/site-footer`)

Componente sem inputs/outputs (API pública inalterada); usado só pela `LandingPage`.

## Estrutura renderizada

```html
<footer>
  <mat-divider />
  <p>
    © {ano corrente} recomenda eu! — um projeto da
    <a
      href="https://tinosnegocios.com.br"
      target="_blank"
      rel="noopener noreferrer"
      aria-label="TI NOS NEGÓCIOS (abre em nova aba)"
    >TI NOS NEGÓCIOS</a>
  </p>
</footer>
```

## Regras

| # | Regra | Requisito |
|---|---|---|
| F-1 | `p.textContent` normalizado (espaços colapsados) = `© <ano> recomenda eu! — um projeto da TI NOS NEGÓCIOS` | FR-006 |
| F-2 | Ano = `new Date().getFullYear()` no momento da criação do componente (comportamento atual) | FR-006 |
| F-3 | O link tem `href` = `OWNER_COMPANY.websiteUrl`, `target="_blank"` e `rel` contendo `noopener` e `noreferrer` | FR-006a |
| F-4 | `aria-label` começa com o texto visível do link e avisa "abre em nova aba" | FR-006a, WCAG 2.5.3 |
| F-5 | Slogan "diretório local com IA" não aparece no rodapé | FR-006 |
| F-6 | Sem `white-space: nowrap` no parágrafo; legível em 360 px sem rolagem horizontal | SC-005 |
| F-7 | Cor do link via token (`--app-color-primary`); foco visível (sublinhado em `:hover`/`:focus-visible`) | Princípio V |

## Testes esperados (`site-footer.spec.ts`)

- texto completo com ano fixo (relógio falso em 2027, como hoje);
- atributos `href`, `target`, `rel`, `aria-label` do link;
- ausência de "AchaLocal" e de "diretório local com IA".
