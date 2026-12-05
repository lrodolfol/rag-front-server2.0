# Research: Ícone do Site (Favicon)

## R1. Formato do arquivo fornecido

- **Fato**: `logoIco.ico` (718 bytes) é um **PNG 32×32 RGBA** com extensão `.ico` (assinatura `\x89PNG`), não um
  contêiner ICO. O ícone atual `public/favicon.ico` é um ICO real com 3 imagens (16, 32, 48), o padrão do Angular.
- **Decision**: Embrulhar o PNG num contêiner ICO válido: cabeçalho de 6 bytes (`reserved=0`, `type=1`,
  `count=1`) + entrada de 16 bytes (largura 32, altura 32, `planes=1`, `bitCount=32`, tamanho do PNG,
  offset 22) + bytes do PNG intactos.
- **Rationale**: ICO com PNG embutido é suportado por Chrome, Edge, Firefox e Safari atuais; o arquivo fica
  coerente com a extensão e o MIME `image/x-icon` que o nginx envia; mantém a qualidade original (sem
  reamostragem).
- **Alternatives considered**:
  - *Copiar o PNG como está para `favicon.ico`*: navegadores costumam detectar o conteúdo, mas é um arquivo
    "mentiroso" (extensão/MIME ≠ conteúdo) e ferramentas de terceiros podem rejeitá-lo.
  - *Publicar `favicon.png` + `<link type="image/png">`*: funciona, mas `/favicon.ico` continuaria exibindo o
    ícone antigo para quem pede o caminho padrão (viola FR-003), ou exigiria dois arquivos.
  - *ImageMagick/`png-to-ico` para gerar 16/32/48*: dependência nova (Princípio VII) e reamostragem de uma arte
    de 32 px não acrescenta qualidade.

## R2. Ferramenta de conversão

- **Decision**: Script Node de poucas linhas, executado uma vez, guardado fora do repo (scratchpad). Só o
  `favicon.ico` resultante é versionado.
- **Rationale**: Node já é pré-requisito do build; nenhum pacote instalado.
- **Alternatives considered**: Python (não garantido no ambiente — no Windows há apenas o atalho da Store);
  script versionado no repo (YAGNI: conversão única).

## R3. Cache de favicon do navegador

- **Fato**: `index.html` é servido com `Cache-Control: no-cache`; `/favicon.ico` cai no `location /` sem
  `expires`, mas navegadores mantêm cache próprio e persistente de favicons.
- **Decision**: Usar `href="favicon.ico?v=2"` no `<link rel="icon">`.
- **Rationale**: Nova URL força o download do ícone novo para visitantes antigos, sem alterar nginx.
- **Alternatives considered**: Renomear o arquivo (quebraria `/favicon.ico` padrão); headers de cache no nginx
  (mexeria num arquivo com alterações locais do usuário e precisaria espelhar no template da raiz do monorepo).

## R4. Rotas profundas

- **Fato**: `<base href="/">` está no `index.html`, então o `href` relativo `favicon.ico?v=2` resolve para
  `/favicon.ico?v=2` em qualquer rota (ex.: `/{hash}/pass-recuvery/{key}`).
- **Decision**: Manter o `href` relativo, como hoje.

## R5. Ícones de alta resolução / manifesto

- **Decision**: Fora do escopo (spec, Assumptions). Não criar `apple-touch-icon` nem `manifest.webmanifest`.
- **Rationale**: Arte disponível só em 32 px; ampliar geraria ícone borrado.
