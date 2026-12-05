# Data Model: Ícone do Site (Favicon)

Esta feature não envolve dados, entidades de domínio, estado nem persistência. O único "modelo" é o asset estático:

## Asset: Ícone do site

| Atributo | Valor |
|---|---|
| Arquivo no repo | `public/favicon.ico` |
| Caminho público | `/favicon.ico` |
| Formato | Contêiner ICO (tipo 1) com **1** imagem PNG embutida |
| Dimensões | 32 × 32 px, RGBA 8 bits por canal |
| Origem | Bytes do PNG de `logoIco.ico` (fornecido pelo usuário), sem reamostragem |
| Tamanho esperado | 718 bytes do PNG + 22 bytes de cabeçalho = **740 bytes** |

### Regras de validação

- Os 4 primeiros bytes são `00 00 01 00` (ICO) e o campo `count` vale `1`.
- A partir do byte 22, o conteúdo é idêntico, byte a byte, ao `logoIco.ico` original.
- Não deve sobrar nenhuma imagem do ícone antigo do Angular.

Sem transições de estado.
