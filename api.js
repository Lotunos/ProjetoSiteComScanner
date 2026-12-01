import { lerToken, removerToken, tokenEstaValido, urlTelaLogin } from "./auth.js";

const API_BASE_URL = "https://52.14.161.126.sslip.io/";
const API_ORIGIN = new URL(API_BASE_URL).origin;

export async function apiFetch(
  endpoint,
  opcoes = {},
  { redirectOnForbidden = true, redirectOnUnauthorized = true } = {},
) {
  const url = new URL(endpoint, API_BASE_URL);
  const headers = new Headers(opcoes.headers || {});

  if (!headers.has("Content-Type")) {
    headers.set("Content-Type", "application/json");
  }

  if (url.origin === API_ORIGIN && tokenEstaValido()) {
    headers.set("Authorization", `Bearer ${lerToken()}`);
  }

  const resposta = await fetch(url, { ...opcoes, headers });
  if (
    (resposta.status === 401 && redirectOnUnauthorized) ||
    (resposta.status === 403 && redirectOnForbidden)
  ) {
    removerToken();
    window.location.replace(urlTelaLogin());
  }

  return resposta;
}
