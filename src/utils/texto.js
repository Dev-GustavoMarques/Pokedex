// Funções pequenas de texto, sem React: fáceis de testar e reaproveitar.

// "mr-mime" -> "Mr Mime"
export function formatarNome(slug) {
  return slug
    .split('-')
    .map((parte) => parte.charAt(0).toUpperCase() + parte.slice(1))
    .join(' ')
}

// 25 -> "#0025"
export function formatarNumero(id) {
  return '#' + String(id).padStart(4, '0')
}

// "https://pokeapi.co/api/v2/pokemon-species/25/" -> 25
export function idDaUrl(url) {
  return Number(url.split('/').filter(Boolean).pop())
}

// 6.9 -> "6,9" (vírgula decimal, no máximo 1 casa)
export function decimal(valor) {
  return valor.toLocaleString('pt-BR', { maximumFractionDigits: 1 })
}

// Transforma o que a pessoa digitou no formato que a PokeAPI espera.
// Cada linha trata um caso; o exemplo está no comentário ao lado.
export function normalizar(texto) {
  return texto
    .trim()
    .toLowerCase()
    .replace(/♀/g, '-f')                               // "Nidoran♀" -> "nidoran-f"
    .replace(/♂/g, '-m')                               // "Nidoran♂" -> "nidoran-m"
    .normalize('NFD').replace(/[̀-ͯ]/g, '')  // "Flabébé" -> "flabebe"
    .replace(/^#?0*(\d+)$/, '$1')                       // "#025" -> "25"
    .replace(/[.':]/g, '')                              // "Mr. Mime" -> "mr mime", "Type: Null" -> "type null"
    .replace(/\s+/g, '-')                               // "mr mime" -> "mr-mime"
    .replace(/-+/g, '-')                                // "nidoran--f" -> "nidoran-f"
}

// Nome oficial com pontuação ("Nidoran♀", "Mr. Mime"). Formas alternativas
// ("charizard-mega-x") não têm nome próprio na espécie, então usamos o técnico.
export function nomeOficial(pokemon, especie) {
  const padrao = especie.varieties.find((v) => v.is_default)?.pokemon.name
  const oficial = especie.names.find((n) => n.language.name === 'en')?.name
  return pokemon.name === padrao && oficial ? oficial : formatarNome(pokemon.name)
}
