# Quickstart: validar o ícone do site

Pré-requisitos: Node e dependências instaladas (`npm install`); Docker opcional (cenário 3).

## 1. Asset no repositório

```bash
file public/favicon.ico        # esperado: MS Windows icon resource - 1 icon, 32x32
wc -c public/favicon.ico       # esperado: 740
test ! -e logoIco.ico && echo "origem removida da raiz"
grep -n 'rel="icon"' src/index.html   # esperado: href="favicon.ico?v=2"
```

Regras de bytes: ver [data-model.md](./data-model.md#regras-de-validação).

## 2. Build de produção

```bash
npm run build
ls dist/ragFront/browser/favicon.ico
grep -o 'favicon.ico?v=2' dist/ragFront/browser/index.html
```

Esperado: o arquivo existe no `dist` e o `index.html` gerado referencia `favicon.ico?v=2`.

## 3. Servido pelo nginx (contrato)

```bash
docker build -t rag-front-favicon-test .
docker run --rm -d -p 8088:80 --name favicon-test rag-front-favicon-test
curl -sI http://localhost:8088/favicon.ico        # 200, Content-Type image/x-icon
curl -s  http://localhost:8088/favicon.ico | wc -c   # 740 (não é o HTML da SPA)
docker stop favicon-test
```

## 4. Navegadores (US1, US2, SC-001/SC-002)

Com `npm start` (ou o container do cenário 3), em Chrome, Edge, Firefox e Safari:

1. Abrir `/` → aba mostra o logo "TNN".
2. Navegar para `/chatbot`, `/login`, `/register`, `/forgot-password`, `/dashboard` e um link profundo
   (ex.: `/abc/pass-recuvery/xyz`) → o ícone permanece o logo.
3. Adicionar a página aos favoritos → o favorito exibe o logo.
4. Visitante com o ícone antigo em cache: recarregar → aparece o novo (efeito do `?v=2`).
