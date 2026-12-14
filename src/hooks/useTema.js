// Controla o modo claro/escuro.
//
// Regra: se a pessoa já escolheu um tema, usamos o que ela escolheu (salvo no
// localStorage). Se não, seguimos a preferência do sistema operacional.
import { useEffect, useState } from 'react'

const CHAVE = 'tema'
const consultaEscuro = window.matchMedia('(prefers-color-scheme: dark)')

function temaInicial() {
  // O script em index.html já colocou o tema no <html>; só lemos de lá.
  return document.documentElement.dataset.tema === 'escuro' ? 'escuro' : 'claro'
}

export function useTema() {
  const [tema, setTema] = useState(temaInicial)

  // Sempre que o tema muda, aplicamos no <html>. O CSS troca as cores
  // com base no atributo data-tema (veja src/estilos/global.css).
  useEffect(() => {
    document.documentElement.dataset.tema = tema
  }, [tema])

  // Se a pessoa nunca escolheu, acompanha o sistema em tempo real
  // (ex.: o celular entra no modo escuro ao anoitecer).
  useEffect(() => {
    function aoMudarSistema(evento) {
      if (!localStorage.getItem(CHAVE)) setTema(evento.matches ? 'escuro' : 'claro')
    }
    consultaEscuro.addEventListener('change', aoMudarSistema)
    // A função devolvida roda quando o componente sai da tela: remove o ouvinte.
    return () => consultaEscuro.removeEventListener('change', aoMudarSistema)
  }, [])

  function alternarTema() {
    const novo = tema === 'escuro' ? 'claro' : 'escuro'
    localStorage.setItem(CHAVE, novo) // a escolha manual passa a valer nas próximas visitas
    setTema(novo)
  }

  return { tema, alternarTema }
}
