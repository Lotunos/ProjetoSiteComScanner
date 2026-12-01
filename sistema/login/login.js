import { apiFetch } from "../../api.js";
import { salvarToken } from "../../auth.js";

const loginForm = document.querySelector('.login-form');
const loginNote = document.getElementById('login-note');

loginForm.addEventListener('submit', async (event) => {
  event.preventDefault();
  await login(
    document.getElementById('email').value,
    document.getElementById('password').value
  );
});

async function login(loginInput, senhaInput){
    const login = loginInput.trim();
    const senha = senhaInput.trim();
    if (!login || login.length > 100) {
        alert('O login é obrigatório e deve ter no máximo 100 caracteres.');
        return;
    }
    if (senha.length < 8 || senha.length > 12) {
        alert('A senha deve ter entre 8 e 12 caracteres.');
        return;
    }
    loginNote.classList.remove('login-note--error');
    loginNote.textContent = 'Verificando seus dados...';
    try{
        const resposta = await apiFetch('/auth/login',{
            method: 'POST',
            body: JSON.stringify({login,senha})
        }, { redirectOnForbidden: false, redirectOnUnauthorized: false });
        if (!resposta.ok) {
            if (resposta.status === 401) {
                mostrarErroLogin('E-mail ou senha inválidos.');
                return;
            }
            if (resposta.status === 403) {
                mostrarErroLogin('Esta conta está desativada. Entre em contato com o suporte.');
                return;
            }
            if (resposta.status === 400) {
                throw new Error('Dados inválidos enviados ao servidor.');
            }
        throw new Error(`Erro inesperado: ${resposta.status}`);
        }
        const dados = await resposta.json();
        if(dados.token===null|| dados.token===undefined){
            throw new Error('Token não encontrado na resposta do servidor.');
        }
        if(dados.token){
            salvarToken(dados.token);
            window.location.replace('../menuadmin/menu-admin.html');
        }

    }
    catch (error) {
        mostrarErroLogin(error instanceof Error ? error.message : 'Não foi possível concluir o login.');
    }
}

function mostrarErroLogin(mensagem) {
    loginNote.textContent = mensagem;
    loginNote.classList.add('login-note--error');
}
