# Research: Logo oficial na página principal e no ícone da aba

## R1. Arquivos de origem

- **Fatos**:
  - `.mine/logo/2250x2250-s-fundo.png`: PNG 2250×2250 RGBA, fundo transparente, ≈ 280 KB. Símbolo
    (pino + 5 pontos conectados) com margem transparente de ~7 % em cada lado.
  - `.mine/logo/2250x2250-s-fundo.ico`: ICO real (`type=1`) com **uma** imagem BMP 32 bpp de 35×35 px
    (5 242 bytes).
  - `public/favicon.ico` atual: logo "TNN" (feature 014), referenciado como `favicon.ico?v=2`.
- **Decision**: Gerar os dois assets publicados a partir do **PNG** (maior resolução). O `.ico` de
  35 px é só referência visual (clarificação Q1).
- **Rationale**: reduzir de 2250 px para 16–96 px dá resultado nítido; ampliar/reduzir o de 35 px
  produziria tamanhos não inteiros (35→32, 35→16) com borrão.
- **Alternatives considered**: usar o `.ico` de 35 px como está (rejeitado em Q1); reamostrar o `.ico`
  (pior qualidade que partir do PNG).

## R2. Enquadramento (margem transparente)

- **Decision**: Recortar para a caixa delimitadora dos pixels não transparentes, centralizada num
  quadrado, deixando ~4 % de respiro, antes de redimensionar.
- **Rationale**: a 16 px, cada pixel de margem conta; sem o recorte o símbolo ocuparia ~13 px e as
  linhas finas sumiriam. No cabeçalho, o símbolo fica com o mesmo peso visual do texto da marca.
- **Alternatives considered**: manter a margem original (símbolo pequeno e pouco legível na aba).

## R3. Ferramenta de conversão

- **Fato**: não há Pillow, ImageMagick nem `cwebp` no ambiente; `System.Drawing` funciona no
  PowerShell 7 (Windows) — verificado.
- **Decision**: Script PowerShell único, guardado no scratchpad (fora do repo), que:
  1. carrega o PNG, recorta (R2) e redimensiona com `HighQualityBicubic` + `PixelOffsetMode.HighQuality`,
     preservando o canal alfa;
  2. salva `public/images/brand-logo.png` (96×96);
  3. gera PNGs 16/32/48 em memória e monta `public/favicon.ico` (cabeçalho ICO de 6 bytes + 3 entradas
     de 16 bytes + PNGs embutidos).
- **Rationale**: zero dependência nova (Princípio VII); conversão é única, como na feature 014.
- **Alternatives considered**: pacote npm `sharp`/`png-to-ico` (dependência nova sem necessidade);
  ferramenta online (envia o logo para terceiros); script versionado (YAGNI).

## R4. Formato e tamanho do logo do cabeçalho

- **Decision**: PNG 96×96 px exibido a 32×32 CSS px (cobre telas até 3× de densidade), com
  `width="32" height="32"` no `<img>`.
- **Rationale**: transparência garantida, suporte universal, peso estimado < 10 KB (meta SC-005:
  ≤ 30 KB). Atributos de dimensão reservam o espaço → sem salto de layout, inclusive se o arquivo
  falhar (edge case da spec).
- **Alternatives considered**:
  - *WebP*: menor, mas não há encoder disponível sem dependência nova; ganho de poucos KB.
  - *SVG*: ideal para nitidez, mas não temos o vetor original; vetorizar à mão alteraria a arte.
  - *Registrar como `mat-icon` SVG*: exige SVG (idem).
  - *`srcset` 1×/2×/3×*: três arquivos para economizar ~5 KB; não se justifica.

## R5. Acessibilidade

- **Decision**: `<img alt="">` (decorativo) dentro do link da marca; o nome acessível continua sendo o
  texto "recomenda eu!".
- **Rationale**: o logo não tem texto; descrevê-lo ("logo recomenda eu!") faria o leitor de tela repetir
  o nome (FR-004, cenário 4 da US1). Mesmo padrão do `mat-icon aria-hidden="true"` atual.

## R6. Cache do favicon

- **Decision**: Substituir `public/favicon.ico` e mudar o `<link rel="icon">` para `favicon.ico?v=3`.
- **Rationale**: mesma estratégia da feature 014 (R3 de lá): URL nova força o download para quem tinha o
  "TNN" em cache; `/favicon.ico` padrão também passa a entregar o logo novo. `index.html` já é
  `no-cache` no nginx.
- **Alternatives considered**: renomear o arquivo (quebra `/favicon.ico`); headers no nginx (exigiria
  mexer nos dois templates idênticos sem necessidade).

## R7. Onde guardar o caminho do logo

- **Decision**: `export const BRAND_LOGO_PATH = 'images/brand-logo.png';` em `core/branding/brand.ts`.
- **Rationale**: `brand.ts` já é a "fonte única" da marca (feature 020); trocar o logo no futuro = trocar o
  arquivo ou esta constante. Caminho relativo resolve via `<base href="/">` em qualquer rota.
- **Alternatives considered**: caminho literal no template (espalha dado de marca); `mat-icon` registrado
  (ver R4).

## R8. Ícone `storefront`

- **Fato**: além do cabeçalho, é usado em `chat-window-header` e `business-empty-state`.
- **Decision**: manter o ícone registrado; trocar apenas o uso na marca do cabeçalho.
- **Rationale**: escopo da spec é a marca do cabeçalho e o favicon (FR-009: não alterar o resto).
