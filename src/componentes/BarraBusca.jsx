// Formulário de busca com sugestões (datalist) e botão de sorteio.
//
// É um "componente controlado": o texto do campo vem do App (valor) e cada
// tecla avisa o App (aoDigitar). Assim o App consegue limpar o campo quando
// a pessoa clica numa evolução, por exemplo.
import { formatarNome } from '../utils/texto.js'
import './BarraBusca.css'

export default function BarraBusca({ valor, aoDigitar, aoBuscar, aoSortear, carregando, especies }) {
  function enviar(evento) {
    evento.preventDefault() // impede o navegador de recarregar a página
    aoBuscar(valor)
  }

  return (
    <form className="busca" role="search" autoComplete="off" onSubmit={enviar}>
      <label className="busca__rotulo" htmlFor="campo-busca">Nome ou número</label>
      <div className="busca__linha">
        <input
          id="campo-busca"
          className="busca__campo"
          type="search"
          list="sugestoes"
          placeholder="Ex.: Pikachu ou 25"
          spellCheck="false"
          autoCapitalize="off"
          value={valor}
          onChange={(e) => aoDigitar(e.target.value)}
        />
        <button className="botao botao--forte" type="submit" disabled={carregando}>
          {carregando ? 'Buscando…' : 'Buscar'}
        </button>
        <button className="botao" type="button" onClick={aoSortear}>Aleatório</button>
      </div>

      {/* Lista nativa de sugestões: o navegador filtra enquanto a pessoa digita */}
      <datalist id="sugestoes">
        {especies.map((e) => <option key={e.id} value={formatarNome(e.nome)} />)}
      </datalist>
    </form>
  )
}
