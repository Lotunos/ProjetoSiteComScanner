import { apiFetch } from "../../api.js";
import { carregarEventosNoSelect, mostrarDadosEvento } from "./eventosSelect.js";

const selectEvento = document.getElementById("evento-select");
const statusEvento = document.getElementById("evento-status");
const resumoEvento = document.getElementById("evento-resumo");
const secaoFormulario = document.getElementById("guest-form-section");
const formConvidado = document.getElementById("form-convidado");
const statusConvidado = document.getElementById("guest-status");
const secaoConfirmacao = document.getElementById("guest-confirmation");
const detalhesConfirmacao = document.getElementById("confirmation-details");
const statusConfirmacao = document.getElementById("confirmation-status");
const botaoConfirmar = document.getElementById("confirm-guest");
const botaoEditar = document.getElementById("edit-guest");
const botaoNovoConvidado = document.getElementById("new-guest");
const linkWhatsapp = document.getElementById("whatsapp-fallback");

let eventos = [];
let eventoSelecionado = null;
let convidadoPendente = null;

function definirStatus(elemento, mensagem, tipo = "") {
  elemento.textContent = mensagem;
  elemento.className = `guest-status${tipo ? ` guest-status--${tipo}` : ""}`;
}

function dataLocalISO(data) {
  const ano = data.getFullYear();
  const mes = String(data.getMonth() + 1).padStart(2, "0");
  const dia = String(data.getDate()).padStart(2, "0");
  return `${ano}-${mes}-${dia}`;
}

function normalizarDataEvento(data) {
  if (typeof data !== "string") return null;

  const dataISO = data.match(/^(\d{4})-(\d{2})-(\d{2})$/);
  const dataBR = data.match(/^(\d{2})\/(\d{2})\/(\d{4})$/);
  if (!dataISO && !dataBR) return null;

  const ano = Number(dataISO ? dataISO[1] : dataBR[3]);
  const mes = Number(dataISO ? dataISO[2] : dataBR[2]);
  const dia = Number(dataISO ? dataISO[3] : dataBR[1]);
  const dataValidada = new Date(0);
  dataValidada.setFullYear(ano, mes - 1, dia);

  if (
    dataValidada.getFullYear() !== ano
    || dataValidada.getMonth() !== mes - 1
    || dataValidada.getDate() !== dia
  ) {
    return null;
  }

  return `${ano}-${String(mes).padStart(2, "0")}-${String(dia).padStart(2, "0")}`;
}

function validarDataEventoParaCadastro() {
  if (!eventoSelecionado) return false;

  const dataEvento = normalizarDataEvento(eventoSelecionado.data);
  const mensagem = !dataEvento
    ? "Não foi possível verificar a data deste evento. O cadastro de convidados está bloqueado."
    : dataEvento < dataLocalISO(new Date())
      ? "Não é possível cadastrar convidados para um evento que já passou."
      : "";

  const bloqueado = Boolean(mensagem);
  formConvidado.classList.toggle("guest-form-disabled", bloqueado);
  formConvidado.querySelectorAll("input, button[type=\"submit\"]").forEach((campo) => {
    campo.disabled = bloqueado;
  });
  definirStatus(statusConvidado, mensagem, bloqueado ? "erro" : "");
  return !bloqueado;
}

function adicionarResumo(lista, rotulo, valor) {
  const item = document.createElement("div");
  item.className = "guest-confirmation__item";
  const label = document.createElement("dt");
  label.textContent = rotulo;
  const conteudo = document.createElement("dd");
  conteudo.textContent = valor || "—";
  item.append(label, conteudo);
  lista.append(item);
}

function criarUrlConvite(evento, convidado, idConvidado) {
  const url = new URL("../Convite/convite.html", window.location.href);
  const params = new URLSearchParams({
    idConvidado,
    evento: evento.nome || "",
    local: evento.local || "",
    data: evento.data || "",
    hora: evento.hora || "",
    convidado: convidado.nome,
    mesa: String(convidado.mesa),
    max: String(convidado.quantidade)
  });
  url.search = params.toString();
  return url.href;
}

function criarUrlWhatsapp(evento, convidado, urlConvite) {
  const telefone = `55${convidado.telefone}`;
  const mensagem = [
    `Olá, ${convidado.nome}! Você está convidado(a) para ${evento.nome}.`,
    "",
    `📍 Local: ${evento.local}`,
    `📅 Data: ${evento.data} às ${evento.hora}`,
    `🪑 Mesa: ${convidado.mesa}`,
    `👥 Convites: ${convidado.quantidade}`,
    "",
    `Acesse seu convite e apresente o QR Code na entrada: ${urlConvite}`
  ].join("\n");
  return `https://api.whatsapp.com/send?phone=${telefone}&text=${encodeURIComponent(mensagem)}`;
}

function mostrarConfirmacao(convidado) {
  convidadoPendente = convidado;
  detalhesConfirmacao.replaceChildren();
  adicionarResumo(detalhesConfirmacao, "Evento", eventoSelecionado.nome);
  adicionarResumo(detalhesConfirmacao, "Convidado", convidado.nome);
  adicionarResumo(detalhesConfirmacao, "Telefone", convidado.telefone);
  adicionarResumo(detalhesConfirmacao, "Mesa", String(convidado.mesa));
  adicionarResumo(detalhesConfirmacao, "Número de convidados", String(convidado.quantidade));
  secaoConfirmacao.hidden = false;
  botaoEditar.hidden = false;
  botaoConfirmar.hidden = false;
  botaoNovoConvidado.hidden = true;
  linkWhatsapp.hidden = true;
  definirStatus(statusConfirmacao, "");
  secaoConfirmacao.scrollIntoView({ behavior: "smooth", block: "center" });
}

selectEvento.addEventListener("change", () => {
  eventoSelecionado = eventos.find((evento) => String(evento.idEvento) === selectEvento.value) || null;
  convidadoPendente = null;
  secaoConfirmacao.hidden = true;
  formConvidado.reset();
  document.getElementById("guest-quantity").value = "1";
  definirStatus(statusConvidado, "");

  if (!eventoSelecionado) {
    formConvidado.classList.remove("guest-form-disabled");
    formConvidado.querySelectorAll("input, button[type=\"submit\"]").forEach((campo) => {
      campo.disabled = false;
    });
    resumoEvento.hidden = true;
    secaoFormulario.hidden = true;
    return;
  }

  mostrarDadosEvento(eventoSelecionado, resumoEvento);
  resumoEvento.hidden = false;
  secaoFormulario.hidden = false;
  validarDataEventoParaCadastro();
});

formConvidado.addEventListener("submit", (event) => {
  event.preventDefault();
  if (!validarDataEventoParaCadastro()) {
    if (!eventoSelecionado) {
      definirStatus(statusConvidado, "Escolha um evento antes de cadastrar o convidado.", "erro");
    }
    return;
  }

  const telefone = document.getElementById("guest-phone").value.trim();
  if (!/^\d{11}$/.test(telefone)) {
    definirStatus(statusConvidado, "Informe um telefone com DDD contendo exatamente 11 números.", "erro");
    return;
  }

  mostrarConfirmacao({
    nome: document.getElementById("guest-name").value.trim(),
    telefone,
    mesa: Number(document.getElementById("guest-table").value),
    quantidade: Number(document.getElementById("guest-quantity").value)
  });
});

botaoEditar.addEventListener("click", () => {
  secaoConfirmacao.hidden = true;
  document.getElementById("guest-name").focus();
});

botaoNovoConvidado.addEventListener("click", () => {
  secaoConfirmacao.hidden = true;
  definirStatus(statusConvidado, "");
  document.getElementById("guest-name").focus();
});

botaoConfirmar.addEventListener("click", async () => {
  if (!eventoSelecionado || !convidadoPendente) return;
  if (!validarDataEventoParaCadastro()) {
    definirStatus(statusConfirmacao, statusConvidado.textContent, "erro");
    return;
  }

  const abaWhatsapp = window.open("about:blank", "_blank");
  if (abaWhatsapp) abaWhatsapp.opener = null;

  botaoConfirmar.disabled = true;
  definirStatus(statusConfirmacao, "Salvando o convidado...");
  linkWhatsapp.hidden = true;

  try {
    const resposta = await apiFetch("/convidado/criar", {
      method: "POST",
      body: JSON.stringify({
        nome: convidadoPendente.nome,
        telefone: Number(convidadoPendente.telefone),
        quantidade: convidadoPendente.quantidade,
        mesa: convidadoPendente.mesa,
        idEvento: eventoSelecionado.idEvento
      })
    });

    if (resposta.status === 401 || resposta.status === 403) {
      abaWhatsapp?.close();
      return;
    }
    if (!resposta.ok) {
      abaWhatsapp?.close();
      let mensagem = `Não foi possível cadastrar o convidado (erro ${resposta.status}).`;
      try {
        const erro = await resposta.json();
        mensagem = erro.erro || erro.message || mensagem;
      } catch {
        // A resposta de erro pode não conter JSON.
      }
      definirStatus(statusConfirmacao, mensagem, "erro");
      return;
    }

    let idConvidado;
    try {
      const convidadoCriado = await resposta.json();
      idConvidado = convidadoCriado?.idConvidado ?? convidadoCriado?.idConviado;
    } catch {
      idConvidado = null;
    }

    if (typeof idConvidado !== "string" || !idConvidado.trim()) {
      abaWhatsapp?.close();
      formConvidado.reset();
      document.getElementById("guest-quantity").value = "1";
      convidadoPendente = null;
      botaoEditar.hidden = true;
      botaoConfirmar.hidden = true;
      botaoNovoConvidado.hidden = false;
      definirStatus(
        statusConfirmacao,
        "Convidado cadastrado, mas a API não retornou o ID. Não foi possível gerar o link do convite.",
        "erro"
      );
      return;
    }

    const urlConvite = criarUrlConvite(eventoSelecionado, convidadoPendente, idConvidado);
    const urlWhatsapp = criarUrlWhatsapp(eventoSelecionado, convidadoPendente, urlConvite);

    if (abaWhatsapp) {
      abaWhatsapp.location.href = urlWhatsapp;
    } else {
      linkWhatsapp.href = urlWhatsapp;
      linkWhatsapp.hidden = false;
    }

    formConvidado.reset();
    document.getElementById("guest-quantity").value = "1";
    convidadoPendente = null;
    botaoEditar.hidden = true;
    botaoConfirmar.hidden = true;
    botaoNovoConvidado.hidden = false;
    definirStatus(
      statusConfirmacao,
      abaWhatsapp
        ? "Convidado cadastrado. O convite está pronto para ser enviado no WhatsApp."
        : "Convidado cadastrado. Use o link abaixo para abrir o WhatsApp.",
      "sucesso"
    );
  } catch {
    abaWhatsapp?.close();
    definirStatus(statusConfirmacao, "Não foi possível conectar ao servidor para cadastrar o convidado.", "erro");
  } finally {
    botaoConfirmar.disabled = false;
  }
});

eventos = await carregarEventosNoSelect(selectEvento, statusEvento);
