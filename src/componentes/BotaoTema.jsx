// Botão liga/desliga do modo escuro.
// aria-pressed diz a leitores de tela se o modo escuro está ativo.
import './BotaoTema.css'

export default function BotaoTema({ tema, alternarTema }) {
  const escuro = tema === 'escuro'

  return (
    <button
      type="button"
      className="tema"
      aria-pressed={escuro}
      onClick={alternarTema}
      title={escuro ? 'Mudar para o modo claro' : 'Mudar para o modo escuro'}
    >
      {/* Lua: o desenho é um círculo com outro círculo "recortando" um pedaço */}
      <svg className="tema__icone" viewBox="0 0 24 24" aria-hidden="true">
        <path d="M20.5 14.2A8.5 8.5 0 1 1 9.8 3.5a7 7 0 0 0 10.7 10.7Z" />
      </svg>
      <span className="tema__texto">Modo escuro</span>
    </button>
  )
}
