// Linha de mensagens (erros e avisos).
// role="status" faz leitores de tela anunciarem o texto quando ele muda.
import './Aviso.css'

export default function Aviso({ texto, tipo }) {
  return (
    <p className="aviso largura" role="status" aria-live="polite" data-tipo={tipo}>
      {texto}
    </p>
  )
}
