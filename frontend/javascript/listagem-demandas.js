/*
Autor: Rafael Jorge Nicolau Correia
Tela: Listagem de Demandas (integração com GET /demandas)
*/

const API_URL = "http://localhost:3000";

const formularioFiltros = document.getElementById("form-filtros");
const campoBuscaListagem = document.getElementById("busca");
const campoStatus = document.getElementById("filtro-status");
const campoPrioridade = document.getElementById("filtro-prioridade");
const campoOrdenarPor = document.getElementById("ordenar-por");
const campoOrdem = document.getElementById("ordem");
const corpoTabela = document.getElementById("tabela-corpo");
const mensagemErro = document.getElementById("mensagem-erro");
const resumoResultados = document.getElementById("resumo-resultados");

function escaparHtml(texto) {
    const div = document.createElement("div");
    div.textContent = texto ?? "";
    return div.innerHTML;
}

// Formata datas YYYY-MM-DD sem deslocamento de fuso horário UTC-3
function formatarData(valor) {
    if (!valor) return "-";
    if (typeof valor === "string" && /^\d{4}-\d{2}-\d{2}$/.test(valor)) {
        const [ano, mes, dia] = valor.split("-");
        return `${dia}/${mes}/${ano}`;
    }
    return new Date(valor).toLocaleDateString("pt-BR");
}

function montarLinha(demanda) {
    const linha = document.createElement("tr");
    const usuario = usuarioLogado();
    const statusFinal = demanda.status === "Concluída" || demanda.status === "Cancelada";
    const podeEditar = podeGerenciarAtribuicao(usuario) && !statusFinal;

    const botaoEditar = podeEditar
        ? `<a href="formulario-demanda.html?id=${demanda.id}" class="btn btn-primario">Editar</a>`
        : "";

    linha.innerHTML = `
        <td>${escaparHtml(demanda.titulo)}</td>
        <td>${escaparHtml(demanda.tipo)}</td>
        <td>${escaparHtml(demanda.prioridade)}</td>
        <td>${escaparHtml(demanda.status)}</td>
        <td>${escaparHtml(demanda.projeto ?? `#${demanda.projetoId}`)}</td>
        <td>${escaparHtml(demanda.responsavel ?? "Não atribuído")}</td>
        <td>${formatarData(demanda.dataCriacao)}</td>
        <td>${demanda.prazoFinalizacao ? formatarData(demanda.prazoFinalizacao) : "Sem prazo"}</td>
        <td>
            <a href="detalhes-tela.html?id=${demanda.id}" class="btn btn-secundario">Ver</a>
            ${botaoEditar}
        </td>
    `;
    return linha;
}

function mostrarErro(mensagem) {
    mensagemErro.textContent = mensagem;
    mensagemErro.hidden = false;
}

function esconderErro() {
    mensagemErro.hidden = true;
    mensagemErro.textContent = "";
}

function montarParametros() {
    const parametros = new URLSearchParams();

    if (campoBuscaListagem.value.trim()) parametros.set("busca", campoBuscaListagem.value.trim());
    if (campoStatus.value) parametros.set("status", campoStatus.value);
    if (campoPrioridade.value) parametros.set("prioridade", campoPrioridade.value);
    if (campoOrdenarPor.value) parametros.set("ordenarPor", campoOrdenarPor.value);
    if (campoOrdem.value) parametros.set("ordem", campoOrdem.value);

    return parametros;
}

async function carregarDemandas() {
    esconderErro();
    corpoTabela.innerHTML = "";
    resumoResultados.textContent = "Carregando...";

    try {
        const resposta = await fetch(`${API_URL}/demandas?${montarParametros().toString()}`, {
            headers: { "Authorization": `Bearer ${tokenSessao()}` }
        });
        const dados = await resposta.json();

        if (!resposta.ok) {
            throw new Error(dados.erro || "Erro ao consultar as demandas.");
        }

        if (!dados.demandas || dados.demandas.length === 0) {
            resumoResultados.textContent = "Nenhuma demanda encontrada.";
            return;
        }

        resumoResultados.textContent = `${dados.total} demanda(s) encontrada(s).`;
        dados.demandas.forEach((demanda) => corpoTabela.appendChild(montarLinha(demanda)));
    } catch (erro) {
        resumoResultados.textContent = "";
        mostrarErro(`Não foi possível carregar as demandas: ${erro.message}`);
        console.error("Erro ao carregar demandas:", erro);
    }
}

formularioFiltros.addEventListener("submit", function (evento) {
    evento.preventDefault();
    carregarDemandas();
});

// Aguarda o navegador limpar os campos do formulário antes de recarregar
formularioFiltros.addEventListener("reset", function () {
    setTimeout(carregarDemandas, 0);
});

document.addEventListener("DOMContentLoaded", function () {
    exigirLogin();
    montarBarraUsuario("nomeUsuarioLogado", "botaoSair");

    const btnNova = document.getElementById("btnNovaDemandaListagem");
    if (btnNova && podeGerenciarAtribuicao(usuarioLogado())) {
        btnNova.hidden = false;
    }

    carregarDemandas();
});