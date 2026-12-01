const CHAVE_TOKEN = "token";

export function salvarToken(token) {
  localStorage.setItem(CHAVE_TOKEN, token);
}

export function lerToken() {
  return localStorage.getItem(CHAVE_TOKEN);
}

export function removerToken() {
  localStorage.removeItem(CHAVE_TOKEN);
}

function decodificarParteJWT(parte) {
  if (!/^[A-Za-z0-9_-]+$/.test(parte) || parte.length % 4 === 1) {
    throw new Error("Parte JWT inválida.");
  }

  const base64 = parte.replace(/-/g, "+").replace(/_/g, "/");
  const preenchido = base64.padEnd(Math.ceil(base64.length / 4) * 4, "=");
  const binario = atob(preenchido);
  const bytes = Uint8Array.from(binario, (caractere) => caractere.charCodeAt(0));
  return JSON.parse(new TextDecoder().decode(bytes));
}

export function tokenEstaValido() {
  const token = lerToken();
  if (!token) return false;

  try {
    const partes = token.split(".");
    if (
      partes.length !== 3 ||
      !partes[0] ||
      !partes[1] ||
      !/^[A-Za-z0-9_-]*$/.test(partes[2]) ||
      partes[2].length % 4 === 1
    ) {
      removerToken();
      return false;
    }

    const header = decodificarParteJWT(partes[0]);
    const payload = decodificarParteJWT(partes[1]);

    if (
      !header ||
      typeof header !== "object" ||
      !payload ||
      typeof payload !== "object" ||
      typeof payload.exp !== "number" ||
      !Number.isFinite(payload.exp) ||
      payload.exp <= Math.floor(Date.now() / 1000)
    ) {
      removerToken();
      return false;
    }

    return true;
  } catch {
    removerToken();
    return false;
  }
}

export function protegerMenus() {
  const tokenValido = tokenEstaValido();

  document.querySelectorAll("[data-requer-auth]").forEach((item) => {
    if (tokenValido) {
      item.classList.remove("menu-bloqueado");
      item.removeAttribute("aria-disabled");
      item.removeAttribute("tabindex");
      if (item.dataset.hrefOriginal) {
        item.setAttribute("href", item.dataset.hrefOriginal);
        delete item.dataset.hrefOriginal;
      }
      return;
    }

    if (item.hasAttribute("href")) {
      item.dataset.hrefOriginal = item.getAttribute("href");
      item.removeAttribute("href");
    }
    item.classList.add("menu-bloqueado");
    item.setAttribute("aria-disabled", "true");
    item.setAttribute("tabindex", "-1");
  });
}

export function urlTelaLogin() {
  const segmentos = window.location.pathname.split("/");
  const indiceSistema = segmentos.findIndex((segmento) => segmento.toLowerCase() === "sistema");
  const base = indiceSistema >= 0 ? segmentos.slice(0, indiceSistema) : segmentos.slice(0, -1);
  return `${base.join("/")}/sistema/login/login.html`;
}

function inicializarProtecao() {
  protegerMenus();

  document.querySelectorAll("[data-logout]").forEach((link) => {
    link.addEventListener("click", (event) => {
      event.preventDefault();
      removerToken();
      window.location.replace(link.href);
    });
  });

  const urlLogin = document.body.dataset.urlLogin;
  if (urlLogin && !tokenEstaValido()) {
    window.location.replace(urlLogin);
  }
}

if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", inicializarProtecao, { once: true });
} else {
  inicializarProtecao();
}
