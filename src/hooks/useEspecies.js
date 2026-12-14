// Baixa uma única vez a lista com as 1025 espécies.
// Ela alimenta as sugestões da busca, os botões anterior/próximo e o sorteio.
import { useEffect, useState } from 'react'
import { carregarListaDeEspecies } from '../api/pokeapi.js'
import { idDaUrl } from '../utils/texto.js'

export function useEspecies() {
  const [especies, setEspecies] = useState([]) // [{ id: 1, nome: 'bulbasaur' }, ...]

  useEffect(() => {
    let ativo = true // evita atualizar o estado se o componente já saiu da tela

    carregarListaDeEspecies()
      .then((dados) => {
        if (!ativo) return
        const lista = dados.results
          .map((e) => ({ id: idDaUrl(e.url), nome: e.name }))
          .sort((a, b) => a.id - b.id)
        setEspecies(lista)
      })
      // Sem a lista, a busca continua funcionando; só perdemos as sugestões.
      .catch((erro) => console.error(erro))

    return () => { ativo = false }
  }, []) // [] = roda só quando o componente aparece pela primeira vez

  return especies
}
