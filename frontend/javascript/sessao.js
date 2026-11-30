/*
Autor: Eduardo Zinetti Betini
Sessão do usuário logado e regras de exibição por perfil (RBAC).
*/

const PERFIS_ID = {
    ADMINISTRADOR: 1,
    LIDER_PROJETO: 2,
    MEMBRO_EQUIPE: 3
};

// lê do sessionStorage os dados do usuário que fez login (nome, perfil, id); null se não estiver logado
function usuarioLogado() {
    const bruto = sessionStorage.getItem("usuario");
    return bruto ? JSON.parse(bruto) : null;
}

// token JWT salvo no login, enviado em toda chamada à API
function tokenSessao() {
    return sessionStorage.getItem("token");
}

function exigirLogin() {
    if (!tokenSessao()) {
        window.location.href = "login.html";
    }
}

// Administrador e Líder de Projeto podem criar, editar e reatribuir demandas
function podeGerenciarAtribuicao(usuario) {
    return !!usuario && (
        usuario.idPerfil === PERFIS_ID.ADMINISTRADOR ||
        usuario.idPerfil === PERFIS_ID.LIDER_PROJETO
    );
}

// Retorna os próximos status válidos para o usuário logado na demanda atual
function obterTransicoesPermitidas(usuario, demanda) {
    if (!usuario || !demanda) return [];

    const statusAtual = demanda.status;
    if (statusAtual === "Concluída" || statusAtual === "Cancelada") {
        return [];
    }

    if (podeGerenciarAtribuicao(usuario)) {
        const mapaAdminLider = {
            "Aberta": ["Em andamento", "Cancelada"],
            "Em andamento": ["Em revisão", "Cancelada"],
            "Em revisão": ["Concluída", "Em andamento", "Cancelada"]
        };
        return mapaAdminLider[statusAtual] || [];
    }

    if (usuario.idPerfil === PERFIS_ID.MEMBRO_EQUIPE) {
        const atribuidaAoUsuario = Number(demanda.responsavelId) === Number(usuario.id);
        if (!atribuidaAoUsuario) return [];

        const mapaMembro = {
            "Aberta": ["Em andamento"],
            "Em andamento": ["Em revisão"]
        };
        return mapaMembro[statusAtual] || [];
    }

    return [];
}

// apaga a sessão e manda o usuário de volta pro login
function sair() {
    sessionStorage.clear();
    window.location.href = "login.html";
}

// preenche o nome do usuário logado na barra de navegação e liga o botão Sair
function montarBarraUsuario(idElementoNome, idBotaoSair) {
    const usuario = usuarioLogado();
    const elementoNome = document.getElementById(idElementoNome);
    if (elementoNome && usuario) {
        elementoNome.textContent = `${usuario.nome} (${usuario.perfil})`;
    }

    const botaoSair = document.getElementById(idBotaoSair);
    if (botaoSair) {
        botaoSair.addEventListener("click", sair);
    }
}