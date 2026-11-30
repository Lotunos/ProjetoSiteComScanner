const CAMPOS_PRINCIPAIS = new Set(["idEvento", "nome", "data", "local", "hora", "convidados"]);
const ROTULOS = {
  idEvento: "Código",
  nome: "Evento",
  data: "Data",
  local: "Local",
  hora: "Horário",
  convidados: "Convidados"
};

function formatarValor(chave, valor) {
  if (valor === null || valor === undefined || valor === "") return "—";
  if (chave === "convidados" && Array.isArray(valor)) {
    return String(valor.length);
  }
  if (Array.isArray(valor)) {
    return valor
      .map((item) => typeof item === "object" && item !== null ? JSON.stringify(item) : String(item))
      .join(", ");
  }
  if (typeof valor === "object") return JSON.stringify(valor);
  return String(valor);
}

function adicionarDetalhe(lista, chave, valor) {
  const item = document.createElement("div");
  item.className = "evento-card__detalhe";

  const rotulo = document.createElement("dt");
  rotulo.textContent = ROTULOS[chave] || chave;

  const conteudo = document.createElement("dd");
  conteudo.textContent = formatarValor(chave, valor);

  item.append(rotulo, conteudo);
  lista.append(item);
}

export function criarEventoCard(evento, { onAtualizar, onDeletar } = {}) {
  const card = document.createElement("article");
  card.className = "evento-card";
  card.dataset.eventoId = String(evento.idEvento ?? "");

  const cabecalho = document.createElement("div");
  cabecalho.className = "evento-card__cabecalho";

  const titulo = document.createElement("h2");
  titulo.className = "evento-card__titulo";
  titulo.textContent = evento.nome || "Evento sem nome";
  cabecalho.append(titulo);

  const detalhes = document.createElement("dl");
  detalhes.className = "evento-card__detalhes";
  ["idEvento", "data", "hora", "local"].forEach((chave) => {
    adicionarDetalhe(detalhes, chave, evento[chave]);
  });

  if (evento.convidados !== undefined) {
    adicionarDetalhe(detalhes, "convidados", evento.convidados);
  }

  Object.entries(evento).forEach(([chave, valor]) => {
    if (!CAMPOS_PRINCIPAIS.has(chave)) {
      adicionarDetalhe(detalhes, chave, valor);
    }
  });

  const acoes = document.createElement("div");
  acoes.className = "evento-card__acoes";

  const botaoAtualizar = document.createElement("button");
  botaoAtualizar.className = "button button--secondary evento-card__botao";
  botaoAtualizar.type = "button";
  botaoAtualizar.textContent = "Atualizar";
  botaoAtualizar.addEventListener("click", () => onAtualizar?.(evento, card));

  const botaoDeletar = document.createElement("button");
  botaoDeletar.className = "button button--danger evento-card__botao";
  botaoDeletar.type = "button";
  botaoDeletar.textContent = "Deletar";
  botaoDeletar.addEventListener("click", () => onDeletar?.(evento, card, botaoDeletar));

  acoes.append(botaoAtualizar, botaoDeletar);
  card.append(cabecalho, detalhes, acoes);
  return card;
}
