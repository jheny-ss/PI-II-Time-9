
/*
    Autor: Jhenyfer da Silva Souza

    Este módulo implementa um middleware de autenticação
    responsável por validar o token enviado na requisição,
    extrair os dados do usuário e disponibilizá-los para
    os próximos middlewares e controladores.
*/


// Importa os tipos utilizados pelo Express para manipular
// requisições, respostas e a continuidade do processamento.
import { Request, Response, NextFunction } from 'express';

// Importa a biblioteca responsável pela criação e validação de tokens JWT.
import jwt from 'jsonwebtoken';


/*
 Define a estrutura dos dados armazenados no token JWT
 que são utilizados para identificar o usuário autenticado.
 */
export interface DadosToken {
    idUsuario: number;
    email: string;
    idPerfil: number;
    perfil: string;
}


/*
    EXTENSÃO DA INTERFACE REQUEST DO EXPRESS

    Amplia a interface Request original do Express,
    adicionando a propriedade usuario.

    Essa propriedade permite armazenar os dados do usuário
    autenticado durante o processamento das requisições.

    O operador ? indica que a propriedade é opcional,
    pois somente estará disponível após a autenticação.
*/
declare global {
    namespace Express {
        interface Request {

            // Armazena os dados do usuário extraídos do token JWT.
            usuario?: DadosToken;
        }
    }
}


/*
 Middleware responsável por verificar a autenticação
 do usuário antes de permitir o acesso a uma rota protegida.

 */
export function autenticar(
    req: Request,
    res: Response,
    next: NextFunction
) {

    /*
        VERIFICAÇÃO DO CABEÇALHO DE AUTORIZAÇÃO

        Obtém o valor do cabeçalho Authorization,
        responsável por transportar o token de autenticação.

        O padrão esperado é:
        Bearer <token>
    */
    const cabecalho = req.headers.authorization;

    // Verifica se o cabeçalho existe e se utiliza o formato Bearer.
    if (!cabecalho || !cabecalho.startsWith('Bearer ')) {

        // Retorna HTTP 401 quando não existe uma autenticação válida.
        res.status(401).json({
            erro: 'Autenticação necessária.'
        });

        // Interrompe a execução do middleware.
        return;
    }


    /*
        EXTRAÇÃO DO TOKEN
        Remove o prefixo "Bearer " do cabeçalho,
        mantendo somente o token JWT enviado pelo usuário.
    */
    const token = cabecalho.substring(7);

    // Obtém a chave secreta utilizada para validar a assinatura do token.
    const jwtSecret = process.env.JWT_SECRET;


    /*
        VERIFICAÇÃO DA CONFIGURAÇÃO JWT
        Confirma se a chave secreta está definida nas variáveis
        de ambiente antes de realizar a validação do token.
    */
    if (!jwtSecret) {

        // Retorna HTTP 500 quando a configuração necessária não está disponível.
        res.status(500).json({
            erro: 'Configuração de autenticação não encontrada.'
        });

        // Interrompe a execução do middleware.
        return;
    }


    /*
        VALIDAÇÃO DO TOKEN JWT
    */
    try {

        // Verifica o token e recupera os dados armazenados em seu payload.
        const dados = jwt.verify(token, jwtSecret);


        /*
            VALIDAÇÃO DOS DADOS DO TOKEN

            Verifica se o conteúdo retornado pelo JWT possui
            a estrutura esperada pelo sistema.
        */
        if (
            typeof dados !== 'object' ||
            dados === null ||
            typeof dados.idUsuario !== 'number' ||
            typeof dados.email !== 'string' ||
            typeof dados.idPerfil !== 'number' ||
            typeof dados.perfil !== 'string'
        ) {

            // Retorna HTTP 401 quando os dados do token não são válidos.
            res.status(401).json({
                erro: 'Token inválido.'
            });

            // Interrompe a execução do middleware.
            return;
        }


        /*
            ARMAZENAMENTO DOS DADOS DO USUÁRIO

            Após validar o token, associa os dados do usuário
            à propriedade usuario da requisição.
        */
        req.usuario = {
            idUsuario: dados.idUsuario,
            email: dados.email,
            idPerfil: dados.idPerfil,
            perfil: dados.perfil
        };


        /*
            Chama next() para indicar que a autenticação foi realizada
            com sucesso e permitir que a requisição continue
            para o próximo middleware ou controlador.
        */
        next();

    } catch {

        /*
            TRATAMENTO DE ERROS

            Executado quando ocorre algum erro durante a validação
            do token, como assinatura inválida ou token expirado.

            Retorna HTTP 401 para informar que a autenticação falhou.
        */
        res.status(401).json({
            erro: 'Token inválido ou expirado.'
        });
    }
}
