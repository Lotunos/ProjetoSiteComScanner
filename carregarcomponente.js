import { protegerMenus } from "./auth.js";

async function CarregarComponente(idElemento, caminhoComponente) {
    try{
        const resposta = await fetch(caminhoComponente);
        if(!resposta.ok){
            throw new Error(`Erro ao carregar o componente: ${resposta.status}`);
        }
        const conteudo = await resposta.text();
        document.getElementById(idElemento).innerHTML = conteudo;
        protegerMenus();
    }catch(erro){
        console.error(erro);
    }

}
document.addEventListener("DOMContentLoaded", function() {
    CarregarComponente("header", "componente/header/header.html");
    CarregarComponente("footer", "componente/footer/footer.html");
});