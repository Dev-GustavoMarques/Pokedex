// Os 18 tipos: nome em português, cor de fundo e cor de texto legível sobre ela.
// A "tinta" foi escolhida para ter contraste de pelo menos 4,5:1 com a cor.
export const TIPOS = {
  normal:   { nome: 'Normal',    cor: '#A8A77A', tinta: '#1B1F3B' },
  fire:     { nome: 'Fogo',      cor: '#EE8130', tinta: '#1B1F3B' },
  water:    { nome: 'Água',      cor: '#6390F0', tinta: '#1B1F3B' },
  electric: { nome: 'Elétrico',  cor: '#F7D02C', tinta: '#1B1F3B' },
  grass:    { nome: 'Planta',    cor: '#7AC74C', tinta: '#1B1F3B' },
  ice:      { nome: 'Gelo',      cor: '#96D9D6', tinta: '#1B1F3B' },
  fighting: { nome: 'Lutador',   cor: '#C22E28', tinta: '#FFFFFF' },
  poison:   { nome: 'Venenoso',  cor: '#A33EA1', tinta: '#FFFFFF' },
  ground:   { nome: 'Terrestre', cor: '#E2BF65', tinta: '#1B1F3B' },
  flying:   { nome: 'Voador',    cor: '#A98FF3', tinta: '#1B1F3B' },
  psychic:  { nome: 'Psíquico',  cor: '#F95587', tinta: '#1B1F3B' },
  bug:      { nome: 'Inseto',    cor: '#A6B91A', tinta: '#1B1F3B' },
  rock:     { nome: 'Pedra',     cor: '#B6A136', tinta: '#1B1F3B' },
  ghost:    { nome: 'Fantasma',  cor: '#735797', tinta: '#FFFFFF' },
  dragon:   { nome: 'Dragão',    cor: '#6F35FC', tinta: '#FFFFFF' },
  dark:     { nome: 'Sombrio',   cor: '#705746', tinta: '#FFFFFF' },
  steel:    { nome: 'Aço',       cor: '#B7B7CE', tinta: '#1B1F3B' },
  fairy:    { nome: 'Fada',      cor: '#D685AD', tinta: '#1B1F3B' },
}

// Devolve os dados de um tipo; se a API inventar um tipo novo, não quebra a tela.
export function dadosDoTipo(nomeNaApi) {
  return TIPOS[nomeNaApi] ?? { nome: nomeNaApi, cor: '#B9BED3', tinta: '#1B1F3B' }
}
