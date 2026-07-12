const URL_BASE_API = "https://pokeapi.co/api/v2/pokemon";
const TAMANHO_PAGINA = 20;
const VALOR_MAXIMO_ESTATISTICA = 255;

const CORES_TIPOS = {
  normal: "var(--tipo-normal)",
  fire: "var(--tipo-fire)",
  water: "var(--tipo-water)",
  electric: "var(--tipo-electric)",
  grass: "var(--tipo-grass)",
  ice: "var(--tipo-ice)",
  fighting: "var(--tipo-fighting)",
  poison: "var(--tipo-poison)",
  ground: "var(--tipo-ground)",
  flying: "var(--tipo-flying)",
  psychic: "var(--tipo-psychic)",
  bug: "var(--tipo-bug)",
  rock: "var(--tipo-rock)",
  ghost: "var(--tipo-ghost)",
  dragon: "var(--tipo-dragon)",
  dark: "var(--tipo-dark)",
  steel: "var(--tipo-steel)",
  fairy: "var(--tipo-fairy)",
};

const ROTULOS_ESTATISTICAS = {
  hp: "HP",
  attack: "Ataque",
  defense: "Defesa",
  "special-attack": "Sp. Atk",
  "special-defense": "Sp. Def",
  speed: "Velocidade",
};

const gradePokemons = document.getElementById("grade-pokemons");
const botaoCarregarMais = document.getElementById("botao-carregar-mais");
const formularioBusca = document.getElementById("formulario-busca");
const campoBusca = document.getElementById("campo-busca");
const botaoLimpar = document.getElementById("botao-limpar");
const mensagemStatus = document.getElementById("mensagem-status");
const modal = document.getElementById("modal");
const modalConteudo = document.getElementById("modal-conteudo");

const estado = {
  deslocamento: 0,
  limite: TAMANHO_PAGINA,
  carregando: false,
  temMais: true,
  modoBusca: false,
  cache: new Map(),
};

function capitalizar(valor) {
  if (!valor) return "";
  return valor.charAt(0).toUpperCase() + valor.slice(1);
}

function formatarId(id) {
  return `#${String(id).padStart(3, "0")}`;
}

function obterCorDoTipo(tipo) {
  return CORES_TIPOS[tipo] ?? "var(--tipo-normal)";
}

function definirStatus(mensagem) {
  mensagemStatus.textContent = mensagem;
}

function definirCarregamento(carregando) {
  estado.carregando = carregando;
  botaoCarregarMais.disabled =
    carregando || !estado.temMais || estado.modoBusca;
  botaoCarregarMais.textContent = carregando ? "Carregando..." : "Carregar Mais";
}

async function buscarJson(url) {
  const resposta = await fetch(url);
  if (!resposta.ok) {
    throw new Error(`Falha na requisição (${resposta.status})`);
  }
  return resposta.json();
}

async function buscarDetalhesPokemon(entrada) {
  const emCache = estado.cache.get(entrada.name);
  if (emCache) return emCache;

  const dados = await buscarJson(entrada.url);
  const pokemon = {
    id: dados.id,
    nome: dados.name,
    imagem:
      dados.sprites.other?.["official-artwork"]?.front_default ||
      dados.sprites.front_default,
    tipos: dados.types.map((item) => item.type.name),
    altura: dados.height,
    peso: dados.weight,
    estatisticas: dados.stats.map((item) => ({
      nome: item.stat.name,
      valor: item.base_stat,
    })),
  };

  estado.cache.set(pokemon.nome, pokemon);
  estado.cache.set(String(pokemon.id), pokemon);
  return pokemon;
}

function criarSelosTipo(tipos) {
  return tipos
    .map(
      (tipo) =>
        `<span class="selo-tipo" style="--cor-tipo: ${obterCorDoTipo(tipo)}">${capitalizar(tipo)}</span>`
    )
    .join("");
}

function criarCartaoPokemon(pokemon) {
  const cartao = document.createElement("article");
  cartao.className = "cartao-pokemon";
  cartao.tabIndex = 0;
  cartao.dataset.id = String(pokemon.id);
  cartao.style.setProperty("--destaque-cartao", obterCorDoTipo(pokemon.tipos[0]));

  cartao.innerHTML = `
    <p class="cartao-pokemon__id">${formatarId(pokemon.id)}</p>
    <img
      class="cartao-pokemon__imagem"
      src="${pokemon.imagem}"
      alt="${capitalizar(pokemon.nome)}"
      loading="lazy"
      width="110"
      height="110"
    />
    <h2 class="cartao-pokemon__nome">${capitalizar(pokemon.nome)}</h2>
    <div class="tipos">${criarSelosTipo(pokemon.tipos)}</div>
  `;

  cartao.addEventListener("click", () => abrirModal(pokemon));
  cartao.addEventListener("keydown", (evento) => {
    if (evento.key === "Enter" || evento.key === " ") {
      evento.preventDefault();
      abrirModal(pokemon);
    }
  });

  return cartao;
}

function renderizarListaPokemons(listaPokemons, { anexar = true } = {}) {
  if (!anexar) {
    gradePokemons.innerHTML = "";
  }

  const fragmento = document.createDocumentFragment();
  listaPokemons.forEach((pokemon) => {
    fragmento.appendChild(criarCartaoPokemon(pokemon));
  });
  gradePokemons.appendChild(fragmento);
}

async function carregarPaginaPokemons() {
  if (estado.carregando || !estado.temMais || estado.modoBusca) return;

  definirCarregamento(true);
  definirStatus("Buscando Pokémon...");

  try {
    const dadosLista = await buscarJson(
      `${URL_BASE_API}?offset=${estado.deslocamento}&limit=${estado.limite}`
    );

    const detalhes = await Promise.all(
      dadosLista.results.map((entrada) => buscarDetalhesPokemon(entrada))
    );

    renderizarListaPokemons(detalhes, { anexar: true });

    estado.deslocamento += estado.limite;
    estado.temMais = Boolean(dadosLista.next);
    botaoCarregarMais.hidden = !estado.temMais;

    definirStatus(`${gradePokemons.children.length} Pokémon carregados`);
  } catch (erro) {
    console.error(erro);
    definirStatus("Não foi possível carregar os Pokémon. Tente novamente.");
    if (!gradePokemons.children.length) {
      gradePokemons.innerHTML =
        '<p class="estado-erro">Erro ao conectar com a PokéAPI.</p>';
    }
  } finally {
    definirCarregamento(false);
  }
}

async function buscarPokemon(consulta) {
  const termo = consulta.trim().toLowerCase();
  if (!termo) {
    voltarParaModoLista();
    return;
  }

  definirCarregamento(true);
  estado.modoBusca = true;
  botaoCarregarMais.hidden = true;
  botaoLimpar.hidden = false;
  definirStatus(`Buscando "${termo}"...`);

  try {
    const emCache = estado.cache.get(termo);
    const pokemon =
      emCache ||
      (await buscarDetalhesPokemon({
        name: termo,
        url: `${URL_BASE_API}/${encodeURIComponent(termo)}`,
      }));

    renderizarListaPokemons([pokemon], { anexar: false });
    definirStatus(`Resultado: ${capitalizar(pokemon.nome)}`);
  } catch (erro) {
    console.error(erro);
    gradePokemons.innerHTML =
      '<p class="estado-vazio">Nenhum Pokémon encontrado com esse nome ou ID.</p>';
    definirStatus("Nenhum resultado encontrado.");
  } finally {
    definirCarregamento(false);
    botaoCarregarMais.disabled = true;
  }
}

function voltarParaModoLista() {
  estado.modoBusca = false;
  estado.deslocamento = 0;
  estado.temMais = true;
  campoBusca.value = "";
  botaoLimpar.hidden = true;
  botaoCarregarMais.hidden = false;
  gradePokemons.innerHTML = "";
  definirStatus("");
  carregarPaginaPokemons();
}

function abrirModal(pokemon) {
  const tipoPrincipal = pokemon.tipos[0];
  modal.style.setProperty("--destaque-modal", obterCorDoTipo(tipoPrincipal));

  const htmlEstatisticas = pokemon.estatisticas
    .map((estatistica) => {
      const percentual = Math.min(
        100,
        Math.round((estatistica.valor / VALOR_MAXIMO_ESTATISTICA) * 100)
      );
      const rotulo =
        ROTULOS_ESTATISTICAS[estatistica.nome] ?? capitalizar(estatistica.nome);
      return `
        <div class="estatistica">
          <span class="estatistica__rotulo">${rotulo}</span>
          <div class="estatistica__barra">
            <div class="estatistica__preenchimento" style="--largura-barra: ${percentual}%"></div>
          </div>
          <span class="estatistica__valor">${estatistica.valor}</span>
        </div>
      `;
    })
    .join("");

  modalConteudo.innerHTML = `
    <div class="modal-destaque">
      <p class="modal-destaque__id">${formatarId(pokemon.id)}</p>
      <img src="${pokemon.imagem}" alt="${capitalizar(pokemon.nome)}" width="160" height="160" />
      <h2 class="modal-destaque__nome" id="modal-nome">${capitalizar(pokemon.nome)}</h2>
      <div class="tipos">${criarSelosTipo(pokemon.tipos)}</div>
    </div>
    <div class="modal-info">
      <span>Altura: ${(pokemon.altura / 10).toFixed(1)} m</span>
      <span>Peso: ${(pokemon.peso / 10).toFixed(1)} kg</span>
    </div>
    <div class="estatisticas">
      <h3 class="estatisticas__titulo">Estatísticas</h3>
      ${htmlEstatisticas}
    </div>
  `;

  modal.hidden = false;
  document.body.style.overflow = "hidden";
}

function fecharModal() {
  modal.hidden = true;
  modalConteudo.innerHTML = "";
  document.body.style.overflow = "";
}

botaoCarregarMais.addEventListener("click", carregarPaginaPokemons);

formularioBusca.addEventListener("submit", (evento) => {
  evento.preventDefault();
  buscarPokemon(campoBusca.value);
});

botaoLimpar.addEventListener("click", voltarParaModoLista);

modal.addEventListener("click", (evento) => {
  if (evento.target.matches("[data-fechar-modal]")) {
    fecharModal();
  }
});

document.addEventListener("keydown", (evento) => {
  if (evento.key === "Escape" && !modal.hidden) {
    fecharModal();
  }
});

carregarPaginaPokemons();
