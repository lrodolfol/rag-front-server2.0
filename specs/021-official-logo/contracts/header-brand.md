# Contract: Marca do cabeçalho (`app-site-header`)

Contrato de UI. As entradas e saídas do componente (`navigationItems`, `actions`, `actionSelected`) **não mudam**.

## Estrutura renderizada (layouts largo e compacto)

```html
<a class="brand" href="/">
  <img class="brand-logo" src="images/brand-logo.png" alt="" width="32" height="32" />
  recomenda eu!
</a>
```

| Regra | Requisito |
|---|---|
| Exatamente um `img.brand-logo` dentro do link da marca, em todos os layouts | FR-001, FR-002 |
| `src` = `BRAND_LOGO_PATH` | R7 |
| `alt=""` (decorativo); o texto do link continua sendo `BRAND_NAME` | FR-004 |
| `width`/`height` = 32 declarados (espaço reservado mesmo se o arquivo falhar) | Edge case "falha ao carregar" |
| Nenhum `mat-icon[svgIcon="storefront"]` dentro da marca | FR-001 |
| Link continua apontando para `/` e rolando para o topo ao clicar | US1 cenário 3, FR-009 |

## Estilo

- `.brand-logo`: `width: 32px; height: 32px; object-fit: contain; flex-shrink: 0;`
- Alinhamento vertical pelo `inline-flex`/`align-items: center` já existente em `.brand`; `gap` de 8 px mantido.
- Sem cor nova nem valor hexadecimal (Princípio V).
