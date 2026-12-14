// Cabeçalho: marca, campo de busca e botão de tema.
import BarraBusca from './BarraBusca.jsx'
import BotaoTema from './BotaoTema.jsx'
import './Topo.css'

export default function Topo({ busca, tema }) {
  return (
    <header className="topo largura">
      <a className="topo__marca" href="./" aria-label="Pokédex, página inicial">Pokédex</a>
      {/* O "...busca" repassa todas as propriedades do objeto para o componente */}
      <BarraBusca {...busca} />
      <BotaoTema {...tema} />
    </header>
  )
}
