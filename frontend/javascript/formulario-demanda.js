/*
Autor: Eduardo Zinetti Betini
Tela: Cadastro/Edição de Demanda
*/

const campoTitulo = document.getElementById("titulo");
const erroTitulo = document.getElementById("erro-titulo");

const campoDescricao = document.getElementById("descricao");
const erroDescricao = document.getElementById("erro-descricao");

const campoTipo = document.getElementById("tipo");
const erroTipo = document.getElementById("erro-tipo");

const campoPrioridade = document.getElementById("prioridade");
const erroPrioridade = document.getElementById("erro-prioridade");

const campoStatus = document.getElementById("status");
const erroStatus = document.getElementById("erro-status");

const campoProjeto = document.getElementById("projeto");
const erroProjeto = document.getElementById("erro-projeto");

const campoResponsavel = document.getElementById("responsavel");
const erroResponsavel = document.getElementById("erro-responsavel");

const campoPrazo = document.getElementById("prazo");
const erroPrazo = document.getElementById("erro-prazo");

const modoToggle = document.getElementById("modo-toggle");
const botaoSalvar = document.getElementById("btn-salvar");
const botaoCancelar = document.getElementById("btn-cancelar");
const tituloPagina = document.getElementById("tituloPagina");
const campoDataCriacaoReal = document.getElementById("dataCriacaoReal");
const campoDataAtualizacaoReal = document.getElementById("dataAtualizacaoReal");

const formulario = document.querySelector(".form-demanda");

// escreve a mensagem de erro embaixo do campo
function mostrarErro(elementoErro, mensagem) {
    elementoErro.textContent = mensagem;
}

// apaga a mensagem de erro do campo
function limparErro(elementoErro) {
    elementoErro.textContent = "";
}

// título é obrigatório: só não pode ficar vazio
function validarTitulo(valor) {
    return valor.trim() !== "";
}

// descrição é obrigatória: só não pode ficar vazia
function validarDescricao(valor) {
    return valor.trim() !== "";
}

// confere se o tipo escolhido é uma das opções válidas do select
function validarTipo(valor) {
    const tiposValidos = ["tarefa", "bug", "melhoria", "documentacao"];
    return tiposValidos.includes(valor);
}

// confere se a prioridade escolhida é uma das opções válidas do select
function validarPrioridade(valor) {
    const prioridadesValidas = ["critica", "alta", "media", "baixa"];
    return prioridadesValidas.includes(valor);
}

// projeto é obrigatório: precisa ter selecionado algum
function validarProjeto(valor) {
    return valor !== "";
}

// responsável é opcional ("nao_atribuido" conta como válido); se preenchido, tem que ser um id numérico
function validarResponsavel(valor) {
    if (valor === "" || valor === "nao_atribuido") {
        return true;
    }
    return /^\d+$/.test(valor);
}

// Prazo é opcional pelo Documento de Visão (item 2.2.5)
function validarPrazo(valor) {
    if (valor === "") return true;
    return /^\d{4}-\d{2}-\d{2}$/.test(valor);
}

// confere se a data do prazo já passou (comparando só o dia, sem hora)
function ehDataPassada(valor) {
    if (!valor) return false;
    const hoje = new Date();
    hoje.setHours(0, 0, 0, 0);

    const dataPrazo = new Date(`${valor}T00:00:00`);
    return dataPrazo < hoje;
}

campoTitulo.addEventListener("input", function () {
    if (validarTitulo(campoTitulo.value)) {
        limparErro(erroTitulo);
    } else {
        mostrarErro(erroTitulo, "O título é obrigatório.");
    }
});

campoDescricao.addEventListener("input", function () {
    if (validarDescricao(campoDescricao.value)) {
        limparErro(erroDescricao);
    } else {
        mostrarErro(erroDescricao, "A descrição é obrigatória.");
    }
});

campoTipo.addEventListener("change", function () {
    if (validarTipo(campoTipo.value)) {
        limparErro(erroTipo);
    } else {
        mostrarErro(erroTipo, "Selecione um tipo válido.");
    }
});

campoPrioridade.addEventListener("change", function () {
    if (validarPrioridade(campoPrioridade.value)) {
        limparErro(erroPrioridade);
    } else {
        mostrarErro(erroPrioridade, "Selecione uma prioridade válida.");
    }
});

campoProjeto.addEventListener("change", function () {
    if (validarProjeto(campoProjeto.value)) {
        limparErro(erroProjeto);
    } else {
        mostrarErro(erroProjeto, "Selecione um projeto.");
    }
});

campoResponsavel.addEventListener("change", function () {
    if (validarResponsavel(campoResponsavel.value)) {
        limparErro(erroResponsavel);
    } else {
        mostrarErro(erroResponsavel, "Responsável inválido.");
    }
});

campoPrazo.addEventListener("input", function () {
    if (!validarPrazo(campoPrazo.value)) {
        mostrarErro(erroPrazo, "Data inválida.");
    } else if (ehDataPassada(campoPrazo.value)) {
        mostrarErro(erroPrazo, "Esta é uma data passada. Escolha outra data.");
    } else {
        limparErro(erroPrazo);
    }
});

// junta todas as validações: só libera o botão Salvar se tudo estiver certo
function formularioValido() {
    const prazoEditavel = !campoPrazo.disabled;

    return (
        validarTitulo(campoTitulo.value) &&
        validarDescricao(campoDescricao.value) &&
        validarTipo(campoTipo.value) &&
        validarPrioridade(campoPrioridade.value) &&
        validarProjeto(campoProjeto.value) &&
        validarResponsavel(campoResponsavel.value) &&
        (!prazoEditavel || (
            validarPrazo(campoPrazo.value) &&
            !ehDataPassada(campoPrazo.value)
        ))
    );
}

// habilita ou desabilita o botão Salvar conforme o resultado da validação
function atualizarBotaoSalvar() {
    botaoSalvar.disabled = !formularioValido();
}

formulario.addEventListener("input", atualizarBotaoSalvar);
formulario.addEventListener("change", atualizarBotaoSalvar);
modoToggle.addEventListener("change", atualizarBotaoSalvar);

atualizarBotaoSalvar();

// =====================================================================
// Integração com a API
// =====================================================================

const API_URL = "http://localhost:3000";
const mensagemServidor = document.getElementById("mensagem-servidor");

// traduz o valor interno do select (ex: "bug") pro nome que a API espera (ex: "Defeito")
const MAPA_TIPO = {
    tarefa: "Tarefa",
    bug: "Defeito",
    melhoria: "Melhoria",
    documentacao: "Documentação"
};

const MAPA_PRIORIDADE = {
    critica: "Crítica",
    alta: "Alta",
    media: "Média",
    baixa: "Baixa"
};

// faz o caminho inverso: pega o nome que vem da API e acha o valor do select
const MAPA_TIPO_REVERSO = Object.fromEntries(Object.entries(MAPA_TIPO).map(([k, v]) => [v, k]));
const MAPA_PRIORIDADE_REVERSO = Object.fromEntries(Object.entries(MAPA_PRIORIDADE).map(([k, v]) => [v, k]));

// se a URL tiver "?id=", a tela entra em modo edição; senão, é cadastro novo
const idEdicao = new URLSearchParams(window.location.search).get("id");

if (botaoCancelar) {
    botaoCancelar.addEventListener("click", function () {
        window.location.href = idEdicao ? `detalhes-tela.html?id=${idEdicao}` : "listagem-demandas.html";
    });
}

// exibe uma mensagem de sucesso ou erro vinda da API, logo acima dos botões
function mostrarMensagemServidor(mensagem, tipo) {
    mensagemServidor.textContent = mensagem;
    mensagemServidor.hidden = false;
    mensagemServidor.classList.toggle("mensagem-sucesso", tipo === "sucesso");
}

function esconderMensagemServidor() {
    mensagemServidor.hidden = true;
    mensagemServidor.textContent = "";
}

// busca a lista de projetos e de usuários na API e preenche os selects correspondentes
async function carregarListasReais() {
    try {
        const cabecalhos = { "Authorization": `Bearer ${tokenSessao()}` };
        const [respostaProjetos, respostaUsuarios] = await Promise.all([
            fetch(`${API_URL}/projetos`, { headers: cabecalhos }),
            fetch(`${API_URL}/usuarios`, { headers: cabecalhos })
        ]);

        const projetos = await respostaProjetos.json();
        const usuarios = await respostaUsuarios.json();

        campoProjeto.querySelectorAll("option[value]:not([value=''])").forEach((op) => op.remove());
        projetos.forEach((projeto) => {
            const opcao = document.createElement("option");
            opcao.value = String(projeto.ID_PROJETO);
            opcao.textContent = projeto.NOME;
            campoProjeto.appendChild(opcao);
        });

        campoResponsavel.querySelectorAll("option[value]:not([value='']):not([value='nao_atribuido'])")
            .forEach((op) => op.remove());
        usuarios.forEach((usuario) => {
            const opcao = document.createElement("option");
            opcao.value = String(usuario.ID_USUARIO);
            opcao.textContent = usuario.NOME;
            campoResponsavel.appendChild(opcao);
        });
    } catch (erro) {
        console.error("Erro ao carregar projetos/usuários:", erro);
        mostrarMensagemServidor("Não foi possível carregar projetos e usuários do servidor.", "erro");
    }
}

// se a tela estiver em modo edição, busca a demanda na API e preenche o formulário com os dados dela
async function carregarDemandaParaEdicao() {
    if (!idEdicao) {
        return;
    }

    tituloPagina.textContent = "Edição de Demanda";
    modoToggle.checked = true;

    // Status é alterado na tela de detalhes (PATCH /demandas/:id/status); projeto é fixo após criação
    campoStatus.disabled = true;
    campoProjeto.disabled = true;

    try {
        const resposta = await fetch(`${API_URL}/demandas/${idEdicao}`, {
            headers: { "Authorization": `Bearer ${tokenSessao()}` }
        });
        const demanda = await resposta.json();

        if (!resposta.ok) {
            mostrarMensagemServidor(demanda.erro || "Não foi possível carregar a demanda.", "erro");
            botaoSalvar.disabled = true;
            return;
        }

        campoTitulo.value = demanda.titulo;
        campoDescricao.value = demanda.descricao;
        campoTipo.value = MAPA_TIPO_REVERSO[demanda.tipo] ?? "";
        campoPrioridade.value = MAPA_PRIORIDADE_REVERSO[demanda.prioridade] ?? "";
        campoProjeto.value = String(demanda.projetoId);
        campoResponsavel.value = demanda.responsavelId ? String(demanda.responsavelId) : "nao_atribuido";
        campoPrazo.value = demanda.prazoFinalizacao ?? "";

        campoStatus.innerHTML = `<option selected>${demanda.status}</option>`;
        campoDataCriacaoReal.textContent = new Date(demanda.dataCriacao).toLocaleDateString("pt-BR");
        campoDataAtualizacaoReal.textContent = new Date(demanda.dataAtualizacao).toLocaleDateString("pt-BR");

        // demanda já finalizada não pode mais ser editada por aqui
        if (demanda.status === "Concluída" || demanda.status === "Cancelada") {
            mostrarMensagemServidor("Demandas concluídas ou canceladas não podem ser editadas.", "erro");
            botaoSalvar.disabled = true;
            return;
        }

        atualizarBotaoSalvar();
    } catch (erro) {
        console.error("Erro ao carregar demanda:", erro);
        mostrarMensagemServidor("Não foi possível conectar ao servidor para carregar a demanda.", "erro");
    }
}

// envia o PUT que atualiza só título, descrição e tipo
async function salvarEdicaoBasica(token) {
    const resposta = await fetch(`${API_URL}/demandas/${idEdicao}`, {
        method: "PUT",
        headers: {
            "Content-Type": "application/json",
            "Authorization": `Bearer ${token}`
        },
        body: JSON.stringify({
            titulo: campoTitulo.value.trim(),
            descricao: campoDescricao.value.trim(),
            tipo: MAPA_TIPO[campoTipo.value]
        })
    });

    return { ok: resposta.ok, dados: await resposta.json() };
}

// envia o PATCH que atualiza responsável, prioridade e prazo
async function salvarAtribuicao(token) {
    const responsavelSelecionado = campoResponsavel.value;
    const responsavelId = (responsavelSelecionado && responsavelSelecionado !== "nao_atribuido")
        ? Number(responsavelSelecionado)
        : null;

    const resposta = await fetch(`${API_URL}/demandas/${idEdicao}/atribuicao`, {
        method: "PATCH",
        headers: {
            "Content-Type": "application/json",
            "Authorization": `Bearer ${token}`
        },
        body: JSON.stringify({
            responsavelId,
            prioridade: MAPA_PRIORIDADE[campoPrioridade.value],
            prazoFinalizacao: campoPrazo.value || null
        })
    });

    return { ok: resposta.ok, dados: await resposta.json() };
}

// envia o POST que cria uma demanda nova
async function salvarCriacao(token) {
    const responsavelSelecionado = campoResponsavel.value;
    const responsavelId = (responsavelSelecionado && responsavelSelecionado !== "nao_atribuido")
        ? Number(responsavelSelecionado)
        : null;

    const corpo = {
        titulo: campoTitulo.value.trim(),
        descricao: campoDescricao.value.trim(),
        tipo: MAPA_TIPO[campoTipo.value],
        prioridade: MAPA_PRIORIDADE[campoPrioridade.value],
        projetoId: Number(campoProjeto.value),
        responsavelId,
        prazoFinalizacao: campoPrazo.value || null
    };

    const resposta = await fetch(`${API_URL}/demandas`, {
        method: "POST",
        headers: {
            "Content-Type": "application/json",
            "Authorization": `Bearer ${token}`
        },
        body: JSON.stringify(corpo)
    });

    const dados = await resposta.json();

    if (!resposta.ok) {
        mostrarMensagemServidor(dados.erro || "Não foi possível criar a demanda.", "erro");
        return;
    }

    mostrarMensagemServidor(`Demanda #${dados.ID_DEMANDA} criada com sucesso!`, "sucesso");
    formulario.reset();
    atualizarBotaoSalvar();
}

// ao enviar o formulário: se for edição, salva em duas etapas (dados básicos + atribuição);
// se for cadastro novo, salva tudo de uma vez
formulario.addEventListener("submit", async function (evento) {
    evento.preventDefault();
    esconderMensagemServidor();

    if (!formularioValido()) {
        return;
    }

    const token = tokenSessao();
    if (!token) {
        mostrarMensagemServidor("Sua sessão expirou. Faça login novamente.", "erro");
        return;
    }

    botaoSalvar.disabled = true;
    botaoSalvar.textContent = "Salvando...";

    try {
        if (!idEdicao) {
            await salvarCriacao(token);
            return;
        }

        const basico = await salvarEdicaoBasica(token);
        if (!basico.ok) {
            mostrarMensagemServidor(basico.dados.erro || "Não foi possível salvar a edição.", "erro");
            return;
        }

        const atribuicao = await salvarAtribuicao(token);
        if (!atribuicao.ok) {
            mostrarMensagemServidor(
                atribuicao.dados.erro || "Título/descrição/tipo salvos, mas não foi possível atualizar responsável/prioridade/prazo.",
                "erro"
            );
            return;
        }

        mostrarMensagemServidor("Demanda atualizada com sucesso!", "sucesso");
    } catch (erro) {
        console.error("Erro ao conectar com a API:", erro);
        mostrarMensagemServidor("Não foi possível conectar ao servidor. Tente novamente.", "erro");
    } finally {
        botaoSalvar.disabled = !formularioValido();
        botaoSalvar.textContent = "Salvar";
    }
});

exigirLogin();

// Membro da Equipe não pode criar nem editar demandas (Item 2.1.3)
if (!podeGerenciarAtribuicao(usuarioLogado())) {
    window.location.href = "listagem-demandas.html";
} else {
    montarBarraUsuario("nomeUsuarioLogado", "botaoSair");
    carregarListasReais().then(carregarDemandaParaEdicao);
}
