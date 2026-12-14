// Converte a árvore de evolução da PokeAPI em algo fácil de desenhar.
import { PEDRAS } from '../dados/traducoes.js'
import { TIPOS } from '../dados/tipos.js'
import { formatarNome, idDaUrl } from './texto.js'

// Explica em uma frase curta como um Pokémon evolui.
// A API devolve uma lista de condições; usamos a primeira, que é a principal.
export function descreverEvolucao(detalhes) {
  const d = detalhes?.[0]
  if (!d) return '' // o primeiro estágio não tem condição

  const periodo = { day: ' (dia)', night: ' (noite)' }[d.time_of_day] ?? ''

  if (d.min_level) return `Nível ${d.min_level}${periodo}`
  if (d.item) return PEDRAS[d.item.name] ?? formatarNome(d.item.name)
  if (d.trigger?.name === 'trade') return 'Troca'
  if (d.min_happiness) return `Amizade${periodo}`
  if (d.min_affection) return 'Afeição'
  if (d.known_move_type) {
    const tipo = TIPOS[d.known_move_type.name]?.nome ?? formatarNome(d.known_move_type.name)
    return `Golpe do tipo ${tipo}`
  }
  if (d.known_move) return `Golpe ${formatarNome(d.known_move.name)}`
  if (d.location) return 'Local específico'
  return 'Condição especial'
}

// A API devolve uma árvore:
//   eevee -> [vaporeon, jolteon, flareon, ...]
// Aqui ela vira uma lista de estágios (um array por "geração" da árvore):
//   [[eevee], [vaporeon, jolteon, flareon, ...]]
// A função é recursiva: processa o nó atual e chama a si mesma para cada filho.
export function montarEstagios(no, nivel = 0, estagios = []) {
  estagios[nivel] ??= []
  estagios[nivel].push({
    nome: no.species.name,
    id: idDaUrl(no.species.url),
    como: descreverEvolucao(no.evolution_details),
  })
  for (const filho of no.evolves_to) montarEstagios(filho, nivel + 1, estagios)
  return estagios
}
