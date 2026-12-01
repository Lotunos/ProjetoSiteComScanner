import { apiFetch } from "../../api.js";
import { criarConvidadoCard } from "./convidadocard.js";
import { carregarEventosNoSelect, mostrarDadosEvento } from "./eventosselect.js";

const selectEvento = document.getElementById("evento-select");
const statusEvento = document.getElementById("evento-status");
const resumoEvento = document.getElementById("evento-resumo");
const secaoResultados = document.getElementById("guest-results");
const statusResultados = document.getElementById("guest-results-status");
const listaConvidados = document.getElementById("guest-list");

let eventos = [];
let eventoSelecionado = null;

function definirEstadoResultados(mensagem, tipo = "") {
  statusResultados.textContent = mensagem;
  statusResultados.className = `guest-results__status${tipo ? ` guest-results__status--${tipo}` : ""}`;
}

function adicionarBotaoTentarNovamente(carregar) {
  const botao = document.createElement("button");
  botao.className = "guest-results__retry";
  botao.type = "button";
  botao.textContent = "Tentar novamente";
  botao.addEventListener("click", carregar);
  statusResultados.append(botao);
}

function renderizarConvidados(convidados) {
  listaConvidados.replaceChildren();
  if (!Array.isArray(convidados)) {
    definirEstadoResultados("O servidor retornou uma lista de convidados inválida.", "erro");
    return;
  }

  if (convidados.length === 0) {
    definirEstadoResultados("Nenhum convidado cadastrado para este evento.");
    return;
  }

  definirEstadoResultados("");
  convidados.forEach((convidado) => {
    listaConvidados.append(criarConvidadoCard(convidado, deletarConvidado));
  });
}

async function carregarConvidados() {
  if (!eventoSelecionado) return;

  listaConvidados.replaceChildren();
  definirEstadoResultados("Carregando convidados...");
  const parametros = new URLSearchParams({ nome: "" });

  try {
    const resposta = await apiFetch(
      `/convidado/listar/${encodeURIComponent(eventoSelecionado.idEvento)}?${parametros}`,
      { method: "GET" }
    );
    if (resposta.status === 401 || resposta.status === 403) return;
    if (!resposta.ok) {
      let mensagem = `Não foi possível carregar os convidados (erro ${resposta.status}).`;
      try {
        const erro = await resposta.json();
        mensagem = erro.erro || erro.message || mensagem;
      } catch {
        // A resposta de erro pode não conter JSON.
      }
      definirEstadoResultados(mensagem, "erro");
      adicionarBotaoTentarNovamente(carregarConvidados);
      return;
    }

    renderizarConvidados(await resposta.json());
  } catch (error) {
    definirEstadoResultados(
      error instanceof SyntaxError
        ? "O servidor retornou uma resposta inválida ao carregar os convidados."
        : "Não foi possível conectar ao servidor para carregar os convidados.",
      "erro"
    );
    adicionarBotaoTentarNovamente(carregarConvidados);
  }
}

async function deletarConvidado(convidado, card, botao) {
  if (convidado.telefone === undefined || convidado.telefone === null) {
    definirEstadoResultados("Não foi possível excluir este convidado: o telefone não foi retornado pela API.", "erro");
    return;
  }

  if (!window.confirm(
    `Deseja deletar ${convidado.nome || "este convidado"}? A API atual exclui pelo telefone; se ele estiver cadastrado em outros eventos, esses registros também podem ser removidos.`
  )) return;

  botao.disabled = true;
  try {
    const resposta = await apiFetch(`/convidado/deletar/${encodeURIComponent(convidado.telefone)}`, {
      method: "DELETE"
    });
    if (resposta.status === 401 || resposta.status === 403) return;
    if (!resposta.ok) {
      let mensagem = `Não foi possível deletar o convidado (erro ${resposta.status}).`;
      try {
        const erro = await resposta.json();
        mensagem = erro.erro || erro.message || mensagem;
      } catch {
        // A resposta de erro pode não conter JSON.
      }
      definirEstadoResultados(mensagem, "erro");
      return;
    }

    card.remove();
    if (!listaConvidados.children.length) {
      definirEstadoResultados("Nenhum convidado cadastrado para este evento.");
    }
  } catch {
    definirEstadoResultados("Não foi possível conectar ao servidor para deletar o convidado.", "erro");
  } finally {
    botao.disabled = false;
  }
}

selectEvento.addEventListener("change", () => {
  eventoSelecionado = eventos.find((evento) => String(evento.idEvento) === selectEvento.value) || null;
  resumoEvento.hidden = !eventoSelecionado;
  secaoResultados.hidden = !eventoSelecionado;
  listaConvidados.replaceChildren();

  if (!eventoSelecionado) {
    resumoEvento.replaceChildren();
    definirEstadoResultados("Selecione um evento para carregar os convidados.");
    return;
  }

  mostrarDadosEvento(eventoSelecionado, resumoEvento);
  void carregarConvidados();
});

eventos = await carregarEventosNoSelect(selectEvento, statusEvento);
