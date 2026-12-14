// Linha evolutiva clicável: estágio 1 → estágio 2 → estágio 3.
// Estágios com muitas opções (como as evoluções do Eevee) viram uma grade.
import { Fragment } from 'react'
import { SPRITES } from '../api/pokeapi.js'
import { formatarNome } from '../utils/texto.js'
import { montarEstagios } from '../utils/evolucao.js'
import './LinhaEvolutiva.css'

export default function LinhaEvolutiva({ cadeia, especie, nome, aoAbrir }) {
  // A cadeia carrega depois da ficha; até lá, a seção não aparece
  if (!cadeia) return null

  const estagios = montarEstagios(cadeia.chain)

  return (
    <section className="evolucao" aria-labelledby="titulo-evolucao">
      <h2 className="subtitulo" id="titulo-evolucao">Linha evolutiva</h2>

      {estagios.length === 1 ? (
        <p className="evolucao__unica">{nome} não evolui.</p>
      ) : (
        <ol className="evolucao__linha">
          {estagios.map((estagio, indice) => (
            // Fragment com key: agrupa a seta e o estágio sem criar elemento extra
            <Fragment key={indice}>
              {indice > 0 && <li className="seta" aria-hidden="true" />}
              <li className={estagio.length > 3 ? 'estagio estagio--varios' : 'estagio'}>
                {estagio.map((membro) => (
                  <CartaoEvolucao
                    key={membro.id}
                    membro={membro}
                    atual={membro.id === especie.id}
                    aoAbrir={aoAbrir}
                  />
                ))}
              </li>
            </Fragment>
          ))}
        </ol>
      )}
    </section>
  )
}

// Componente pequeno, usado só aqui: por isso fica no mesmo arquivo.
function CartaoEvolucao({ membro, atual, aoAbrir }) {
  return (
    <button
      type="button"
      className="evo"
      // aria-current marca o Pokémon que está aberto agora
      aria-current={atual ? 'true' : undefined}
      onClick={atual ? undefined : () => aoAbrir(membro.nome)}
    >
      <img src={`${SPRITES}/${membro.id}.png`} alt="" loading="lazy" width="56" height="56" />
      <span>
        <span className="evo__nome">{formatarNome(membro.nome)}</span>
        {membro.como && <span className="evo__como">{membro.como}</span>}
      </span>
    </button>
  )
}
