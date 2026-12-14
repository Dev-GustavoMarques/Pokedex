// Coluna de informações: número, nome, tipos, medidas e status.
// Antes da primeira busca, mostra o convite com exemplos.
import { dadosDoTipo } from '../dados/tipos.js'
import { decimal, formatarNome, formatarNumero } from '../utils/texto.js'
import StatusBase from './StatusBase.jsx'
import './Dados.css'

const EXEMPLOS = [
  { rotulo: 'Bulbasaur', busca: 'bulbasaur' },
  { rotulo: 'Eevee', busca: 'eevee' },
  { rotulo: 'Mr. Mime', busca: 'mr. mime' },
  { rotulo: '150', busca: '150' },
]

export default function Dados({ pokemon, especie, nome, aoAbrir }) {
  if (!pokemon) {
    return (
      <section className="dados" aria-labelledby="nome">
        <h1 className="dados__nome" id="nome">Encontre um Pokémon</h1>
        <div className="dados__vazio">
          <p>Busque pelo nome ou pelo número da Pokédex nacional. As sugestões aparecem enquanto você digita.</p>
          <p>
            Experimente{' '}
            {EXEMPLOS.map((ex, i) => (
              <span key={ex.busca}>
                <button type="button" className="link" onClick={() => aoAbrir(ex.busca)}>{ex.rotulo}</button>
                {/* Pontuação entre os exemplos: ", " ... " ou " ... "." */}
                {i < EXEMPLOS.length - 2 ? ', ' : i === EXEMPLOS.length - 2 ? ' ou ' : '.'}
              </span>
            ))}
          </p>
        </div>
      </section>
    )
  }

  // A API usa decímetros e hectogramas; dividir por 10 dá metros e quilos
  const habilidades = pokemon.abilities
    .map((h) => formatarNome(h.ability.name) + (h.is_hidden ? ' (oculta)' : ''))
    .join(', ')

  return (
    <section className="dados" aria-labelledby="nome">
      <p className="dados__numero">{formatarNumero(especie.id)}</p>
      <h1 className="dados__nome" id="nome">{nome}</h1>

      <ul className="tipos" aria-label="Tipos">
        {pokemon.types.map((t) => {
          const tipo = dadosDoTipo(t.type.name)
          return (
            <li key={t.type.name} className="tipo" style={{ background: tipo.cor, color: tipo.tinta }}>
              {tipo.nome}
            </li>
          )
        })}
      </ul>

      <dl className="medidas">
        <div><dt>Altura</dt><dd>{decimal(pokemon.height / 10)} m</dd></div>
        <div><dt>Peso</dt><dd>{decimal(pokemon.weight / 10)} kg</dd></div>
        <div className="medidas__largo"><dt>Habilidades</dt><dd>{habilidades}</dd></div>
      </dl>

      <StatusBase stats={pokemon.stats} />
    </section>
  )
}
