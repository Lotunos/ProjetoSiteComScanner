import { apiFetch } from "../../api.js";
import { tokenEstaValido } from "../../auth.js";

if (!tokenEstaValido()) {
  window.location.replace("../Login/login.html");
} else {
  const startButton = document.getElementById("start-camera");
  const stopButton = document.getElementById("stop-camera");
  const status = document.getElementById("scanner-status");
  const scannerView = document.getElementById("scanner-view");
  const resultDialog = document.getElementById("scan-result-dialog");
  const resultTitle = document.getElementById("scan-result-title");
  const resultIcon = document.getElementById("scan-result-icon");
  const resultMessage = document.getElementById("scan-result-message");
  const resultFields = document.getElementById("scan-result-fields");
  const resultClose = document.getElementById("scan-result-close");

  let scanner;
  let cameraActive = false;
  let scanHandled = false;

  function formatarRotulo(chave) {
    const rotulos = {
      idConvidado: "ID do convidado",
      nome: "Convidado",
      telefone: "Telefone",
      quantidade: "Quantidade",
      mesa: "Mesa",
      nomeEvento: "Evento"
    };

    return rotulos[chave] || chave.replace(/([a-z0-9])([A-Z])/g, "$1 $2");
  }

  function formatarValor(valor) {
    if (valor === null || valor === undefined || valor === "") return "—";
    return typeof valor === "object" ? JSON.stringify(valor) : String(valor);
  }

  function mostrarResultado(titulo, mensagem, campos, erro = false) {
    status.textContent = "Leitura pausada. Feche a janela e ative a câmera para ler outro convite.";
    resultTitle.textContent = titulo;
    resultIcon.textContent = erro ? "!" : "✓";
    resultIcon.classList.toggle("scan-result__icon--error", erro);
    resultMessage.textContent = mensagem;
    resultMessage.hidden = !mensagem;
    resultFields.replaceChildren();

    const entradas = Array.isArray(campos)
      ? campos.map((valor, indice) => [String(indice + 1), valor])
      : Object.entries(campos || {});

    entradas.forEach(([chave, valor]) => {
      const item = document.createElement("div");
      const rotulo = document.createElement("dt");
      const conteudo = document.createElement("dd");
      rotulo.textContent = formatarRotulo(chave);
      conteudo.textContent = formatarValor(valor);
      item.append(rotulo, conteudo);
      resultFields.append(item);
    });

    resultFields.hidden = entradas.length === 0;
    resultDialog.showModal();
  }

  async function lerCorpoJson(resposta) {
    try {
      return await resposta.json();
    } catch {
      return null;
    }
  }

  async function processarLeitura(texto) {
    let dadosQr;
    try {
      dadosQr = JSON.parse(texto);
    } catch {
      mostrarResultado("Convite inválido", "O QR Code não contém dados de convite válidos.", null, true);
      return;
    }

    if (!dadosQr || typeof dadosQr !== "object" || Array.isArray(dadosQr)) {
      mostrarResultado("Convite inválido", "O QR Code não contém dados de convite válidos.", null, true);
      return;
    }

    const idConvidado = dadosQr.idConvidado || dadosQr.idConviado;
    if (typeof idConvidado !== "string" || !idConvidado.trim()) {
      mostrarResultado("Convite inválido", "O QR Code não contém o ID do convidado.", null, true);
      return;
    }

    status.textContent = "Validando convite...";

    try {
      const resposta = await apiFetch(
        "/convidado/atualizarviascanner",
        {
          method: "PUT",
          body: JSON.stringify({ idConvidado })
        },
        { redirectOnForbidden: false }
      );

      if (resposta.status === 401) return;
      if (resposta.status === 404) {
        mostrarResultado("Convite inválido", "Este convite não foi encontrado.", null, true);
        return;
      }
      if (resposta.status === 403) {
        mostrarResultado("Limite de uso atingido", "O limite de uso deste convite foi atingido.", null, true);
        return;
      }

      const corpo = await lerCorpoJson(resposta);
      if (!resposta.ok) {
        mostrarResultado(
          "Não foi possível validar o convite",
          corpo?.erro || corpo?.message || `A API retornou o erro ${resposta.status}.`,
          corpo && typeof corpo === "object" ? corpo : null,
          true
        );
        return;
      }

      if (!corpo || typeof corpo !== "object") {
        mostrarResultado("Convite validado", "A entrada foi registrada, mas a API não retornou os dados do convidado.");
        return;
      }

      mostrarResultado(
        "Entrada registrada",
        "O convite foi validado com sucesso.",
        { idConvidado, ...corpo }
      );
    } catch {
      mostrarResultado("Falha na validação", "Não foi possível conectar ao servidor para validar o convite.", null, true);
    }
  }

  async function stopCamera() {
    if (!cameraActive) return;

    try {
      await scanner.stop();
      cameraActive = false;
      scannerView.classList.remove("scanner-view--active");
      startButton.disabled = false;
      stopButton.disabled = true;
    } catch (error) {
      console.error("Não foi possível parar a câmera.", error);
      status.textContent = "Não foi possível parar a câmera. Feche ou atualize esta página.";
    }
  }

  async function startCamera() {
    if (!window.isSecureContext) {
      status.textContent = "A câmera exige uma conexão segura (HTTPS ou localhost).";
      return;
    }

    scanHandled = false;
    startButton.disabled = true;
    status.textContent = "Aguardando permissão para acessar a câmera...";

    try {
      scanner ??= new Html5Qrcode("qr-reader", {
        formatsToSupport: [Html5QrcodeSupportedFormats.QR_CODE],
        verbose: false
      });

      await scanner.start(
        { facingMode: "environment" },
        { fps: 10, qrbox: { width: 250, height: 250 } },
        async (texto) => {
          if (scanHandled) return;
          scanHandled = true;
          await stopCamera();
          await processarLeitura(texto);
        }
      );

      cameraActive = true;
      scannerView.classList.add("scanner-view--active");
      stopButton.disabled = false;
      if (scanHandled) {
        await stopCamera();
      } else {
        status.textContent = "Câmera ativa. Posicione o QR Code dentro da moldura.";
      }
    } catch (error) {
      console.error("Não foi possível iniciar a câmera.", error);
      startButton.disabled = false;
      stopButton.disabled = true;
      status.textContent = "Não foi possível iniciar a câmera. Verifique a permissão e tente novamente.";
    }
  }

  startButton.addEventListener("click", startCamera);
  stopButton.addEventListener("click", async () => {
    await stopCamera();
    if (!cameraActive) status.textContent = "Leitura pausada.";
  });
  resultClose.addEventListener("click", () => resultDialog.close());
  resultDialog.addEventListener("close", () => {
    scanHandled = false;
    status.textContent = "Leitura pausada. Ative a câmera para ler outro convite.";
  });
  window.addEventListener("pagehide", () => {
    if (cameraActive) void scanner.stop();
  });
}
