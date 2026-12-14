# Guia do código

Este guia explica como a Pokédex funciona por dentro. Leia na ordem: cada seção usa o que a anterior explicou.

## 1. Como rodar

O projeto usa [Vite](https://vite.dev/), que serve o código durante o desenvolvimento e gera a versão final.

```bash
npm install      # baixa as dependências (só na primeira vez)
npm run dev      # abre em http://localhost:5173 e recarrega a cada alteração
npm run build    # gera a versão final na pasta dist/
npm run preview  # testa a versão final localmente
```

Diferente da versão antiga, **abrir o `index.html` direto no navegador não funciona mais**: o navegador não entende JSX. Use sempre `npm run dev`, ou publique a pasta `dist/`.

## 2. Mapa dos arquivos

```
index.html               Página base: só uma <div id="raiz"> e o script do tema
vite.config.js           Configuração do Vite
public/pokebola.png      Ícone da aba (copiado sem alterações para o build)
src/
├── main.jsx             Ponto de entrada: carrega fontes, CSS global e monta o App
├── App.jsx              Componente raiz: liga a lógica (hooks) à tela (componentes)
├── api/
│   └── pokeapi.js       Todas as chamadas à PokeAPI e o cache
├── hooks/               Lógica com estado, sem HTML
│   ├── usePokemon.js    Busca o Pokémon, controla carregamento, erros e o #endereço
│   ├── useEspecies.js   Baixa a lista das 1025 espécies
│   └── useTema.js       Modo claro/escuro
├── componentes/         Pedaços da tela; cada um com seu .css ao lado
│   ├── Topo.jsx         Marca + BarraBusca + BotaoTema
│   ├── BarraBusca.jsx   Campo, botões Buscar/Aleatório e sugestões
│   ├── BotaoTema.jsx    Liga/desliga o modo escuro
│   ├── Aviso.jsx        Linha de mensagens de erro
│   ├── Placa.jsx        Placa colorida com a arte e o seletor Normal/Shiny
│   ├── Dados.jsx        Nome, tipos, medidas (e o estado vazio)
│   ├── StatusBase.jsx   Os 6 status com barras
│   ├── LinhaEvolutiva.jsx  Evoluções clicáveis
│   ├── Vizinhos.jsx     Anterior/próximo e setas do teclado
│   └── Rodape.jsx       Créditos
├── dados/               Tabelas fixas
│   ├── tipos.js         Os 18 tipos: nome em português e cores
│   └── traducoes.js     Nomes dos status e das pedras
├── utils/               Funções puras (entram dados, saem dados, sem efeitos)
│   ├── texto.js         normalizar, formatarNome, formatarNumero...
│   └── evolucao.js      Transforma a árvore de evolução em estágios
└── estilos/
    └── global.css       Variáveis de cor dos temas, regras base e layout da ficha
```

A divisão segue uma regra simples: **quanto mais para baixo na lista, menos o arquivo sabe sobre React**. `utils/` e `dados/` são JavaScript comum; `api/` só conhece `fetch`; `hooks/` usam React mas não desenham nada; `componentes/` só desenham o que recebem.

## 3. O caminho de uma busca

O que acontece quando você digita "pikachu" e aperta Enter:

1. **`BarraBusca.jsx`**: o `<form>` dispara `onSubmit`. A função `enviar` cancela o recarregamento da página (`preventDefault`) e chama `aoBuscar("pikachu")`.
2. **`App.jsx`**: `aoBuscar` é a função `buscar` que veio do hook `usePokemon`.
3. **`usePokemon.js` → `buscar`**:
   1. `normalizar()` limpa o texto (`"Mr. Mime"` vira `"mr-mime"`).
   2. Incrementa `ultimaBusca` e muda o estado para `'carregando'`.
   3. Chama `carregarPokemon()` e depois `carregarEspecie()` em `api/pokeapi.js`.
   4. Se, enquanto esperava, outra busca começou, descarta o resultado (veja a seção 5).
   5. Guarda os dados com `setAtual(...)` e muda o estado para `'pronto'`.
   6. Coloca `#pikachu` no endereço com `history.pushState`.
   7. Pede a linha evolutiva em segundo plano; quando chega, `setCadeia(...)`.
4. **React re-renderiza**: como o estado mudou, o React chama `App()` de novo. Agora `pokemon` tem dados, então `Placa`, `Dados`, `LinhaEvolutiva` e `Vizinhos` recebem as informações por props e se desenham.

## 4. Conceitos de React usados

| Conceito | Onde aparece | Para que serve |
|---|---|---|
| **Componente** | todo arquivo em `componentes/` | Função que recebe dados (props) e devolve JSX (o HTML da tela). |
| **Props** | `<Placa pokemon={pokemon} />` | Passar dados de um componente pai para um filho. O filho não altera as props. |
| **`useState`** | `App.jsx`, hooks | Guardar um valor que, ao mudar, faz a tela se redesenhar. |
| **`useEffect`** | `useTema`, `usePokemon`, `Vizinhos` | Fazer algo "fora" do React: ouvir teclas, mudar o título da aba, ler o endereço. A função que ele devolve desfaz o efeito (remove o ouvinte). |
| **`useRef`** | `usePokemon` (`ultimaBusca`) | Guardar um valor entre renderizações **sem** redesenhar a tela. |
| **`useCallback`** | `buscar`, `aoAbrir` | Manter a mesma função entre renderizações, para não disparar efeitos à toa. |
| **Hook próprio** | `hooks/*.js` | Juntar estado e efeitos de um assunto num lugar só, separado da tela. |
| **Componente controlado** | campo de busca | O valor do `<input>` vem do estado do App; por isso o App consegue limpar o campo. |
| **`key`** | listas e a `<img>` da placa | Identifica cada item para o React. Na placa, mudar a `key` força a imagem a ser recriada e a animação de entrada roda de novo. |
| **Renderização condicional** | `{pokemon && (...)}` | Só mostrar algo quando a condição é verdadeira. |

## 5. Decisões que não são óbvias

**Respostas fora de ordem.** Se você clicar rápido em Ivysaur e depois em Venusaur, a resposta do Ivysaur pode chegar por último e "ganhar". Para evitar isso, cada busca recebe um número (`ultimaBusca`), e uma resposta só é usada se o número dela ainda for o mais recente.

**Cache.** `api/pokeapi.js` guarda cada `fetch` num `Map`. Voltar para um Pokémon já visto não faz nova requisição. Erros não ficam no cache, para que seja possível tentar de novo.

**Busca em duas etapas.** Algumas espécies têm a forma padrão com outro nome: `/pokemon/deoxys` não existe, mas `/pokemon-species/deoxys` sim, e ela aponta para `deoxys-normal`. `carregarPokemon` tenta a primeira URL e, se der 404, tenta a segunda.

**Número da espécie, não do Pokémon.** Formas alternativas (Charizard Mega X) têm `id` acima de 10000. A placa e os vizinhos usam `especie.id`, que é o número da Pokédex nacional.

**Modo escuro sem "piscar".** O React demora alguns milissegundos para carregar. Se o tema fosse aplicado só por ele, a página apareceria clara e depois escureceria. Por isso um script pequeno em `index.html` aplica o tema antes de tudo. `useTema` só lê o que já está lá e cuida das mudanças.

**Como o tema troca as cores.** Os componentes nunca usam cores fixas, só variáveis (`var(--texto)`, `var(--fundo)`...). Em `global.css`, `:root` define as cores claras e `:root[data-tema="escuro"]` redefine as mesmas variáveis com as cores escuras. Trocar o atributo `data-tema` no `<html>` troca tudo de uma vez. As exceções são as cores dos tipos e o seletor Normal/Shiny, que ficam iguais nos dois temas porque estão em cima da placa colorida.

**Cores da placa.** `Placa.jsx` define as variáveis `--t1` e `--t2` direto no `style` do elemento. O CSS usa um `linear-gradient` com um corte duro em 50%, o que cria a divisão diagonal.

## 6. Receitas para mudanças comuns

- **Mudar uma cor do tema**: edite as variáveis em `src/estilos/global.css` (bloco `:root` para o claro, `[data-tema="escuro"]` para o escuro).
- **Traduzir mais um item de evolução**: adicione em `PEDRAS`, em `src/dados/traducoes.js`.
- **Mostrar um dado novo do Pokémon**: veja o JSON em `https://pokeapi.co/api/v2/pokemon/pikachu`, depois leia o campo em `Dados.jsx` (o objeto `pokemon` é exatamente esse JSON).
- **Criar um componente novo**: crie `NovoComponente.jsx` e `NovoComponente.css` em `componentes/`, importe o CSS dentro do `.jsx` e use `<NovoComponente />` no `App.jsx`.

## 7. Publicar no GitHub Pages

Como agora existe uma etapa de build, o GitHub Pages precisa publicar a pasta `dist/`, não a raiz do repositório. O jeito mais simples é uma GitHub Action que roda `npm run build` e publica `dist/` (em *Settings → Pages → Source*, escolha **GitHub Actions**). O `base: './'` em `vite.config.js` faz o build funcionar em qualquer subpasta, como `usuario.github.io/Pokedex/`.
