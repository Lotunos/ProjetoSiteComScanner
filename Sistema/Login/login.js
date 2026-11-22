const loginForm = document.querySelector('.login-form');
loginForm.addEventListener('submit', (event) => {
  event.preventDefault();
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
    try{
        const resposta = await fetch('http://localhost:8080/auth/login',{
            method: 'POST',
            headers:{
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({login,senha})
        });
        if (!resposta.ok) {
            if (resposta.status === 400) {
                throw new Error('Dados inválidos enviados ao servidor.');
            }
            if (resposta.status === 401) {
                throw new Error('Login ou senha incorretos.');
            }
            if(resposta.status === 403){
                throw new Error('Acesso negado');
            }
        throw new Error(`Erro inesperado: ${resposta.status}`);
        }
        const dados = await resposta.json();
        if(dados.token===null|| dados.token===undefined){
            throw new Error('Token não encontrado na resposta do servidor.');
        }
        if(dados.token){
            localStorage.setItem('token', dados.token);
            window.location.href = '../MenuAdmin/menu-admin.html';
        }

    }
    catch (error) {
        alert(error.message);
    }
}
