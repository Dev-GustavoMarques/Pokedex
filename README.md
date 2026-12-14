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
- Modo escuro: segue o sistema por padrão e lembra a escolha manual.

## Tecnologias

- React 19
- Vite (servidor de desenvolvimento e build)
- CSS puro, com variáveis para os temas claro e escuro
- Fontes Big Shoulders Display e Atkinson Hyperlegible (via Fontsource, sem depender do Google Fonts)

## Como rodar

```bash
npm install
npm run dev
```

Para gerar a versão de produção: `npm run build` (o resultado fica em `dist/`).

O funcionamento interno está explicado em [GUIA.md](GUIA.md).

## Estrutura do projeto

```
Pokedex/
├── index.html          # Página base
├── src/
│   ├── App.jsx         # Componente raiz
│   ├── api/            # Chamadas à PokeAPI
│   ├── hooks/          # Lógica: busca, lista de espécies, tema
│   ├── componentes/    # Partes da tela (cada uma com seu CSS)
│   ├── dados/          # Tipos e traduções
│   ├── utils/          # Funções de texto e de evolução
│   └── estilos/        # Variáveis de cor e layout
├── public/             # Ícone da aba
├── GUIA.md             # Guia do código
└── README.md
```

## Como usar

1. Digite o nome ou o número de um Pokémon e pressione Enter (ou clique em **Buscar**).
2. Clique numa evolução ou nos vizinhos para continuar explorando.
3. Para abrir direto um Pokémon, use o endereço com `#`, por exemplo `.../#pikachu`.

## Limitações conhecidas

- Os nomes das habilidades aparecem em inglês: a PokeAPI não tem tradução para português.
- As barras de status enchem em 200; valores acima disso (raros, como a Vida 255 do Blissey) aparecem com a barra cheia.

## Licença

Este projeto está sob a licença MIT. Veja o arquivo [LICENSE](LICENSE) para detalhes.
