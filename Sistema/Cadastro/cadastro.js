const cadastroForm = document.getElementById('formulario');
const senhaInput = document.getElementById('senha');
const confirmarSenhaInput = document.getElementById('confirmar-senha');

function validarConfirmacaoSenha() {
  const senhasDiferentes = confirmarSenhaInput.value && senhaInput.value !== confirmarSenhaInput.value;
  confirmarSenhaInput.setCustomValidity(senhasDiferentes ? 'As senhas não coincidem.' : '');
  return !senhasDiferentes;
}

senhaInput.addEventListener('input', validarConfirmacaoSenha);
confirmarSenhaInput.addEventListener('input', validarConfirmacaoSenha);

cadastroForm.addEventListener('submit', (event) => {
  event.preventDefault();

  if (!validarConfirmacaoSenha()) {
    confirmarSenhaInput.reportValidity();
  }
});
async function cadastrar(loginInput, senhaInput) {
    const login = loginInput.trim();
    const senha = senhaInput.trim();
    const regexEmail = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!regexEmail.test(login) || login.length > 100) {
        alert('Informe um endereço de e-mail válido (máx. 100 caracteres).');
        return;
    }
    if (senha.length < 8 || senha.length > 12) {
        alert('A senha deve ter entre 8 e 12 caracteres.');
        return;
    }
    try{
        const resposta = await fetch('http://localhost:8080/auth/cadastro', {
            method: 'POST',
            headers:{
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({login,senha})
        });
        if (!resposta.ok) {
            const erro = await resposta.json();
            throw new Error(erro.message || 'Erro ao cadastrar usuário.');
        }
        window.location.href = '../Login/login.html';
    }
    catch (error) {
        alert(error.message);
    }
}