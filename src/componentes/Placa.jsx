// A placa colorida com a arte oficial: o elemento de destaque da página.
// A cor vem do(s) tipo(s) do Pokémon; com dois tipos, o fundo é dividido na diagonal.
import { dadosDoTipo } from '../dados/tipos.js'
import './Placa.css'

export default function Placa({ pokemon, especie, nome, shiny, aoMudarShiny }) {
  // Antes da primeira busca: placa neutra com "???"
  if (!pokemon) {
    return (
      <section className="placa placa--vazia" aria-label="Imagem do Pokémon">
        <span className="placa__numero" aria-hidden="true">???</span>
      </section>
    )
  }

  const [tipo1, tipo2] = pokemon.types.map((t) => dadosDoTipo(t.type.name))

  // Prefere a arte oficial (grande); se não existir, usa o sprite pequeno
  const oficial = pokemon.sprites.other?.['official-artwork'] ?? {}
  const imagem = shiny
    ? oficial.front_shiny ?? pokemon.sprites.front_shiny
    : oficial.front_default ?? pokemon.sprites.front_default

  // Variáveis CSS definidas aqui e usadas em Placa.css
  const cores = {
    '--t1': tipo1.cor,
    '--t2': (tipo2 ?? tipo1).cor, // um tipo só: as duas metades têm a mesma cor
    '--t-tinta': tipo1.tinta,
  }

  return (
    <section className="placa" style={cores} aria-label="Imagem do Pokémon">
      <span className="placa__numero" aria-hidden="true">
        {String(especie.id).padStart(3, '0')}
      </span>

      {imagem && (
        <img
          // A "key" muda a cada Pokémon: o React recria a imagem e a animação
          // de entrada roda de novo. Trocar normal/shiny não repete a animação.
          key={pokemon.id}
          className="placa__arte"
          src={imagem}
          alt={shiny ? `${nome} (shiny)` : nome}
          width="475"
          height="475"
        />
      )}

      <div className="alternar" role="group" aria-label="Versão da imagem">
        <button type="button" className="alternar__opcao" aria-pressed={!shiny} onClick={() => aoMudarShiny(false)}>
          Normal
        </button>
        <button type="button" className="alternar__opcao" aria-pressed={shiny} onClick={() => aoMudarShiny(true)}>
          Shiny
        </button>
      </div>
    </section>
  )
}
