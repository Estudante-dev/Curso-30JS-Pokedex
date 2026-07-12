# Pokédex — #30ProjetosJavaScript

Aplicação de Pokédex interativa e responsiva feita com **HTML5**, **CSS3** e **JavaScript Vanilla**, conectada à [PokéAPI](https://pokeapi.co/).

## Funcionalidades

- Grid responsivo de cards com imagem oficial, nome capitalizado, ID formatado (`#001`) e badges de tipo
- Consumo assíncrono da API com `fetch` + `async/await` e detalhes em paralelo via `Promise.all`
- Paginação incremental com botão **Carregar Mais** (20 Pokémon por vez)
- Busca por nome ou ID (Enter ou botão Buscar)
- Cores dinâmicas do card conforme o tipo principal
- **Extra:** modal com altura, peso e barras de estatísticas (HP, ataque, defesa, etc.)

## Como rodar

Como a app usa módulos ES (`type="module"`), abra com um servidor local:

```bash
# Python
python -m http.server 5500

# ou Node (npx)
npx serve .
```

Depois acesse `http://localhost:5500` no navegador.

## Estrutura

```
├── index.html
├── css/
│   └── styles.css
└── js/
    └── app.js
```

## Tecnologias

- HTML5 semântico
- CSS Grid (`repeat(auto-fill, minmax(200px, 1fr))`)
- JavaScript Vanilla (sem frameworks)
- PokéAPI (`https://pokeapi.co/api/v2/pokemon`)
