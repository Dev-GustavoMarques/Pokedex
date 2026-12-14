const API = 'https://pokeapi.co/api/v2'
const SPRITES = 'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon'

// Cor de fundo e cor de texto legível para cada tipo
const TIPOS = {
    normal:   { nome: 'Normal',   cor: '#A8A77A', tinta: '#1B1F3B' },
    fire:     { nome: 'Fogo',     cor: '#EE8130', tinta: '#1B1F3B' },
    water:    { nome: 'Água',     cor: '#6390F0', tinta: '#1B1F3B' },
    electric: { nome: 'Elétrico', cor: '#F7D02C', tinta: '#1B1F3B' },
    grass:    { nome: 'Planta',   cor: '#7AC74C', tinta: '#1B1F3B' },
    ice:      { nome: 'Gelo',     cor: '#96D9D6', tinta: '#1B1F3B' },
    fighting: { nome: 'Lutador',  cor: '#C22E28', tinta: '#FFFFFF' },
    poison:   { nome: 'Venenoso', cor: '#A33EA1', tinta: '#FFFFFF' },
    ground:   { nome: 'Terrestre',cor: '#E2BF65', tinta: '#1B1F3B' },
    flying:   { nome: 'Voador',   cor: '#A98FF3', tinta: '#1B1F3B' },
    psychic:  { nome: 'Psíquico', cor: '#F95587', tinta: '#1B1F3B' },
    bug:      { nome: 'Inseto',   cor: '#A6B91A', tinta: '#1B1F3B' },
    rock:     { nome: 'Pedra',    cor: '#B6A136', tinta: '#1B1F3B' },
    ghost:    { nome: 'Fantasma', cor: '#735797', tinta: '#FFFFFF' },
    dragon:   { nome: 'Dragão',   cor: '#6F35FC', tinta: '#FFFFFF' },
    dark:     { nome: 'Sombrio',  cor: '#705746', tinta: '#FFFFFF' },
    steel:    { nome: 'Aço',      cor: '#B7B7CE', tinta: '#1B1F3B' },
    fairy:    { nome: 'Fada',     cor: '#D685AD', tinta: '#1B1F3B' },
}

const STATUS = {
    'hp': 'Vida',
    'attack': 'Ataque',
    'defense': 'Defesa',
    'special-attack': 'Ataque esp.',
    'special-defense': 'Defesa esp.',
    'speed': 'Velocidade',
}

const PEDRAS = {
    'fire-stone': 'Pedra de Fogo', 'water-stone': "Pedra d'Água", 'thunder-stone': 'Pedra do Trovão',
    'leaf-stone': 'Pedra da Folha', 'moon-stone': 'Pedra da Lua', 'sun-stone': 'Pedra do Sol',
    'shiny-stone': 'Pedra Brilhante', 'dusk-stone': 'Pedra do Crepúsculo',
    'dawn-stone': 'Pedra da Alvorada', 'ice-stone': 'Pedra de Gelo',
}

const $ = (seletor) => document.querySelector(seletor)
const el = {
    form: $('#busca'), input: $('#input'), botao: $('#botao'), aleatorio: $('#aleatorio'),
    sugestoes: $('#sugestoes'), status: $('#status'), ficha: $('#ficha'), placa: $('#placa'),
    numero: $('#numero'), numeroTexto: $('#numero-texto'), arte: $('#arte'), nome: $('#nome'),
    tipos: $('#tipos'), altura: $('#altura'), peso: $('#peso'), habilidades: $('#habilidades'),
    statusBase: $('#status-base'), evolucoes: $('#evolucoes'),
    anterior: $('#anterior'), proximo: $('#proximo'),
    verNormal: $('#ver-normal'), verShiny: $('#ver-shiny'),
}

const cache = new Map()
let especies = []          // [{ id, nome }] em ordem da Pokédex nacional
let atual = null           // { pokemon, especie }
let shiny = false
let ultimaBusca = 0        // descarta respostas de buscas antigas

// ---------- Utilidades ----------

async function buscarJson(url) {
    if (cache.has(url)) return cache.get(url)
    const promessa = fetch(url).then((resposta) => {
        if (!resposta.ok) {
            const erro = new Error(`HTTP ${resposta.status}`)
            erro.status = resposta.status
            throw erro
        }
        return resposta.json()
    })
    cache.set(url, promessa)
    promessa.catch(() => cache.delete(url))
    return promessa
}

function idDaUrl(url) {
    return Number(url.split('/').filter(Boolean).pop())
}

function formatarNome(slug) {
    return slug
        .split('-')
        .map((parte) => parte.charAt(0).toUpperCase() + parte.slice(1))
        .join(' ')
}

function formatarNumero(id) {
    return '#' + String(id).padStart(4, '0')
}

function normalizar(texto) {
    return texto
        .trim()
        .toLowerCase()
        .replace(/♀/g, '-f')                               // "Nidoran♀" -> "nidoran-f"
        .replace(/♂/g, '-m')
        .normalize('NFD').replace(/[̀-ͯ]/g, '')  // remove acentos: "Flabébé" -> "flabebe"
        .replace(/^#?0*(\d+)$/, '$1')                       // "#025" -> "25"
        .replace(/[.':]/g, '')                              // "Mr. Mime" -> "mr mime", "Type: Null" -> "type null"
        .replace(/\s+/g, '-')                               // "mr mime" -> "mr-mime"
        .replace(/-+/g, '-')
}

function mensagem(texto, tipo = '') {
    el.status.textContent = texto
    el.status.dataset.tipo = tipo
}

// ---------- Busca ----------

// Tenta /pokemon/{nome}. Se não existir, tenta a espécie (ex.: "deoxys"
// é uma espécie cuja forma padrão se chama "deoxys-normal").
async function carregarPokemon(nome) {
    try {
        return await buscarJson(`${API}/pokemon/${encodeURIComponent(nome)}`)
    } catch (erro) {
        if (erro.status !== 404) throw erro
        const especie = await buscarJson(`${API}/pokemon-species/${encodeURIComponent(nome)}`)
        const padrao = especie.varieties.find((v) => v.is_default) ?? especie.varieties[0]
        return buscarJson(padrao.pokemon.url)
    }
}

async function buscar(textoDigitado, { atualizarEndereco = true } = {}) {
    const nome = normalizar(textoDigitado)
    if (nome === '') {
        mensagem('Digite um nome ou número para buscar.', 'erro')
        el.input.focus()
        return
    }

    const minhaBusca = ++ultimaBusca
    el.ficha.dataset.estado = el.ficha.dataset.estado === 'vazio' ? 'vazio' : 'carregando'
    el.botao.disabled = true
    el.botao.textContent = 'Buscando…'
    mensagem('')

    try {
        const pokemon = await carregarPokemon(nome)
        const especie = await buscarJson(pokemon.species.url)
        if (minhaBusca !== ultimaBusca) return

        atual = { pokemon, especie }
        mostrar(pokemon, especie)

        if (atualizarEndereco && location.hash !== `#${pokemon.name}`) {
            history.pushState(null, '', `#${pokemon.name}`)
        }

        carregarEvolucoes(especie, pokemon, minhaBusca)
    } catch (erro) {
        if (minhaBusca !== ultimaBusca) return
        console.error(erro)
        el.ficha.dataset.estado = atual ? 'pronto' : 'vazio'
        if (erro.status === 404 || erro.status === 400) {
            mensagem(`Nenhum Pokémon chamado “${textoDigitado.trim()}”. Confira a grafia ou use o número.`, 'erro')
        } else {
            mensagem('Não foi possível falar com a PokeAPI. Verifique sua conexão e tente de novo.', 'erro')
        }
    } finally {
        if (minhaBusca === ultimaBusca) {
            el.botao.disabled = false
            el.botao.textContent = 'Buscar'
        }
    }
}

// ---------- Exibição ----------

// Nome oficial com pontuação ("Nidoran♀", "Mr. Mime"); formas alternativas
// ("charizard-mega-x") usam o nome técnico formatado.
function nomeOficial(pokemon, especie) {
    const padrao = especie.varieties.find((v) => v.is_default)?.pokemon.name
    const oficial = especie.names.find((n) => n.language.name === 'en')?.name
    return pokemon.name === padrao && oficial ? oficial : formatarNome(pokemon.name)
}

function mostrar(pokemon, especie) {
    const nomeExibido = nomeOficial(pokemon, especie)
    const numero = especie.id

    document.title = `${nomeExibido} | Pokédex`
    el.numero.textContent = String(numero).padStart(3, '0')
    el.numeroTexto.textContent = formatarNumero(numero)
    el.nome.textContent = nomeExibido

    // Cores da placa
    const [t1, t2] = pokemon.types.map((t) => TIPOS[t.type.name] ?? TIPOS.normal)
    el.placa.style.setProperty('--t1', t1.cor)
    el.placa.style.setProperty('--t2', (t2 ?? t1).cor)
    el.placa.style.setProperty('--t-tinta', t1.tinta)

    // Tipos
    el.tipos.replaceChildren(...pokemon.types.map((t) => {
        const tipo = TIPOS[t.type.name] ?? { nome: formatarNome(t.type.name), cor: '#ccc', tinta: '#1B1F3B' }
        const li = document.createElement('li')
        li.className = 'tipo'
        li.textContent = tipo.nome
        li.style.setProperty('--cor', tipo.cor)
        li.style.setProperty('--tinta-cor', tipo.tinta)
        return li
    }))

    // Medidas (a API usa decímetros e hectogramas)
    const decimal = (valor) => valor.toLocaleString('pt-BR', { maximumFractionDigits: 1 })
    el.altura.textContent = `${decimal(pokemon.height / 10)} m`
    el.peso.textContent = `${decimal(pokemon.weight / 10)} kg`
    el.habilidades.textContent = pokemon.abilities
        .map((h) => formatarNome(h.ability.name) + (h.is_hidden ? ' (oculta)' : ''))
        .join(', ')

    // Status base
    const linhas = []
    let total = 0
    for (const s of pokemon.stats) {
        total += s.base_stat
        const dt = document.createElement('dt')
        dt.textContent = STATUS[s.stat.name] ?? formatarNome(s.stat.name)
        const dd = document.createElement('dd')
        const valor = document.createElement('span')
        valor.className = 'status-base__valor'
        valor.textContent = s.base_stat
        const barra = document.createElement('span')
        barra.className = 'barra'
        barra.setAttribute('aria-hidden', 'true')
        const preenchimento = document.createElement('span')
        preenchimento.style.setProperty('--p', `${Math.min(100, (s.base_stat / 200) * 100)}%`)
        barra.append(preenchimento)
        dd.append(valor, barra)
        linhas.push(dt, dd)
    }
    const totalDt = document.createElement('dt')
    totalDt.className = 'status-base__total'
    totalDt.textContent = 'Total'
    const totalDd = document.createElement('dd')
    const totalValor = document.createElement('span')
    totalValor.className = 'status-base__valor status-base__total'
    totalValor.textContent = total
    totalDd.append(totalValor)
    linhas.push(totalDt, totalDd)
    el.statusBase.replaceChildren(...linhas)

    mostrarArte()
    mostrarVizinhos(numero)

    // reinicia a animação de entrada
    el.ficha.dataset.estado = 'carregando'
    void el.ficha.offsetWidth
    el.ficha.dataset.estado = 'pronto'
}

function mostrarArte() {
    if (!atual) return
    const { pokemon } = atual
    const oficial = pokemon.sprites.other?.['official-artwork'] ?? {}
    const url = shiny
        ? oficial.front_shiny ?? pokemon.sprites.front_shiny
        : oficial.front_default ?? pokemon.sprites.front_default

    if (url) {
        el.arte.src = url
        el.arte.alt = `${nomeOficial(pokemon, atual.especie)}${shiny ? ' (shiny)' : ''}`
    } else {
        el.arte.removeAttribute('src')
        el.arte.alt = ''
    }
    el.verNormal.setAttribute('aria-pressed', String(!shiny))
    el.verShiny.setAttribute('aria-pressed', String(shiny))
}

function mostrarVizinhos(numero) {
    const configurar = (botao, id, rotulo) => {
        const especie = especies.find((e) => e.id === id)
        if (!especie) { botao.hidden = true; return }
        botao.hidden = false
        botao.dataset.busca = String(id)
        const nome = formatarNome(especie.nome)
        const small = document.createElement('small')
        small.textContent = formatarNumero(id)
        const strong = document.createElement('strong')
        strong.textContent = nome
        botao.replaceChildren(small, strong)
        botao.setAttribute('aria-label', `${rotulo}: ${nome}, ${formatarNumero(id)}`)
    }
    configurar(el.anterior, numero - 1, 'Pokémon anterior')
    configurar(el.proximo, numero + 1, 'Próximo Pokémon')
}

// ---------- Evoluções ----------

function descreverEvolucao(detalhes) {
    const d = detalhes?.[0]
    if (!d) return ''
    const periodo = { day: ' (dia)', night: ' (noite)' }[d.time_of_day] ?? ''
    if (d.min_level) return `Nível ${d.min_level}${periodo}`
    if (d.item) return PEDRAS[d.item.name] ?? formatarNome(d.item.name)
    if (d.trigger?.name === 'trade') return 'Troca'
    if (d.min_happiness) return `Amizade${periodo}`
    if (d.min_affection) return 'Afeição'
    if (d.known_move_type) return `Golpe do tipo ${TIPOS[d.known_move_type.name]?.nome ?? formatarNome(d.known_move_type.name)}`
    if (d.known_move) return `Golpe ${formatarNome(d.known_move.name)}`
    if (d.location) return 'Local específico'
    return 'Condição especial'
}

// Transforma a árvore da API em estágios: [[bulbasaur], [ivysaur], [venusaur]]
function estagios(no, nivel = 0, lista = []) {
    lista[nivel] ??= []
    lista[nivel].push({
        nome: no.species.name,
        id: idDaUrl(no.species.url),
        como: descreverEvolucao(no.evolution_details),
    })
    for (const filho of no.evolves_to) estagios(filho, nivel + 1, lista)
    return lista
}

async function carregarEvolucoes(especie, pokemon, minhaBusca) {
    el.evolucoes.replaceChildren()
    if (!especie.evolution_chain) return

    let cadeia
    try {
        cadeia = await buscarJson(especie.evolution_chain.url)
    } catch (erro) {
        console.error(erro)
        return
    }
    if (minhaBusca !== ultimaBusca) return

    const lista = estagios(cadeia.chain)
    if (lista.length === 1) {
        const li = document.createElement('li')
        li.className = 'evolucao__unica'
        li.textContent = `${formatarNome(pokemon.name)} não evolui.`
        el.evolucoes.replaceChildren(li)
        return
    }

    const itens = []
    lista.forEach((estagio, indice) => {
        if (indice > 0) {
            const seta = document.createElement('li')
            seta.className = 'seta'
            seta.setAttribute('aria-hidden', 'true')
            itens.push(seta)
        }
        const li = document.createElement('li')
        li.className = estagio.length > 3 ? 'estagio estagio--varios' : 'estagio'
        for (const membro of estagio) {
            const botao = document.createElement('button')
            botao.type = 'button'
            botao.className = 'evo'
            botao.dataset.busca = membro.nome
            if (membro.id === especie.id) botao.setAttribute('aria-current', 'true')

            const img = document.createElement('img')
            img.src = `${SPRITES}/${membro.id}.png`
            img.alt = ''
            img.loading = 'lazy'
            img.width = 56
            img.height = 56

            const texto = document.createElement('span')
            const nome = document.createElement('span')
            nome.className = 'evo__nome'
            nome.textContent = formatarNome(membro.nome)
            texto.append(nome)
            if (membro.como) {
                const como = document.createElement('span')
                como.className = 'evo__como'
                como.textContent = membro.como
                texto.append(como)
            }
            botao.append(img, texto)
            li.append(botao)
        }
        itens.push(li)
    })
    el.evolucoes.replaceChildren(...itens)
}

// ---------- Sugestões e aleatório ----------

async function carregarEspecies() {
    try {
        const dados = await buscarJson(`${API}/pokemon-species?limit=2000`)
        especies = dados.results
            .map((e) => ({ id: idDaUrl(e.url), nome: e.name }))
            .sort((a, b) => a.id - b.id)

        const opcoes = especies.map((e) => {
            const opcao = document.createElement('option')
            opcao.value = formatarNome(e.nome)
            return opcao
        })
        el.sugestoes.replaceChildren(...opcoes)
        if (atual) mostrarVizinhos(atual.especie.id)
    } catch (erro) {
        console.error(erro) // sem sugestões, a busca continua funcionando
    }
}

function sortear() {
    const maximo = especies.length ? especies[especies.length - 1].id : 1025
    const id = 1 + Math.floor(Math.random() * maximo)
    el.input.value = ''
    buscar(String(id))
}

// ---------- Eventos ----------

el.form.addEventListener('submit', (evento) => {
    evento.preventDefault()
    buscar(el.input.value)
})

el.aleatorio.addEventListener('click', sortear)

// Qualquer botão com data-busca (exemplos, evoluções, vizinhos) abre aquele Pokémon
document.addEventListener('click', (evento) => {
    const alvo = evento.target.closest('[data-busca]')
    if (!alvo || alvo.getAttribute('aria-current') === 'true') return
    el.input.value = ''
    buscar(alvo.dataset.busca)
    window.scrollTo({ top: 0, behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' })
})

el.verNormal.addEventListener('click', () => { shiny = false; mostrarArte() })
el.verShiny.addEventListener('click', () => { shiny = true; mostrarArte() })

// Setas do teclado navegam pela Pokédex quando o foco não está num campo
document.addEventListener('keydown', (evento) => {
    if (!atual || evento.target.closest('input, textarea')) return
    if (evento.altKey || evento.ctrlKey || evento.metaKey) return
    if (evento.key === 'ArrowLeft' && !el.anterior.hidden) el.anterior.click()
    if (evento.key === 'ArrowRight' && !el.proximo.hidden) el.proximo.click()
})

// Voltar/avançar do navegador e links com #nome
window.addEventListener('popstate', () => {
    const nome = decodeURIComponent(location.hash.slice(1))
    if (nome) buscar(nome, { atualizarEndereco: false })
})

carregarEspecies()
const inicial = decodeURIComponent(location.hash.slice(1))
if (inicial) buscar(inicial, { atualizarEndereco: false })
