# Data Model: Logo oficial

Não há dados de negócio nem persistência. Os "dados" são assets estáticos e uma constante de marca.

## Asset: Logo do cabeçalho

| Campo | Valor |
|---|---|
| Arquivo | `public/images/brand-logo.png` → servido em `/images/brand-logo.png` |
| Origem | `.mine/logo/2250x2250-s-fundo.png`, recortado (research R2) |
| Formato | PNG RGBA, fundo transparente |
| Dimensões | 96×96 px (exibido a 32×32 CSS px) |
| Peso | ≤ 30 KB (SC-005); alvo < 10 KB |

**Validação**: assinatura PNG (`\x89PNG`), largura = altura = 96, canal alfa presente, cantos transparentes.

## Asset: Ícone da aba (favicon)

| Campo | Valor |
|---|---|
| Arquivo | `public/favicon.ico` (substitui o "TNN") → `/favicon.ico` |
| Origem | mesmo recorte do logo (research R2); referência visual `.mine/logo/2250x2250-s-fundo.ico` |
| Formato | contêiner ICO (`reserved=0`, `type=1`, `count=3`) com PNG RGBA embutido em cada entrada |
| Entradas | 16×16, 32×32, 48×48 (nessa ordem), `planes=1`, `bitCount=32` |
| Peso | ≤ 15 KB |

**Validação**: cabeçalho `00 00 01 00 03 00`; cada entrada aponta para bytes que começam com `\x89PNG` e
têm as dimensões declaradas; offsets + tamanhos não ultrapassam o arquivo.

## Constante: `BRAND_LOGO_PATH`

| Campo | Valor |
|---|---|
| Local | `src/app/core/branding/brand.ts` |
| Tipo | `string` (const) |
| Valor | `'images/brand-logo.png'` (relativo; resolvido por `<base href="/">`) |

**Regra**: único ponto de referência ao logo no código; templates não repetem o caminho.

## Relações

```text
.mine/logo/2250x2250-s-fundo.png ──(script único, fora do repo)──► public/images/brand-logo.png ◄── BRAND_LOGO_PATH ◄── SiteHeader
                                  └────────────────────────────────► public/favicon.ico ◄── <link rel="icon" href="favicon.ico?v=3">
```
