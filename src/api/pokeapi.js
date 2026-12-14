// Toda a comunicação com a PokeAPI fica neste arquivo.
// Os componentes nunca chamam fetch diretamente: chamam estas funções.

const API = 'https://pokeapi.co/api/v2'
export const SPRITES = 'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon'

// Cache em memória: se a mesma URL for pedida de novo, devolvemos a mesma
// Promise em vez de baixar outra vez. Voltar para um Pokémon já visto é instantâneo.
const cache = new Map()

async function buscarJson(url) {
  if (cache.has(url)) return cache.get(url)

  const promessa = fetch(url).then((resposta) => {
    if (!resposta.ok) {
      // Guardamos o código HTTP no erro para a tela decidir a mensagem (404 = não existe)
      const erro = new Error(`HTTP ${resposta.status}`)
      erro.status = resposta.status
      throw erro
    }
    return resposta.json()
  })

  cache.set(url, promessa)
  promessa.catch(() => cache.delete(url)) // erros não ficam no cache: dá para tentar de novo
  return promessa
}

// Busca um Pokémon pelo nome ou número já normalizado.
// Primeiro tenta /pokemon/{nome}. Se não existir, tenta /pokemon-species/{nome}:
// algumas espécies têm a forma padrão com outro nome ("deoxys" -> "deoxys-normal").
export async function carregarPokemon(nome) {
  try {
    return await buscarJson(`${API}/pokemon/${encodeURIComponent(nome)}`)
  } catch (erro) {
    if (erro.status !== 404) throw erro
    const especie = await buscarJson(`${API}/pokemon-species/${encodeURIComponent(nome)}`)
    const padrao = especie.varieties.find((v) => v.is_default) ?? especie.varieties[0]
    return buscarJson(padrao.pokemon.url)
  }
}

// A espécie traz o número da Pokédex nacional, o nome oficial e o link da evolução.
export function carregarEspecie(pokemon) {
  return buscarJson(pokemon.species.url)
}

export function carregarCadeiaEvolutiva(especie) {
  return buscarJson(especie.evolution_chain.url)
}

// Lista de todas as espécies (nome + url), usada nas sugestões e nos vizinhos.
export function carregarListaDeEspecies() {
  return buscarJson(`${API}/pokemon-species?limit=2000`)
}
