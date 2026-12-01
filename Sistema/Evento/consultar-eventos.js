import { apiFetch } from "../../api.js";
import { criarEventoCard } from "./eventoCard.js";

const listaEventos = document.getElementById("eventos-lista");
const estadoEventos = document.getElementById("eventos-estado");
const modalAtualizar = document.getElementById("modal-atualizar");
const formAtualizar = document.getElementById("form-atualizar");
const campoNome = document.getElementById("editar-nome");
const campoLocal = document.getElementById("editar-local");
const campoData = document.getElementById("editar-data");
const campoHora = document.getElementById("editar-hora");
const statusAtualizar = document.getElementById("atualizar-status");
const botaoSalvar = document.getElementById("salvar-atualizacao");

let eventoSelecionado = null;

function definirEstado(mensagem, tipo = "") {
  estadoEventos.textContent = mensagem;
  estadoEventos.className = `eventos-estado${tipo ? ` eventos-estado--${tipo}` : ""}`;
}

function dataParaCampo(data) {
  if (typeof data !== "string") return "";
  const dataISO = data.match(/^(\d{4})-(\d{2})-(\d{2})/);
  if (dataISO) return `${dataISO[1]}-${dataISO[2]}-${dataISO[3]}`;

  const dataBR = data.match(/^(\d{2})\/(\d{2})\/(\d{4})$/);
  return dataBR ? `${dataBR[3]}-${dataBR[2]}-${dataBR[1]}` : "";
}

function dataParaAPI(data) {
  const [ano, mes, dia] = data.split("-");
  return `${dia}/${mes}/${ano}`;
}

function horaParaCampo(hora) {
  return typeof hora === "string" ? hora.slice(0, 5) : "";
}

function definirStatusAtualizacao(mensagem, tipo = "") {
  statusAtualizar.textContent = mensagem;
  statusAtualizar.className = `event-form__status${tipo ? ` event-form__status--${tipo}` : ""}`;
}

async function lerMensagemErro(resposta, acao) {
  try {
    const erro = await resposta.json();
    return erro.erro || erro.message || `Não foi possível ${acao} (erro ${resposta.status}).`;
  } catch {
    return `Não foi possível ${acao} (erro ${resposta.status}).`;
  }
}

function renderizarEvento(evento) {
  const card = criarEventoCard(evento, {
    onAtualizar: abrirModal,
    onDeletar: deletarEvento
  });
  listaEventos.append(card);
}

async function carregarEventos() {
  listaEventos.replaceChildren();
  definirEstado("Carregando eventos...");

  try {
    const resposta = await apiFetch("/eventos/listar", { method: "GET" });
    if (resposta.status === 401 || resposta.status === 403) return;
    if (!resposta.ok) {
      definirEstado(await lerMensagemErro(resposta, "carregar os eventos"), "erro");
      adicionarBotaoTentarNovamente();
      return;
    }

    const dados = await resposta.json();
    const eventos = Array.isArray(dados)
      ? dados
      : Array.isArray(dados?.eventos)
        ? dados.eventos
        : Array.isArray(dados?.content)
          ? dados.content
          : null;
    if (!eventos) {
      throw new Error("A resposta do servidor não contém uma lista de eventos.");
    }

    if (eventos.length === 0) {
      definirEstado("Nenhum evento cadastrado. Crie seu primeiro evento para começar.");
      return;
    }

    definirEstado("");
    eventos.forEach(renderizarEvento);
  } catch (error) {
    definirEstado(
      error instanceof SyntaxError
        ? "O servidor retornou uma resposta inválida ao carregar os eventos."
        : error.message || "Não foi possível conectar ao servidor para carregar os eventos.",
      "erro"
    );
    adicionarBotaoTentarNovamente();
  }
}

function adicionarBotaoTentarNovamente() {
  const tentarNovamente = document.createElement("button");
  tentarNovamente.className = "eventos-estado__tentar";
  tentarNovamente.type = "button";
  tentarNovamente.textContent = "Tentar novamente";
  tentarNovamente.addEventListener("click", carregarEventos);
  estadoEventos.append(tentarNovamente);
}

function abrirModal(evento) {
  if (evento.idEvento === undefined || evento.idEvento === null) {
    definirEstado("Não foi possível atualizar este evento: o identificador não foi informado pela API.", "erro");
    return;
  }

  eventoSelecionado = evento;
  campoNome.value = evento.nome || "";
  campoLocal.value = evento.local || "";
  campoData.value = dataParaCampo(evento.data);
  campoHora.value = horaParaCampo(evento.hora);
  definirStatusAtualizacao("");
  modalAtualizar.showModal();
  campoNome.focus();
}

function fecharModal() {
  modalAtualizar.close();
  eventoSelecionado = null;
}

async function deletarEvento(evento, card, botao) {
  const identificador = evento.idEvento;
  if (identificador === undefined || identificador === null) {
    definirEstado("Não foi possível excluir este evento: o identificador não foi informado pela API.", "erro");
    return;
  }

  const confirmar = window.confirm(`Deseja realmente deletar o evento "${evento.nome || "sem nome"}"?`);
  if (!confirmar) return;

  botao.disabled = true;
  try {
    const resposta = await apiFetch(`/eventos/deletar/${encodeURIComponent(identificador)}`, {
      method: "DELETE"
    });

    if (resposta.status === 401 || resposta.status === 403) return;
    if (!resposta.ok) {
      definirEstado(await lerMensagemErro(resposta, "deletar o evento"), "erro");
      return;
    }

    card.remove();
    if (!listaEventos.children.length) {
      definirEstado("Nenhum evento cadastrado. Crie seu primeiro evento para começar.");
    }
  } catch {
    definirEstado("Não foi possível conectar ao servidor para deletar o evento.", "erro");
  } finally {
    botao.disabled = false;
  }
}

formAtualizar.addEventListener("submit", async (event) => {
  event.preventDefault();
  if (!eventoSelecionado) return;

  const nome = campoNome.value.trim();
  const local = campoLocal.value.trim();
  if (!nome || !local || !campoData.value || !campoHora.value) {
    definirStatusAtualizacao("Preencha todos os dados do evento.", "error");
    return;
  }

  botaoSalvar.disabled = true;
  definirStatusAtualizacao("Salvando alterações...");

  try {
    const resposta = await apiFetch(
      `/eventos/atualizar/${encodeURIComponent(eventoSelecionado.idEvento)}`,
      {
        method: "PUT",
        body: JSON.stringify({
          nome,
          local,
          data: dataParaAPI(campoData.value),
          hora: campoHora.value
        })
      }
    );

    if (resposta.status === 401 || resposta.status === 403) return;
    if (!resposta.ok) {
      definirStatusAtualizacao(await lerMensagemErro(resposta, "atualizar o evento"), "error");
      return;
    }

    let eventoAtualizado = {
      ...eventoSelecionado,
      nome,
      local,
      data: dataParaAPI(campoData.value),
      hora: campoHora.value
    };

    if (resposta.status !== 204) {
      const respostaJSON = await resposta.json();
      if (respostaJSON && typeof respostaJSON === "object") {
        eventoAtualizado = { ...eventoSelecionado, ...respostaJSON };
      }
    }

    const cardAtual = Array.from(listaEventos.children).find(
      (card) => card.dataset.eventoId === String(eventoSelecionado.idEvento)
    );
    const novoCard = criarEventoCard(eventoAtualizado, {
      onAtualizar: abrirModal,
      onDeletar: deletarEvento
    });
    cardAtual?.replaceWith(novoCard);
    fecharModal();
  } catch (error) {
    definirStatusAtualizacao(
      error instanceof SyntaxError
        ? "O servidor retornou uma resposta inválida ao atualizar o evento."
        : "Não foi possível conectar ao servidor para atualizar o evento.",
      "error"
    );
  } finally {
    botaoSalvar.disabled = false;
  }
});

document.getElementById("fechar-modal").addEventListener("click", fecharModal);
document.getElementById("cancelar-atualizacao").addEventListener("click", fecharModal);
modalAtualizar.addEventListener("click", (event) => {
  if (event.target === modalAtualizar) fecharModal();
});
modalAtualizar.addEventListener("close", () => {
  botaoSalvar.disabled = false;
});

carregarEventos();
