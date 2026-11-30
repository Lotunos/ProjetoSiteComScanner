import { criarQRCodeSVG } from "./gerarQrCode.js";

const parametros = new URLSearchParams(window.location.search);
const dados = {
  evento: parametros.get("evento") || "",
  local: parametros.get("local") || "",
  data: parametros.get("data") || "",
  hora: parametros.get("hora") || "",
  convidado: parametros.get("convidado") || "",
  mesa: parametros.get("mesa") || "",
  max: parametros.get("max") || ""
};

const conteudoConvite = document.getElementById("convite-content");
const erroConvite = document.getElementById("convite-error");
const qrcode = document.getElementById("qrcode");

function exibirConvite() {
  if (!dados.evento || !dados.convidado) {
    erroConvite.hidden = false;
    return;
  }

  document.getElementById("evento").textContent = dados.evento;
  document.getElementById("mensagem-convite").textContent = `Você é nosso convidado especial, ${dados.convidado}!`;
  document.getElementById("convidado").textContent = dados.convidado;
  document.getElementById("data-hora").textContent = [dados.data, dados.hora].filter(Boolean).join(" às ") || "A confirmar";
  document.getElementById("local").textContent = dados.local || "A confirmar";
  document.getElementById("mesa").textContent = dados.mesa || "Livre";
  document.getElementById("max").textContent = `${dados.max || "1"} ${Number(dados.max || 1) === 1 ? "pessoa" : "pessoas"}`;

  const conteudoQR = JSON.stringify({
    Evento: dados.evento,
    Nome: dados.convidado,
    Mesa: dados.mesa,
    Max: Number(dados.max) || 1,
    Local: dados.local,
    Data: dados.data,
    Hora: dados.hora
  });

  try {
    qrcode.replaceChildren(criarQRCodeSVG(conteudoQR));
  } catch (error) {
    erroConvite.textContent = error.message || "Não foi possível gerar o QR Code deste convite.";
    erroConvite.hidden = false;
    return;
  }

  conteudoConvite.hidden = false;
}

document.getElementById("btn-download").addEventListener("click", () => {
  const svg = qrcode.querySelector("svg");
  if (!svg) return;

  const arquivo = new Blob([new XMLSerializer().serializeToString(svg)], {
    type: "image/svg+xml;charset=utf-8"
  });
  const urlArquivo = URL.createObjectURL(arquivo);
  const link = document.createElement("a");
  link.href = urlArquivo;
  link.download = `convite-${dados.convidado.toLowerCase().replace(/[^a-z0-9]+/g, "-")}.svg`;
  link.click();
  window.setTimeout(() => URL.revokeObjectURL(urlArquivo), 1000);
});

exibirConvite();
