# Data Model: Botão "cadastrar meu negócio" leva ao cadastro de conta

Esta feature não envolve dados, entidades de domínio, estado nem persistência. O único "modelo"
é o destino de navegação do botão:

## Link primário da seção hero

| Atributo | Antes | Depois |
|---|---|---|
| Texto | `cadastrar meu negócio` | inalterado |
| Ícone | `add_business` | inalterado |
| Estilo | `mat-flat-button` | inalterado |
| Origem do caminho | `AppPaths.registerBusiness` | `AppPaths.register` |
| `href` renderizado | `/cadastrar-negocio` | `/register` |
| Propriedade no componente | `registerBusinessLink` | `registerLink` |

### Regras de validação

- O `href` do link com texto "cadastrar meu negócio" é exatamente `/register`.
- O link "testar o chat online" continua com `href` `/chatbot`.
- `AppPaths.registerBusiness` continua existindo e sendo usado pelo chatbot.
