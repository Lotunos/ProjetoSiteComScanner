const CAMPOS_CONVIDADO = [
  ["telefone", "Telefone"],
  ["mesa", "Mesa"],
  ["quantidade", "Número de convidados"],
  ["nomeEvento", "Evento"]
];

export function criarConvidadoCard(convidado, onDeletar) {
  const card = document.createElement("article");
  card.className = "guest-card";

  const nome = document.createElement("h2");
  nome.className = "guest-card__name";
  nome.textContent = convidado.nome || "Convidado sem nome";

  const detalhes = document.createElement("dl");
  detalhes.className = "guest-card__details";
  CAMPOS_CONVIDADO.forEach(([chave, rotulo]) => {
    const item = document.createElement("div");
    const label = document.createElement("dt");
    label.textContent = rotulo;
    const valor = document.createElement("dd");
    valor.textContent = convidado[chave] === null || convidado[chave] === undefined
      ? "—"
      : String(convidado[chave]);
    item.append(label, valor);
    detalhes.append(item);
  });

  const acoes = document.createElement("div");
  acoes.className = "guest-card__actions";
  const botaoDeletar = document.createElement("button");
  botaoDeletar.className = "guest-card__delete";
  botaoDeletar.type = "button";
  botaoDeletar.textContent = "Deletar";
  botaoDeletar.addEventListener("click", () => onDeletar(convidado, card, botaoDeletar));

  acoes.append(botaoDeletar);
  card.append(nome, detalhes, acoes);
  return card;
}
