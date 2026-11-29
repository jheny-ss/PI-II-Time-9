/*
Autor: Eduardo Zinetti Betini
Tela: Detalhes de Demanda (detalhes, transições de status, comentários e histórico)
*/

const API_URL = "http://localhost:3000";
const id = new URLSearchParams(window.location.search).get("id");

const mensagemErro = document.getElementById("mensagemErro");
const mensagemSucesso = document.getElementById("mensagemSucesso");
const secaoAcoes = document.getElementById("secaoAcoes");
const grupoBotoesAcao = document.getElementById("grupoBotoesAcao");

const campoTitulo = document.getElementById("campoTitulo");
const campoStatus = document.getElementById("campoStatus");
const campoPrioridade = document.getElementById("campoPrioridade");
const campoDescricao = document.getElementById("campoDescricao");
const campoTipo = document.getElementById("campoTipo");
const campoProjeto = document.getElementById("campoProjeto");
const campoResponsavel = document.getElementById("campoResponsavel");
const campoDataCriacao = document.getElementById("campoDataCriacao");
const campoDataAtualizacao = document.getElementById("campoDataAtualizacao");
const campoPrazo = document.getElementById("campoPrazo");

const listaHistorico = document.getElementById("listaHistorico");
const listaComentarios = document.getElementById("listaComentarios");
const formComentario = document.getElementById("formComentario");
const campoNovoComentario = document.getElementById("campoNovoComentario");
const erroComentario = document.getElementById("erroComentario");

function escaparHtml(texto) {
    const div = document.createElement("div");
    div.textContent = texto ?? "";
    return div.innerHTML;
}

function formatarData(valor) {
    if (!valor) return "-";
    if (typeof valor === "string" && /^\d{4}-\d{2}-\d{2}$/.test(valor)) {
        const [ano, mes, dia] = valor.split("-");
        return `${dia}/${mes}/${ano}`;
    }
    return new Date(valor).toLocaleDateString("pt-BR");
}

function mostrarErro(mensagem) {
    mensagemSucesso.hidden = true;
    mensagemErro.textContent = mensagem;
    mensagemErro.hidden = false;
}

function mostrarSucesso(mensagem) {
    mensagemErro.hidden = true;
    mensagemSucesso.textContent = mensagem;
    mensagemSucesso.hidden = false;
}

function cabecalhoAutenticado() {
    return { "Authorization": `Bearer ${tokenSessao()}` };
}

function estiloBotaoStatus(novoStatus) {
    switch (novoStatus) {
        case "Concluída":
            return "btn btn-success fw-bold";
        case "Cancelada":
            return "btn btn-danger fw-bold";
        default:
            return "btn btn-primary fw-bold";
    }
}

function rotuloBotaoStatus(novoStatus) {
    switch (novoStatus) {
        case "Em andamento":
            return "Mover para Em andamento";
        case "Em revisão":
            return "Enviar para Em revisão";
        case "Concluída":
            return "Concluir Demanda";
        case "Cancelada":
            return "Cancelar Demanda";
        default:
            return novoStatus;
    }
}

function renderizarAcoes(demanda) {
    const usuario = usuarioLogado();
    const transicoes = obterTransicoesPermitidas(usuario, demanda);
    const statusFinal = demanda.status === "Concluída" || demanda.status === "Cancelada";
    const podeEditar = podeGerenciarAtribuicao(usuario) && !statusFinal;

    grupoBotoesAcao.innerHTML = "";

    if (podeEditar) {
        const linkEditar = document.createElement("a");
        linkEditar.href = `formulario-demanda.html?id=${demanda.id}`;
        linkEditar.className = "btn btn-outline-light fw-bold";
        linkEditar.textContent = "Editar Demanda";
        grupoBotoesAcao.appendChild(linkEditar);
    }

    transicoes.forEach((novoStatus) => {
        const botao = document.createElement("button");
        botao.type = "button";
        botao.className = estiloBotaoStatus(novoStatus);
        botao.textContent = rotuloBotaoStatus(novoStatus);
        botao.addEventListener("click", () => alterarStatusDemanda(novoStatus));
        grupoBotoesAcao.appendChild(botao);
    });

    secaoAcoes.hidden = grupoBotoesAcao.children.length === 0;
}

async function alterarStatusDemanda(novoStatus) {
    if (novoStatus === "Cancelada") {
        const confirmado = window.confirm("Tem certeza que deseja cancelar esta demanda? Esta ação não poderá ser desfeita.");
        if (!confirmado) return;
    }

    const botoes = grupoBotoesAcao.querySelectorAll("button");
    botoes.forEach((b) => { b.disabled = true; });

    try {
        const resposta = await fetch(`${API_URL}/demandas/${id}/status`, {
            method: "PATCH",
            headers: {
                "Content-Type": "application/json",
                ...cabecalhoAutenticado()
            },
            body: JSON.stringify({ status: novoStatus })
        });
        const dados = await resposta.json();

        if (!resposta.ok) {
            mostrarErro(dados.erro || "Não foi possível alterar o status da demanda.");
            return;
        }

        mostrarSucesso(`Status atualizado para "${novoStatus}".`);
        await carregarDemanda();
        await carregarHistorico();
    } catch (erro) {
        console.error("Erro ao alterar status:", erro);
        mostrarErro("Não foi possível conectar ao servidor para atualizar o status.");
    } finally {
        botoes.forEach((b) => { b.disabled = false; });
    }
}

async function carregarDemanda() {
    if (!id) {
        mostrarErro("Nenhuma demanda informada na URL (use detalhes-tela.html?id=NUMERO).");
        return;
    }

    try {
        const resposta = await fetch(`${API_URL}/demandas/${id}`, { headers: cabecalhoAutenticado() });
        const demanda = await resposta.json();

        if (!resposta.ok) {
            mostrarErro(demanda.erro || "Não foi possível carregar a demanda.");
            return;
        }

        campoTitulo.textContent = demanda.titulo;
        campoStatus.textContent = demanda.status;
        campoPrioridade.textContent = demanda.prioridade;
        campoDescricao.value = demanda.descricao;
        campoTipo.textContent = demanda.tipo;
        campoProjeto.textContent = demanda.projeto?.nome ?? "-";
        campoResponsavel.textContent = demanda.responsavel?.nome ?? "Não atribuído";
        campoDataCriacao.textContent = formatarData(demanda.dataCriacao);
        campoDataAtualizacao.textContent = formatarData(demanda.dataAtualizacao);
        campoPrazo.textContent = demanda.prazoFinalizacao ? formatarData(demanda.prazoFinalizacao) : "Sem prazo";

        renderizarAcoes(demanda);
    } catch (erro) {
        console.error("Erro ao carregar demanda:", erro);
        mostrarErro("Não foi possível conectar ao servidor para carregar a demanda.");
    }
}

async function carregarHistorico() {
    if (!id) return;

    try {
        const resposta = await fetch(`${API_URL}/demandas/${id}/historico`, { headers: cabecalhoAutenticado() });
        const historico = await resposta.json();

        if (!resposta.ok) {
            listaHistorico.innerHTML = `<li>${escaparHtml(historico.erro || "Não foi possível carregar o histórico.")}</li>`;
            return;
        }

        listaHistorico.innerHTML = "";
        if (historico.length === 0) {
            listaHistorico.innerHTML = "<li>Nenhuma alteração registrada.</li>";
            return;
        }

        historico.forEach((item) => {
            const li = document.createElement("li");
            li.innerHTML = `
                <span class="autor-comentario">${escaparHtml(item.descricao)}</span>
                <span class="data-comentario">${new Date(item.dataHora).toLocaleString("pt-BR")}</span>
            `;
            listaHistorico.appendChild(li);
        });
    } catch (erro) {
        console.error("Erro ao carregar histórico:", erro);
    }
}

function montarComentario(comentario) {
    const item = document.createElement("li");
    item.innerHTML = `
        <span class="autor-comentario">${escaparHtml(comentario.usuario.nome)}</span>
        <span class="data-comentario">${new Date(comentario.dataHora).toLocaleString("pt-BR")}</span>
        <p>${escaparHtml(comentario.texto)}</p>
    `;
    return item;
}

async function carregarComentarios() {
    if (!id) return;

    try {
        const resposta = await fetch(`${API_URL}/demandas/${id}/comentarios`, { headers: cabecalhoAutenticado() });
        const comentarios = await resposta.json();

        if (!resposta.ok) {
            mostrarErro(comentarios.erro || "Não foi possível carregar os comentários.");
            return;
        }

        listaComentarios.innerHTML = "";
        if (comentarios.length === 0) {
            listaComentarios.innerHTML = "<li>Nenhum comentário ainda.</li>";
            return;
        }
        comentarios.forEach((comentario) => listaComentarios.appendChild(montarComentario(comentario)));
    } catch (erro) {
        console.error("Erro ao carregar comentários:", erro);
    }
}

formComentario.addEventListener("submit", async function (evento) {
    evento.preventDefault();
    erroComentario.hidden = true;

    const texto = campoNovoComentario.value.trim();
    if (texto === "") {
        erroComentario.textContent = "O comentário não pode ficar vazio.";
        erroComentario.hidden = false;
        return;
    }

    try {
        const resposta = await fetch(`${API_URL}/demandas/${id}/comentarios`, {
            method: "POST",
            headers: { "Content-Type": "application/json", ...cabecalhoAutenticado() },
            body: JSON.stringify({ texto })
        });
        const dados = await resposta.json();

        if (!resposta.ok) {
            erroComentario.textContent = dados.erro || "Não foi possível registrar o comentário.";
            erroComentario.hidden = false;
            return;
        }

        if (listaComentarios.children.length === 1 && listaComentarios.children[0].textContent === "Nenhum comentário ainda.") {
            listaComentarios.innerHTML = "";
        }
        listaComentarios.appendChild(montarComentario(dados));
        campoNovoComentario.value = "";
    } catch (erro) {
        console.error("Erro ao registrar comentário:", erro);
        erroComentario.textContent = "Não foi possível conectar ao servidor.";
        erroComentario.hidden = false;
    }
});

exigirLogin();
montarBarraUsuario("nomeUsuarioLogado", "botaoSair");
carregarDemanda();
carregarHistorico();
carregarComentarios();