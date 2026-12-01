const parametros = new URLSearchParams(window.location.search);
const dados = {
  idConvidado: parametros.get("idConvidado") || "",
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
    ...(dados.idConvidado ? { idConvidado: dados.idConvidado } : {}),
    Evento: dados.evento,
    Nome: dados.convidado,
    Mesa: dados.mesa,
    Max: Number(dados.max) || 1,
    Local: dados.local,
    Data: dados.data,
    Hora: dados.hora
  }).replace(/[^\x00-\x7F]/g, (caractere) =>
    `\\u${caractere.charCodeAt(0).toString(16).padStart(4, "0")}`
  );

  try {
    if (typeof window.QRCode !== "function") {
      throw new Error("Não foi possível carregar o gerador de QR Code.");
    }

    qrcode.replaceChildren();
    new window.QRCode(qrcode, {
      text: conteudoQR,
      width: 200,
      height: 200,
      colorDark: "#000000",
      colorLight: "#ffffff",
      correctLevel: window.QRCode.CorrectLevel.H
    });
  } catch (error) {
    erroConvite.textContent = error.message || "Não foi possível gerar o QR Code deste convite.";
    erroConvite.hidden = false;
    return;
  }

  conteudoConvite.hidden = false;
}

document.getElementById("btn-download").addEventListener("click", () => {
  const canvas = qrcode.querySelector("canvas");
  if (!canvas) return;

  const link = document.createElement("a");
  link.href = canvas.toDataURL("image/png");
  link.download = `convite-${dados.convidado.toLowerCase().replace(/[^a-z0-9]+/g, "-")}.png`;
  link.click();
});

exibirConvite();
