import { apiFetch } from "../../api.js";

const formEvento = document.getElementById("form-evento");
const inputNome = document.getElementById("nome");
const inputLocal = document.getElementById("local");
const inputData = document.getElementById("data");
const inputHora = document.getElementById("hora");
const statusEvento = document.getElementById("event-status");
const botaoCriar = document.getElementById("submit-event");

function dataLocalISO(data) {
  const ano = data.getFullYear();
  const mes = String(data.getMonth() + 1).padStart(2, "0");
  const dia = String(data.getDate()).padStart(2, "0");
  return `${ano}-${mes}-${dia}`;
}

inputData.min = dataLocalISO(new Date());

function definirStatus(mensagem, tipo = "") {
  statusEvento.textContent = mensagem;
  statusEvento.className = `event-form__status${tipo ? ` event-form__status--${tipo}` : ""}`;
}

function criarDataEvento(data, hora) {
  const [ano, mes, dia] = data.split("-").map(Number);
  const [horas, minutos] = hora.split(":").map(Number);
  return new Date(ano, mes - 1, dia, horas, minutos);
}

function formatarTempoRestante(milissegundos) {
  const minutosTotais = Math.ceil(milissegundos / 60000);
  const dias = Math.floor(minutosTotais / 1440);
  const horas = Math.floor((minutosTotais % 1440) / 60);
  const minutos = minutosTotais % 60;
  const partes = [];

  if (dias > 0) partes.push(`${dias} ${dias === 1 ? "dia" : "dias"}`);
  if (horas > 0) partes.push(`${horas} ${horas === 1 ? "hora" : "horas"}`);
  if (minutos > 0 && dias === 0) {
    partes.push(`${minutos} ${minutos === 1 ? "minuto" : "minutos"}`);
  }

  return partes.join(" e ");
}

function dataParaAPI(data) {
  const [ano, mes, dia] = data.split("-");
  return `${dia}/${mes}/${ano}`;
}

async function mensagemDeErro(resposta) {
  try {
    const erro = await resposta.json();
    return erro.erro || erro.message || `Não foi possível criar o evento (erro ${resposta.status}).`;
  } catch {
    return `Não foi possível criar o evento (erro ${resposta.status}).`;
  }
}

formEvento.addEventListener("submit", async (event) => {
  event.preventDefault();
  definirStatus("");

  const nome = inputNome.value.trim();
  const local = inputLocal.value.trim();
  if (!nome || !local || !inputData.value || !inputHora.value) {
    definirStatus("Preencha todos os dados do evento antes de continuar.", "error");
    return;
  }

  const agora = new Date();
  const dataEvento = criarDataEvento(inputData.value, inputHora.value);
  if (Number.isNaN(dataEvento.getTime()) || dataEvento < agora) {
    definirStatus("A data e a hora do evento não podem estar no passado.", "error");
    inputData.focus();
    return;
  }

  const limiteSeteDias = new Date(agora);
  limiteSeteDias.setDate(limiteSeteDias.getDate() + 7);
  const dentroDeSeteDias = dataEvento <= limiteSeteDias;
  const mensagemConfirmacao = dentroDeSeteDias
    ? `Seu evento está chegando! Faltam apenas ${formatarTempoRestante(dataEvento - agora)} para o grande dia. Deseja confirmar o cadastro?`
    : "Confira os dados do evento. Deseja confirmar o cadastro?";

  if (!window.confirm(mensagemConfirmacao)) return;

  botaoCriar.disabled = true;
  definirStatus("Salvando seu evento...");

  try {
    const resposta = await apiFetch("/eventos/criar", {
      method: "POST",
      body: JSON.stringify({
        nome,
        local,
        data: dataParaAPI(inputData.value),
        hora: inputHora.value
      })
    });

    if (resposta.status === 401 || resposta.status === 403) return;
    if (!resposta.ok) {
      definirStatus(await mensagemDeErro(resposta), "error");
      return;
    }

    formEvento.reset();
    definirStatus("Evento criado com sucesso! Você já pode começar a organizar os detalhes.", "success");
  } catch {
    definirStatus("Não foi possível conectar ao servidor. Verifique sua conexão e tente novamente.", "error");
  } finally {
    botaoCriar.disabled = false;
  }
});
