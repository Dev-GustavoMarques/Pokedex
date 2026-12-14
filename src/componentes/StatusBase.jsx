// Os 6 status base com barras e o total.
// Usa <dl> (lista de definições): cada nome de status (dt) tem seu valor (dd).
import { STATUS } from '../dados/traducoes.js'
import { formatarNome } from '../utils/texto.js'
import './StatusBase.css'

// Valor que enche a barra inteira. Quase todos os status ficam abaixo de 200;
// os raros acima (ex.: Vida 255 do Blissey) aparecem com a barra cheia.
const MAXIMO_DA_BARRA = 200

export default function StatusBase({ stats }) {
  const total = stats.reduce((soma, s) => soma + s.base_stat, 0)

  return (
    <>
      <h2 className="subtitulo">Status base</h2>
      <dl className="status-base">
        {stats.map((s) => {
          const porcentagem = Math.min(100, (s.base_stat / MAXIMO_DA_BARRA) * 100)
          return (
            // Cada linha agrupa um dt e seu dd (o HTML permite <div> dentro de <dl>)
            <div className="status-base__linha" key={s.stat.name}>
              <dt>{STATUS[s.stat.name] ?? formatarNome(s.stat.name)}</dt>
              <dd>
                <span className="status-base__valor">{s.base_stat}</span>
                {/* A barra é só visual: o número já diz o valor */}
                <span className="barra" aria-hidden="true">
                  <span style={{ width: `${porcentagem}%` }} />
                </span>
              </dd>
            </div>
          )
        })}
        <div className="status-base__linha status-base__total">
          <dt>Total</dt>
          <dd><span className="status-base__valor">{total}</span></dd>
        </div>
      </dl>
    </>
  )
}
