# Contract: saudação na área do cliente (UI)

**Componente**: `DashboardPage` (`features/dashboard/dashboard-page.{ts,html,scss}`).

## Estrutura

```html
<div class="titles">
  <!-- só quando greeting() !== null -->
  <p class="greeting">Olá, Maria!</p>
  <h1>Meus negócios</h1>
  <p class="subtitle">Gerencie os negócios que você cadastrou no diretório.</p>
</div>
```

- O `<h1>` continua sendo "Meus negócios" (título da página não muda).
- Texto por interpolação (`{{ greeting() }}`): sem `innerHTML`, conteúdo sempre texto puro.

## Visibilidade

| Estado da página | Saudação |
|------------------|----------|
| carregando | ausente do DOM |
| erro de carregamento | ausente do DOM; aparece após "Tentar novamente" bem-sucedido |
| com negócio / sem negócio, nome válido | `Olá, {primeiro nome}!` |
| com negócio / sem negócio, nome inválido | `Olá!` |
| verificação após exclusão | mantém/atualiza com o nome da nova resposta; nunca fica vazia em `loaded`/`empty` |

## Layout e acessibilidade

- Cor e tipografia só por tokens do tema (`--app-color-*`); sem valores hexadecimais.
- `overflow-wrap: anywhere` na `.greeting`: uma palavra de 150 caracteres quebra linha, sem estourar
  o container em 320 px, tablet ou desktop; texto inteiro permanece visível e legível por leitores
  de tela.
- Sem `aria-live`: a saudação aparece junto com o conteúdo carregado, como o restante da página.

## Seletores para testes

`.greeting` (presença/ausência e texto exato).
