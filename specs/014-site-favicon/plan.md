# Implementation Plan: Ícone do Site (Favicon)

**Branch**: `main` (feature dir `014-site-favicon`; nenhuma branch nova criada) | **Date**: 2026-12-05 | **Spec**: [spec.md](./spec.md)

**Input**: Feature specification from `/specs/014-site-favicon/spec.md`

## Summary

Trocar o ícone genérico do Angular (`public/favicon.ico`, 3 imagens 16/32/48) pelo logo da marca fornecido em
`logoIco.ico` (raiz do repo). Esse arquivo é, na verdade, um **PNG 32×32 RGBA com extensão `.ico`**.

Abordagem (ver [research.md](./research.md)):

1. Embrulhar o PNG num **contêiner ICO real** (cabeçalho ICO + 1 entrada com o PNG embutido, formato suportado
   por todos os navegadores atuais) e gravá-lo em `public/favicon.ico`, substituindo o ícone atual. Conversão
   única, feita com um script Node descartável (fora do repo) — sem dependência nova.
2. Em `src/index.html`, manter o `<link rel="icon" type="image/x-icon">` e acrescentar um parâmetro de versão
   (`favicon.ico?v=2`) para furar o cache de favicon de quem já visitou o site.
3. Remover `logoIco.ico` da raiz do repositório (o conteúdo passa a viver em `public/favicon.ico`).

Nenhuma alteração em componentes, rotas, nginx, Dockerfile ou compose.

## Technical Context

**Language/Version**: TypeScript ~6.0 (`strict: true`) — não afetado; mudança só em HTML e asset estático.

**Primary Dependencies**: Angular 22 (builder `@angular/build`, copia `public/**` para a raiz do `dist`).
**Nenhuma dependência nova.** A conversão PNG→ICO usa Node (já exigido pelo build), num script temporário fora do repo.

**Storage**: N/A (arquivo estático).

**Testing**: Validação manual + checagens de build/HTTP descritas em [quickstart.md](./quickstart.md). Sem teste
unitário: não há regra de negócio nem comportamento de componente (Princípio VI; testes artificiais são vetados).

**Target Platform**: Navegadores atuais (Chrome, Edge, Firefox, Safari), desktop e mobile; servido pelo
`nginx:1.29-alpine` da imagem do front.

**Project Type**: Web frontend (SPA Angular).

**Performance Goals**: Ícone < 1 KB (PNG atual: 718 bytes; ICO final ≈ 740 bytes — menor que os 15 KB do atual).

**Constraints**: Caminho `/favicon.ico` deve continuar existindo (navegadores e ferramentas o pedem direto);
um único arquivo de ícone; sem arte nova (spec, Assumptions).

**Scale/Scope**: 1 asset substituído, 1 linha de `index.html` alterada, 1 arquivo removido da raiz.

## Constitution Check

*GATE: Must pass before Phase 0 research. Re-check after Phase 1 design.*

| Princípio | Avaliação | Status |
|---|---|---|
| I. Angular moderno / TS estrito | Nenhum código TS alterado. | ✅ N/A |
| II. Responsabilidade única / por feature | Asset global da app vive em `public/`, padrão já existente. | ✅ |
| III. HTTP tipado | Sem chamadas HTTP. | ✅ N/A |
| IV. Segurança | Asset público e estático; sem dados sensíveis; sem manipulação de DOM. | ✅ |
| V. UX e identidade visual | Reforça a identidade da marca; textos inalterados; funciona em desktop/tablet/smartphone (aba do navegador). Logo "TNN" é a arte fornecida pelo usuário — fora da paleta de componentes, que não se aplica a ícone de marca. | ✅ |
| VI. Testes | Sem regra de negócio; validação por quickstart. Evita teste artificial. | ✅ |
| VII. Simplicidade / dependências | Zero dependências novas; script de conversão descartável; sem manifesto/ícones extras (YAGNI). | ✅ |
| Orientado a especificações | Spec 014 existe; nada fora do escopo é implementado. | ✅ |

**Resultado**: aprovado, sem violações. **Re-check pós-design**: mantido — o design não introduziu código,
dependência nem abstração.

## Project Structure

### Documentation (this feature)

```text
specs/014-site-favicon/
├── plan.md              # Este arquivo
├── research.md          # Phase 0
├── data-model.md        # Phase 1 (asset, sem entidades de dados)
├── quickstart.md        # Phase 1
├── contracts/
│   └── favicon-asset.md # Phase 1: contrato do recurso /favicon.ico e da tag <link>
├── checklists/
│   └── requirements.md
└── tasks.md             # Phase 2 (/speckit-tasks — não criado aqui)
```

### Source Code (repository root)

```text
public/
└── favicon.ico          # SUBSTITUÍDO: ICO contendo o PNG 32×32 do logo
src/
└── index.html           # ALTERADO: href="favicon.ico?v=2"
logoIco.ico              # REMOVIDO da raiz (arquivo de origem; conteúdo migra para public/favicon.ico)
```

Sem alteração: `angular.json` (já copia `public/**`), `docker/nginx/default.conf.template` (o `location /`
com `try_files $uri` já serve `/favicon.ico`; o arquivo tem alterações locais não relacionadas do usuário e
**não deve ser tocado**), `Dockerfile`, compose.

**Structure Decision**: SPA Angular única; o ícone segue a convenção do projeto (`public/` → raiz do `dist`).

## Complexity Tracking

Nenhuma violação a justificar.
