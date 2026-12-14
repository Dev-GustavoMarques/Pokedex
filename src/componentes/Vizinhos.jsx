// Links para o Pokémon anterior e o próximo na Pokédex nacional.
// Também ativa as setas ← e → do teclado.
import { useEffect } from 'react'
import { formatarNome, formatarNumero } from '../utils/texto.js'
import './Vizinhos.css'

export default function Vizinhos({ numero, especies, aoAbrir }) {
  // Procura os vizinhos na lista de espécies (pode ainda não ter carregado)
  const anterior = especies.find((e) => e.id === numero - 1)
  const proximo = especies.find((e) => e.id === numero + 1)

  useEffect(() => {
    function aoPressionar(evento) {
      // Não rouba as setas de quem está digitando no campo de busca
      if (evento.target.closest('input, textarea')) return
      if (evento.altKey || evento.ctrlKey || evento.metaKey) return
      if (evento.key === 'ArrowLeft' && anterior) aoAbrir(anterior.nome)
      if (evento.key === 'ArrowRight' && proximo) aoAbrir(proximo.nome)
    }
    document.addEventListener('keydown', aoPressionar)
    return () => document.removeEventListener('keydown', aoPressionar)
  }, [anterior, proximo, aoAbrir])

  return (
    <nav className="vizinhos" aria-label="Pokémon vizinhos na Pokédex">
      {anterior && <Vizinho especie={anterior} rotulo="Pokémon anterior" aoAbrir={aoAbrir} />}
      {proximo && <Vizinho especie={proximo} rotulo="Próximo Pokémon" aoAbrir={aoAbrir} proximo />}
    </nav>
  )
}

function Vizinho({ especie, rotulo, aoAbrir, proximo = false }) {
  const nome = formatarNome(especie.nome)
  return (
    <button
      type="button"
      className={proximo ? 'vizinho vizinho--proximo' : 'vizinho'}
      aria-label={`${rotulo}: ${nome}, ${formatarNumero(especie.id)}`}
      onClick={() => aoAbrir(especie.nome)}
    >
      <small>{formatarNumero(especie.id)}</small>
      <strong>{nome}</strong>
    </button>
  )
}
