// O "cérebro" da aplicação: busca um Pokémon e guarda tudo o que a tela precisa.
//
// Devolve:
//   estado   'vazio' (nada buscado ainda) | 'carregando' | 'pronto'
//   pokemon  dados de /pokemon (tipos, status, imagens, medidas)
//   especie  dados de /pokemon-species (número nacional, nome oficial)
//   cadeia   dados da linha evolutiva (chega depois, em segundo plano)
//   mensagem { texto, tipo } para a linha de aviso
//   buscar   função que inicia uma busca
import { useCallback, useEffect, useRef, useState } from 'react'
import { carregarCadeiaEvolutiva, carregarEspecie, carregarPokemon } from '../api/pokeapi.js'
import { normalizar } from '../utils/texto.js'

export function usePokemon() {
  const [estado, setEstado] = useState('vazio')
  const [atual, setAtual] = useState(null)        // { pokemon, especie }
  const [cadeia, setCadeia] = useState(null)
  const [mensagem, setMensagem] = useState({ texto: '', tipo: '' })

  // Contador de buscas. Se a pessoa clicar rápido em vários Pokémon, as respostas
  // podem chegar fora de ordem; só aceitamos a resposta da busca mais recente.
  // useRef guarda um valor que sobrevive entre renderizações sem causar uma nova.
  const ultimaBusca = useRef(0)

  // useCallback mantém a mesma função entre renderizações; assim ela pode ser
  // usada com segurança dentro de useEffect sem disparar efeitos repetidos.
  const buscar = useCallback(async (textoDigitado, { atualizarEndereco = true } = {}) => {
    const nome = normalizar(textoDigitado)
    if (nome === '') {
      setMensagem({ texto: 'Digite um nome ou número para buscar.', tipo: 'erro' })
      return
    }

    const minhaBusca = ++ultimaBusca.current
    // Se já havia um Pokémon na tela, ele fica visível (esmaecido) enquanto carrega
    setEstado((anterior) => (anterior === 'vazio' ? 'vazio' : 'carregando'))
    setMensagem({ texto: '', tipo: '' })

    try {
      const pokemon = await carregarPokemon(nome)
      const especie = await carregarEspecie(pokemon)
      if (minhaBusca !== ultimaBusca.current) return // chegou atrasada: descarta

      setAtual({ pokemon, especie })
      setCadeia(null)
      setEstado('pronto')

      // Coloca "#pikachu" no endereço: permite compartilhar e usar o botão voltar
      if (atualizarEndereco && location.hash !== `#${pokemon.name}`) {
        history.pushState(null, '', `#${pokemon.name}`)
      }

      // A evolução não bloqueia a tela: carrega depois que a ficha já apareceu
      if (especie.evolution_chain) {
        carregarCadeiaEvolutiva(especie)
          .then((dados) => {
            if (minhaBusca === ultimaBusca.current) setCadeia(dados)
          })
          .catch((erro) => console.error(erro))
      }
    } catch (erro) {
      if (minhaBusca !== ultimaBusca.current) return
      console.error(erro)
      // Volta ao estado anterior: se havia um Pokémon na tela, ele continua lá
      setEstado((anterior) => (anterior === 'vazio' ? 'vazio' : 'pronto'))

      const naoExiste = erro.status === 404 || erro.status === 400
      setMensagem({
        tipo: 'erro',
        texto: naoExiste
          ? `Nenhum Pokémon chamado “${textoDigitado.trim()}”. Confira a grafia ou use o número.`
          : 'Não foi possível falar com a PokeAPI. Verifique sua conexão e tente de novo.',
      })
    }
  }, [])

  // Sincroniza com o endereço da página:
  //  - ao abrir "pokedex/#pikachu", já mostra o Pikachu
  //  - os botões voltar/avançar do navegador trocam o Pokémon
  useEffect(() => {
    function lerEndereco() {
      const nome = decodeURIComponent(location.hash.slice(1))
      if (nome) buscar(nome, { atualizarEndereco: false })
    }
    lerEndereco()
    window.addEventListener('popstate', lerEndereco)
    return () => window.removeEventListener('popstate', lerEndereco)
  }, [buscar])

  return {
    estado,
    pokemon: atual?.pokemon ?? null,
    especie: atual?.especie ?? null,
    cadeia,
    mensagem,
    buscar,
  }
}
