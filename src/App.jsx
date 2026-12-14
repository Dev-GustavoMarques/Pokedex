// Componente raiz: junta os hooks (lógica) e os componentes (tela).
//
// Fluxo dos dados, de cima para baixo:
//   usePokemon()  -> pokemon, especie, cadeia, estado, mensagem
//   useEspecies() -> lista de todas as espécies
//   useTema()     -> tema atual e função para alternar
//   App repassa esses dados para os componentes via props.
// Fluxo das ações, de baixo para cima:
//   componentes chamam funções recebidas por props (aoAbrir, aoBuscar...).
import { useCallback, useEffect, useState } from 'react'
import { usePokemon } from './hooks/usePokemon.js'
import { useEspecies } from './hooks/useEspecies.js'
import { useTema } from './hooks/useTema.js'
import { nomeOficial } from './utils/texto.js'

import Topo from './componentes/Topo.jsx'
import Aviso from './componentes/Aviso.jsx'
import Placa from './componentes/Placa.jsx'
import Dados from './componentes/Dados.jsx'
import LinhaEvolutiva from './componentes/LinhaEvolutiva.jsx'
import Vizinhos from './componentes/Vizinhos.jsx'
import Rodape from './componentes/Rodape.jsx'

// Usado no sorteio se a lista de espécies ainda não tiver chegado
const TOTAL_PADRAO = 1025

export default function App() {
  const { estado, pokemon, especie, cadeia, mensagem, buscar } = usePokemon()
  const especies = useEspecies()
  const { tema, alternarTema } = useTema()

  const [textoBusca, setTextoBusca] = useState('') // o que está escrito no campo
  const [shiny, setShiny] = useState(false)        // a escolha vale para os próximos Pokémon também

  // Nome bonito ("Mr. Mime") calculado uma vez e repassado a quem precisa
  const nome = pokemon ? nomeOficial(pokemon, especie) : ''

  // Título da aba do navegador acompanha o Pokémon aberto
  useEffect(() => {
    document.title = nome ? `${nome} | Pokédex` : 'Pokédex'
  }, [nome])

  // Abrir a partir de um clique (exemplo, evolução, vizinho): limpa o campo,
  // busca e volta ao topo para a pessoa ver a placa.
  const aoAbrir = useCallback((alvo) => {
    setTextoBusca('')
    buscar(alvo)
    const semMovimento = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    window.scrollTo({ top: 0, behavior: semMovimento ? 'auto' : 'smooth' })
  }, [buscar])

  function sortear() {
    const maximo = especies.length ? especies[especies.length - 1].id : TOTAL_PADRAO
    const id = 1 + Math.floor(Math.random() * maximo)
    setTextoBusca('')
    buscar(String(id))
  }

  return (
    <>
      <Topo
        busca={{
          valor: textoBusca,
          aoDigitar: setTextoBusca,
          aoBuscar: buscar,
          aoSortear: sortear,
          carregando: estado === 'carregando',
          especies,
        }}
        tema={{ tema, alternarTema }}
      />

      <Aviso {...mensagem} />

      {/* data-estado permite ao CSS reagir ao carregamento (ex.: esmaecer a arte) */}
      <main className="ficha largura" data-estado={estado}>
        <Placa pokemon={pokemon} especie={especie} nome={nome} shiny={shiny} aoMudarShiny={setShiny} />
        <Dados pokemon={pokemon} especie={especie} nome={nome} aoAbrir={aoAbrir} />

        {/* Estas seções só existem depois que um Pokémon foi carregado */}
        {pokemon && (
          <>
            <LinhaEvolutiva cadeia={cadeia} especie={especie} nome={nome} aoAbrir={aoAbrir} />
            <Vizinhos numero={especie.id} especies={especies} aoAbrir={aoAbrir} />
          </>
        )}
      </main>

      <Rodape />
    </>
  )
}
