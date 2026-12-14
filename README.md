# Pokédex

Página web simples que consulta um Pokémon pelo nome ou número e exibe seus dados básicos, a imagem normal e a versão *shiny*.

Os dados vêm da [PokeAPI](https://pokeapi.co/) e as imagens são os sprites oficiais do repositório [PokeAPI/sprites](https://github.com/PokeAPI/sprites).

## Funcionalidades

- Busca por nome ou número, com sugestões enquanto você digita (lista das 1025 espécies) e envio com Enter.
- A entrada é normalizada: maiúsculas, acentos, pontos, apóstrofos, dois-pontos e os símbolos ♀/♂ são tratados (ex.: `Mr. Mime` vira `mr-mime`, `Nidoran♀` vira `nidoran-f`). Espécies cuja forma padrão tem outro nome, como `deoxys`, também são encontradas.
- Ficha com arte oficial, alternância entre versão normal e *shiny*, todos os tipos, altura, peso, habilidades (incluindo a oculta) e os 6 status base com barras e total.
- A cor da ficha segue o tipo do Pokémon; com dois tipos, a placa é dividida na diagonal.
- Linha evolutiva clicável, com a condição de cada evolução (nível, pedra, troca, amizade etc.), incluindo ramificações como a do Eevee.
- Navegação para o Pokémon anterior e o próximo (também pelas setas ← e → do teclado) e botão **Aleatório**.
- O endereço muda para `#nome-do-pokemon`, então dá para compartilhar o link e usar voltar/avançar do navegador.
- Mensagens de erro claras, sem apagar o que foi digitado.

## Tecnologias

- HTML5
- CSS3
- JavaScript puro, sem frameworks e sem etapa de build

## Estrutura do projeto

```
Pokedex/
├── index.html    # Estrutura da página
├── style.css     # Estilos e layout
├── script.js     # Busca na PokeAPI e preenchimento da tela
├── pngs/         # Ícone da aba (pokébola)
├── LICENSE
└── README.md
```

## Como usar

1. Digite o nome ou o número de um Pokémon e pressione Enter (ou clique em **Buscar**).
2. Clique numa evolução ou nos vizinhos para continuar explorando.
3. Para abrir direto um Pokémon, use o endereço com `#`, por exemplo `index.html#pikachu`.

## Licença

Este projeto está sob a licença MIT. Veja o arquivo [LICENSE](LICENSE) para detalhes.
