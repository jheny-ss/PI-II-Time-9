/*
    Autor: Arthur Peripolli da Silva
    Tela: Dashboard - Sessão JWT, Integração com GET /dashboard, Busca, Filtros (Chips com X), Seção Filtrada, Ordenação e Navegação
*/

const API_URL = "http://localhost:3000";

let dadosDashboard = null;
const estadoFiltros = {
    busca: "",
    status: [],
    prioridade: [],
    tipo: [],
    ordenacao: "padrao"
};

const PESO_PRIORIDADE = { "Crítica": 1, "Alta": 2, "Média": 3, "Baixa": 4 };
const PESO_STATUS = { "Aberta": 1, "Em andamento": 2, "Em revisão": 3, "Concluída": 4, "Cancelada": 5 };

function escaparHtml(texto) {
    const div = document.createElement("div");
    div.textContent = texto ?? "";
    return div.innerHTML;
}

function corPrioridade(prioridade) {
    switch (prioridade) {
        case "Crítica": return "bg-danger";
        case "Alta": return "bg-primary";
        case "Média": return "bg-info text-dark";
        default: return "bg-secondary";
    }
}

// Converte data (ISO 'YYYY-MM-DD', 'YYYY-MM-DDTHH:mm:ss' ou BR 'DD/MM/YYYY') em timestamp numérico
function converterDataParaTimestamp(dataStr) {
    if (!dataStr) return null;

    if (/^\d{2}\/\d{2}\/\d{4}$/.test(dataStr)) {
        const [dia, mes, ano] = dataStr.split("/").map(Number);
        return new Date(ano, mes - 1, dia).getTime();
    }

    if (/^\d{4}-\d{2}-\d{2}$/.test(dataStr)) {
        const [ano, mes, dia] = dataStr.split("-").map(Number);
        return new Date(ano, mes - 1, dia).getTime();
    }

    const timestamp = Date.parse(dataStr);
    return Number.isNaN(timestamp) ? null : timestamp;
}

// Monta o HTML de cada card clicável para navegar aos detalhes da demanda
function criarCardDemanda(demanda) {
    const prazoTexto = demanda.prazoFinalizacao ? demanda.prazoFinalizacao : "Sem prazo";
    const responsavelTexto = demanda.responsavel ? demanda.responsavel : "Não atribuído";
    const projetoTexto = demanda.projeto ? demanda.projeto : `Projeto #${demanda.projetoId}`;

    return `
        <div class="col-12 col-sm-6 col-md-4 mb-4">
            <div class="card h-100 text-center custom-demanda-card card-clicavel" data-id="${demanda.id}">
                <div class="card-body d-flex flex-column justify-content-between">
                    <div>
                        <h3 class="h5 card-title fw-bold">#${demanda.id} - ${escaparHtml(demanda.titulo)}</h3>
                        <small class="text-muted d-block mb-2">${escaparHtml(projetoTexto)} | ${escaparHtml(demanda.tipo)}</small>
                        <hr>
                        <p class="card-text">${escaparHtml(demanda.descricao)}</p>
                    </div>
                    <div class="mt-3">
                        <div class="mb-2">
                            <span class="badge ${corPrioridade(demanda.prioridade)}">${escaparHtml(demanda.prioridade)}</span>
                            <span class="badge bg-warning text-dark">${escaparHtml(demanda.status)}</span>
                        </div>
                        <small class="d-block text-muted">Responsável: ${escaparHtml(responsavelTexto)}</small>
                        <small class="d-block text-muted">Criada em: ${escaparHtml(demanda.dataCriacao ?? "-")}</small>
                        <small class="d-block text-muted">Prazo: ${escaparHtml(prazoTexto)}</small>
                    </div>
                </div>
            </div>
        </div>
    `;
}

function aplicarFiltrosEOrdenacao(lista) {
    const termo = estadoFiltros.busca.toLowerCase();

    const filtrada = lista.filter((d) => {
        if (termo) {
            const titulo = (d.titulo ?? "").toLowerCase();
            const descricao = (d.descricao ?? "").toLowerCase();
            if (!titulo.includes(termo) && !descricao.includes(termo)) {
                return false;
            }
        }

        if (estadoFiltros.status.length > 0 && !estadoFiltros.status.includes(d.status)) {
            return false;
        }
        if (estadoFiltros.prioridade.length > 0 && !estadoFiltros.prioridade.includes(d.prioridade)) {
            return false;
        }
        if (estadoFiltros.tipo.length > 0 && !estadoFiltros.tipo.includes(d.tipo)) {
            return false;
        }

        return true;
    });

    const ordenada = [...filtrada];
    switch (estadoFiltros.ordenacao) {
        case "prioridade":
            ordenada.sort((a, b) => (PESO_PRIORIDADE[a.prioridade] ?? 99) - (PESO_PRIORIDADE[b.prioridade] ?? 99));
            break;
        case "dataCriacao":
            ordenada.sort((a, b) => {
                const timeA = converterDataParaTimestamp(a.dataCriacao);
                const timeB = converterDataParaTimestamp(b.dataCriacao);
                if (timeA === null && timeB === null) return 0;
                if (timeA === null) return 1;
                if (timeB === null) return -1;
                return timeB - timeA;
            });
            break;
        case "prazoFinalizacao":
            ordenada.sort((a, b) => {
                const timeA = converterDataParaTimestamp(a.prazoFinalizacao);
                const timeB = converterDataParaTimestamp(b.prazoFinalizacao);
                if (timeA === null && timeB === null) return 0;
                if (timeA === null) return 1;
                if (timeB === null) return -1;
                return timeA - timeB;
            });
            break;
        case "status":
            ordenada.sort((a, b) => (PESO_STATUS[a.status] ?? 99) - (PESO_STATUS[b.status] ?? 99));
            break;
    }

    return ordenada;
}

function existeFiltroAtivo() {
    return (
        estadoFiltros.busca !== "" ||
        estadoFiltros.status.length > 0 ||
        estadoFiltros.prioridade.length > 0 ||
        estadoFiltros.tipo.length > 0
    );
}

function renderizarChips() {
    const secaoChips = document.getElementById("secaoChips");
    const container = document.getElementById("filtrosAtivos");
    const btnFiltros = document.getElementById("btnFiltros");

    container.innerHTML = "";

    const totalCheckboxes = estadoFiltros.status.length + estadoFiltros.prioridade.length + estadoFiltros.tipo.length;
    btnFiltros.textContent = totalCheckboxes > 0 ? `Filtros (${totalCheckboxes})` : "Filtros";

    function adicionarChip(rotulo, texto, aoRemover) {
        const chip = document.createElement("span");
        chip.className = "badge rounded-pill bg-primary d-inline-flex align-items-center gap-2 py-2 px-3 fs-6 fw-normal";

        const label = document.createElement("span");
        label.textContent = `${rotulo}: ${texto}`;

        const btnFechar = document.createElement("button");
        btnFechar.type = "button";
        btnFechar.className = "btn-close btn-close-white";
        btnFechar.setAttribute("aria-label", `Remover filtro ${texto}`);
        btnFechar.style.fontSize = "0.6rem";
        btnFechar.addEventListener("click", aoRemover);

        chip.appendChild(label);
        chip.appendChild(btnFechar);
        container.appendChild(chip);
    }

    if (estadoFiltros.busca) {
        adicionarChip("Busca", estadoFiltros.busca, () => {
            estadoFiltros.busca = "";
            document.getElementById("inputBusca").value = "";
            atualizarListas();
        });
    }

    const grupos = [
        { chave: "status", rotulo: "Status" },
        { chave: "prioridade", rotulo: "Prioridade" },
        { chave: "tipo", rotulo: "Tipo" }
    ];

    grupos.forEach(({ chave, rotulo }) => {
        estadoFiltros[chave].forEach((valor) => {
            adicionarChip(rotulo, valor, () => {
                const check = document.querySelector(`.filtro-check[data-grupo="${chave}"][value="${valor}"]`);
                if (check) check.checked = false;
                sincronizarCheckboxes();
                atualizarListas();
            });
        });
    });

    if (container.children.length > 0) {
        secaoChips.classList.remove("d-none");
    } else {
        secaoChips.classList.add("d-none");
    }
}

function renderizarLista(containerId, demandas, mensagemVazio) {
    const container = document.getElementById(containerId);
    if (!container) return;

    if (!demandas || demandas.length === 0) {
        container.innerHTML = `<div class="col-12"><p class="text-light fst-italic">${mensagemVazio}</p></div>`;
        return;
    }

    container.innerHTML = demandas.map(criarCardDemanda).join("");
}

function atualizarListas() {
    renderizarChips();
    if (!dadosDashboard) return;

    const secaoFiltradas = document.getElementById("secaoFiltradas");

    // 1. Se houver busca ou filtro selecionado, mostra o espaço "Demandas Filtradas" acima dos outros dois
    if (existeFiltroAtivo()) {
        const filtradasGerais = aplicarFiltrosEOrdenacao(dadosDashboard.todasDemandas ?? []);
        document.getElementById("qtdFiltradas").textContent = filtradasGerais.length;
        renderizarLista("listaFiltradas", filtradasGerais, "Nenhuma demanda encontrada para os filtros selecionados.");
        secaoFiltradas.classList.remove("d-none");
    } else {
        secaoFiltradas.classList.add("d-none");
    }

    // 2. Continua filtrando e ordenando também dentro de Críticas em Aberto e Próximas do Prazo
    const criticas = aplicarFiltrosEOrdenacao(dadosDashboard.criticasEmAberto ?? []);
    const prazo = aplicarFiltrosEOrdenacao(dadosDashboard.proximasDoPrazo ?? []);

    document.getElementById("qtdCriticasAberto").textContent = criticas.length;
    document.getElementById("qtdProximasPrazo").textContent = prazo.length;

    renderizarLista("listaCriticas", criticas, "Nenhuma demanda crítica em aberto encontrada.");
    renderizarLista("listaPrazo", prazo, "Nenhuma demanda próxima do prazo encontrada.");
}

function preencherDashboard(dados) {
    document.getElementById("totalDemandas").textContent = dados.total ?? 0;

    document.getElementById("statusAberta").textContent = dados.porStatus?.["Aberta"] ?? 0;
    document.getElementById("statusAndamento").textContent = dados.porStatus?.["Em andamento"] ?? 0;
    document.getElementById("statusRevisao").textContent = dados.porStatus?.["Em revisão"] ?? 0;
    document.getElementById("statusConcluida").textContent = dados.porStatus?.["Concluída"] ?? 0;
    document.getElementById("statusCancelada").textContent = dados.porStatus?.["Cancelada"] ?? 0;

    document.getElementById("prioCritica").textContent = dados.porPrioridade?.["Crítica"] ?? 0;
    document.getElementById("prioAlta").textContent = dados.porPrioridade?.["Alta"] ?? 0;
    document.getElementById("prioMedia").textContent = dados.porPrioridade?.["Média"] ?? 0;
    document.getElementById("prioBaixa").textContent = dados.porPrioridade?.["Baixa"] ?? 0;

    document.getElementById("tipoTarefa").textContent = dados.porTipo?.["Tarefa"] ?? 0;
    document.getElementById("tipoDefeito").textContent = dados.porTipo?.["Defeito"] ?? 0;
    document.getElementById("tipoMelhoria").textContent = dados.porTipo?.["Melhoria"] ?? 0;
    document.getElementById("tipoDocumentacao").textContent = dados.porTipo?.["Documentação"] ?? 0;

    atualizarListas();
}

function sincronizarCheckboxes() {
    estadoFiltros.status = [];
    estadoFiltros.prioridade = [];
    estadoFiltros.tipo = [];

    document.querySelectorAll(".filtro-check:checked").forEach((check) => {
        const grupo = check.dataset.grupo;
        if (estadoFiltros[grupo]) {
            estadoFiltros[grupo].push(check.value);
        }
    });
}

// Busca os dados reais na rota GET /dashboard usando o token do sessao.js
async function carregarDashboard() {
    const erroApi = document.getElementById("erroApi");
    erroApi.classList.add("d-none");
    erroApi.textContent = "";

    try {
        const resposta = await fetch(`${API_URL}/dashboard`, {
            headers: { "Authorization": `Bearer ${tokenSessao()}` }
        });
        const dados = await resposta.json();

        if (!resposta.ok) {
            throw new Error(dados.erro || "Erro ao consultar os dados do dashboard.");
        }

        dadosDashboard = dados;
        preencherDashboard(dados);
    } catch (erro) {
        erroApi.textContent = `Erro ao carregar dashboard: ${erro.message}`;
        erroApi.classList.remove("d-none");
        console.error("Erro ao carregar dashboard:", erro);
    }
}

document.addEventListener("DOMContentLoaded", function () {
    // Exige login (sessao.js) - sem token, redireciona para login.html
    exigirLogin();
    montarBarraUsuario("nomeUsuarioLogado", "botaoSair");

    // Só Administrador e Líder criam demandas
    const btnNovaDemanda = document.getElementById("btnNovaDemanda");
    if (btnNovaDemanda && podeGerenciarAtribuicao(usuarioLogado())) {
        btnNovaDemanda.hidden = false;
    }

    const formBusca = document.getElementById("formBusca");
    const inputBusca = document.getElementById("inputBusca");
    const erroBusca = document.getElementById("erroBusca");
    const btnFiltros = document.getElementById("btnFiltros");
    const painelFiltros = document.getElementById("painelFiltros");
    const btnLimparFiltros = document.getElementById("btnLimparFiltros");
    const selectOrdenacao = document.getElementById("selectOrdenacao");

    carregarDashboard();

    // Clicar em qualquer card (das 3 seções) leva para detalhes-tela.html?id=...
    function irParaDetalhes(evento) {
        const card = evento.target.closest(".card-clicavel");
        if (card) window.location.href = `detalhes-tela.html?id=${card.dataset.id}`;
    }
    document.getElementById("listaFiltradas").addEventListener("click", irParaDetalhes);
    document.getElementById("listaCriticas").addEventListener("click", irParaDetalhes);
    document.getElementById("listaPrazo").addEventListener("click", irParaDetalhes);

    // Validação de busca (Reunião 3) + filtro por título ou descrição
    formBusca.addEventListener("submit", function (event) {
        event.preventDefault();
        const valorBusca = inputBusca.value.trim();

        erroBusca.classList.add("d-none");
        inputBusca.classList.remove("is-invalid");

        if (valorBusca === "") {
            erroBusca.classList.remove("d-none");
            inputBusca.classList.add("is-invalid");
            return;
        }

        estadoFiltros.busca = valorBusca;
        atualizarListas();
    });

    // Abre e fecha o painel de filtros
    btnFiltros.addEventListener("click", function () {
        painelFiltros.classList.toggle("d-none");
    });

    // Atualiza chips e listas ao marcar/desmarcar qualquer checkbox
    document.querySelectorAll(".filtro-check").forEach((check) => {
        check.addEventListener("change", function () {
            sincronizarCheckboxes();
            atualizarListas();
        });
    });

    // Ordenação instantânea
    selectOrdenacao.addEventListener("change", function () {
        estadoFiltros.ordenacao = selectOrdenacao.value;
        atualizarListas();
    });

    // Limpar tudo
    btnLimparFiltros.addEventListener("click", function () {
        inputBusca.value = "";
        erroBusca.classList.add("d-none");
        inputBusca.classList.remove("is-invalid");

        document.querySelectorAll(".filtro-check").forEach((check) => {
            check.checked = false;
        });

        selectOrdenacao.value = "padrao";
        estadoFiltros.busca = "";
        estadoFiltros.ordenacao = "padrao";
        sincronizarCheckboxes();
        atualizarListas();
    });
});